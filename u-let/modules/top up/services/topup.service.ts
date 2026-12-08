import prisma from "@/db/client";
import bcrypt from "bcryptjs";
import { isDemoAccount } from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  resolveActiveUser,
  syncUserAggregatedBalance,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import { topupExecutionSchema, TopupExecutionInput } from "../schemas/topup.schema";
import { TopupReceiptData, TopupSourceItem } from "../types";

export class TopupService {
  /**
   * Mengambil data dompet internal U-LET, saldo berjalan, dan daftar sumber dana eksternal tertaut
   */
  static async getTopupInfo(userId: string) {
    const { user, internalWallet, connections } = await getUnifiedFundingSources(userId);
    const userPhone = user.nomor_hp || "+62 812 9199 8087";

    // WF 10: U-LET TIDAK ditampilkan sebagai sumber dana pembayaran Top Up.
    const sources: TopupSourceItem[] = connections.map((conn) => ({
      id: conn.id,
      name: conn.name,
      balance: conn.balance,
      account: conn.account,
    }));

    // Pastikan metode pembayaran tersimpan di database
    const existingMethodsCount = await prisma.topupPaymentMethod.count();
    if (existingMethodsCount === 0) {
      await prisma.topupPaymentMethod.createMany({
        data: [
          {
            kode_metode: "INDOMARET",
            nama_metode: "Indomaret",
            kategori_metode: "REKOMENDASI_UTAMA",
            jenis_kanal: "RETAIL_OUTLET",
            batas_minimum: 10000,
            batas_maksimum: 5000000,
            biaya_admin: 2500,
            status_aktif: true,
          },
          {
            kode_metode: "ALFAMART",
            nama_metode: "Alfamart",
            kategori_metode: "REKOMENDASI_UTAMA",
            jenis_kanal: "RETAIL_OUTLET",
            batas_minimum: 10000,
            batas_maksimum: 5000000,
            biaya_admin: 2500,
            status_aktif: true,
          },
          {
            kode_metode: "VA_BCA",
            nama_metode: "Virtual Account BCA",
            kategori_metode: "REKOMENDASI_UTAMA",
            jenis_kanal: "BANK_TRANSFER",
            batas_minimum: 10000,
            batas_maksimum: 20000000,
            biaya_admin: 0,
            status_aktif: true,
          },
          {
            kode_metode: "CONNECTED_EWALLET",
            nama_metode: "Connected E-Wallet",
            kategori_metode: "METODE_ALTERNATIF",
            jenis_kanal: "CONNECTED_EWALLET",
            batas_minimum: 1000,
            batas_maksimum: 10000000,
            biaya_admin: 0,
            status_aktif: true,
          },
        ],
      });
    }

    return {
      internalWallet: {
        id: internalWallet.id,
        balance: Math.round(internalWallet.saldo_aktif),
        updatedAt: internalWallet.waktu_diperbarui,
      },
      userPhone,
      sources,
    };
  }

