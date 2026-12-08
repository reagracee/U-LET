import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensureWithdrawCatalogSeeded } from "@/db/seed-withdraw";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  refundFundingSourceInTx,
  resolveActiveUser,
  syncUserAggregatedBalance,
} from "@/lib/funding-sources.service";
import {
  cancelWithdrawSchema,
  confirmWithdrawDisbursementSchema,
  createWithdrawSchema,
  resolveExpiredWithdrawSchema,
} from "../schemas/withdraw.schema";
import {
  WithdrawActionResponse,
  WithdrawBootstrapData,
  WithdrawMethodCode,
  WithdrawMethodOption,
  WithdrawRefundStatus,
  WithdrawTransactionItem,
  WithdrawTransactionStatus,
} from "../types";
import { WITHDRAW_EXPIRY_MS } from "../utils/withdraw-helpers";

type WithdrawTxWithMethod = Prisma.WithdrawTransactionGetPayload<{
  include: { method: true };
}>;

function generateWithdrawReference(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-7);
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `WD-${stamp}-${rand}`;
}

function generateWithdrawCode(prefix: string): string {
  const tenDigits = String(
    Math.floor(1_000_000_000 + Math.random() * 9_000_000_000)
  );
  return `${prefix}${tenDigits}`;
}

function serializeMethod(
  row: Prisma.WithdrawMethodGetPayload<object>
): WithdrawMethodOption {
  return {
    id: row.id,
    code: row.kode_metode as WithdrawMethodCode,
    name: row.nama_metode,
    serviceType: row.jenis_layanan,
    codePrefix: row.kode_awalan,
    supportsBarcode: row.mendukung_barcode,
    minAmount: Math.round(row.batas_minimum),
    maxAmount: Math.round(row.batas_maksimum),
    adminFee: Math.round(row.biaya_admin),
  };
}

function serializeTransaction(row: WithdrawTxWithMethod): WithdrawTransactionItem {
  return {
    id: row.id,
    referenceNumber: row.kode_referensi,
    transactionCode: row.kode_transaksi_penarikan,
    barcodeData: row.data_barcode ?? null,
    methodId: row.withdrawMethodId,
    methodCode: row.method.kode_metode as WithdrawMethodCode,
    methodName: row.method.nama_metode,
    supportsBarcode: row.method.mendukung_barcode,
    amount: Math.round(row.nominal_penarikan),
    adminFee: Math.round(row.biaya_admin),
    totalHeld: Math.round(row.total_saldo_ditahan),
    status: row.status_transaksi as WithdrawTransactionStatus,
    refundStatus: row.status_refund as WithdrawRefundStatus,
    createdAt: row.waktu_dibuat.toISOString(),
    expiresAt: row.waktu_kadaluarsa.toISOString(),
    completedAt: row.waktu_dicairkan ? row.waktu_dicairkan.toISOString() : null,
  };
}

async function fetchRecentTransactions(
  userId: string
): Promise<WithdrawTransactionItem[]> {
  const rows = await prisma.withdrawTransaction.findMany({
    where: { userId },
    include: { method: true },
    orderBy: { waktu_dibuat: "desc" },
    take: 4,
  });
  return rows.map(serializeTransaction);
}

async function commitSuccessfulWithdrawEffectsInTx(
  tx: Prisma.TransactionClient,
  row: WithdrawTxWithMethod,
  now: Date
) {
  const title = `Withdraw ${row.method.nama_metode}`;
  await tx.dashboardRecentActivity.create({
    data: {
      userId: row.userId,
      jenis_transaksi: "WITHDRAW",
      metode_atau_tujuan: title,
      nominal: row.total_saldo_ditahan,
      arah_arus_dana: "OUT",
      transaction_id: row.kode_referensi,
    },
  });

  await syncExpenseToActiveBudgetsInTx(tx, {
    userId: row.userId,
    transactionRef: row.kode_referensi,
    title: `${title} (${row.kode_transaksi_penarikan})`,
    categoryName: "Lainnya",
    amount: row.total_saldo_ditahan,
    occurredAt: now,
    autoCategorized: true,
  });
}

