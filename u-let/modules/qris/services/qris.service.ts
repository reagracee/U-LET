import bcrypt from "bcryptjs";
import { prisma } from "@/db/client";
import { isDemoAccount } from "@/lib/user-helpers";
import {
  QrisFundingSource,
  QrisPromoItem,
  QrisTransactionResult,
  QrisWalletAllocationInput,
} from "../types";
import { ExecuteQrisPaymentInput } from "../schemas/qris.schema";

export class QrisService {
  /**
   * Mengambil atau memastikan user ada (termasuk demo user)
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
   * Mengambil daftar promo QRIS yang sedang aktif
   */
  static async getActiveQrisPromos(): Promise<QrisPromoItem[]> {
    const promos = await prisma.qrisPromo.findMany({
      where: {
        status_aktif: true,
        waktu_berlaku_selesai: { gte: new Date() },
      },
      orderBy: { nominal_potongan: "desc" },
    });

    return promos.map((p) => ({
      id: p.id,
      kodePromo: p.kode_promo,
      namaProvider: p.nama_provider,
      judulPromo: p.judul_promo,
      deskripsiSyarat: p.deskripsi_syarat,
      nominalPotongan: p.nominal_potongan,
      minimumTransaksi: p.minimum_transaksi,
      statusAktif: p.status_aktif,
      waktuBerlakuMulai: p.waktu_berlaku_mulai.toISOString(),
      waktuBerlakuSelesai: p.waktu_berlaku_selesai.toISOString(),
    }));
  }

