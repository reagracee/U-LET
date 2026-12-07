import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensurePlnCatalogSeeded } from "@/db/seed-pln";
import {
  isDemoAccount,
  maskAccountNumber,
  normalizeToPlus62,
} from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  refundFundingSourceInTx,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import {
  CheckPendingPlnInput,
  ExecutePlnPurchaseInput,
  InquiryPlnInput,
  checkPendingPlnSchema,
  executePlnPurchaseSchema,
  inquiryPlnSchema,
} from "../schemas/pln.schema";
import {
  PlnBootstrapUser,
  PlnCustomerInfo,
  PlnFundingSource,
  PlnInquiryResult,
  PlnNontaglisExample,
  PlnRefundStatus,
  PlnServiceType,
  PlnTokenProductItem,
  PlnTransactionReceipt,
  PlnTransactionStatus,
} from "../types";
import {
  calculateEstimatedKwh,
  formatPlnRupiah,
  generateStroomToken,
  getPlnServiceLabel,
} from "../utils/pln-helpers";

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function generatePlnRef(): string {
  return (
    "PLN-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}

function generateBillerRef(): string {
  return (
    "BPLN" +
    Date.now().toString().slice(-8) +
    Math.floor(1000 + Math.random() * 9000)
  );
}

function statusMessageFor(
  status: PlnTransactionStatus,
  refundStatus: PlnRefundStatus
): string {
  if (status === "SUCCESS") {
    return "Pembayaran layanan PLN berhasil diproses.";
  }
  if (status === "PENDING") {
    return "Menunggu konfirmasi dari penyedia layanan PLN.";
  }
  if (refundStatus === "REFUNDED") {
    return "Transaksi tidak berhasil diproses. Dana telah dikembalikan ke sumber dana.";
  }
  return "Transaksi tidak berhasil diproses. Silakan coba kembali.";
}

type PlnTxWithRelations = Prisma.PlnTransactionGetPayload<{
  include: { inquiry: { include: { customer: true } } };
}>;

function serializeTransaction(tx: PlnTxWithRelations): PlnTransactionReceipt {
  const status = tx.status_transaksi as PlnTransactionStatus;
  const refundStatus = tx.status_rekonsiliasi_refund as PlnRefundStatus;
  const serviceType = tx.jenis_layanan_pln as PlnServiceType;
  const idpel = tx.inquiry?.customer?.idpel || tx.nomor_pelanggan_atau_meter;
  const meterNumber =
    tx.nomor_meter || tx.inquiry?.customer?.nomor_meter || tx.nomor_pelanggan_atau_meter;

  return {
    id: tx.id,
    referenceNumber: tx.kode_referensi_transaksi,
    billerReference: tx.referensi_biller_pln || null,
    serviceType,
    serviceLabel: getPlnServiceLabel(serviceType),
    category: "Tagihan",
    customerName: tx.nama_pelanggan,
    idpel,
    meterNumber,
    tariffLabel: tx.tarif_dan_daya,
    periodeTagihan: tx.periode_tagihan || null,
    pemakaianKwh: tx.pemakaian_kwh ?? null,
    registrationNumber: tx.nomor_registrasi || null,
    nontaglisServiceLabel: tx.jenis_layanan_nontaglis || null,
    nontaglisServiceDetail: tx.rincian_layanan_nontaglis || null,
    nominalPokok: roundCurrency(tx.nominal_pokok),
    biayaAdmin: roundCurrency(tx.biaya_admin),
    totalPayment: roundCurrency(tx.total_pembayaran),
    kwhReceived: tx.jumlah_kwh_didapat ?? null,
    stroomToken: tx.nomor_token_stroom || null,
    sourceId: tx.source_id,
    sourceName: tx.source_name,
    status,
    refundStatus,
    statusMessage: statusMessageFor(status, refundStatus),
    pendingChecks: tx.jumlah_pengecekan_pending || 0,
    transactionAt: new Date(tx.waktu_transaksi).toISOString(),
    completedAt: tx.waktu_selesai
      ? new Date(tx.waktu_selesai).toISOString()
      : null,
  };
}

function serializeCustomerInfo(
  customer: Prisma.PlnCustomerGetPayload<{ include: { tariff: true } }>
): PlnCustomerInfo {
  const formattedVa = new Intl.NumberFormat("id-ID").format(
    customer.tariff.daya_va
  );
  return {
    id: customer.id,
    idpel: customer.idpel,
    meterNumber: customer.nomor_meter,
    name: customer.nama_pelanggan,
    tariffCode: customer.tariff.kode_tarif,
    tariffGroup: customer.tariff.golongan_tarif,
    dayaVa: customer.tariff.daya_va,
    tariffLabel: customer.tariff.label_tarif,
    shortTariffLabel: `${customer.tariff.golongan_tarif} · ${formattedVa} VA`,
    ratePerKwh: customer.tariff.tarif_per_kwh,
    ppjRate: customer.tariff.persen_ppj,
    ppnRate: customer.tariff.persen_ppn,
  };
}

export class PlnService {
  /**
   * Resolve user aktif dari userId atau fallback ke demo account
   */
  static async resolveUser(userId?: string) {
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) return user;
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
      },
    });

    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { waktu_daftar: "desc" } });
    }

    if (!user) {
      const defaultPinHash = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Demo User",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: defaultPinHash,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Ambil sumber dana tunggal (U-LET + E-Wallet terhubung)
   */
  static async getFundingSources(userId: string): Promise<PlnFundingSource[]> {
    const user = await this.resolveUser(userId);
    const { internalWallet, connections } = await getUnifiedFundingSources(user.id);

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
   * Ambil bootstrap data Top Up PLN (user, produk token, contoh Non-Taglis, sumber dana)
   */
  static async getBootstrapData(userId?: string): Promise<{
    user: PlnBootstrapUser;
    tokenProducts: PlnTokenProductItem[];
    nontaglisExamples: PlnNontaglisExample[];
    sources: PlnFundingSource[];
  }> {
    await ensurePlnCatalogSeeded();
    const user = await this.resolveUser(userId);

    const [productsRaw, nontaglisRaw, sources] = await Promise.all([
      prisma.plnTokenProduct.findMany({
        where: { status_tersedia: true },
        orderBy: { sort_order: "asc" },
      }),
      prisma.plnNontaglisService.findMany({
        orderBy: { nomor_registrasi: "asc" },
        select: {
          nomor_registrasi: true,
          jenis_transaksi_nontaglis: true,
        },
      }),
      this.getFundingSources(user.id),
    ]);

    const tokenProducts: PlnTokenProductItem[] = productsRaw.map((p) => ({
      id: p.id,
      sku: p.kode_produk_biller,
      nominal: Math.round(p.nominal_token),
      hargaJual: Math.round(p.harga_jual),
      biayaAdmin: Math.round(p.biaya_admin),
      totalBayar: Math.round(p.harga_jual + p.biaya_admin),
    }));

    const nontaglisExamples: PlnNontaglisExample[] = nontaglisRaw.map((n) => ({
      registrationNumber: n.nomor_registrasi,
      label: n.jenis_transaksi_nontaglis,
    }));

    return {
      user: {
        id: user.id,
        name: user.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(user.nomor_hp || "+6281291998087"),
        isDemo: isDemoAccount(user),
      },
      tokenProducts,
      nontaglisExamples,
      sources,
    };
  }

  /**
   * Inquiry pelanggan / tagihan PLN (Token Prabayar, Pascabayar, Non-Taglis) dan simpan ke pln_inquiries
   */
  static async performInquiry(input: InquiryPlnInput): Promise<PlnInquiryResult> {
    await ensurePlnCatalogSeeded();
    const validated = inquiryPlnSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const identifier = validated.identifier.trim().toUpperCase();

    if (validated.serviceType === "TOKEN") {
      const customer = await prisma.plnCustomer.findFirst({
        where: {
          status_aktif: true,
          OR: [{ idpel: identifier }, { nomor_meter: identifier }],
        },
        include: { tariff: true },
      });

      if (!customer) {
        throw new Error(
          "Nomor pelanggan tidak dikenali. Periksa kembali nomor yang dimasukkan."
        );
      }

      const inquiry = await prisma.plnInquiry.create({
        data: {
          userId: user.id,
          customerId: customer.id,
          jenis_layanan_pln: "TOKEN",
          nomor_pelanggan_atau_meter: identifier,
          nama_pelanggan: customer.nama_pelanggan,
          tarif_dan_daya: customer.tariff.label_tarif,
          nominal_tagihan_pokok: 0,
          biaya_admin: 2500,
          total_tagihan: 2500,
          status_tagihan: "UNPAID",
        },
      });

      return {
        inquiryId: inquiry.id,
        serviceType: "TOKEN",
        identifier,
        customer: serializeCustomerInfo(customer),
      };
    }

    if (validated.serviceType === "POSTPAID") {
      const customer = await prisma.plnCustomer.findFirst({
        where: {
          status_aktif: true,
          idpel: identifier,
        },
        include: {
          tariff: true,
          postpaidBills: {
            orderBy: { periode_tagihan: "desc" },
          },
        },
      });

      if (!customer) {
        throw new Error(
          "Nomor pelanggan tidak dikenali. Periksa kembali nomor yang dimasukkan."
        );
      }

      const unpaidBill = customer.postpaidBills.find(
        (b) => b.status_tagihan === "UNPAID"
      );

      if (!unpaidBill) {
        throw new Error("Tagihan listrik untuk IDPEL ini sudah lunas.");
      }

      const totalBill = roundCurrency(unpaidBill.nominal_tagihan_pokok);
      const inquiry = await prisma.plnInquiry.create({
        data: {
          userId: user.id,
          customerId: customer.id,
          postpaidBillId: unpaidBill.id,
          jenis_layanan_pln: "POSTPAID",
          nomor_pelanggan_atau_meter: identifier,
          nama_pelanggan: customer.nama_pelanggan,
          tarif_dan_daya: customer.tariff.label_tarif,
          periode_tagihan: unpaidBill.periode_tagihan,
          nominal_tagihan_pokok: totalBill,
          biaya_admin: unpaidBill.biaya_admin,
          total_tagihan: roundCurrency(totalBill + unpaidBill.biaya_admin),
          status_tagihan: "UNPAID",
        },
      });

      return {
        inquiryId: inquiry.id,
        serviceType: "POSTPAID",
        identifier,
        customer: serializeCustomerInfo(customer),
        postpaidBill: {
          id: unpaidBill.id,
          period: unpaidBill.periode_tagihan,
          usageKwh: unpaidBill.pemakaian_kwh,
          ptl: roundCurrency(unpaidBill.ptl_pokok),
          ppj: roundCurrency(unpaidBill.ppj_pbjt_tl),
          ppn: roundCurrency(unpaidBill.ppn),
          totalBill,
          adminFee: Math.round(unpaidBill.biaya_admin),
          status: "UNPAID",
        },
      };
    }

    // NON_TAGLIS
    const service = await prisma.plnNontaglisService.findUnique({
      where: { nomor_registrasi: identifier },
      include: {
        customer: {
          include: { tariff: true },
        },
      },
    });

    if (!service) {
      throw new Error(
        "Nomor registrasi tidak dikenali. Periksa kembali nomor yang dimasukkan."
      );
    }

    const serviceAmount = roundCurrency(service.nominal_biaya_layanan);
    const inquiry = await prisma.plnInquiry.create({
      data: {
        userId: user.id,
        customerId: service.customerId,
        nontaglisServiceId: service.id,
        jenis_layanan_pln: "NON_TAGLIS",
        nomor_pelanggan_atau_meter: service.nomor_registrasi,
        nama_pelanggan: service.customer.nama_pelanggan,
        tarif_dan_daya: service.customer.tariff.label_tarif,
        jenis_transaksi_nontaglis: service.jenis_transaksi_nontaglis,
        nominal_tagihan_pokok: serviceAmount,
        biaya_admin: service.biaya_admin,
        total_tagihan: roundCurrency(serviceAmount + service.biaya_admin),
        status_tagihan: service.status_tagihan,
      },
    });

    return {
      inquiryId: inquiry.id,
      serviceType: "NON_TAGLIS",
      identifier: service.nomor_registrasi,
      customer: serializeCustomerInfo(service.customer),
      nontaglis: {
        id: service.id,
        registrationNumber: service.nomor_registrasi,
        serviceLabel: service.jenis_transaksi_nontaglis,
        serviceDetail: service.rincian_layanan,
        registrationDetail: service.detail_registrasi,
        serviceAmount,
        adminFee: Math.round(service.biaya_admin),
        status: service.status_tagihan as "UNPAID" | "ALREADY_PAID",
      },
    };
  }

  private static async recordPlnSuccessLedgersInTx(
    tx: Prisma.TransactionClient,
    userId: string,
    serviceType: PlnServiceType,
    customerName: string,
    nominalPokok: number,
    totalPayment: number,
    reference: string,
    paidAt: Date
  ) {
    const labelPrefix = getPlnServiceLabel(serviceType);
    const activityDesc =
      serviceType === "TOKEN"
        ? `${labelPrefix} ${formatPlnRupiah(nominalPokok)} · ${customerName}`
        : `${labelPrefix} · ${customerName}`;

    await tx.dashboardRecentActivity.create({
      data: {
        userId,
        jenis_transaksi: "PPOB",
        metode_atau_tujuan: activityDesc,
        nominal: totalPayment,
        arah_arus_dana: "OUT",
        transaction_id: reference,
      },
    });

    await syncExpenseToActiveBudgetsInTx(tx, {
      userId,
      transactionRef: reference,
      title: activityDesc,
      categoryName: "Tagihan",
      amount: totalPayment,
      occurredAt: paidAt,
      autoCategorized: true,
    });
  }

  /**
   * Eksekusi pembayaran PLN (Token, Pascabayar, Non-Taglis) dengan Zod + bcrypt PIN verification
   */
  static async executePurchase(
    input: ExecutePlnPurchaseInput
  ): Promise<PlnTransactionReceipt> {
    await ensurePlnCatalogSeeded();
    const validated = executePlnPurchaseSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const isDemo = isDemoAccount(user);

    // 1. Verifikasi PIN dengan bcrypt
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

    // 2. Ambil data inquiry pelanggan
    const inquiry = await prisma.plnInquiry.findUnique({
      where: { id: validated.inquiryId },
      include: {
        customer: { include: { tariff: true } },
        postpaidBill: true,
        nontaglisService: true,
      },
    });

    if (
      !inquiry ||
      inquiry.userId !== user.id ||
      inquiry.jenis_layanan_pln !== validated.serviceType
    ) {
      throw new Error("Data inquiry PLN tidak ditemukan atau sudah tidak berlaku.");
    }

    let nominalPokok = 0;
    let biayaAdmin = 2500;
    let totalPayment = 0;
    let estimasiKwh: number | null = null;
    let tokenProductId: string | null = null;

    if (validated.serviceType === "TOKEN") {
      const tokenProduct = await prisma.plnTokenProduct.findUnique({
        where: { id: validated.tokenProductId! },
      });
      if (!tokenProduct || !tokenProduct.status_tersedia) {
        throw new Error("Nominal token listrik tidak tersedia.");
      }
      if (!inquiry.customer) {
        throw new Error("Data pelanggan PLN tidak valid.");
      }
      nominalPokok = roundCurrency(tokenProduct.harga_jual);
      biayaAdmin = Math.round(tokenProduct.biaya_admin);
      totalPayment = roundCurrency(nominalPokok + biayaAdmin);
      estimasiKwh = calculateEstimatedKwh(
        nominalPokok,
        inquiry.customer.tariff.tarif_per_kwh,
        inquiry.customer.tariff.persen_ppj,
        inquiry.customer.tariff.persen_ppn
      );
      tokenProductId = tokenProduct.id;
    } else if (validated.serviceType === "POSTPAID") {
      if (!inquiry.postpaidBill) {
        throw new Error("Data tagihan pascabayar tidak ditemukan.");
      }
      if (inquiry.postpaidBill.status_tagihan === "ALREADY_PAID") {
        throw new Error("Tagihan listrik untuk pelanggan ini sudah lunas.");
      }
      nominalPokok = roundCurrency(inquiry.postpaidBill.nominal_tagihan_pokok);
      biayaAdmin = Math.round(inquiry.postpaidBill.biaya_admin);
      totalPayment = roundCurrency(nominalPokok + biayaAdmin);
    } else {
      if (!inquiry.nontaglisService) {
        throw new Error("Data layanan Non-Taglis tidak ditemukan.");
      }
      nominalPokok = roundCurrency(
        inquiry.nontaglisService.nominal_biaya_layanan
      );
      biayaAdmin = Math.round(inquiry.nontaglisService.biaya_admin);
      totalPayment = roundCurrency(nominalPokok + biayaAdmin);
    }

    // 3. Cek ketersediaan & saldo satu sumber dana
    const sources = await this.getFundingSources(user.id);
    const selectedSource = sources.find((s) => s.id === validated.sourceId);
    if (!selectedSource || selectedSource.balance < totalPayment) {
      throw new Error("Saldo sumber dana tidak mencukupi untuk transaksi ini.");
    }

    const reference = generatePlnRef();
    const now = new Date();
    const commonData = {
      userId: user.id,
      inquiryId: inquiry.id,
      tokenProductId,
      kode_referensi_transaksi: reference,
      jenis_layanan_pln: validated.serviceType,
      nomor_pelanggan_atau_meter:
        inquiry.customer?.idpel || inquiry.nomor_pelanggan_atau_meter,
      nomor_meter: inquiry.customer?.nomor_meter || null,
      nama_pelanggan: inquiry.nama_pelanggan,
      tarif_dan_daya: inquiry.tarif_dan_daya,
      periode_tagihan: inquiry.postpaidBill?.periode_tagihan || null,
      pemakaian_kwh: inquiry.postpaidBill?.pemakaian_kwh ?? null,
      nomor_registrasi: inquiry.nontaglisService?.nomor_registrasi || null,
      jenis_layanan_nontaglis:
        inquiry.nontaglisService?.jenis_transaksi_nontaglis || null,
      rincian_layanan_nontaglis:
        inquiry.nontaglisService?.rincian_layanan || null,
      jumlah_kwh_didapat: estimasiKwh,
      source_id: selectedSource.id,
      source_name: selectedSource.name,
      nominal_pokok: nominalPokok,
      biaya_admin: biayaAdmin,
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

          return tx.plnTransaction.create({
            data: {
              ...commonData,
              status_transaksi: "FAILED",
              status_rekonsiliasi_refund: validated.simulateDebitedFailure
                ? "REFUNDED"
                : "NOT_REQUIRED",
              jumlah_pengecekan_pending: 0,
              waktu_selesai: now,
            },
            include: { inquiry: { include: { customer: true } } },
          });
        },
        { maxWait: 10000, timeout: 30000 }
      );

      return serializeTransaction(failedTx);
    }

    // 4B. Simulasi Pending
    if (validated.simulatePending) {
      const pendingTx = await prisma.plnTransaction.create({
        data: {
          ...commonData,
          status_transaksi: "PENDING",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
        },
        include: { inquiry: { include: { customer: true } } },
      });

      return serializeTransaction(pendingTx);
    }

    // 4C. Transaksi Normal (SUCCESS)
    const stroomToken =
      validated.serviceType === "TOKEN" ? generateStroomToken() : null;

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

        if (validated.serviceType === "POSTPAID" && inquiry.postpaidBillId) {
          await tx.plnPostpaidBill.update({
            where: { id: inquiry.postpaidBillId },
            data: { status_tagihan: "ALREADY_PAID" },
          });
        }

        const created = await tx.plnTransaction.create({
          data: {
            ...commonData,
            nomor_token_stroom: stroomToken,
            status_transaksi: "SUCCESS",
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            referensi_biller_pln: generateBillerRef(),
            jumlah_pengecekan_pending: 0,
            waktu_selesai: now,
          },
          include: { inquiry: { include: { customer: true } } },
        });

        await this.recordPlnSuccessLedgersInTx(
          tx,
          user.id,
          validated.serviceType,
          inquiry.nama_pelanggan,
          nominalPokok,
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
   * Perbarui status transaksi PENDING secara idempoten (mencegah double processing)
   */
  static async refreshPendingStatus(
    input: CheckPendingPlnInput
  ): Promise<PlnTransactionReceipt> {
    const validated = checkPendingPlnSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    const existing = await prisma.plnTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { inquiry: { include: { customer: true } } },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi PLN tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      return serializeTransaction(existing);
    }

    const sources = await this.getFundingSources(user.id);
    const source = sources.find((s) => s.id === existing.source_id);
    const totalPayment = roundCurrency(existing.total_pembayaran);
    const now = new Date();
    const serviceType = existing.jenis_layanan_pln as PlnServiceType;
    const stroomToken =
      serviceType === "TOKEN" ? generateStroomToken() : null;

    const completed = await prisma.$transaction(
      async (tx) => {
        const locked = await tx.plnTransaction.updateMany({
          where: { id: existing.id, status_transaksi: "PENDING" },
          data: {
            status_transaksi: "SUCCESS",
            nomor_token_stroom: stroomToken,
            referensi_biller_pln: generateBillerRef(),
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
          if (serviceType === "POSTPAID" && existing.inquiry?.postpaidBillId) {
            await tx.plnPostpaidBill.update({
              where: { id: existing.inquiry.postpaidBillId },
              data: { status_tagihan: "ALREADY_PAID" },
            });
          }
          await this.recordPlnSuccessLedgersInTx(
            tx,
            user.id,
            serviceType,
            existing.nama_pelanggan,
            roundCurrency(existing.nominal_pokok),
            totalPayment,
            existing.kode_referensi_transaksi,
            now
          );
        }

        return tx.plnTransaction.findUniqueOrThrow({
          where: { id: existing.id },
          include: { inquiry: { include: { customer: true } } },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(completed);
  }
}
