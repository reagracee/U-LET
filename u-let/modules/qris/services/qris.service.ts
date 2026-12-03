import bcrypt from "bcryptjs";
import { prisma } from "@/db/client";
import { isDemoAccount, maskAccountNumber } from "@/lib/user-helpers";
import {
  SEED_QRIS_PROMOS,
  LEGACY_QRIS_PROMO_CODES,
} from "@/db/seed-qris-promos";
import {
  DEFAULT_BUDGET_CATEGORIES,
  MU_NOV_2026_ALLOCATIONS,
} from "@/db/seed-budget";
import {
  QrisBudgetSnapshot,
  QrisFundingSource,
  QrisHeaderUser,
  QrisPromoItem,
  QrisTransactionResult,
} from "../types";
import { ExecuteQrisPaymentInput } from "../schemas/qris.schema";
import {
  computePromoDiscount,
  computeSmartRecommendation,
} from "../utils/smart-recommendation";
import { BudgetService } from "@/modules/smart budgeting/services/budget.service";

function parsePromoMeta(p: {
  judul_promo: string;
  deskripsi_syarat: string;
}): { promoType: "PERCENT" | "FIXED"; promoRate?: number; expiryText: string } {
  const pctMatch = p.judul_promo.match(/(\d+(?:[.,]\d+)?)\s*%/);
  const expiryMatch = p.deskripsi_syarat.match(/(Berlaku s\.d\.[^·]+)/i);
  const expiryText = expiryMatch
    ? expiryMatch[1].trim()
    : p.deskripsi_syarat;

  if (pctMatch) {
    const pct = parseFloat(pctMatch[1].replace(",", "."));
    return {
      promoType: "PERCENT",
      promoRate: Number.isFinite(pct) ? pct / 100 : undefined,
      expiryText,
    };
  }
  return {
    promoType: "FIXED",
    expiryText,
  };
}