async function settleExpiredTransactionsForUser(userId: string) {
  const now = new Date();
  const expiredPendings = await prisma.withdrawTransaction.findMany({
    where: {
      userId,
      status_transaksi: "PENDING",
      waktu_kadaluarsa: { lte: now },
    },
    select: { id: true },
  });

  if (expiredPendings.length === 0) return;

  for (const item of expiredPendings) {
    await prisma.$transaction(
      async (tx) => {
        const fresh = await tx.withdrawTransaction.findUnique({
          where: { id: item.id },
        });
        if (!fresh || fresh.status_transaksi !== "PENDING") return;

        if (fresh.dana_ditahan && fresh.status_refund !== "REFUNDED") {
          await refundFundingSourceInTx(
            tx,
            fresh.userId,
            "ulet",
            "U-LET",
            fresh.total_saldo_ditahan,
            now
          );
          await tx.withdrawRefundLog.create({
            data: {
              withdrawTransactionId: fresh.id,
              userId: fresh.userId,
              nominal_dikembalikan: fresh.total_saldo_ditahan,
              status_pengecekan_mitra: "UNUSED_CONFIRMED",
              status_eksekusi_refund: "SUCCESS",
              waktu_refund: now,
            },
          });
        }

        await tx.withdrawTransaction.update({
          where: { id: fresh.id },
          data: {
            status_transaksi: "EXPIRED",
            status_refund: "REFUNDED",
            dana_ditahan: false,
            waktu_dicairkan: now,
          },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );
  }

  await syncUserAggregatedBalance(userId);
}

export class WithdrawService {
  static async getBootstrapData(userId?: string): Promise<WithdrawBootstrapData> {
    await ensureWithdrawCatalogSeeded();
    const user = await resolveActiveUser(userId);

    // Otomatis refund kode PENDING yang sudah melewati masa berlaku 1 jam (BR-06)
    await settleExpiredTransactionsForUser(user.id);

    const [userProfile, unified, methods, recentTransactions] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { nama_lengkap: true },
      }),
      getUnifiedFundingSources(user.id),
      prisma.withdrawMethod.findMany({
        where: { status_aktif: true },
        orderBy: { urutan_tampil: "asc" },
      }),
      fetchRecentTransactions(user.id),
    ]);

    return {
      user: {
        id: unified.user.id,
        fullName: userProfile?.nama_lengkap || unified.user.nama || "Pengguna U-LET",
        isDemo: unified.isDemo,
      },
      mainBalance: Math.round(unified.internalWallet.saldo_aktif),
      methods: methods.map(serializeMethod),
      recentTransactions,
    };
  }

  static async createWithdraw(
    input: unknown,
    userId?: string
  ): Promise<WithdrawActionResponse> {
    await ensureWithdrawCatalogSeeded();
    const validated = createWithdrawSchema.parse(input);
    const { user, isDemo, internalWallet } = await getUnifiedFundingSources(userId);

    // 1. Verifikasi PIN 6-digit dengan bcrypt
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    if (!isPinValid && isDemo && validated.pin === "123456") {
      isPinValid = true;
    }
    if (!isPinValid) {
      throw new Error("PIN tidak sesuai. Silakan coba kembali.");
    }

    // 2. Validasi Metode Penarikan
    const method = await prisma.withdrawMethod.findUnique({
      where: { kode_metode: validated.methodCode },
    });
    if (!method || !method.status_aktif) {
      throw new Error("Metode penarikan tidak ditemukan atau sedang nonaktif.");
    }

    const minRequired = Math.max(
      method.batas_minimum,
      method.kode_metode === "ATM_BANK" ? 50000 : 20000
    );

    if (
      validated.amount < minRequired ||
      validated.amount > method.batas_maksimum
    ) {
      throw new Error(
        `Nominal penarikan untuk ${method.nama_metode} harus di antara Rp${minRequired.toLocaleString("id-ID")} dan Rp${method.batas_maksimum.toLocaleString("id-ID")}.`
      );
    }

    // 3. Validasi Kecukupan Saldo Utama U-LET (BR-01)
    const adminFee = Math.round(method.biaya_admin);
    const totalHeld = Math.round(validated.amount + adminFee);
    const mainBalance = Math.round(internalWallet.saldo_aktif);
    if (totalHeld > mainBalance) {
      throw new Error("Saldo Utama tidak mencukupi.");
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + WITHDRAW_EXPIRY_MS);
    const referenceNumber = generateWithdrawReference();
    const transactionCode = generateWithdrawCode(method.kode_awalan);
    const barcodeData = method.mendukung_barcode ? transactionCode : null;

    // 4A. Simulasi Gagal (tanpa menahan/memotong Saldo Utama)
    if (validated.simulateFailed) {
      const failedRow = await prisma.withdrawTransaction.create({
        data: {
          userId: user.id,
          withdrawMethodId: method.id,
          kode_referensi: referenceNumber,
          kode_transaksi_penarikan: transactionCode,
          data_barcode: barcodeData,
          nominal_penarikan: validated.amount,
          biaya_admin: adminFee,
          total_saldo_ditahan: totalHeld,
          terverifikasi_pin: true,
          dana_ditahan: false,
          status_transaksi: "FAILED",
          status_refund: "NOT_REQUIRED",
          waktu_dibuat: now,
          waktu_kadaluarsa: expiresAt,
          waktu_dicairkan: now,
        },
        include: { method: true },
      });

      const recentTransactions = await fetchRecentTransactions(user.id);
      return {
        mainBalance,
        transaction: serializeTransaction(failedRow),
        recentTransactions,
      };
    }

    // 4B. Penerbitan Kode & Barcode + Tahan Saldo Utama U-LET secara atomik (BR-03, BR-04, BR-05)
    const pendingRow = await prisma.$transaction(
      async (tx) => {
        await debitFundingSourceInTx(
          tx,
          user.id,
          "ulet",
          "U-LET",
          totalHeld,
          now
        );

        return tx.withdrawTransaction.create({
          data: {
            userId: user.id,
            withdrawMethodId: method.id,
            kode_referensi: referenceNumber,
            kode_transaksi_penarikan: transactionCode,
            data_barcode: barcodeData,
            nominal_penarikan: validated.amount,
            biaya_admin: adminFee,
            total_saldo_ditahan: totalHeld,
            terverifikasi_pin: true,
            dana_ditahan: true,
            status_transaksi: "PENDING",
            status_refund: "NOT_REQUIRED",
            waktu_dibuat: now,
            waktu_kadaluarsa: expiresAt,
          },
          include: { method: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    const updated = await getUnifiedFundingSources(user.id);
    const recentTransactions = await fetchRecentTransactions(user.id);

    return {
      mainBalance: Math.round(updated.internalWallet.saldo_aktif),
      transaction: serializeTransaction(pendingRow),
      recentTransactions,
    };
  }

  static async confirmDisbursement(
    input: unknown,
    userId?: string
  ): Promise<WithdrawActionResponse> {
    const validated = confirmWithdrawDisbursementSchema.parse(input);
    const user = await resolveActiveUser(userId);

    const existing = await prisma.withdrawTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { method: true },
    });
    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi Withdraw tidak ditemukan.");
    }

    const now = new Date();

    // Jika kode sudah melewati masa berlaku 1 jam, selesaikan sebagai kedaluwarsa (BR-06)
    if (
      existing.status_transaksi === "PENDING" &&
      existing.waktu_kadaluarsa <= now
    ) {
      return this.resolveExpired(
        {
          action: "resolve-expired",
          transactionId: existing.id,
          partnerProcessing: false,
          forceExpire: true,
        },
        user.id
      );
    }

    if (existing.status_transaksi !== "PENDING") {
      const unified = await getUnifiedFundingSources(user.id);
      const recentTransactions = await fetchRecentTransactions(user.id);
      return {
        mainBalance: Math.round(unified.internalWallet.saldo_aktif),
        transaction: serializeTransaction(existing),
        recentTransactions,
      };
    }

    const finalized = await prisma.$transaction(
      async (tx) => {
        const fresh = await tx.withdrawTransaction.findUnique({
          where: { id: existing.id },
          include: { method: true },
        });
        if (!fresh || fresh.status_transaksi !== "PENDING") {
          return fresh;
        }

        const updatedRow = await tx.withdrawTransaction.update({
          where: { id: fresh.id },
          data: {
            status_transaksi: "SUCCESS",
            status_refund: "NOT_REQUIRED",
            waktu_dicairkan: now,
          },
          include: { method: true },
        });

        await commitSuccessfulWithdrawEffectsInTx(tx, updatedRow, now);
        return updatedRow;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    const unified = await getUnifiedFundingSources(user.id);
    const recentTransactions = await fetchRecentTransactions(user.id);
    return {
      mainBalance: Math.round(unified.internalWallet.saldo_aktif),
      transaction: serializeTransaction(finalized || existing),
      recentTransactions,
    };
  }

  static async resolveExpired(
    input: unknown,
    userId?: string
  ): Promise<WithdrawActionResponse> {
    const validated = resolveExpiredWithdrawSchema.parse(input);
    const user = await resolveActiveUser(userId);

    const existing = await prisma.withdrawTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { method: true },
    });
    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi Withdraw tidak ditemukan.");
    }

    if (
      existing.status_transaksi !== "PENDING" &&
      existing.status_refund !== "PENDING_REFUND"
    ) {
      const unified = await getUnifiedFundingSources(user.id);
      const recentTransactions = await fetchRecentTransactions(user.id);
      return {
        mainBalance: Math.round(unified.internalWallet.saldo_aktif),
        transaction: serializeTransaction(existing),
        recentTransactions,
      };
    }

    const now = new Date();
    const resolved = await prisma.$transaction(
      async (tx) => {
        const fresh = await tx.withdrawTransaction.findUnique({
          where: { id: existing.id },
          include: { method: true },
        });
        if (!fresh) return existing;
        if (fresh.status_refund === "REFUNDED" || fresh.status_transaksi === "SUCCESS") {
          return fresh;
        }

        // BR-07: Jika sedang diproses mitra saat kedaluwarsa, konfirmasi sebagai SUCCESS tanpa refund
        if (validated.partnerProcessing) {
          const successRow = await tx.withdrawTransaction.update({
            where: { id: fresh.id },
            data: {
              status_transaksi: "SUCCESS",
              status_refund: "NOT_REQUIRED",
              waktu_dicairkan: now,
            },
            include: { method: true },
          });

          await tx.withdrawRefundLog.create({
            data: {
              withdrawTransactionId: fresh.id,
              userId: fresh.userId,
              nominal_dikembalikan: 0,
              status_pengecekan_mitra: "IN_PROGRESS",
              status_eksekusi_refund: "SKIPPED",
              waktu_refund: now,
            },
          });

          await commitSuccessfulWithdrawEffectsInTx(tx, successRow, now);
          return successRow;
        }

        // Pastikan kode belum dicairkan -> refund sekali ke Saldo Utama (BR-06, anti double-refund)
        if (fresh.dana_ditahan) {
          await refundFundingSourceInTx(
            tx,
            fresh.userId,
            "ulet",
            "U-LET",
            fresh.total_saldo_ditahan,
            now
          );

          await tx.withdrawRefundLog.create({
            data: {
              withdrawTransactionId: fresh.id,
              userId: fresh.userId,
              nominal_dikembalikan: fresh.total_saldo_ditahan,
              status_pengecekan_mitra: "UNUSED_CONFIRMED",
              status_eksekusi_refund: "SUCCESS",
              waktu_refund: now,
            },
          });
        }

        return tx.withdrawTransaction.update({
          where: { id: fresh.id },
          data: {
            status_transaksi: "EXPIRED",
            status_refund: "REFUNDED",
            dana_ditahan: false,
            waktu_kadaluarsa:
              validated.forceExpire && fresh.waktu_kadaluarsa > now
                ? now
                : fresh.waktu_kadaluarsa,
            waktu_dicairkan: now,
          },
          include: { method: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    const unified = await getUnifiedFundingSources(user.id);
    const recentTransactions = await fetchRecentTransactions(user.id);

    return {
      mainBalance: Math.round(unified.internalWallet.saldo_aktif),
      transaction: serializeTransaction(resolved),
      recentTransactions,
    };
  }

  static async cancelWithdraw(
    input: unknown,
    userId?: string
  ): Promise<WithdrawActionResponse> {
    const validated = cancelWithdrawSchema.parse(input);
    const user = await resolveActiveUser(userId);

    const existing = await prisma.withdrawTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { method: true },
    });
    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi Withdraw tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      const unified = await getUnifiedFundingSources(user.id);
      const recentTransactions = await fetchRecentTransactions(user.id);
      return {
        mainBalance: Math.round(unified.internalWallet.saldo_aktif),
        transaction: serializeTransaction(existing),
        recentTransactions,
      };
    }

    const now = new Date();
    const cancelled = await prisma.$transaction(
      async (tx) => {
        const fresh = await tx.withdrawTransaction.findUnique({
          where: { id: existing.id },
          include: { method: true },
        });
        if (!fresh || fresh.status_transaksi !== "PENDING") {
          return fresh || existing;
        }

        if (fresh.dana_ditahan && fresh.status_refund !== "REFUNDED") {
          await refundFundingSourceInTx(
            tx,
            fresh.userId,
            "ulet",
            "U-LET",
            fresh.total_saldo_ditahan,
            now
          );

          await tx.withdrawRefundLog.create({
            data: {
              withdrawTransactionId: fresh.id,
              userId: fresh.userId,
              nominal_dikembalikan: fresh.total_saldo_ditahan,
              status_pengecekan_mitra: "CANCELLED_BY_USER",
              status_eksekusi_refund: "SUCCESS",
              waktu_refund: now,
            },
          });
        }

        return tx.withdrawTransaction.update({
          where: { id: fresh.id },
          data: {
            status_transaksi: "CANCELLED",
            status_refund: "REFUNDED",
            dana_ditahan: false,
            waktu_dicairkan: now,
          },
          include: { method: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    const unified = await getUnifiedFundingSources(user.id);
    const recentTransactions = await fetchRecentTransactions(user.id);

    return {
      mainBalance: Math.round(unified.internalWallet.saldo_aktif),
      transaction: serializeTransaction(cancelled),
      recentTransactions,
    };
  }
}