  /**
   * Mengambil sumber dana pengguna (koneksi e-wallet + wallet internal U-LET)
   * Dilengkapi promo aktif yang dapat diterapkan per provider
   */
  static async getUserFundingSources(
    userId?: string
  ): Promise<QrisFundingSource[]> {
    const user = await this.resolveUser(userId);
    const activePromos = await this.getActiveQrisPromos();

    // 1. Ambil wallet internal U-LET
    let internalWallet = await prisma.uletInternalWallet.findUnique({
      where: { userId: user.id },
    });

    if (!internalWallet) {
      internalWallet = await prisma.uletInternalWallet.create({
        data: {
          userId: user.id,
          saldo_aktif: 1500000,
        },
      });
    }

    // 2. Ambil e-wallet terhubung
    const connections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: {
        provider: true,
      },
    });

    const sources: QrisFundingSource[] = [];

    // Tambah U-LET Wallet
    const uletPromo = activePromos.find(
      (p) =>
        p.namaProvider.toLowerCase().includes("u-let") ||
        p.namaProvider.toLowerCase().includes("ulet")
    );
    sources.push({
      id: "source-ulet-internal",
      providerCode: "ULET",
      providerName: "U-LET Saldo",
      accountNumber: "U-LET-" + user.id.slice(-4),
      balance: internalWallet.saldo_aktif,
      promoApplicable: uletPromo
        ? {
            id: uletPromo.id,
            kodePromo: uletPromo.kodePromo,
            judulPromo: uletPromo.judulPromo,
            nominalPotongan: uletPromo.nominalPotongan,
            minimumTransaksi: uletPromo.minimumTransaksi,
          }
        : null,
    });

    // Tambahkan koneksi yang ada di DB
    for (const conn of connections) {
      const pCode = conn.provider.kode_provider.toUpperCase();
      const pName = conn.provider.nama_provider;

      const promo = activePromos.find(
        (p) =>
          p.namaProvider.toUpperCase() === pCode ||
          p.namaProvider.toUpperCase() === pName.toUpperCase()
      );

      sources.push({
        id: conn.id,
        providerCode: pCode,
        providerName: pName,
        accountNumber: conn.nomor_akun_ewallet,
        balance: conn.saldo_terkini,
        promoApplicable: promo
          ? {
              id: promo.id,
              kodePromo: promo.kodePromo,
              judulPromo: promo.judulPromo,
              nominalPotongan: promo.nominalPotongan,
              minimumTransaksi: promo.minimumTransaksi,
            }
          : null,
      });
    }

    // Fallback demo sources jika koneksi di DB belum ada atau sedikit (< 2)
    const existingCodes = sources.map((s) => s.providerCode);
    const mockExtras: {
      code: string;
      name: string;
      phone: string;
      balance: number;
    }[] = [
      { code: "GOPAY", name: "GoPay", phone: "0812-9199-8087", balance: 450000 },
      { code: "DANA", name: "DANA", phone: "0812-9199-8087", balance: 320000 },
      { code: "OVO", name: "OVO", phone: "0812-9199-8087", balance: 180000 },
      { code: "SHOPEEPAY", name: "ShopeePay", phone: "0812-9199-8087", balance: 210000 },
    ];

    for (const mock of mockExtras) {
      if (!existingCodes.includes(mock.code)) {
        const promo = activePromos.find(
          (p) =>
            p.namaProvider.toUpperCase() === mock.code ||
            p.namaProvider.toUpperCase() === mock.name.toUpperCase()
        );
        sources.push({
          id: `demo-${mock.code.toLowerCase()}`,
          providerCode: mock.code,
          providerName: mock.name,
          accountNumber: mock.phone,
          balance: mock.balance,
          promoApplicable: promo
            ? {
                id: promo.id,
                kodePromo: promo.kodePromo,
                judulPromo: promo.judulPromo,
                nominalPotongan: promo.nominalPotongan,
                minimumTransaksi: promo.minimumTransaksi,
              }
            : null,
        });
      }
    }

    return sources;
  }

  /**
   * Logika Smart Recommendation Auto-Split:
   * 1. Evaluasi provider dengan promo terbaik yang mencukupi syarat minimum dan saldo
   * 2. Jika tidak ada promo, pilih provider dengan saldo tertinggi yang mencukupi
   * 3. Jika saldo per-wallet tidak cukup sendiri, split otomatis kombinasi wallet teratas
   */
  static calculateSmartSplit(
    totalTagihan: number,
    sources: QrisFundingSource[]
  ): {
    recommendedSourceId: string;
    allocations: Record<string, number>;
    promoApplied: {
      id: string;
      providerName: string;
      nominalPotongan: number;
    } | null;
    totalBayar: number;
    reason: string;
  } {
    // 1. Cari kandidat dengan promo yang memenuhi syarat dan saldo cukup
    let bestPromoSource: QrisFundingSource | null = null;
    let maxPromoDiscount = 0;

    for (const s of sources) {
      if (
        s.promoApplicable &&
        totalTagihan >= s.promoApplicable.minimumTransaksi
      ) {
        const tagihanSetelahDiskon =
          totalTagihan - s.promoApplicable.nominalPotongan;
        if (s.balance >= tagihanSetelahDiskon) {
          if (s.promoApplicable.nominalPotongan > maxPromoDiscount) {
            maxPromoDiscount = s.promoApplicable.nominalPotongan;
            bestPromoSource = s;
          }
        }
      }
    }

    if (bestPromoSource && bestPromoSource.promoApplicable) {
      const tagihanBersih =
        totalTagihan - bestPromoSource.promoApplicable.nominalPotongan;
      return {
        recommendedSourceId: bestPromoSource.id,
        allocations: {
          [bestPromoSource.id]: tagihanBersih,
        },
        promoApplied: {
          id: bestPromoSource.promoApplicable.id,
          providerName: bestPromoSource.providerName,
          nominalPotongan: bestPromoSource.promoApplicable.nominalPotongan,
        },
        totalBayar: tagihanBersih,
        reason: `Rekomendasi Cerdas: Promo ${bestPromoSource.promoApplicable.judulPromo} aktif dan saldo mencukupi penuh.`,
      };
    }

    // 2. Jika tidak ada promo yang berlaku, cari 1 wallet dengan saldo cukup tertinggi
    const singleSources = sources
      .filter((s) => s.balance >= totalTagihan)
      .sort((a, b) => b.balance - a.balance);

    if (singleSources.length > 0) {
      const topSource = singleSources[0];
      return {
        recommendedSourceId: topSource.id,
        allocations: {
          [topSource.id]: totalTagihan,
        },
        promoApplied: null,
        totalBayar: totalTagihan,
        reason: `Rekomendasi Cerdas: Saldo ${topSource.providerName} paling likuid dan mencukupi penuh tanpa biaya tambahan.`,
      };
    }

    // 3. Jika tidak ada yang cukup sendirian, lakukan auto-split dari saldo terbesar
    const sorted = [...sources].sort((a, b) => b.balance - a.balance);
    let remaining = totalTagihan;
    const splitAllocations: Record<string, number> = {};

    for (const s of sorted) {
      if (remaining <= 0) break;
      const take = Math.min(s.balance, remaining);
      if (take > 0) {
        splitAllocations[s.id] = take;
        remaining -= take;
      }
    }

    return {
      recommendedSourceId: sorted[0]?.id || sources[0]?.id,
      allocations: splitAllocations,
      promoApplied: null,
      totalBayar: totalTagihan,
      reason: `Rekomendasi Cerdas: Auto-Split antar e-wallet dengan likuiditas tertinggi untuk memenuhi tagihan.`,
    };
  }

  /**
   * Eksekusi Pembayaran QRIS (Atomic SNAP BI + Verifikasi PIN bcrypt)
   */
  static async executePayment(
    userId: string | undefined,
    input: ExecuteQrisPaymentInput
  ): Promise<QrisTransactionResult> {
    const user = await this.resolveUser(userId);

    // 1. Verifikasi PIN Keamanan dengan bcrypt
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(input.pin, user.pin_hash);
    }

    // Demo fallback for prototype verification
    if (!isPinValid && isDemoAccount(user) && input.pin === "123456") {
      isPinValid = true;
    }

    if (!isPinValid) {
      throw new Error(
        "PIN keamanan yang Anda masukkan salah. Silakan coba lagi."
      );
    }

    // 2. Cek apakah pengguna meminta simulasi Rollback untuk pengujian prototype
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
        modeAlokasi: failedTx.mode_alokasi as any,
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
      };
    }

    // 3. Eksekusi Pembayaran Sukses (Atomic Transaction)
    const kodeTransaksi =
      "ULET-" + Math.random().toString(36).substring(2, 8).toUpperCase();

    const result = await prisma.$transaction(async (tx) => {
      // Potong saldo riil jika terdaftar di database
      for (const alloc of input.allocations) {
        if (alloc.nominalAlokasi <= 0) continue;

        if (
          alloc.connectionId &&
          !alloc.connectionId.startsWith("demo-") &&
          alloc.connectionId !== "source-ulet-internal"
        ) {
          await tx.userEwalletConnection.update({
            where: { id: alloc.connectionId },
            data: {
              saldo_terkini: {
                decrement: alloc.nominalAlokasi,
              },
              waktu_sinkronisasi_terakhir: new Date(),
            },
          });
        } else if (alloc.connectionId === "source-ulet-internal") {
          await tx.uletInternalWallet.update({
            where: { userId: user.id },
            data: {
              saldo_aktif: {
                decrement: alloc.nominalAlokasi,
              },
              waktu_diperbarui: new Date(),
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
        },
      });

      // Catat alokasi per provider
      const createdAllocations = [];
      for (const a of input.allocations) {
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
            waktu_sinkronisasi_terakhir: new Date(),
          },
        });
      }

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
        modeAlokasi: qrisTx.mode_alokasi as any,
        allocations: createdAllocations.map((ca) => ({
          id: ca.id,
          providerName: ca.nama_provider,
          nominalAlokasi: ca.nominal_alokasi,
          nominalPotonganPromo: ca.nominal_potongan_promo,
          statusDebitProvider: ca.status_debit_provider,
          referensiSnapProvider: ca.referensi_snap_provider || "",
        })),
        waktuTransaksi: qrisTx.waktu_transaksi.toISOString(),
      };
    });

    return result;
  }
}
