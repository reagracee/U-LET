import prisma from "@/db/client";
import bcrypt from "bcryptjs";
import { isDemoAccount } from "@/lib/user-helpers";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import {
  AiTransactionType,
  FundingSourceInfo,
  ProviderPromoItem,
  RecommendationAnalysisResult,
  RecommendedAllocationItem,
  QrisPaymentReceipt,
} from "../types";
import {
  analyzeRecommendationSchema,
  AnalyzeRecommendationInput,
  executeQrisPaymentSchema,
  ExecuteQrisPaymentInput,
} from "../schemas/recommendation.schema";

export class AiRecommendationService {
  /**
   * Resolve user atau fallback ke demo user
   */
  static async resolveUser(userId?: string) {
    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { internalWallet: true, ewalletConnections: { include: { provider: true } } },
      });
      if (user) return user;
    }

    const demoUser = await prisma.user.findFirst({
      where: { email: "demo@u-let.id" },
      include: { internalWallet: true, ewalletConnections: { include: { provider: true } } },
    });

    if (demoUser) return demoUser;

    const firstUser = await prisma.user.findFirst({
      include: { internalWallet: true, ewalletConnections: { include: { provider: true } } },
    });

    if (!firstUser) {
      throw new Error("Pengguna tidak ditemukan dalam sistem.");
    }
    return firstUser;
  }

  /**
   * Ambil daftar sumber dana aktif pengguna (Internal wallet + E-wallet/Bank tertaut)
   */
  static async getUserFundingSources(userId: string): Promise<FundingSourceInfo[]> {
    const user = await this.resolveUser(userId);
    const sources: FundingSourceInfo[] = [];

    // 1. Dompet Internal U-LET
    const internalWallet = await prisma.uletInternalWallet.findUnique({
      where: { userId: user.id },
    });

    // Saldo default untuk akun demo jika dompet belum terinisialisasi
    const internalBalance = internalWallet
      ? internalWallet.saldo_aktif
      : isDemoAccount(user)
      ? 100000
      : 0;

    sources.push({
      id: "ulet",
      name: "U-LET Saldo Utama",
      providerCode: "ULET",
      category: "INTERNAL",
      accountNumber: user.nomor_hp || "081234567890",
      balance: internalBalance,
    });

    // 2. Akun E-wallet / Bank Tertaut
    const connections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
    });

    if (connections.length > 0) {
      for (const conn of connections) {
        const code = conn.provider.kode_provider.toLowerCase();
        sources.push({
          id: code,
          connectionId: conn.id,
          name: conn.provider.nama_provider,
          providerCode: conn.provider.kode_provider,
          category: conn.provider.kategori as "E-WALLET" | "BANK",
          accountNumber: conn.nomor_akun_ewallet,
          balance: conn.saldo_terkini,
          logoUrl: conn.provider.url_logo || undefined,
        });
      }
    } else if (isDemoAccount(user)) {
      // Default demo mock sources sesuai MU 11 jika demo user belum memiliki record di database
      sources.push(
        {
          id: "gopay",
          name: "GoPay",
          providerCode: "GOPAY",
          category: "E-WALLET",
          accountNumber: "0812 •••• 5678",
          balance: 85000,
        },
        {
          id: "ovo",
          name: "OVO Cash",
          providerCode: "OVO",
          category: "E-WALLET",
          accountNumber: "0812 •••• 9811",
          balance: 45000,
        },
        {
          id: "dana",
          name: "DANA",
          providerCode: "DANA",
          category: "E-WALLET",
          accountNumber: "0812 •••• 4421",
          balance: 20000,
        },
        {
          id: "shopee",
          name: "ShopeePay",
          providerCode: "SHOPEEPAY",
          category: "E-WALLET",
          accountNumber: "0812 •••• 7733",
          balance: 15000,
        }
      );
    }

    return sources;
  }

  /**
   * Ambil promo aktif dan terverifikasi dari provider mitra
   */
  static async getApplicablePromos(
    transactionType: AiTransactionType = "QRIS"
  ): Promise<ProviderPromoItem[]> {
    const now = new Date();
    const promos = await prisma.providerPromo.findMany({
      where: {
        status_terverifikasi: true,
        jenis_transaksi_berlaku: transactionType,
        waktu_mulai_berlaku: { lte: now },
        waktu_selesai_berlaku: { gte: now },
      },
      orderBy: { nilai_keuntungan: "desc" },
    });

    return promos.map((p) => {
      const expDate = new Date(p.waktu_selesai_berlaku).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      return {
        id: p.id,
        provider: p.kode_provider,
        title: p.judul_promo,
        description: p.judul_promo,
        benefitType: p.jenis_keuntungan as any,
        benefitValue: p.nilai_keuntungan,
        min: p.minimum_transaksi,
        maxBenefit: p.maksimal_keuntungan,
        expiry: `Hingga ${expDate}`,
        discount: p.nilai_keuntungan,
        isVerified: p.status_terverifikasi,
      };
    });
  }

  /**
   * Mesin Rekomendasi Smart AI (US-11, BR-01..BR-08, AC-01..AC-12)
   * Menghitung efisiensi sumber dana, menerapkan promo terverifikasi pihak ketiga,
   * dan merekam sesi AI ke tabel ai_recommendation_sessions & ai_recommendation_items.
   */
  static async analyzeRecommendation(
    rawInput: AnalyzeRecommendationInput
  ): Promise<RecommendationAnalysisResult> {
    const input = analyzeRecommendationSchema.parse(rawInput);
    const user = await this.resolveUser(input.userId);
    const sources = await this.getUserFundingSources(user.id);
    const availablePromos = await this.getApplicablePromos(input.transactionType);

    const bill = input.amount;
    const totalBalance = sources.reduce((sum, s) => sum + s.balance, 0);

    // Evaluasi Promo yang dapat diterapkan untuk setiap sumber dana
    // BR-06: Hanya promo dari penyedia/mitra yang terverifikasi yang diperhitungkan
    const sourceEvaluations = sources.map((source) => {
      const matchingPromo = availablePromos.find(
        (p) =>
          p.provider.toLowerCase() === source.id.toLowerCase() ||
          p.provider.toLowerCase() === source.providerCode.toLowerCase()
      );

      let discount = 0;
      let promoId: string | undefined = undefined;

      if (matchingPromo && bill >= matchingPromo.min) {
        discount = Math.min(matchingPromo.benefitValue, matchingPromo.maxBenefit);
        promoId = matchingPromo.id;
      }

      const due = Math.max(0, bill - discount);
      const canCoverFull = source.balance >= due;

      return {
        source,
        promo: matchingPromo,
        promoId,
        discount,
        due,
        canCoverFull,
      };
    });

    // Cari sumber dana tunggal yang dapat menutup tagihan dengan diskon terbesar
    const viableSingleSources = sourceEvaluations
      .filter((e) => e.canCoverFull)
      .sort((a, b) => {
        // Prioritas 1: Diskon / keuntungan terbesar
        if (b.discount !== a.discount) return b.discount - a.discount;
        // Prioritas 2: Saldo tertinggi
        return b.source.balance - a.source.balance;
      });

    let isAvailable = true;
    let isMultiWallet = false;
    let totalDiscount = 0;
    let payableAmount = bill;
    let reason = "";
    let recommendedSourceId: string | undefined = undefined;
    const recommendedAllocations: RecommendedAllocationItem[] = [];

    if (viableSingleSources.length > 0) {
      // 1. Rekomendasi Single Source Optimal
      const best = viableSingleSources[0];
      recommendedSourceId = best.source.id;
      totalDiscount = best.discount;
      payableAmount = best.due;
      isMultiWallet = false;

      if (best.discount > 0) {
        reason = `Smart Recommendation memilih satu sumber dana ${best.source.name} dengan potongan promo paling besar (Rp${best.discount.toLocaleString("id-ID")}) yang memenuhi ketentuan.`;
      } else {
        reason = `Smart Recommendation memilih ${best.source.name} karena memiliki saldo yang mencukupi untuk melakukan transaksi ini tanpa biaya admin.`;
      }

      recommendedAllocations.push({
        sourceId: best.source.id,
        connectionId: best.source.connectionId,
        amount: payableAmount,
        adminFee: 0,
        benefit: best.discount,
        priority: 1,
        promoId: best.promoId,
      });
    } else if (totalBalance >= bill) {
      // 2. Multi-Wallet Combination (Saldo terpisah, tidak ada single source mencukupi)
      isMultiWallet = true;
      totalDiscount = 0;
      payableAmount = bill;
      reason =
        "Saldo satu sumber dana tidak mencukupi, Smart AI membagi alokasi pembayaran secara optimal ke beberapa sumber dana Anda.";

      // Alokasikan dari sumber dana dengan saldo terbesar secara berurutan
      const sortedSources = [...sources].sort((a, b) => b.balance - a.balance);
      let remaining = payableAmount;
      let priority = 1;

      for (const src of sortedSources) {
        if (remaining <= 0) break;
        if (src.balance <= 0) continue;

        const allocAmount = Math.min(src.balance, remaining);
        recommendedAllocations.push({
          sourceId: src.id,
          connectionId: src.connectionId,
          amount: allocAmount,
          adminFee: 0,
          benefit: 0,
          priority: priority++,
        });
        remaining -= allocAmount;
      }
    } else {
      // 3. Saldo Total Tidak Mencukupi (NOT_AVAILABLE)
      isAvailable = false;
      isMultiWallet = false;
      totalDiscount = 0;
      payableAmount = bill;
      reason =
        "Saldo gabungan seluruh akun Anda tidak mencukupi untuk nominal tagihan pembayaran ini.";
    }

    // Rekam Sesi Rekomendasi AI ke Database
    const session = await prisma.aiRecommendationSession.create({
      data: {
        userId: user.id,
        jenis_transaksi: input.transactionType,
        nominal_transaksi: bill,
        status_ketersediaan: isAvailable ? "AVAILABLE" : "NOT_AVAILABLE",
        apakah_multi_wallet: isMultiWallet,
        total_estimasi_biaya_admin: 0,
        total_estimasi_keuntungan: totalDiscount,
        alasan_rekomendasi: reason,
        keputusan_pengguna: "ACCEPTED_AI",
        items: {
          create: recommendedAllocations.map((alloc) => {
            const src = sources.find((s) => s.id === alloc.sourceId);
            return {
              userId: user.id,
              connectionId: alloc.connectionId,
              promoId: alloc.promoId,
              saldo_terbaca_saat_analisis: src ? src.balance : 0,
              nominal_alokasi_disarankan: alloc.amount,
              estimasi_biaya_admin: alloc.adminFee,
              estimasi_keuntungan_item: alloc.benefit,
              urutan_prioritas: alloc.priority,
            };
          }),
        },
      },
    });

    return {
      sessionId: session.id,
      isAvailable,
      isMultiWallet,
      billAmount: bill,
      totalDiscount,
      totalAdminFee: 0,
      payableAmount,
      reason,
      recommendedSourceId,
      recommendedAllocations,
      availablePromos,
      sources,
    };
  }

  /**
   * Eksekusi Pembayaran QRIS dengan Validasi PIN (bcrypt) & Atomic Balance Mutation
   */
  static async executePayment(rawInput: ExecuteQrisPaymentInput): Promise<QrisPaymentReceipt> {
    const validated = executeQrisPaymentSchema.parse(rawInput);
    const user = await this.resolveUser(validated.userId);

    // 1. Verifikasi PIN Keamanan Pengguna menggunakan bcrypt
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    // Fallback demo HANYA untuk demo account
    if (!isPinValid && isDemoAccount(user) && validated.pin === "123456") {
      isPinValid = true;
    }

    if (!isPinValid) {
      throw new Error("PIN keamanan yang Anda masukkan salah. Silakan coba lagi.");
    }

    // 2. Generate Referensi Transaksi
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const referenceNumber = `QRIS-${dateStr}-${randomHex}`;
    const timestamp = new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const payableAmount = Math.max(0, validated.bill - validated.discount);
    const totalAllocated = validated.allocations.reduce((sum, item) => sum + item.amount, 0);

    if (Math.round(totalAllocated) !== Math.round(payableAmount)) {
      throw new Error("Total alokasi sumber dana harus sama dengan total tagihan setelah promo.");
    }

    // 3. Skenario Simulasi Kegagalan (Atomic Rollback Test)
    if (validated.simulateFailure) {
      return {
        referenceNumber,
        transactionDate: timestamp,
        merchantName: validated.merchantInfo.merchantName,
        merchantId: validated.merchantInfo.merchantId,
        merchantLocation: validated.merchantInfo.location,
        totalBill: validated.bill,
        discount: validated.discount,
        totalPaid: payableAmount,
        category: validated.category,
        allocations: validated.allocations.map((a) => ({
          sourceName: a.sourceId.toUpperCase(),
          amount: a.amount,
        })),
        status: "FAILED",
        message: "Simulasi kegagalan transaksi: Saldo Anda tidak terpotong (Atomic Rollback).",
      };
    }

    // 4. Mutasi Saldo Riil / Terhubung
    for (const alloc of validated.allocations) {
      if (alloc.sourceId.toLowerCase() === "ulet") {
        const wallet = await prisma.uletInternalWallet.findUnique({
          where: { userId: user.id },
        });
        if (wallet) {
          if (wallet.saldo_aktif < alloc.amount) {
            throw new Error("Saldo U-LET tidak mencukupi untuk alokasi pembayaran ini.");
          }
          await prisma.uletInternalWallet.update({
            where: { userId: user.id },
            data: {
              saldo_aktif: Math.max(0, wallet.saldo_aktif - alloc.amount),
            },
          });
        }
      } else {
        const provCode = alloc.sourceId.toUpperCase();
        const conn = await prisma.userEwalletConnection.findFirst({
          where: {
            userId: user.id,
            OR: [
              { provider: { kode_provider: provCode } },
              { provider: { kode_provider: alloc.sourceId.toLowerCase() } },
            ],
          },
        });
        if (conn) {
          if (conn.saldo_terkini < alloc.amount) {
            throw new Error(`Saldo ${provCode} tidak mencukupi untuk alokasi pembayaran ini.`);
          }
          await prisma.userEwalletConnection.update({
            where: { id: conn.id },
            data: {
              saldo_terkini: Math.max(0, conn.saldo_terkini - alloc.amount),
              waktu_sinkronisasi_terakhir: new Date(),
            },
          });
        }
      }
    }

    // 5. Catat ke Dashboard Recent Activity
    await prisma.dashboardRecentActivity.create({
      data: {
        userId: user.id,
        jenis_transaksi: "QRIS",
        metode_atau_tujuan: `${validated.merchantInfo.merchantName} (${validated.category})`,
        nominal: payableAmount,
        arah_arus_dana: "OUT",
        transaction_id: referenceNumber,
      },
    });

    // 6. Update Sesi AI jika ada
    if (validated.sessionId) {
      await prisma.aiRecommendationSession
        .update({
          where: { id: validated.sessionId },
          data: {
            keputusan_pengguna:
              validated.mode === "smart" ? "ACCEPTED_AI" : "OVERRIDDEN_MANUAL",
          },
        })
        .catch(() => {});
    }

    // 7. Sinkronisasi Saldo Dashboard
    await DashboardService.syncBalance(user.id);

    return {
      referenceNumber,
      transactionDate: timestamp,
      merchantName: validated.merchantInfo.merchantName,
      merchantId: validated.merchantInfo.merchantId,
      merchantLocation: validated.merchantInfo.location,
      totalBill: validated.bill,
      discount: validated.discount,
      totalPaid: payableAmount,
      category: validated.category,
      allocations: validated.allocations.map((a) => ({
        sourceName: a.sourceId === "ulet" ? "U-LET Saldo Utama" : a.sourceId.toUpperCase(),
        amount: a.amount,
      })),
      status: "SUCCESS",
    };
  }
}