export class QrisService {
  /**
   * Mengambil atau memastikan user aktif (mendukung userId login maupun fallback demo)
   */
  static async resolveUser(userId?: string) {
    let user = null;
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
        },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        orderBy: { waktu_daftar: "desc" },
      });
    }

    if (!user) {
      const hashedPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Mengambil ringkasan profil user untuk header QRIS
   */
  static async getHeaderUser(userId?: string): Promise<QrisHeaderUser> {
    const user = await this.resolveUser(userId);
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: {
        nama_lengkap: true,
        url_foto_profil: true,
        status_kyc: true,
      },
    });

    return {
      id: user.id,
      nama: profile?.nama_lengkap || user.nama || "Pengguna U-LET",
      email: user.email,
      statusKyc: Boolean(user.status_kyc || profile?.status_kyc === "VERIFIED"),
      urlFotoProfil: profile?.url_foto_profil || null,
    };
  }

  /**
   * Memastikan promo QRIS sesuai MU 8_QRIS.html tersedia dan aktif
   */
  static async getActiveQrisPromos(): Promise<QrisPromoItem[]> {
    // Sinkronkan promo kanonik MU 8 jika belum ada satupun yang aktif
    const activeCount = await prisma.qrisPromo.count({
      where: {
        kode_promo: { in: SEED_QRIS_PROMOS.map((p) => p.kode_promo) },
        status_aktif: true,
      },
    });

    if (activeCount < SEED_QRIS_PROMOS.length) {
      await prisma.qrisPromo.updateMany({
        where: { kode_promo: { in: LEGACY_QRIS_PROMO_CODES } },
        data: { status_aktif: false },
      });

      for (const promo of SEED_QRIS_PROMOS) {
        await prisma.qrisPromo.upsert({
          where: { kode_promo: promo.kode_promo },
          update: {
            nama_provider: promo.nama_provider,
            judul_promo: promo.judul_promo,
            deskripsi_syarat: promo.deskripsi_syarat,
            nominal_potongan: promo.nominal_potongan,
            minimum_transaksi: promo.minimum_transaksi,
            status_aktif: promo.status_aktif,
            waktu_berlaku_mulai: promo.waktu_berlaku_mulai,
            waktu_berlaku_selesai: promo.waktu_berlaku_selesai,
          },
          create: promo,
        });
      }
    }

    const promos = await prisma.qrisPromo.findMany({
      where: {
        status_aktif: true,
      },
      orderBy: { minimum_transaksi: "asc" },
    });

    return promos.map((p) => {
      const meta = parsePromoMeta(p);
      return {
        id: p.id,
        kodePromo: p.kode_promo,
        namaProvider: p.nama_provider,
        judulPromo: p.judul_promo,
        deskripsiSyarat: p.deskripsi_syarat,
        nominalPotongan: p.nominal_potongan,
        minimumTransaksi: p.minimum_transaksi,
        promoType: meta.promoType,
        promoRate: meta.promoRate,
        expiryText: meta.expiryText,
        statusAktif: p.status_aktif,
        waktuBerlakuMulai: p.waktu_berlaku_mulai.toISOString(),
        waktuBerlakuSelesai: p.waktu_berlaku_selesai.toISOString(),
      };
    });
  }

  /**
   * Mengambil sumber dana pengguna (Dompet Internal U-LET + Akun E-Wallet/Bank tertaut)
   * Untuk akun demo, inisialisasi 4 sumber dana standar sesuai MU 8_QRIS.html & Dashboard.
   */
  static async getUserFundingSources(
    userId?: string
  ): Promise<QrisFundingSource[]> {
    const user = await this.resolveUser(userId);
    const isDemo = isDemoAccount(user);
    const activePromos = await this.getActiveQrisPromos();

    // 1. Wallet internal U-LET
    let internalWallet = await prisma.uletInternalWallet.findUnique({
      where: { userId: user.id },
    });

    if (!internalWallet) {
      internalWallet = await prisma.uletInternalWallet.create({
        data: {
          userId: user.id,
          saldo_aktif: isDemo ? 350000 : 0,
        },
      });
    }

    // 2. E-wallet terhubung
    let connections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
      orderBy: { waktu_terhubung: "asc" },
    });

    // Seed e-wallet standar untuk akun demo apabila belum terhubung (selaras Dashboard & MU 8)
    if (isDemo && connections.length === 0) {
      const demoSeed = [
        { kode: "GOPAY", nama: "GoPay", phone: "081291992841", balance: 420500 },
        { kode: "OVO", nama: "OVO", phone: "081291990912", balance: 255000 },
        { kode: "DANA", nama: "DANA", phone: "081291997620", balance: 625000 },
        { kode: "SHOPEEPAY", nama: "ShopeePay", phone: "081291994438", balance: 149500 },
      ];

      for (const item of demoSeed) {
        let prov = await prisma.supportedEwalletProvider.findUnique({
          where: { kode_provider: item.kode },
        });
        if (!prov) {
          prov = await prisma.supportedEwalletProvider.create({
            data: {
              kode_provider: item.kode,
              nama_provider: item.nama,
              kategori: "E-WALLET",
              status_layanan_aktif: true,
            },
          });
        }
        const fakeToken = await bcrypt.hash(`TOKEN_${item.kode}_${user.id}`, 6);
        await prisma.userEwalletConnection.create({
          data: {
            userId: user.id,
            providerId: prov.id,
            nomor_akun_ewallet: item.phone,
            saldo_terkini: item.balance,
            status_koneksi: "CONNECTED",
            access_token_encrypted: fakeToken,
          },
        });
      }

      connections = await prisma.userEwalletConnection.findMany({
        where: { userId: user.id, status_koneksi: "CONNECTED" },
        include: { provider: true },
        orderBy: { waktu_terhubung: "asc" },
      });
    }

    const matchPromo = (code: string, name: string) => {
      const p = activePromos.find(
        (pr) =>
          pr.namaProvider.toUpperCase() === code.toUpperCase() ||
          pr.namaProvider.toUpperCase() === name.toUpperCase()
      );
      return p
        ? {
            id: p.id,
            kodePromo: p.kodePromo,
            judulPromo: p.judulPromo,
            nominalPotongan: p.nominalPotongan,
            minimumTransaksi: p.minimumTransaksi,
            promoType: p.promoType,
            promoRate: p.promoRate,
          }
        : null;
    };

    const sources: QrisFundingSource[] = [];

    sources.push({
      id: "source-ulet-internal",
      providerCode: "ULET",
      providerName: "U-LET",
      accountNumber: "Dompet U-LET",
      balance: internalWallet.saldo_aktif,
      promoApplicable: matchPromo("ULET", "U-LET"),
    });

    for (const conn of connections) {
      const pCode = conn.provider.kode_provider.toUpperCase();
      const pName = conn.provider.nama_provider;
      sources.push({
        id: conn.id,
        providerCode: pCode,
        providerName: pName,
        accountNumber: maskAccountNumber(conn.nomor_akun_ewallet),
        balance: conn.saldo_terkini,
        promoApplicable: matchPromo(pCode, pName),
      });
    }

    return sources;
  }

  /**
   * Mengambil ringkasan anggaran Smart Budgeting aktif untuk ditampilkan di dalam modal QRIS.
   */
  static async getBudgetSnapshotForQris(
    userId?: string
  ): Promise<QrisBudgetSnapshot> {
    const budget = await BudgetService.getSmartBudgetData(userId);
    return {
      periodeLabel: budget.periodeLabel,
      year: budget.year,
      month: budget.month,
      categories: budget.categories.map((c) => ({
        namaKategori: c.namaKategori,
        nominalAlokasi: c.nominalAlokasi,
        nominalTerpakai: c.nominalTerpakai,
        sisaKategori: c.sisaKategori,
        persentasePenggunaan: c.persentasePenggunaan,
      })),
    };
  }

  /**
   * Wrapper Smart Split Engine berbasis utilitas bersama.
   */
  static calculateSmartSplit(
    totalTagihan: number,
    sources: QrisFundingSource[],
    promos: QrisPromoItem[] = []
  ) {
    return computeSmartRecommendation(totalTagihan, sources, promos);
  }

  /**
   * Memastikan kategori anggaran master ada lalu mencatat pengeluaran QRIS ke Smart Budgeting.
   */
  private static async recordQrisExpenseToBudget(
    tx: any,
    params: {
      userId: string;
      transactionId: string;
      merchantName: string;
      kategoriTransaksi: string;
      amountPaid: number;
      occurredAt: Date;
    }
  ) {
    // 1. Pastikan master 9 kategori tersedia
    const catMap = new Map<string, string>();
    for (const def of DEFAULT_BUDGET_CATEGORIES) {
      const cat = await tx.budgetCategory.upsert({
        where: { kode_kategori: def.kode_kategori },
        update: {
          nama_kategori: def.nama_kategori,
          ikon_kategori: def.ikon_kategori,
        },
        create: {
          kode_kategori: def.kode_kategori,
          nama_kategori: def.nama_kategori,
          ikon_kategori: def.ikon_kategori,
          status_aktif: true,
        },
      });
      catMap.set(def.nama_kategori.toLowerCase(), cat.id);
    }

    const targetCategoryId =
      catMap.get(params.kategoriTransaksi.toLowerCase()) ||
      catMap.get("lainnya");

    if (!targetCategoryId) return null;

    const year = params.occurredAt.getUTCFullYear();
    const month = params.occurredAt.getUTCMonth() + 1;
    const monthStart = new Date(Date.UTC(year, month - 1, 1));
    const monthEnd = new Date(Date.UTC(year, month, 0, 23, 59, 59));

    // 2. Cari budget BULANAN untuk bulan terjadinya transaksi
    let monthlyBudget = await tx.userBudget.findFirst({
      where: {
        userId: params.userId,
        periode_anggaran: "MONTHLY",
        tanggal_mulai: { gte: monthStart, lte: monthEnd },
      },
      include: { allocations: true },
    });

    if (!monthlyBudget) {
      // Ambil rencana alokasi terakhir milik user jika ada, atau pakai batas default kategori MU
      const latestBudget = await tx.userBudget.findFirst({
        where: { userId: params.userId, periode_anggaran: "MONTHLY" },
        orderBy: { tanggal_mulai: "desc" },
        include: { allocations: true },
      });

      const defaultTotal = latestBudget?.total_anggaran || 4000000;
      monthlyBudget = await tx.userBudget.create({
        data: {
          userId: params.userId,
          periode_anggaran: "MONTHLY",
          total_anggaran: defaultTotal,
          total_terpakai: 0,
          sisa_anggaran: defaultTotal,
          tanggal_mulai: monthStart,
          tanggal_selesai: monthEnd,
          status_aktif: true,
        },
      });

      for (const def of DEFAULT_BUDGET_CATEGORIES) {
        const catId = catMap.get(def.nama_kategori.toLowerCase());
        if (!catId) continue;
        const prevAlloc = latestBudget?.allocations.find(
          (a: any) => a.categoryId === catId
        );
        const baselineLimit =
          MU_NOV_2026_ALLOCATIONS.find(
            (b) => b.nama.toLowerCase() === def.nama_kategori.toLowerCase()
          )?.alokasi || 200000;
        const allocAmount = prevAlloc?.nominal_alokasi ?? baselineLimit;

        await tx.budgetCategoryAllocation.create({
          data: {
            budgetId: monthlyBudget.id,
            userId: params.userId,
            categoryId: catId,
            nominal_alokasi: allocAmount,
            nominal_terpakai: 0,
            sisa_kategori: allocAmount,
            persentase_penggunaan: 0,
          },
        });
      }
    }

    // Helper untuk mengupdate satu UserBudget (bulanan/mingguan) & alokasi kategorinya
    const applyExpenseToBudget = async (budgetId: string) => {
      const budget = await tx.userBudget.findUnique({ where: { id: budgetId } });
      if (!budget) return null;

      let alloc = await tx.budgetCategoryAllocation.findFirst({
        where: { budgetId, categoryId: targetCategoryId },
      });

      if (!alloc) {
        alloc = await tx.budgetCategoryAllocation.create({
          data: {
            budgetId,
            userId: params.userId,
            categoryId: targetCategoryId,
            nominal_alokasi: 0,
            nominal_terpakai: 0,
            sisa_kategori: 0,
            persentase_penggunaan: 0,
          },
        });
      }

      const newCatUsed = alloc.nominal_terpakai + params.amountPaid;
      const newCatRemaining = alloc.nominal_alokasi - newCatUsed;
      const newCatPercent =
        alloc.nominal_alokasi > 0
          ? (newCatUsed / alloc.nominal_alokasi) * 100
          : newCatUsed > 0
          ? 100
          : 0;

      await tx.budgetCategoryAllocation.update({
        where: { id: alloc.id },
        data: {
          nominal_terpakai: newCatUsed,
          sisa_kategori: newCatRemaining,
          persentase_penggunaan: newCatPercent,
          waktu_diperbarui: params.occurredAt,
        },
      });

      const newTotalUsed = budget.total_terpakai + params.amountPaid;
      const newTotalRemaining = budget.total_anggaran - newTotalUsed;

      await tx.userBudget.update({
        where: { id: budgetId },
        data: {
          total_terpakai: newTotalUsed,
          sisa_anggaran: newTotalRemaining,
          waktu_diperbarui: params.occurredAt,
        },
      });

      // Catat BudgetExpenseRecord (AUTO_ULET_TRANSACTION)
      await tx.budgetExpenseRecord.create({
        data: {
          budgetId,
          allocationId: alloc.id,
          userId: params.userId,
          transaction_id: params.transactionId,
          sumber_pencatatan: "AUTO_ULET_TRANSACTION",
          judul_pengeluaran: `QRIS · ${params.merchantName}`,
          nominal_pengeluaran: params.amountPaid,
          dikategorikan_otomatis: false,
          status_transaksi: "SUCCESS",
          waktu_transaksi: params.occurredAt,
        },
      });

      // Trigger insight/alert apabila mencapai >=80% atau >100%
      if (newCatPercent >= 80) {
        const isOver = newCatPercent > 100;
        await tx.budgetInsightAndAlert.create({
          data: {
            budgetId,
            allocationId: alloc.id,
            userId: params.userId,
            ambang_batas_persen: isOver ? 100 : 80,
            notifikasi_aktif: true,
            jenis_insight: isOver ? "OVER_BUDGET_100" : "THRESHOLD_80_REACHED",
            pesan_insight: `${params.kategoriTransaksi} mencapai ${Math.round(
              newCatPercent
            )}% setelah pembayaran QRIS di ${params.merchantName}.`,
          },
        });
      }

      return {
        persentaseBaru: Math.round(newCatPercent),
        sisaKategoriBaru: Math.max(0, newCatRemaining),
      };
    };

    const monthlyUpdate = await applyExpenseToBudget(monthlyBudget.id);

    // 3. Jika user juga punya budget MINGGUAN aktif mencakup waktu transaksi, perbarui juga
    const weeklyBudgets = await tx.userBudget.findMany({
      where: {
        userId: params.userId,
        periode_anggaran: "WEEKLY",
        tanggal_mulai: { lte: params.occurredAt },
        tanggal_selesai: { gte: params.occurredAt },
      },
    });

    for (const wb of weeklyBudgets) {
      await applyExpenseToBudget(wb.id);
    }

    const MONTH_NAMES = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return {
      periodeLabel: `${MONTH_NAMES[month - 1] || "Desember"} ${year}`,
      year,
      month,
      kategori: params.kategoriTransaksi,
      persentaseBaru: monthlyUpdate?.persentaseBaru || 0,
      sisaKategoriBaru: monthlyUpdate?.sisaKategoriBaru || 0,
    };
  }

  /**
   * Eksekusi Pembayaran QRIS (Atomic SNAP BI + Verifikasi PIN bcrypt + Sinkronisasi Smart Budgeting)
   */
  static async executePayment(
    userId: string | undefined,
    input: ExecuteQrisPaymentInput
  ): Promise<QrisTransactionResult> {
    const user = await this.resolveUser(userId || input.userId);

    // 1. Verifikasi PIN Keamanan dengan bcrypt
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(input.pin, user.pin_hash);
    }

    // Fallback PIN demo khusus akun demo prototype
    if (!isPinValid && isDemoAccount(user) && input.pin === "123456") {
      isPinValid = true;
    }

    if (!isPinValid) {
      throw new Error(
        "PIN keamanan yang Anda masukkan salah. Silakan coba lagi."
      );
    }

    // 2. Cek simulasi Rollback untuk pengujian atomik SNAP BI
    if (input.simulateRollback) {
      const failedCode =
        "ULET-" + Math.random().toString(36).substring(2, 8).toUpperCase();

      const failedTx = await prisma.qrisTransaction.create({
        data: {
          userId: user.id,
          kode_transaksi_unik: failedCode,
          metode_pemindaian: input.metodePemindaian,
          payload_qris_mentah: input.payloadQrisMentah || null,
          nama_merchant: input.merchantName,
          nmid_merchant: input.nmid,
          kota_merchant: input.city || "Jakarta",
          kategori_transaksi: input.kategoriTransaksi,
          total_tagihan: input.totalTagihan,
          total_diskon_promo: input.totalDiskonPromo,
          total_bayar_akhir: input.totalBayarAkhir,
          mode_alokasi: input.modeAlokasi,
          terverifikasi_pin: true,
          status_settlement_snap: "ROLLED_BACK",
          catatan_kegagalan:
            "Simulasi kegagalan atomik pada SNAP BI: Salah satu provider mitra menolak pemotongan saldo. Rollback 100% dieksekusi secara instan.",
        },
      });

      return {
        transactionId: failedTx.id,
        kodeTransaksiUnik: failedTx.kode_transaksi_unik,
        statusSettlementSnap: "ROLLED_BACK",
        namaMerchant: failedTx.nama_merchant,
        nmidMerchant: failedTx.nmid_merchant,
        kotaMerchant: failedTx.kota_merchant,
        kategoriTransaksi: failedTx.kategori_transaksi || "Lainnya",
        totalTagihan: failedTx.total_tagihan,
        totalDiskonPromo: failedTx.total_diskon_promo,
        totalBayarAkhir: failedTx.total_bayar_akhir,
        modeAlokasi: failedTx.mode_alokasi as "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL",
        allocations: input.allocations.map((a, i) => ({
          id: `alloc-failed-${i}`,
          providerName: a.providerName,
          nominalAlokasi: a.nominalAlokasi,
          nominalPotonganPromo: a.nominalPotonganPromo || 0,
          statusDebitProvider: "REVERSED",
          referensiSnapProvider: "SNAP-REV-" + Date.now(),
        })),
        waktuTransaksi: failedTx.waktu_transaksi.toISOString(),
        catatanKegagalan: failedTx.catatan_kegagalan,
        budgetUpdated: null,
      };
    }

    // 3. Eksekusi Pembayaran Sukses (Atomic Transaction)
    const kodeTransaksi =
      "ULET-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      // Validasi & potong saldo secara atomik per sumber dana
      for (const alloc of input.allocations) {
        if (alloc.nominalAlokasi <= 0) continue;

        if (alloc.connectionId === "source-ulet-internal") {
          const wallet = await tx.uletInternalWallet.findUnique({
            where: { userId: user.id },
          });
          if (!wallet || wallet.saldo_aktif < alloc.nominalAlokasi) {
            throw new Error(
              `Saldo Dompet U-LET tidak mencukupi (tersedia Rp${(
                wallet?.saldo_aktif || 0
              ).toLocaleString("id-ID")}).`
            );
          }
          await tx.uletInternalWallet.update({
            where: { userId: user.id },
            data: {
              saldo_aktif: { decrement: alloc.nominalAlokasi },
              waktu_diperbarui: now,
            },
          });
        } else if (
          alloc.connectionId &&
          !alloc.connectionId.startsWith("demo-")
        ) {
          const conn = await tx.userEwalletConnection.findUnique({
            where: { id: alloc.connectionId },
          });
          if (!conn || conn.userId !== user.id) {
            throw new Error(
              `Sumber dana ${alloc.providerName} tidak ditemukan atau tidak terhubung.`
            );
          }
          if (conn.saldo_terkini < alloc.nominalAlokasi) {
            throw new Error(
              `Saldo ${alloc.providerName} tidak mencukupi untuk pemotongan Rp${alloc.nominalAlokasi.toLocaleString(
                "id-ID"
              )}.`
            );
          }
          await tx.userEwalletConnection.update({
            where: { id: alloc.connectionId },
            data: {
              saldo_terkini: { decrement: alloc.nominalAlokasi },
              waktu_sinkronisasi_terakhir: now,
            },
          });
        }
      }

      // Catat transaksi QRIS
      const qrisTx = await tx.qrisTransaction.create({
        data: {
          userId: user.id,
          kode_transaksi_unik: kodeTransaksi,
          metode_pemindaian: input.metodePemindaian,
          payload_qris_mentah: input.payloadQrisMentah || null,
          nama_merchant: input.merchantName,
          nmid_merchant: input.nmid,
          kota_merchant: input.city || "Jakarta",
          kategori_transaksi: input.kategoriTransaksi,
          total_tagihan: input.totalTagihan,
          total_diskon_promo: input.totalDiskonPromo,
          total_bayar_akhir: input.totalBayarAkhir,
          mode_alokasi: input.modeAlokasi,
          terverifikasi_pin: true,
          status_settlement_snap: "SETTLED",
          waktu_transaksi: now,
        },
      });

      // Catat alokasi per provider
      const createdAllocations = [];
      for (const a of input.allocations) {
        if (a.nominalAlokasi <= 0) continue;
        const isDbConn =
          a.connectionId &&
          !a.connectionId.startsWith("demo-") &&
          a.connectionId !== "source-ulet-internal";

        const allocRecord = await tx.qrisWalletAllocation.create({
          data: {
            qrisTransactionId: qrisTx.id,
            userId: user.id,
            connectionId: isDbConn ? a.connectionId : null,
            nama_provider: a.providerName,
            promoId: a.promoId || null,
            nominal_alokasi: a.nominalAlokasi,
            nominal_potongan_promo: a.nominalPotonganPromo || 0,
            status_debit_provider: "SUCCESS",
            referensi_snap_provider:
              "SNAP-" +
              a.providerName.substring(0, 3).toUpperCase() +
              "-" +
              Math.random().toString(36).substring(2, 8).toUpperCase(),
          },
        });
        createdAllocations.push(allocRecord);
      }

      // Catat ke Dashboard Recent Activity
      await tx.dashboardRecentActivity.create({
        data: {
          userId: user.id,
          transaction_id: qrisTx.id,
          jenis_transaksi: "Pembayaran QRIS",
          metode_atau_tujuan: input.merchantName,
          nominal: input.totalBayarAkhir,
          arah_arus_dana: "OUT",
          waktu_transaksi: qrisTx.waktu_transaksi,
        },
      });

      // Update total agregasi dashboard jika setting ada
      const setting = await tx.userDashboardSetting.findUnique({
        where: { userId: user.id },
      });
      if (setting) {
        await tx.userDashboardSetting.update({
          where: { userId: user.id },
          data: {
            total_saldo_agregasi: {
              decrement: input.totalBayarAkhir,
            },
            waktu_sinkronisasi_terakhir: now,
          },
        });
      }

      // Sinkronkan pengeluaran QRIS ke modul Smart Budgeting
      const budgetUpdated = await this.recordQrisExpenseToBudget(tx, {
        userId: user.id,
        transactionId: qrisTx.id,
        merchantName: input.merchantName,
        kategoriTransaksi: input.kategoriTransaksi,
        amountPaid: input.totalBayarAkhir,
        occurredAt: now,
      });

      return {
        transactionId: qrisTx.id,
        kodeTransaksiUnik: qrisTx.kode_transaksi_unik,
        statusSettlementSnap: "SETTLED" as const,
        namaMerchant: qrisTx.nama_merchant,
        nmidMerchant: qrisTx.nmid_merchant,
        kotaMerchant: qrisTx.kota_merchant,
        kategoriTransaksi: qrisTx.kategori_transaksi || "Lainnya",
        totalTagihan: qrisTx.total_tagihan,
        totalDiskonPromo: qrisTx.total_diskon_promo,
        totalBayarAkhir: qrisTx.total_bayar_akhir,
        modeAlokasi: qrisTx.mode_alokasi as "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL",
        allocations: createdAllocations.map((ca) => ({
          id: ca.id,
          providerName: ca.nama_provider,
          nominalAlokasi: ca.nominal_alokasi,
          nominalPotonganPromo: ca.nominal_potongan_promo,
          statusDebitProvider: ca.status_debit_provider,
          referensiSnapProvider: ca.referensi_snap_provider || "",
        })),
        waktuTransaksi: qrisTx.waktu_transaksi.toISOString(),
        budgetUpdated,
      };
    });

    return result;
  }
}

export { computePromoDiscount };
