import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { ensureRiwayatSeeded } from "@/db/seed-riwayat-transaksi";
import { resolveActiveUser } from "@/lib/funding-sources.service";
import { isDemoAccount } from "@/lib/user-helpers";
import { logExportSchema } from "../schemas/riwayat.schema";
import {
  RiwayatBootstrapData,
  UnifiedMutationItem,
  WalletBreakdownItem,
} from "../types";
import { dateKeyInJakarta, getDatePartsInJakarta } from "../utils/riwayat-pdf";

function toProviderCode(name: string): string {
  const clean = name.trim().toUpperCase();
  if (clean.includes("U-LET") || clean === "ULET") return "ULET_MAIN";
  if (clean.includes("GOPAY")) return "GOPAY";
  if (clean.includes("OVO")) return "OVO";
  if (clean.includes("DANA")) return "DANA";
  if (clean.includes("SHOPEE")) return "SHOPEEPAY";
  return clean.replace(/[^A-Z0-9_]/g, "_");
}

function normalizeCategory(raw?: string | null): string {
  const allowed = new Set([
    "Kebutuhan Pokok",
    "Tagihan",
    "Kesehatan",
    "Perawatan Diri",
    "Transportasi",
    "Gaya Hidup & Hiburan",
    "Kewajiban Finansial",
    "Sosial & Keluarga",
    "Lainnya",
  ]);
  if (raw && allowed.has(raw)) return raw;
  return "Lainnya";
}

function roundAmount(val: number): number {
  return Math.round((Number(val) || 0) * 100) / 100;
}

export interface ServerFilterParams {
  mode?: "date" | "month" | "year" | "range";
  date?: string;
  month?: number;
  year?: number;
  fromDate?: string;
  toDate?: string;
  category?: string;
}

export class RiwayatTransaksiService {
  static async verifyAuditPin(pin: string, userId?: string): Promise<boolean> {
    const user = await resolveActiveUser(userId);
    const isDemo = isDemoAccount(user);
    let valid = false;
    if (user.pin_hash) {
      valid = await bcrypt.compare(pin, user.pin_hash);
    }
    if (!valid && isDemo && pin === "123456") {
      valid = true;
    }
    if (!valid) {
      throw new Error("PIN tidak sesuai. Silakan coba kembali.");
    }
    return true;
  }

  static async logExport(rawInput: unknown, userId?: string) {
    const validated = logExportSchema.parse(rawInput);
    const user = await resolveActiveUser(userId);

    const startDate = validated.startDate ? new Date(validated.startDate) : null;
    const endDate = validated.endDate ? new Date(validated.endDate) : null;

    await prisma.mutationExportLog.create({
      data: {
        userId: user.id,
        jenis_ekspor: validated.exportKind,
        format_dokumen: validated.format,
        tipe_filter_tanggal: validated.filterType,
        kategori_filter: validated.categoryFilter || null,
        tanggal_mulai_filter:
          startDate && !Number.isNaN(startDate.getTime()) ? startDate : null,
        tanggal_akhir_filter:
          endDate && !Number.isNaN(endDate.getTime()) ? endDate : null,
        total_transaksi_terekspor: validated.exportedCount,
      },
    });
  }

