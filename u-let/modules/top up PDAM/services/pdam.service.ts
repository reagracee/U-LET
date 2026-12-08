import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensurePdamCatalogSeeded } from "@/db/seed-pdam";
import {
  isDemoAccount,
  maskAccountNumber,
  normalizeToPlus62,
} from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  refundFundingSourceInTx,
  resolveActiveUser,
  syncUserAggregatedBalance,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import {
  CheckPendingPdamInput,
  ExecutePdamPurchaseInput,
  InquiryPdamInput,
  checkPendingPdamSchema,
  executePdamPurchaseSchema,
  inquiryPdamSchema,
} from "../schemas/pdam.schema";
import {
  PdamBootstrapUser,
  PdamFundingSource,
  PdamInquiryResult,
  PdamProvinceOption,
  PdamRefundStatus,
  PdamTransactionReceipt,
  PdamTransactionStatus,
} from "../types";
import {
  extractLast10PhoneDigits,
  formatPhonePlus62Display,
} from "../utils/pdam-helpers";

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function generatePdamRef(): string {
  return (
    "PDAM-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}

function generateBillerRef(): string {
  return (
    "AIR" +
    Date.now().toString().slice(-8) +
    Math.floor(1000 + Math.random() * 9000)
  );
}

function refundMessageFor(
  status: PdamTransactionStatus,
  refundStatus: PdamRefundStatus
): string {
  if (status === "SUCCESS") {
    return "Tagihan air PDAM telah dilunasi.";
  }
  if (status === "PENDING") {
    return "Menunggu konfirmasi dari penyedia layanan PDAM.";
  }
  if (refundStatus === "REFUNDED") {
    return "Transaksi gagal diproses. Dana yang sempat terdebit telah dipulihkan melalui rekonsiliasi.";
  }
  return "Transaksi tidak berhasil diproses. Tidak ada saldo yang terpotong.";
}

type PdamTxWithCompany = Prisma.PdamTransactionGetPayload<{
  include: { company: true };
}>;

function serializeTransaction(tx: PdamTxWithCompany): PdamTransactionReceipt {
  const status = tx.status_transaksi as PdamTransactionStatus;
  const refundStatus = tx.status_rekonsiliasi_refund as PdamRefundStatus;
  return {
    id: tx.id,
    referenceNumber: tx.kode_referensi_transaksi,
    billerReference: tx.referensi_biller_pdam || null,
    status,
    refundStatus,
    refundMessage: refundMessageFor(status, refundStatus),
    transactionType: "PDAM",
    category: "Tagihan",
    customerName: tx.nama_pelanggan,
    customerId: tx.nomor_pelanggan,
    provinceName: tx.wilayah_provinsi,
    companyName: tx.company.nama_perusahaan,
    address: tx.alamat_pelanggan,
    tariffGroup: tx.golongan_tarif,
    period: tx.periode_tagihan,
    waterUsageM3: Math.round(tx.pemakaian_kubik),
    waterAmount: Math.round(tx.nominal_tagihan_pokok),
    penaltyAmount: Math.round(tx.nominal_denda),
    adminFee: Math.round(tx.biaya_admin),
    totalPayment: Math.round(tx.total_pembayaran),
    sourceId: tx.source_id,
    sourceName: tx.source_name,
    pendingChecks: tx.jumlah_pengecekan_pending || 0,
    transactionAt: new Date(tx.waktu_transaksi).toISOString(),
    completedAt: tx.waktu_selesai ? new Date(tx.waktu_selesai).toISOString() : null,
  };
}

export class PdamService {
  static async resolveUser(userId?: string) {
    return resolveActiveUser(userId);
  }

  static async getFundingSources(userId?: string): Promise<PdamFundingSource[]> {
    const { user, internalWallet, connections } = await getUnifiedFundingSources(userId);

    return [
      {
        id: "ulet",
        name: "U-LET",
        account: maskAccountNumber(user.nomor_hp || "+6281291998087"),
        balance: Math.round(internalWallet.saldo_aktif),
        logoCode: "ULET",
        connected: true,
      },
      ...connections.map((conn) => ({
        id: conn.id,
        name: conn.name,
        account: conn.account,
        balance: conn.balance,
        logoCode: conn.logoCode,
        connected: true,
      })),
    ];
  }

  /**
   * Ambil bootstrap data Pembayaran PDAM (user, 38 provinsi PDAM + alias, sumber dana)
   */
  static async getBootstrapData(userId?: string): Promise<{
    user: PdamBootstrapUser;
    provinces: PdamProvinceOption[];
    sources: PdamFundingSource[];
  }> {
    await ensurePdamCatalogSeeded();
    const user = await this.resolveUser(userId);
    const phoneRaw = normalizeToPlus62(user.nomor_hp || "+6281291998087");

    const [companies, sources] = await Promise.all([
      prisma.pdamCompany.findMany({
        where: { status_aktif: true },
        include: { aliases: true },
        orderBy: { urutan_tampil: "asc" },
      }),
      this.getFundingSources(user.id),
    ]);

    const provinces: PdamProvinceOption[] = companies.map((c) => ({
      id: c.id,
      code: c.kode_pdam_biller,
      companyName: c.nama_perusahaan,
      provinceName: c.provinsi,
      cityName: c.kabupaten_kota,
      adminFee: Math.round(c.biaya_admin),
      aliases: c.aliases.map((a) => a.alias),
    }));

    return {
      user: {
        id: user.id,
        name: user.nama || "Faza Aghniya Nafisah",
        phone: phoneRaw,
        phoneFormatted: formatPhonePlus62Display(phoneRaw),
        expectedCustomerId: extractLast10PhoneDigits(phoneRaw),
        isDemo: isDemoAccount(user),
      },
      provinces,
      sources,
    };
  }

  /**
   * Inquiry tagihan PDAM berdasarkan wilayah provinsi & 10 digit ID Pelanggan
   */
  static async inquireCustomerBill(
    input: InquiryPdamInput
  ): Promise<PdamInquiryResult> {
    await ensurePdamCatalogSeeded();
    const validated = inquiryPdamSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    const company = await prisma.pdamCompany.findUnique({
      where: { id: validated.pdamCompanyId },
    });
    if (!company || !company.status_aktif) {
      throw new Error("Wilayah layanan PDAM tidak ditemukan atau sedang tidak aktif.");
    }

    const expectedId = extractLast10PhoneDigits(user.nomor_hp || "+6281291998087");
    if (!expectedId || validated.customerId !== expectedId) {
      throw new Error(
        "ID Pelanggan tidak sesuai dengan 10 angka terakhir nomor HP terdaftar."
      );
    }

    const period = "November 2026";
    const existingPaid = await prisma.pdamTransaction.findFirst({
      where: {
        userId: user.id,
        pdamCompanyId: company.id,
        nomor_pelanggan: validated.customerId,
        periode_tagihan: period,
        status_transaksi: "SUCCESS",
      },
    });

    if (existingPaid) {
      throw new Error("Tagihan untuk ID Pelanggan ini sudah lunas.");
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: { nama_lengkap: true },
    });

    const customerName =
      profile?.nama_lengkap || user.nama || "Faza Aghniya Nafisah";
    const customerAddress = `Jl. Kemerdekaan No. 18, ${company.kabupaten_kota}, ${company.provinsi}`;
    const tariffGroup = "Rumah Tangga 3";
    const waterUsageM3 = 24;
    const waterAmount = 128500;
    const penaltyAmount = 5000;
    const adminFee = Math.round(company.biaya_admin || 2500);
    const totalAmount = waterAmount + penaltyAmount + adminFee;

    const savedInquiry = await prisma.pdamBillInquiry.create({
      data: {
        userId: user.id,
        pdamCompanyId: company.id,
        nomor_pelanggan: validated.customerId,
        nama_pelanggan: customerName,
        alamat_pelanggan: customerAddress,
        golongan_tarif: tariffGroup,
        periode_tagihan: period,
        pemakaian_kubik: waterUsageM3,
        nominal_tagihan_pokok: waterAmount,
        nominal_denda: penaltyAmount,
        biaya_admin: adminFee,
        total_tagihan: totalAmount,
        status_tagihan: "UNPAID",
      },
    });

    return {
      inquiryId: savedInquiry.id,
      pdamCompanyId: company.id,
      companyName: company.nama_perusahaan,
      provinceName: company.provinsi,
      customerId: savedInquiry.nomor_pelanggan,
      customerName: savedInquiry.nama_pelanggan,
      address: savedInquiry.alamat_pelanggan,
      tariffGroup: savedInquiry.golongan_tarif,
      period: savedInquiry.periode_tagihan,
      waterUsageM3: Math.round(savedInquiry.pemakaian_kubik),
      waterAmount: Math.round(savedInquiry.nominal_tagihan_pokok),
      penaltyAmount: Math.round(savedInquiry.nominal_denda),
      adminFee: Math.round(savedInquiry.biaya_admin),
      totalAmount: Math.round(savedInquiry.total_tagihan),
      status: "UNPAID",
    };
  }

  /**
   * Eksekusi pembayaran tagihan PDAM dengan verifikasi PIN bcrypt, sumber dana real, & Smart Budgeting sync
   */
  static async executePurchase(
    input: ExecutePdamPurchaseInput
  ): Promise<PdamTransactionReceipt> {
    await ensurePdamCatalogSeeded();
    const validated = executePdamPurchaseSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const isDemo = isDemoAccount(user);

    // 1. Verifikasi PIN Keamanan (bcrypt)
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

    // 2. Validasi Inquiry Tagihan PDAM
    const inquiry = await prisma.pdamBillInquiry.findUnique({
      where: { id: validated.inquiryId },
      include: { company: true },
    });
    if (!inquiry || inquiry.userId !== user.id) {
      throw new Error("Data rincian tagihan PDAM tidak ditemukan. Silakan cek tagihan ulang.");
    }
    if (inquiry.status_tagihan === "ALREADY_PAID") {
      throw new Error("Tagihan PDAM untuk inquiry ini sudah lunas.");
    }

    // 3. Validasi Sumber Dana & Kecukupan Saldo
    const sources = await this.getFundingSources(user.id);
    const selectedSource = sources.find(
      (s) => s.id.toLowerCase() === validated.sourceId.toLowerCase()
    );
    if (!selectedSource) {
      throw new Error("Sumber dana terpilih belum tertaut di akun Anda.");
    }

    const totalPayment = roundCurrency(inquiry.total_tagihan);
    if (selectedSource.balance < totalPayment) {
      throw new Error("Saldo pada sumber dana terpilih belum mencukupi.");
    }

    const reference = generatePdamRef();
    const now = new Date();

    const baseTxData = {
      userId: user.id,
      pdamCompanyId: inquiry.pdamCompanyId,
      inquiryId: inquiry.id,
      kode_referensi_transaksi: reference,
      source_id: selectedSource.id,
      source_name: selectedSource.name,
      nomor_pelanggan: inquiry.nomor_pelanggan,
      nama_pelanggan: inquiry.nama_pelanggan,
      wilayah_provinsi: inquiry.company.provinsi,
      alamat_pelanggan: inquiry.alamat_pelanggan,
      golongan_tarif: inquiry.golongan_tarif,
      periode_tagihan: inquiry.periode_tagihan,
      pemakaian_kubik: inquiry.pemakaian_kubik,
      nominal_tagihan_pokok: inquiry.nominal_tagihan_pokok,
      nominal_denda: inquiry.nominal_denda,
      biaya_admin: inquiry.biaya_admin,
      total_pembayaran: totalPayment,
      terverifikasi_pin: true,
      waktu_transaksi: now,
    };

    // 4A. Simulasi Gagal (+ auto-refund apabila saldo sempat terdebit)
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

          return tx.pdamTransaction.create({
            data: {
              ...baseTxData,
              status_transaksi: "FAILED",
              status_rekonsiliasi_refund: validated.simulateDebitedFailure
                ? "REFUNDED"
                : "NOT_REQUIRED",
              jumlah_pengecekan_pending: 0,
              waktu_selesai: now,
            },
            include: { company: true },
          });
        },
        { maxWait: 10000, timeout: 30000 }
      );

      return serializeTransaction(failedTx);
    }

    // 4B. Simulasi Pending (BR-04: belum memotong saldo hingga konfirmasi final)
    if (validated.simulatePending) {
      const pendingTx = await prisma.pdamTransaction.create({
        data: {
          ...baseTxData,
          status_transaksi: "PENDING",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
        },
        include: { company: true },
      });

      return serializeTransaction(pendingTx);
    }

    // 4C. Pembayaran Normal (SUCCESS)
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

        await tx.pdamBillInquiry.update({
          where: { id: inquiry.id },
          data: { status_tagihan: "ALREADY_PAID" },
        });

        const created = await tx.pdamTransaction.create({
          data: {
            ...baseTxData,
            status_transaksi: "SUCCESS",
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            referensi_biller_pdam: generateBillerRef(),
            jumlah_pengecekan_pending: 0,
            waktu_selesai: now,
          },
          include: { company: true },
        });

        const ledgerTitle = `PDAM ${inquiry.company.provinsi} · ${inquiry.periode_tagihan}`;
        await tx.dashboardRecentActivity.create({
          data: {
            userId: user.id,
            jenis_transaksi: "PPOB",
            metode_atau_tujuan: ledgerTitle,
            nominal: totalPayment,
            arah_arus_dana: "OUT",
            transaction_id: reference,
          },
        });

        await syncExpenseToActiveBudgetsInTx(tx, {
          userId: user.id,
          transactionRef: reference,
          title: `Tagihan ${ledgerTitle}`,
          categoryName: "Tagihan",
          amount: totalPayment,
          occurredAt: now,
          autoCategorized: true,
        });

        return created;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    return serializeTransaction(successTx);
  }

  /**
   * Perbarui status transaksi PENDING secara idempoten (BR-04: tidak memproses ulang jika sudah final)
   */
  static async refreshPendingStatus(
    input: CheckPendingPdamInput
  ): Promise<PdamTransactionReceipt> {
    const validated = checkPendingPdamSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    const existing = await prisma.pdamTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { company: true },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi PDAM tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      return serializeTransaction(existing);
    }

    const sources = await this.getFundingSources(user.id);
    const source = sources.find(
      (s) => s.id.toLowerCase() === existing.source_id.toLowerCase()
    );
    const totalPayment = roundCurrency(existing.total_pembayaran);
    const now = new Date();

    const completed = await prisma.$transaction(
      async (tx) => {
        const locked = await tx.pdamTransaction.updateMany({
          where: { id: existing.id, status_transaksi: "PENDING" },
          data: {
            status_transaksi: "SUCCESS",
            referensi_biller_pdam: generateBillerRef(),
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

          await tx.pdamBillInquiry.update({
            where: { id: existing.inquiryId },
            data: { status_tagihan: "ALREADY_PAID" },
          });

          const ledgerTitle = `PDAM ${existing.wilayah_provinsi} · ${existing.periode_tagihan}`;
          await tx.dashboardRecentActivity.create({
            data: {
              userId: user.id,
              jenis_transaksi: "PPOB",
              metode_atau_tujuan: ledgerTitle,
              nominal: totalPayment,
              arah_arus_dana: "OUT",
              transaction_id: existing.kode_referensi_transaksi,
            },
          });

          await syncExpenseToActiveBudgetsInTx(tx, {
            userId: user.id,
            transactionRef: existing.kode_referensi_transaksi,
            title: `Tagihan ${ledgerTitle}`,
            categoryName: "Tagihan",
            amount: totalPayment,
            occurredAt: now,
            autoCategorized: true,
          });
        }

        return tx.pdamTransaction.findUniqueOrThrow({
          where: { id: existing.id },
          include: { company: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    return serializeTransaction(completed);
  }
}
