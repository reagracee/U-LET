import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensureDataPackageCatalogSeeded } from "@/db/seed-paket-data";
import { isDemoAccount, normalizeToPlus62 } from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  refundFundingSourceInTx,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import { PulsaService } from "@/modules/top up pulsa/services/pulsa.service";
import {
  PulsaOperatorCode,
  PulsaRefundStatus,
  PulsaTransactionStatus,
} from "@/modules/top up pulsa/types";
import {
  detectOperatorByPhone,
  formatInternationalPhone,
} from "@/modules/top up pulsa/utils/phone";
import {
  CheckPendingDataPackageInput,
  ExecuteDataPackagePurchaseInput,
  checkPendingDataPackageSchema,
  executeDataPackagePurchaseSchema,
} from "../schemas/paket-data.schema";
import {
  DataPackageBootstrapUser,
  DataPackageFundingSource,
  DataPackageOperatorItem,
  DataPackageReceipt,
} from "../types";

function generateDataPackageRef(): string {
  return (
    "DATA-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}

function generateBillerSn(): string {
  return (
    "SND" +
    Date.now().toString().slice(-8) +
    Math.floor(1000 + Math.random() * 9000)
  );
}

function refundMessageFor(
  status: PulsaTransactionStatus,
  refundStatus: PulsaRefundStatus
): string {
  if (status === "SUCCESS") {
    return "Paket data berhasil dikirim ke nomor tujuan.";
  }
  if (status === "PENDING") {
    return "Menunggu konfirmasi dari operator. Perbarui status untuk memeriksa hasil transaksi.";
  }
  if (refundStatus === "REFUNDED") {
    return "Dana telah dikembalikan ke sumber dana.";
  }
  return "Saldo tidak terpotong.";
}

type DataPackageTxWithOperator = Prisma.DataPackageTransactionGetPayload<{
  include: { operator: true };
}>;

function serializeTransaction(tx: DataPackageTxWithOperator): DataPackageReceipt {
  const status = tx.status_transaksi as PulsaTransactionStatus;
  const refundStatus = tx.status_rekonsiliasi_refund as PulsaRefundStatus;
  return {
    id: tx.id,
    referenceNumber: tx.kode_referensi_transaksi,
    targetPhone: tx.nomor_hp_tujuan,
    operatorCode: tx.operator.kode_operator as PulsaOperatorCode,
    operatorName: tx.operator.nama_operator,
    category: "Tagihan",
    packageName: tx.nama_paket_dibeli,
    packageDetail: tx.rincian_paket_dibeli,
    quota: tx.kuota_dibeli,
    validityDays: tx.masa_berlaku_hari,
    hargaPaket: Math.round(tx.harga_paket),
    biayaAdmin: Math.round(tx.biaya_admin),
    totalPayment: Math.round(tx.total_pembayaran),
    sourceId: tx.source_id,
    sourceName: tx.source_name,
    status,
    refundStatus,
    refundMessage: refundMessageFor(status, refundStatus),
    serialNumber: tx.serial_number_biller || null,
    pendingChecks: tx.jumlah_pengecekan_pending || 0,
    transactionAt: new Date(tx.waktu_transaksi).toISOString(),
    completedAt: tx.waktu_selesai ? new Date(tx.waktu_selesai).toISOString() : null,
  };
}

export class DataPackageService {
  /**
   * Ambil bootstrap data Isi Ulang Paket Data (user, operator+katalog paket data, sumber dana)
   */
  static async getBootstrapData(userId?: string): Promise<{
    user: DataPackageBootstrapUser;
    operators: DataPackageOperatorItem[];
    sources: DataPackageFundingSource[];
  }> {
    await ensureDataPackageCatalogSeeded();
    const user = await PulsaService.resolveUser(userId);

    const [operatorsRaw, sources] = await Promise.all([
      prisma.cellularOperator.findMany({
        where: { status_aktif: true },
        include: {
          prefixes: { orderBy: { prefix: "asc" } },
          dataPackages: {
            where: { status_tersedia: true },
            orderBy: { harga_jual: "asc" },
          },
        },
        orderBy: { nama_operator: "asc" },
      }),
      PulsaService.getFundingSources(user.id),
    ]);

    const operators: DataPackageOperatorItem[] = operatorsRaw.map((op) => ({
      id: op.id,
      code: op.kode_operator as PulsaOperatorCode,
      name: op.nama_operator,
      logoUrl: op.url_logo_operator,
      prefixes: op.prefixes.map((p) => p.prefix),
      packages: op.dataPackages.map((pkg) => ({
        id: pkg.id,
        operatorId: pkg.operatorId,
        sku: pkg.kode_produk_biller,
        packageType: pkg.jenis_paket === "COMBO" ? "COMBO" : "INTERNET",
        name: pkg.nama_paket,
        quota: pkg.kuota_label,
        detail: pkg.rincian_kuota,
        validityDays: pkg.masa_berlaku_hari,
        hargaPaket: Math.round(pkg.harga_jual),
        biayaAdmin: Math.round(pkg.biaya_admin),
        totalPayment: Math.round(pkg.harga_jual + pkg.biaya_admin),
        available: pkg.status_tersedia,
      })),
    }));

    return {
      user: {
        id: user.id,
        name: user.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(user.nomor_hp || "+6281291998087"),
        isDemo: isDemoAccount(user),
      },
      operators,
      sources,
    };
  }

  private static async recordSuccessLedgersInTx(
    tx: Prisma.TransactionClient,
    userId: string,
    operatorName: string,
    packageName: string,
    totalPayment: number,
    reference: string,
    paidAt: Date
  ) {
    const title = `Paket Data ${operatorName} - ${packageName}`;
    await tx.dashboardRecentActivity.create({
      data: {
        userId,
        jenis_transaksi: "PPOB",
        metode_atau_tujuan: title,
        nominal: totalPayment,
        arah_arus_dana: "OUT",
        transaction_id: reference,
      },
    });

    await syncExpenseToActiveBudgetsInTx(tx, {
      userId,
      transactionRef: reference,
      title: `Paket Data ${operatorName}: ${packageName}`,
      categoryName: "Tagihan",
      amount: totalPayment,
      occurredAt: paidAt,
      autoCategorized: true,
    });
  }

  /**
   * Eksekusi pembelian Paket Data dengan Zod + verifikasi PIN bcrypt + handling SUCCESS/PENDING/FAILED(+Refund)
   */
  static async executePurchase(
    input: ExecuteDataPackagePurchaseInput
  ): Promise<DataPackageReceipt> {
    await ensureDataPackageCatalogSeeded();
    const validated = executeDataPackagePurchaseSchema.parse(input);
    const user = await PulsaService.resolveUser(validated.userId);
    const isDemo = isDemoAccount(user);

    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    if (!isPinValid && isDemo && validated.pin === "123456") {
      isPinValid = true;
    }
    if (!isPinValid) {
      throw new Error("PIN tidak sesuai. Silakan coba lagi.");
    }

    const detectedOpCode = detectOperatorByPhone(validated.targetPhone);
    if (detectedOpCode && detectedOpCode !== validated.operatorCode) {
      throw new Error("Nomor telepon tidak sesuai dengan operator seluler.");
    }

    const pkg = await prisma.dataPackageProduct.findUnique({
      where: { id: validated.productId },
      include: { operator: true },
    });

    if (
      !pkg ||
      !pkg.status_tersedia ||
      !pkg.operator.status_aktif ||
      pkg.operator.kode_operator !== validated.operatorCode
    ) {
      throw new Error("Paket data yang dipilih tidak tersedia.");
    }

    const totalPayment = Math.round(pkg.harga_jual + pkg.biaya_admin);
    const sources = await PulsaService.getFundingSources(user.id);
    const selectedSource = sources.find((s) => s.id === validated.sourceId);

    if (!selectedSource || selectedSource.balance < totalPayment) {
      throw new Error("Saldo sumber dana tidak mencukupi untuk transaksi ini.");
    }

    const userOwnNormalized = normalizeToPlus62(user.nomor_hp || "");
    const formattedTarget = formatInternationalPhone(validated.targetPhone);
    const targetPlus62 = normalizeToPlus62(validated.targetPhone);
    const isOwnNumber = userOwnNormalized === targetPlus62;
    const reference = generateDataPackageRef();
    const now = new Date();

    if (validated.simulateFailed) {
      const failedTx = await prisma.$transaction(
        async (tx) => {
          if (validated.simulateDebitedFailure) {
            await debitFundingSourceInTx(
              tx,
              user.id,
              selectedSource.id,
              selectedSource.name,
              totalPayment,
              now
            );
            await refundFundingSourceInTx(
              tx,
              user.id,
              selectedSource.id,
              selectedSource.name,
              totalPayment,
              now
            );
          }

          return tx.dataPackageTransaction.create({
            data: {
              userId: user.id,
              operatorId: pkg.operatorId,
              productId: pkg.id,
              kode_referensi_transaksi: reference,
              nomor_hp_tujuan: formattedTarget,
              apakah_nomor_sendiri: isOwnNumber,
              source_id: selectedSource.id,
              source_name: selectedSource.name,
              nama_paket_dibeli: pkg.nama_paket,
              rincian_paket_dibeli: pkg.rincian_kuota,
              kuota_dibeli: pkg.kuota_label,
              masa_berlaku_hari: pkg.masa_berlaku_hari,
              harga_paket: pkg.harga_jual,
              biaya_admin: pkg.biaya_admin,
              total_pembayaran: totalPayment,
              terverifikasi_pin: true,
              status_transaksi: "FAILED",
              status_rekonsiliasi_refund: validated.simulateDebitedFailure
                ? "REFUNDED"
                : "NOT_REQUIRED",
              jumlah_pengecekan_pending: 0,
              waktu_transaksi: now,
              waktu_selesai: now,
            },
            include: { operator: true },
          });
        },
        { maxWait: 10000, timeout: 30000 }
      );

      return serializeTransaction(failedTx);
    }

    if (validated.simulatePending) {
      const pendingTx = await prisma.dataPackageTransaction.create({
        data: {
          userId: user.id,
          operatorId: pkg.operatorId,
          productId: pkg.id,
          kode_referensi_transaksi: reference,
          nomor_hp_tujuan: formattedTarget,
          apakah_nomor_sendiri: isOwnNumber,
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nama_paket_dibeli: pkg.nama_paket,
          rincian_paket_dibeli: pkg.rincian_kuota,
          kuota_dibeli: pkg.kuota_label,
          masa_berlaku_hari: pkg.masa_berlaku_hari,
          harga_paket: pkg.harga_jual,
          biaya_admin: pkg.biaya_admin,
          total_pembayaran: totalPayment,
          terverifikasi_pin: true,
          status_transaksi: "PENDING",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
          waktu_transaksi: now,
        },
        include: { operator: true },
      });

      return serializeTransaction(pendingTx);
    }

    const successTx = await prisma.$transaction(
      async (tx) => {
        await debitFundingSourceInTx(
          tx,
          user.id,
          selectedSource.id,
          selectedSource.name,
          totalPayment,
          now
        );

        const created = await tx.dataPackageTransaction.create({
          data: {
            userId: user.id,
            operatorId: pkg.operatorId,
            productId: pkg.id,
            kode_referensi_transaksi: reference,
            nomor_hp_tujuan: formattedTarget,
            apakah_nomor_sendiri: isOwnNumber,
            source_id: selectedSource.id,
            source_name: selectedSource.name,
            nama_paket_dibeli: pkg.nama_paket,
            rincian_paket_dibeli: pkg.rincian_kuota,
            kuota_dibeli: pkg.kuota_label,
            masa_berlaku_hari: pkg.masa_berlaku_hari,
            harga_paket: pkg.harga_jual,
            biaya_admin: pkg.biaya_admin,
            total_pembayaran: totalPayment,
            terverifikasi_pin: true,
            status_transaksi: "SUCCESS",
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            serial_number_biller: generateBillerSn(),
            jumlah_pengecekan_pending: 0,
            waktu_transaksi: now,
            waktu_selesai: now,
          },
          include: { operator: true },
        });

        await this.recordSuccessLedgersInTx(
          tx,
          user.id,
          pkg.operator.nama_operator,
          pkg.nama_paket,
          totalPayment,
          reference,
          now
        );

        return created;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(successTx);
  }

  /**
   * Periksa status transaksi PENDING tanpa menimbulkan double-processing (BR-04)
   */
  static async refreshPendingStatus(
    input: CheckPendingDataPackageInput
  ): Promise<DataPackageReceipt> {
    const validated = checkPendingDataPackageSchema.parse(input);
    const user = await PulsaService.resolveUser(validated.userId);

    const existing = await prisma.dataPackageTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { operator: true },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi paket data tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      return serializeTransaction(existing);
    }

    const sources = await PulsaService.getFundingSources(user.id);
    const source = sources.find((s) => s.id === existing.source_id);
    const totalPayment = Math.round(existing.total_pembayaran);
    const now = new Date();

    const completed = await prisma.$transaction(
      async (tx) => {
        const locked = await tx.dataPackageTransaction.updateMany({
          where: { id: existing.id, status_transaksi: "PENDING" },
          data: {
            status_transaksi: "SUCCESS",
            serial_number_biller: generateBillerSn(),
            jumlah_pengecekan_pending: { increment: 1 },
            waktu_selesai: now,
          },
        });

        if (locked.count === 1) {
          if (!source || source.balance < totalPayment) {
            throw new Error("Saldo sumber dana tidak lagi mencukupi.");
          }
          await debitFundingSourceInTx(
            tx,
            user.id,
            source.id,
            source.name,
            totalPayment,
            now
          );
          await this.recordSuccessLedgersInTx(
            tx,
            user.id,
            existing.operator.nama_operator,
            existing.nama_paket_dibeli,
            totalPayment,
            existing.kode_referensi_transaksi,
            now
          );
        }

        return tx.dataPackageTransaction.findUniqueOrThrow({
          where: { id: existing.id },
          include: { operator: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(completed);
  }
}