  static async getBootstrapData(
    userId?: string,
    filter?: ServerFilterParams
  ): Promise<RiwayatBootstrapData> {
    await ensureRiwayatSeeded();
    const user = await resolveActiveUser(userId);

    const [
      userProfile,
      unifiedRows,
      qrisTxs,
      transferTxs,
      topupTxs,
      splitPayments,
      pulsaTxs,
      dataPackageTxs,
      gameTxs,
      plnTxs,
      pdamTxs,
      treeDonations,
      withdrawTxs,
    ] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { nama_lengkap: true, email: true, status_kyc: true },
      }),
      prisma.unifiedTransaction.findMany({
        where: { userId: user.id },
        include: {
          breakdowns: { orderBy: { urutan_tampilan: "asc" } },
        },
      }),
      prisma.qrisTransaction.findMany({
        where: { userId: user.id, status_settlement_snap: "SETTLED" },
        include: { allocations: true },
      }),
      prisma.transferTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { allocations: true },
      }),
      prisma.topupTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { paymentMethod: true },
      }),
      prisma.splitBillPayment.findMany({
        where: {
          status_transaksi: "SUCCESS",
          OR: [
            { payerUserId: user.id },
            { splitBill: { creatorUserId: user.id } },
          ],
        },
        include: {
          splitBill: true,
          payer: { select: { id: true, nama: true } },
        },
      }),
      prisma.pulsaTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { operator: true },
      }),
      prisma.dataPackageTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { operator: true },
      }),
      prisma.gameTopupTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { game: true },
      }),
      prisma.plnTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
      }),
      prisma.pdamTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { company: true },
      }),
      prisma.treeDonation.findMany({
        where: { userId: user.id, status_pembayaran: "SUCCESS" },
        include: { program: { include: { partner: true } } },
      }),
      prisma.withdrawTransaction.findMany({
        where: { userId: user.id, status_transaksi: "SUCCESS" },
        include: { method: true },
      }),
    ]);

    const items: UnifiedMutationItem[] = [];
    const seenRefs = new Set<string>();

    const pushItem = (item: UnifiedMutationItem) => {
      if (seenRefs.has(item.referenceCode)) return;
      seenRefs.add(item.referenceCode);
      items.push(item);
    };

    // 1. Live QRIS Transactions
    for (const q of qrisTxs) {
      const breakdowns: WalletBreakdownItem[] = q.allocations.map((a, idx) => ({
        providerCode: toProviderCode(a.nama_provider),
        providerName: a.nama_provider,
        amount: roundAmount(a.nominal_alokasi),
        settlementRef:
          a.referensi_snap_provider || `${q.kode_transaksi_unik}-S${idx + 1}`,
      }));
      const sources = Array.from(
        new Set(
          breakdowns.length > 0
            ? breakdowns.map((b) => b.providerName)
            : ["U-LET"]
        )
      );
      const cat = normalizeCategory(q.kategori_transaksi);
      pushItem({
        id: q.id,
        referenceCode: q.kode_transaksi_unik,
        groupId: null,
        topUpOwner: null,
        date: q.waktu_transaksi.toISOString(),
        title: q.nama_merchant,
        sources,
        type: "Pembayaran QRIS",
        category: cat,
        debit: roundAmount(q.total_bayar_akhir),
        credit: 0,
        isMultiSource: sources.length > 1,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: q.nama_merchant,
        breakdowns,
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Pembayaran QRIS" },
          { label: "Kategori Transaksi", value: cat },
          { label: "Merchant", value: q.nama_merchant },
          { label: "NMID", value: q.nmid_merchant },
          ...(q.kota_merchant
            ? [{ label: "Kota Merchant", value: q.kota_merchant }]
            : []),
        ],
      });
    }

    // 2. Live Transfer Transactions
    for (const t of transferTxs) {
      const typeLabel =
        t.jenis_tujuan === "BANK"
          ? "Transfer Bank"
          : t.jenis_tujuan === "EWALLET"
          ? "Transfer E-Wallet"
          : "Antar U-LET";
      const suffix =
        t.jenis_tujuan === "ANTAR_ULET" ? "U-LET" : t.provider_tujuan;
      const breakdowns: WalletBreakdownItem[] = t.allocations.map((a, idx) => ({
        providerCode: toProviderCode(a.nama_sumber),
        providerName: a.nama_sumber,
        amount: roundAmount(a.total_debit_sumber),
        settlementRef:
          a.nomor_referensi_provider ||
          `${t.kode_referensi_transaksi}-T${idx + 1}`,
      }));
      const sources = Array.from(
        new Set(
          breakdowns.length > 0
            ? breakdowns.map((b) => b.providerName)
            : ["U-LET"]
        )
      );
      const cat = normalizeCategory(t.kategori_transaksi || "Kewajiban Finansial");
      pushItem({
        id: t.id,
        referenceCode: t.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (t.waktu_selesai || t.waktu_dibuat).toISOString(),
        title: `Transfer: ${t.nama_penerima} - ${suffix}`,
        sources,
        type: typeLabel,
        category: cat,
        debit: roundAmount(t.total_debit_keseluruhan),
        credit: 0,
        isMultiSource: sources.length > 1,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: t.nama_penerima,
        breakdowns,
        receiptDetails: [
          { label: "Jenis Transaksi", value: typeLabel },
          { label: "Kategori Transaksi", value: cat },
          { label: "Nama Penerima", value: t.nama_penerima },
          { label: "Tujuan", value: `${suffix} (${t.nomor_rekening_tujuan})` },
          ...(t.total_biaya_admin > 0
            ? [
                {
                  label: "Biaya Admin",
                  value: `Rp ${Math.round(t.total_biaya_admin).toLocaleString("id-ID")}`,
                },
              ]
            : []),
        ],
      });
    }

    // 3. Live Top Up Transactions
    for (const tu of topupTxs) {
      const occurredAt = (tu.waktu_dibayar || tu.waktu_dibuat).toISOString();
      let parsedSources: Array<{ name?: string; sourceName?: string; amount?: number }> = [];
      if (tu.rincian_sumber) {
        try {
          const parsed = JSON.parse(tu.rincian_sumber);
          if (Array.isArray(parsed)) parsedSources = parsed;
        } catch {
          parsedSources = [];
        }
      }
      const methodName = tu.paymentMethod?.nama_metode || "U-LET Top Up";
      const externalNames = parsedSources
        .map((s) => s.name || s.sourceName || "")
        .filter((name) => Boolean(name && name.toUpperCase() !== "U-LET"));
      const sourceDesc = externalNames.length > 0 ? externalNames.join(", ") : methodName;
      const groupId = `TOPUP-LIVE-${tu.kode_transaksi_unik}`;

      // Credit to U-LET
      pushItem({
        id: `${tu.id}-in`,
        referenceCode: tu.kode_transaksi_unik,
        groupId,
        topUpOwner: "self",
        date: occurredAt,
        title: `Top Up U-LET: ${user.nama} - ${sourceDesc}`,
        sources: ["U-LET"],
        type: "Top Up U-LET",
        category: "Lainnya",
        debit: 0,
        credit: roundAmount(tu.nominal_topup),
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: user.nama || "Pengguna U-LET",
        breakdowns: [
          {
            providerCode: "ULET_MAIN",
            providerName: "U-LET",
            amount: roundAmount(tu.nominal_topup),
            settlementRef: tu.kode_transaksi_unik,
          },
        ],
        receiptDetails: [],
      });

      // Debit paired connected wallet record when sourced from linked e-wallets (WF 21)
      if (externalNames.length > 0) {
        const debitBreakdowns: WalletBreakdownItem[] = parsedSources.map(
          (s, idx) => {
            const pName = s.name || s.sourceName || methodName;
            return {
              providerCode: toProviderCode(pName),
              providerName: pName,
              amount: roundAmount(s.amount ?? tu.total_pembayaran),
              settlementRef: `${tu.kode_transaksi_unik}-SRC${idx + 1}`,
            };
          }
        );
        pushItem({
          id: `${tu.id}-out`,
          referenceCode: `${tu.kode_transaksi_unik}-OUT`,
          groupId,
          topUpOwner: "self",
          date: occurredAt,
          title: "Top Up U-LET",
          sources: Array.from(new Set(externalNames)),
          type: "Top Up U-LET",
          category: "Lainnya",
          debit: roundAmount(tu.total_pembayaran),
          credit: 0,
          isMultiSource: externalNames.length > 1,
          settlementStatus: "SNAP_SETTLED",
          dataSource: "ULET_INTERNAL_EXECUTION",
          counterparty: "Top Up U-LET",
          breakdowns: debitBreakdowns,
          receiptDetails: [
            { label: "Jenis Transaksi", value: "Top Up U-LET" },
            { label: "Kategori Transaksi", value: "Lainnya" },
            { label: "Tujuan Dana", value: "Saldo Utama U-LET" },
            { label: "Metode", value: sourceDesc },
          ],
        });
      }
    }

    // 4. Live Split Bill Payments (Outflow & Inflow)
    for (const sp of splitPayments) {
      const cat = normalizeCategory(sp.splitBill.kategori_transaksi);
      if (sp.payerUserId === user.id) {
        pushItem({
          id: sp.id,
          referenceCode: sp.nomor_referensi,
          groupId: null,
          topUpOwner: null,
          date: sp.waktu_bayar.toISOString(),
          title: sp.splitBill.nama_tagihan,
          sources: [sp.source_name],
          type: "Split Bill",
          category: cat,
          debit: roundAmount(sp.nominal_bayar),
          credit: 0,
          isMultiSource: false,
          settlementStatus: "SNAP_SETTLED",
          dataSource: "ULET_INTERNAL_EXECUTION",
          counterparty: sp.splitBill.nama_tagihan,
          breakdowns: [
            {
              providerCode: toProviderCode(sp.source_name),
              providerName: sp.source_name,
              amount: roundAmount(sp.nominal_bayar),
              settlementRef: sp.nomor_referensi,
            },
          ],
          receiptDetails: [
            { label: "Jenis Transaksi", value: "Split Bill" },
            { label: "Kategori Transaksi", value: cat },
            { label: "Tagihan", value: sp.splitBill.nama_tagihan },
            { label: "Kode Struk", value: sp.splitBill.kode_struk_split },
          ],
        });
      } else if (sp.splitBill.creatorUserId === user.id) {
        pushItem({
          id: `${sp.id}-in`,
          referenceCode: `${sp.nomor_referensi}-IN`,
          groupId: null,
          topUpOwner: null,
          date: sp.waktu_bayar.toISOString(),
          title: `${sp.splitBill.nama_tagihan} - ${sp.payer.nama || "Anggota Split Bill"}`,
          sources: ["U-LET"],
          type: "Split Bill",
          category: cat,
          debit: 0,
          credit: roundAmount(sp.nominal_bayar),
          isMultiSource: false,
          settlementStatus: "SNAP_SETTLED",
          dataSource: "ULET_INTERNAL_EXECUTION",
          counterparty: sp.payer.nama || "Anggota Split Bill",
          breakdowns: [
            {
              providerCode: "ULET_MAIN",
              providerName: "U-LET",
              amount: roundAmount(sp.nominal_bayar),
              settlementRef: sp.nomor_referensi,
            },
          ],
          receiptDetails: [],
        });
      }
    }

    // 5. Pulsa
    for (const p of pulsaTxs) {
      pushItem({
        id: p.id,
        referenceCode: p.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (p.waktu_selesai || p.waktu_transaksi).toISOString(),
        title: `${p.operator.nama_operator} - ${p.nomor_hp_tujuan}`,
        sources: [p.source_name],
        type: "Isi Ulang Pulsa",
        category: "Tagihan",
        debit: roundAmount(p.total_pembayaran),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: p.operator.nama_operator,
        breakdowns: [
          {
            providerCode: toProviderCode(p.source_name),
            providerName: p.source_name,
            amount: roundAmount(p.total_pembayaran),
            settlementRef: p.serial_number_biller || p.kode_referensi_transaksi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Isi Ulang Pulsa" },
          { label: "Kategori Transaksi", value: "Tagihan" },
          { label: "Operator", value: p.operator.nama_operator },
          { label: "Nomor Tujuan", value: p.nomor_hp_tujuan },
        ],
      });
    }

    // 6. Paket Data
    for (const d of dataPackageTxs) {
      pushItem({
        id: d.id,
        referenceCode: d.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (d.waktu_selesai || d.waktu_transaksi).toISOString(),
        title: `${d.nama_paket_dibeli} - ${d.nomor_hp_tujuan}`,
        sources: [d.source_name],
        type: "Isi Ulang Paket Data",
        category: "Tagihan",
        debit: roundAmount(d.total_pembayaran),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: d.operator.nama_operator,
        breakdowns: [
          {
            providerCode: toProviderCode(d.source_name),
            providerName: d.source_name,
            amount: roundAmount(d.total_pembayaran),
            settlementRef: d.serial_number_biller || d.kode_referensi_transaksi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Isi Ulang Paket Data" },
          { label: "Kategori Transaksi", value: "Tagihan" },
          { label: "Paket Data", value: d.nama_paket_dibeli },
          { label: "Nomor Tujuan", value: d.nomor_hp_tujuan },
        ],
      });
    }

    // 7. Top Up Game
    for (const g of gameTxs) {
      pushItem({
        id: g.id,
        referenceCode: g.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (g.waktu_selesai || g.waktu_transaksi).toISOString(),
        title: `${g.game.nama_game} - ${g.nama_produk_dibeli}`,
        sources: [g.source_name],
        type: "Top Up Game",
        category: "Gaya Hidup & Hiburan",
        debit: roundAmount(g.total_pembayaran),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: g.game.nama_game,
        breakdowns: [
          {
            providerCode: toProviderCode(g.source_name),
            providerName: g.source_name,
            amount: roundAmount(g.total_pembayaran),
            settlementRef: g.referensi_biller || g.kode_referensi_transaksi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Top Up Game" },
          { label: "Kategori Transaksi", value: "Gaya Hidup & Hiburan" },
          { label: "Game", value: g.game.nama_game },
          { label: "Produk", value: g.nama_produk_dibeli },
          { label: "User ID", value: g.game_user_id },
        ],
      });
    }

    // 8. Listrik PLN
    for (const pln of plnTxs) {
      const isToken = pln.jenis_layanan_pln === "TOKEN";
      const isPostpaid = pln.jenis_layanan_pln === "POSTPAID";
      const typeLabel = isToken
        ? "PLN Prabayar"
        : isPostpaid
        ? "PLN Pascabayar"
        : "PLN Non-Taglis";
      const nominalLabel = `Rp${Math.round(pln.nominal_pokok).toLocaleString("id-ID")}`;
      const title = isToken
        ? `PLN/${pln.nomor_pelanggan_atau_meter} - Prabayar ${nominalLabel}`
        : isPostpaid
        ? `PLN/${pln.nomor_pelanggan_atau_meter} - Pascabayar ${pln.periode_tagihan || ""}`
        : `PLN/${pln.nomor_pelanggan_atau_meter} - ${pln.nomor_registrasi || pln.jenis_layanan_nontaglis || "Non-Taglis"}`;

      pushItem({
        id: pln.id,
        referenceCode: pln.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (pln.waktu_selesai || pln.waktu_transaksi).toISOString(),
        title,
        sources: [pln.source_name],
        type: typeLabel,
        category: "Tagihan",
        debit: roundAmount(pln.total_pembayaran),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: pln.nama_pelanggan,
        breakdowns: [
          {
            providerCode: toProviderCode(pln.source_name),
            providerName: pln.source_name,
            amount: roundAmount(pln.total_pembayaran),
            settlementRef: pln.referensi_biller_pln || pln.kode_referensi_transaksi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: typeLabel },
          { label: "Kategori Transaksi", value: "Tagihan" },
          { label: "IDPEL / Meter", value: pln.nomor_pelanggan_atau_meter },
          { label: "Nama Pelanggan", value: pln.nama_pelanggan },
          ...(pln.nomor_token_stroom
            ? [{ label: "Token Listrik", value: pln.nomor_token_stroom }]
            : []),
        ],
      });
    }

    // 9. Air PDAM
    for (const pdam of pdamTxs) {
      pushItem({
        id: pdam.id,
        referenceCode: pdam.kode_referensi_transaksi,
        groupId: null,
        topUpOwner: null,
        date: (pdam.waktu_selesai || pdam.waktu_transaksi).toISOString(),
        title: `PDAM/${pdam.nomor_pelanggan} - ${pdam.periode_tagihan}`,
        sources: [pdam.source_name],
        type: "PDAM",
        category: "Tagihan",
        debit: roundAmount(pdam.total_pembayaran),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: pdam.company.nama_perusahaan,
        breakdowns: [
          {
            providerCode: toProviderCode(pdam.source_name),
            providerName: pdam.source_name,
            amount: roundAmount(pdam.total_pembayaran),
            settlementRef:
              pdam.referensi_biller_pdam || pdam.kode_referensi_transaksi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "PDAM" },
          { label: "Kategori Transaksi", value: "Tagihan" },
          { label: "Wilayah PDAM", value: pdam.wilayah_provinsi },
          { label: "ID Pelanggan", value: pdam.nomor_pelanggan },
          { label: "Nama Pelanggan", value: pdam.nama_pelanggan },
          { label: "Periode Tagihan", value: pdam.periode_tagihan },
        ],
      });
    }

    // 10. Donasi Pohon
    for (const don of treeDonations) {
      pushItem({
        id: don.id,
        referenceCode: don.kode_referensi_donasi,
        groupId: null,
        topUpOwner: null,
        date: (don.waktu_selesai || don.waktu_donasi).toISOString(),
        title: `${don.program.nama_program} - ${don.program.partner.nama_mitra}`,
        sources: [don.source_name],
        type: "Donasi Pohon",
        category: "Sosial & Keluarga",
        debit: roundAmount(don.nominal_donasi),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: don.program.partner.nama_mitra,
        breakdowns: [
          {
            providerCode: toProviderCode(don.source_name),
            providerName: don.source_name,
            amount: roundAmount(don.nominal_donasi),
            settlementRef: don.kode_referensi_donasi,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Donasi Pohon" },
          { label: "Kategori Transaksi", value: "Sosial & Keluarga" },
          { label: "Program Donasi", value: don.program.nama_program },
          { label: "Mitra Penghijauan", value: don.program.partner.nama_mitra },
        ],
      });
    }

    // 11. Withdraw U-LET
    for (const wd of withdrawTxs) {
      pushItem({
        id: wd.id,
        referenceCode: wd.kode_referensi,
        groupId: null,
        topUpOwner: null,
        date: (wd.waktu_dicairkan || wd.waktu_dibuat).toISOString(),
        title: `Withdraw U-LET - ${wd.method.nama_metode}`,
        sources: ["U-LET"],
        type: "Withdraw U-LET",
        category: "Lainnya",
        debit: roundAmount(wd.total_saldo_ditahan),
        credit: 0,
        isMultiSource: false,
        settlementStatus: "SNAP_SETTLED",
        dataSource: "ULET_INTERNAL_EXECUTION",
        counterparty: wd.method.nama_metode,
        breakdowns: [
          {
            providerCode: "ULET_MAIN",
            providerName: "U-LET",
            amount: roundAmount(wd.total_saldo_ditahan),
            settlementRef: wd.kode_transaksi_penarikan,
          },
        ],
        receiptDetails: [
          { label: "Jenis Transaksi", value: "Withdraw U-LET" },
          { label: "Kategori Transaksi", value: "Lainnya" },
          { label: "Metode Penarikan", value: wd.method.nama_metode },
          { label: "Kode Penarikan", value: wd.kode_transaksi_penarikan },
        ],
      });
    }

    // 12. Seeded Unified Transactions / External E-Wallet Sync Records
    for (const u of unifiedRows) {
      if (u.status_penyelesaian !== "SNAP_SETTLED") continue;
      if (seenRefs.has(u.kode_transaksi_unik)) continue;
      const isOutflow = u.arah_arus_dana === "OUTFLOW";
      const breakdowns: WalletBreakdownItem[] = u.breakdowns.map((b) => ({
        providerCode: b.kode_provider,
        providerName: b.nama_provider,
        amount: roundAmount(b.nominal_porsi),
        settlementRef: b.referensi_settlement_provider,
      }));
      const sources = Array.from(
        new Set(
          breakdowns.length > 0
            ? breakdowns.map((b) => b.providerName)
            : ["U-LET"]
        )
      );

      pushItem({
        id: u.id,
        referenceCode: u.kode_transaksi_unik,
        groupId: u.group_id || null,
        topUpOwner:
          u.top_up_owner === "self"
            ? "self"
            : u.top_up_owner === "other-user"
            ? "other-user"
            : null,
        date: u.waktu_transaksi.toISOString(),
        title: u.nama_pihak_terkait,
        sources,
        type: u.jenis_transaksi,
        category: normalizeCategory(u.kategori_transaksi),
        debit: isOutflow ? roundAmount(u.nominal_total) : 0,
        credit: isOutflow ? 0 : roundAmount(u.nominal_total),
        isMultiSource: u.apakah_multi_source || sources.length > 1,
        settlementStatus: "SNAP_SETTLED",
        dataSource:
          u.sumber_data === "EXTERNAL_EWALLET_SYNC"
            ? "EXTERNAL_EWALLET_SYNC"
            : "ULET_INTERNAL_EXECUTION",
        counterparty: u.nama_pihak_terkait,
        breakdowns,
        receiptDetails: [
          { label: "Jenis Transaksi", value: u.jenis_transaksi },
          { label: "Kategori Transaksi", value: u.kategori_transaksi },
          { label: "Pihak / Keterangan", value: u.nama_pihak_terkait },
        ],
      });
    }

    // Urutkan kronologis terbaru ke terlama
    items.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const yearSet = new Set<number>();
    for (const item of items) {
      const parts = getDatePartsInJakarta(item.date);
      if (parts?.year) yearSet.add(parts.year);
    }
    yearSet.add(new Date().getFullYear());
    const availableYears = Array.from(yearSet).sort((a, b) => b - a);

    const filtered = filter
      ? items.filter((item) => {
          const p = getDatePartsInJakarta(item.date);
          if (!p) return false;
          if (filter.mode === "date" && filter.date) {
            if (dateKeyInJakarta(item.date) !== filter.date) return false;
          } else if (
            filter.mode === "month" &&
            filter.month &&
            filter.year
          ) {
            if (p.month !== filter.month || p.year !== filter.year) return false;
          } else if (filter.mode === "year" && filter.year) {
            if (p.year !== filter.year) return false;
          } else if (
            filter.mode === "range" &&
            filter.fromDate &&
            filter.toDate
          ) {
            const key = dateKeyInJakarta(item.date);
            if (key < filter.fromDate || key > filter.toDate) return false;
          }
          if (filter.category && item.category !== filter.category) {
            return false;
          }
          return true;
        })
      : items;

    const totalDebit = filtered.reduce((sum, i) => sum + i.debit, 0);
    const totalCredit = filtered.reduce((sum, i) => sum + i.credit, 0);

    return {
      user: {
        id: user.id,
        fullName: userProfile?.nama_lengkap || user.nama || "Pengguna U-LET",
        email: userProfile?.email || user.email || "demo@ulet.id",
        statusKyc: Boolean(user.status_kyc || userProfile?.status_kyc === "VERIFIED"),
        unreadNotifications: 0,
      },
      transactions: filtered,
      availableYears,
      summary: {
        totalCount: filtered.length,
        totalDebit: roundAmount(totalDebit),
        totalCredit: roundAmount(totalCredit),
      },
    };
  }
}