  /**
   * Eksekusi Top Up Saldo U-LET dengan verifikasi PIN, pemotongan sumber dana riil, & sinkronisasi saldo
   */
  static async executeTopup(input: TopupExecutionInput): Promise<{
    receipt: TopupReceiptData;
    newBalance: number;
  }> {
    const validated = topupExecutionSchema.parse(input);
    const user = await resolveActiveUser(validated.userId);
    const { connections } = await getUnifiedFundingSources(user.id);

    // Verifikasi PIN Keamanan via bcrypt
    const isDemo = isDemoAccount(user);
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    if (!isPinValid && isDemo && validated.pin === "123456") {
      isPinValid = true;
    }
    if (!isPinValid) {
      throw new Error("PIN keamanan yang Anda masukkan tidak sesuai. Silakan coba kembali.");
    }

    // Susun Rincian Sumber Dana dengan nama tampil yang rapi
    const sourceById = new Map(connections.map((c) => [c.id.toLowerCase(), c]));
    const fundingBreakdown =
      validated.mode === "single"
        ? [
            {
              sourceId: validated.singleSource || "external",
              name:
                sourceById.get((validated.singleSource || "").toLowerCase())?.name ||
                validated.singleSource ||
                "Sumber Dana Eksternal",
              amount: validated.amount,
            },
          ]
        : (validated.allocations || []).map((a) => ({
            sourceId: a.sourceId,
            name: sourceById.get(a.sourceId.toLowerCase())?.name || a.sourceName,
            amount: a.allocatedAmount,
          }));

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const referenceNumber = `TOPUP-${dateStr}-${randomHex}`;
    const uniqueTxCode = `TRX-${Date.now()}-${randomHex}`;

    // Simulasi Kegagalan (Rollback Atomik)
    if (validated.simulateFailure) {
      const failedTx = await prisma.topupTransaction.create({
        data: {
          userId: user.id,
          kode_transaksi_unik: uniqueTxCode,
          nominal_topup: validated.amount,
          biaya_admin: 0,
          total_pembayaran: validated.amount,
          status_transaksi: "FAILED",
          referensi_provider: referenceNumber,
          metode_pembayaran: validated.mode === "single" ? "SINGLE" : "MULTI_PAYMENT",
          rincian_sumber: JSON.stringify(fundingBreakdown),
          waktu_dibayar: null,
        },
      });

      const currentWallet = await prisma.uletInternalWallet.findUnique({
        where: { userId: user.id },
      });

      return {
        receipt: {
          success: false,
          transactionId: failedTx.id,
          referenceNumber,
          timestamp: now.toISOString(),
          amount: validated.amount,
          totalPaid: validated.amount,
          adminFee: 0,
          targetWallet: "U-LET",
          userPhone: user.nomor_hp || "+62 812 9199 8087",
          category: "Lainnya",
          notes: "-",
          mode: validated.mode,
          fundingBreakdown,
          statusText: "Tidak berhasil",
        },
        newBalance: Math.round(currentWallet?.saldo_aktif ?? 350000),
      };
    }

    // Transaksi Berhasil: debit setiap sumber eksternal + kredit dompet internal U-LET secara atomik
    const { updatedWallet, successTx } = await prisma.$transaction(
      async (tx) => {
        for (const item of fundingBreakdown) {
          if (item.sourceId.toLowerCase() === "ulet") {
            throw new Error("Dompet U-LET tidak dapat digunakan untuk Top Up U-LET.");
          }
          await debitFundingSourceInTx(
            tx,
            user.id,
            item.sourceId,
            item.name,
            item.amount,
            now
          );
        }

        const wallet = await tx.uletInternalWallet.upsert({
          where: { userId: user.id },
          update: {
            saldo_aktif: { increment: validated.amount },
            waktu_diperbarui: now,
          },
          create: {
            userId: user.id,
            saldo_aktif: (isDemo ? 350000 : 0) + validated.amount,
            waktu_diperbarui: now,
          },
        });

        const txRecord = await tx.topupTransaction.create({
          data: {
            userId: user.id,
            kode_transaksi_unik: uniqueTxCode,
            nominal_topup: validated.amount,
            biaya_admin: 0,
            total_pembayaran: validated.amount,
            status_transaksi: "SUCCESS",
            referensi_provider: referenceNumber,
            metode_pembayaran: validated.mode === "single" ? "SINGLE" : "MULTI_PAYMENT",
            rincian_sumber: JSON.stringify(fundingBreakdown),
            waktu_dibayar: now,
          },
        });

        await tx.dashboardRecentActivity.create({
          data: {
            userId: user.id,
            transaction_id: txRecord.id,
            jenis_transaksi: "TOP_UP",
            metode_atau_tujuan: "Top Up U-LET",
            nominal: validated.amount,
            arah_arus_dana: "IN",
            waktu_transaksi: now,
          },
        });

        await syncExpenseToActiveBudgetsInTx(tx, {
          userId: user.id,
          transactionRef: uniqueTxCode,
          title: `Top Up U-LET (${fundingBreakdown.map((f) => f.name).join(" + ")})`,
          categoryName: "Lainnya",
          amount: validated.amount,
          occurredAt: now,
          autoCategorized: true,
        });

        return { updatedWallet: wallet, successTx: txRecord };
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);

    return {
      receipt: {
        success: true,
        transactionId: successTx.id,
        referenceNumber,
        timestamp: now.toISOString(),
        amount: validated.amount,
        totalPaid: validated.amount,
        adminFee: 0,
        targetWallet: "U-LET",
        userPhone: user.nomor_hp || "+62 812 9199 8087",
        category: "Lainnya",
        notes: "-",
        mode: validated.mode,
        fundingBreakdown,
        statusText: "Top Up berhasil",
      },
      newBalance: Math.round(updatedWallet.saldo_aktif),
    };
  }
}
