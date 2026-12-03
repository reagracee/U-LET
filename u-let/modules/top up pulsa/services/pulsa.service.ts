import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { ensurePulsaCatalogSeeded } from "@/db/seed-pulsa";
import { isDemoAccount, maskAccountNumber, normalizeToPlus62 } from "@/lib/user-helpers";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import {
  CheckPendingPulsaInput,
  ExecutePulsaPurchaseInput,
  checkPendingPulsaSchema,
  executePulsaPurchaseSchema,
} from "../schemas/pulsa.schema";
import {
  PulsaBootstrapUser,
  PulsaFundingSource,
  PulsaOperatorCode,
  PulsaOperatorItem,
  PulsaRefundStatus,
  PulsaTransactionReceipt,
  PulsaTransactionStatus,
} from "../types";
import { detectOperatorByPhone, formatInternationalPhone } from "../utils/phone";

function generatePulsaRef(): string {
  return (
    "PULSA-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}

function generateBillerSn(): string {
  return (
    "SN" +
    Date.now().toString().slice(-8) +
    Math.floor(1000 + Math.random() * 9000)
  );
}

function refundMessageFor(
  status: PulsaTransactionStatus,
  refundStatus: PulsaRefundStatus
): string {
  if (status === "SUCCESS") return "Pulsa berhasil dikirim ke nomor tujuan.";
  if (status === "PENDING") {
    return "Menunggu konfirmasi dari operator. Perbarui status untuk memeriksa hasil transaksi.";
  }
  if (refundStatus === "REFUNDED") {
    return "Dana telah dikembalikan ke sumber dana.";
  }
  return "Saldo tidak terpotong.";
}

function serializeTransaction(tx: any): PulsaTransactionReceipt {
  const status = tx.status_transaksi as PulsaTransactionStatus;
  const refundStatus = tx.status_rekonsiliasi_refund as PulsaRefundStatus;
  return {
    id: tx.id,
    referenceNumber: tx.kode_referensi_transaksi,
    targetPhone: tx.nomor_hp_tujuan,
    operatorCode: tx.operator.kode_operator as PulsaOperatorCode,
    operatorName: tx.operator.nama_operator,
    category: "Tagihan",
    validityDays: tx.product.masa_berlaku_hari,
    nominal: Math.round(tx.nominal_pulsa),
    hargaProduk: Math.round(tx.harga_produk),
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

export class PulsaService {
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
      const demoPinHash = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: demoPinHash,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Ambil daftar sumber dana sesuai data Akun Tertaut pengguna (+ U-LET internal)
   */
  static async getFundingSources(userId?: string): Promise<PulsaFundingSource[]> {
    const user = await this.resolveUser(userId);
    const isDemo = isDemoAccount(user);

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

    const sources: PulsaFundingSource[] = [
      {
        id: "ulet",
        name: "U-LET",
        account: "Dompet U-LET",
        balance: Math.round(internalWallet.saldo_aktif),
        logoCode: "ULET",
        connected: true,
      },
    ];

    const connections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
      orderBy: { waktu_terhubung: "asc" },
    });

    if (connections.length > 0) {
      for (const conn of connections) {
        const code = conn.provider.kode_provider.toLowerCase();
        sources.push({
          id: code,
          name: conn.provider.nama_provider,
          account: maskAccountNumber(conn.nomor_akun_ewallet),
          balance: Math.round(conn.saldo_terkini),
          logoCode: conn.provider.kode_provider.toUpperCase(),
          connected: true,
        });
      }
    } else if (isDemo) {
      sources.push(
        {
          id: "gopay",
          name: "GoPay",
          account: "•••• 2841",
          balance: 420500,
          logoCode: "GOPAY",
          connected: true,
        },
        {
          id: "ovo",
          name: "OVO",
          account: "•••• 0912",
          balance: 255000,
          logoCode: "OVO",
          connected: true,
        },
        {
          id: "dana",
          name: "DANA",
          account: "•••• 7620",
          balance: 625000,
          logoCode: "DANA",
          connected: true,
        },
        {
          id: "shopee",
          name: "ShopeePay",
          account: "•••• 4438",
          balance: 149500,
          logoCode: "SHOPEEPAY",
          connected: true,
        }
      );
    }

    return sources;
  }

  /**
   * Ambil bootstrap data Isi Ulang Pulsa (user, katalog operator+produk dari DB, sumber dana)
   */
  static async getBootstrapData(userId?: string): Promise<{
    user: PulsaBootstrapUser;
    operators: PulsaOperatorItem[];
    sources: PulsaFundingSource[];
  }> {
    await ensurePulsaCatalogSeeded();
    const user = await this.resolveUser(userId);

    const [operatorsRaw, sources] = await Promise.all([
      prisma.cellularOperator.findMany({
        where: { status_aktif: true },
        include: {
          prefixes: { orderBy: { prefix: "asc" } },
          products: {
            where: { status_tersedia: true },
            orderBy: { nominal_pulsa: "asc" },
          },
        },
        orderBy: { nama_operator: "asc" },
      }),
      this.getFundingSources(user.id),
    ]);

    const operators: PulsaOperatorItem[] = operatorsRaw.map((op) => ({
      id: op.id,
      code: op.kode_operator as PulsaOperatorCode,
      name: op.nama_operator,
      logoUrl: op.url_logo_operator,
      prefixes: op.prefixes.map((p) => p.prefix),
      products: op.products.map((p) => ({
        id: p.id,
        operatorId: p.operatorId,
        sku: p.kode_produk_biller,
        nominal: Math.round(p.nominal_pulsa),
        hargaJual: Math.round(p.harga_jual),
        biayaAdmin: Math.round(p.biaya_admin),
        hargaAkhir: Math.round(p.harga_jual + p.biaya_admin),
        masaBerlakuHari: p.masa_berlaku_hari,
        available: p.status_tersedia,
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

  /**
   * Helper debit sumber dana di dalam Prisma Transaction
   */
  private static async debitFundingSourceInTx(
    tx: any,
    userId: string,
    isDemo: boolean,
    source: PulsaFundingSource,
    amount: number,
    now: Date
  ) {
    if (source.id === "ulet") {
      const wallet = await tx.uletInternalWallet.findUnique({
        where: { userId },
      });
      if (!wallet || wallet.saldo_aktif < amount) {
        throw new Error("Saldo sumber dana tidak mencukupi.");
      }
      await tx.uletInternalWallet.update({
        where: { userId },
        data: { saldo_aktif: wallet.saldo_aktif - amount },
      });
      return;
    }

    const conn = await tx.userEwalletConnection.findFirst({
      where: {
        userId,
        status_koneksi: "CONNECTED",
        OR: [
          { provider: { kode_provider: source.logoCode } },
          { provider: { kode_provider: source.id.toUpperCase() } },
          { provider: { nama_provider: source.name } },
        ],
      },
    });

    if (conn) {
      if (conn.saldo_terkini < amount) {
        throw new Error("Saldo sumber dana tidak mencukupi.");
      }
      await tx.userEwalletConnection.update({
        where: { id: conn.id },
        data: {
          saldo_terkini: conn.saldo_terkini - amount,
          waktu_sinkronisasi_terakhir: now,
        },
      });
      return;
    }

    if (isDemo) {
      let provider = await tx.supportedEwalletProvider.findFirst({
        where: {
          OR: [
            { kode_provider: source.logoCode },
            { nama_provider: source.name },
          ],
        },
      });
      if (!provider) {
        provider = await tx.supportedEwalletProvider.create({
          data: {
            kode_provider: source.logoCode,
            nama_provider: source.name,
            kategori: "E-WALLET",
            status_layanan_aktif: true,
          },
        });
      }
      await tx.userEwalletConnection.create({
        data: {
          userId,
          providerId: provider.id,
          nomor_akun_ewallet: source.account.replace(/\D/g, "") || "0000",
          status_koneksi: "CONNECTED",
          saldo_terkini: Math.max(0, source.balance - amount),
          waktu_sinkronisasi_terakhir: now,
        },
      });
      return;
    }

    throw new Error("Sumber dana terpilih tidak tersedia di akun Anda.");
  }

  /**
   * Helper catat mutasi dashboard & Smart Budgeting pada transaksi pulsa sukses
   */
  private static async recordPulsaSuccessLedgersInTx(
    tx: any,
    userId: string,
    operatorName: string,
    nominalPulsa: number,
    totalPayment: number,
    reference: string,
    paidAt: Date
  ) {
    await tx.dashboardRecentActivity.create({
      data: {
        userId,
        jenis_transaksi: "PPOB",
        metode_atau_tujuan: `Pulsa ${operatorName} Rp${nominalPulsa.toLocaleString("id-ID")}`,
        nominal: totalPayment,
        arah_arus_dana: "OUT",
        transaction_id: reference,
      },
    });

    const budget = await tx.userBudget.findFirst({
      where: {
        userId,
        status_aktif: true,
        tanggal_mulai: { lte: paidAt },
        tanggal_selesai: { gte: paidAt },
      },
      include: {
        allocations: { include: { category: true } },
      },
    });

    if (budget) {
      const tagihanAlloc = budget.allocations.find(
        (a: any) => a.category.nama_kategori === "Tagihan"
      );
      await tx.budgetExpenseRecord.create({
        data: {
          budgetId: budget.id,
          allocationId: tagihanAlloc?.id || null,
          userId,
          transaction_id: reference,
          sumber_pencatatan: "AUTO_ULET_TRANSACTION",
          judul_pengeluaran: `Isi Pulsa ${operatorName} Rp${nominalPulsa.toLocaleString("id-ID")}`,
          nominal_pengeluaran: totalPayment,
          dikategorikan_otomatis: true,
          status_transaksi: "SUCCESS",
          waktu_transaksi: paidAt,
        },
      });
      await tx.userBudget.update({
        where: { id: budget.id },
        data: {
          total_terpakai: budget.total_terpakai + totalPayment,
          sisa_anggaran: budget.sisa_anggaran - totalPayment,
        },
      });
      if (tagihanAlloc) {
        const nextSpent = tagihanAlloc.nominal_terpakai + totalPayment;
        const nextPct =
          tagihanAlloc.nominal_alokasi > 0
            ? Math.round((nextSpent / tagihanAlloc.nominal_alokasi) * 100)
            : 0;
        await tx.budgetCategoryAllocation.update({
          where: { id: tagihanAlloc.id },
          data: {
            nominal_terpakai: nextSpent,
            sisa_kategori: tagihanAlloc.nominal_alokasi - nextSpent,
            persentase_penggunaan: nextPct,
          },
        });
      }
    }
  }

  /**
   * Eksekusi pembelian Pulsa dengan Zod + bcrypt PIN verification + state SUCCESS / PENDING / FAILED(+Refund)
   */
  static async executePurchase(
    input: ExecutePulsaPurchaseInput
  ): Promise<PulsaTransactionReceipt> {
    await ensurePulsaCatalogSeeded();
    const validated = executePulsaPurchaseSchema.parse(input);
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
      throw new Error("PIN tidak sesuai. Silakan coba lagi.");
    }

    // 2. Verifikasi operator cocok jika prefix dikenali oleh operator spesifik
    const detectedOpCode = detectOperatorByPhone(validated.targetPhone);
    if (detectedOpCode && detectedOpCode !== validated.operatorCode) {
      throw new Error("Nomor telepon tidak sesuai dengan operator seluler.");
    }

    // 3. Ambil produk & operator dari PostgreSQL
    const product = await prisma.pulsaProduct.findUnique({
      where: { id: validated.productId },
      include: { operator: true },
    });

    if (
      !product ||
      !product.status_tersedia ||
      !product.operator.status_aktif ||
      product.operator.kode_operator !== validated.operatorCode
    ) {
      throw new Error("Produk pulsa yang dipilih tidak tersedia.");
    }

    const totalPayment = Math.round(product.harga_jual + product.biaya_admin);

    // 4. Cek ketersediaan & saldo satu sumber dana terpilih
    const sources = await this.getFundingSources(user.id);
    const selectedSource = sources.find((s) => s.id === validated.sourceId);
    if (!selectedSource || selectedSource.balance < totalPayment) {
      throw new Error("Saldo sumber dana tidak mencukupi untuk transaksi ini.");
    }

    const userOwnNormalized = normalizeToPlus62(user.nomor_hp || "");
    const formattedTarget = formatInternationalPhone(validated.targetPhone);
    const targetPlus62 = normalizeToPlus62(validated.targetPhone);
    const isOwnNumber = userOwnNormalized === targetPlus62;
    const reference = generatePulsaRef();
    const now = new Date();

    // 5A. Simulasi Transaksi Gagal (dengan atau tanpa saldo terdebit + auto refund)
    if (validated.simulateFailed) {
      const txRecord = await prisma.$transaction(async (tx) => {
        if (validated.simulateDebitedFailure) {
          // Simulasi debit lalu langsung rekonsiliasi pengembalian dana atomik
          await this.debitFundingSourceInTx(
            tx,
            user.id,
            isDemo,
            selectedSource,
            totalPayment,
            now
          );
          if (selectedSource.id === "ulet") {
            await tx.uletInternalWallet.updateMany({
              where: { userId: user.id },
              data: { saldo_aktif: { increment: totalPayment } },
            });
          } else {
            await tx.userEwalletConnection.updateMany({
              where: {
                userId: user.id,
                status_koneksi: "CONNECTED",
                OR: [
                  { provider: { kode_provider: selectedSource.logoCode } },
                  { provider: { kode_provider: selectedSource.id.toUpperCase() } },
                  { provider: { nama_provider: selectedSource.name } },
                ],
              },
              data: {
                saldo_terkini: { increment: totalPayment },
                waktu_sinkronisasi_terakhir: now,
              },
            });
          }
        }

        return tx.pulsaTransaction.create({
          data: {
            userId: user.id,
            operatorId: product.operatorId,
            productId: product.id,
            kode_referensi_transaksi: reference,
            nomor_hp_tujuan: formattedTarget,
            apakah_nomor_sendiri: isOwnNumber,
            source_id: selectedSource.id,
            source_name: selectedSource.name,
            nominal_pulsa: product.nominal_pulsa,
            harga_produk: product.harga_jual,
            biaya_admin: product.biaya_admin,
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
          include: { operator: true, product: true },
        });
      });

      return serializeTransaction(txRecord);
    }

    // 5B. Simulasi Transaksi Pending (tidak double-process; debit dilakukan saat konfirmasi sukses)
    if (validated.simulatePending) {
      const pendingTx = await prisma.pulsaTransaction.create({
        data: {
          userId: user.id,
          operatorId: product.operatorId,
          productId: product.id,
          kode_referensi_transaksi: reference,
          nomor_hp_tujuan: formattedTarget,
          apakah_nomor_sendiri: isOwnNumber,
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nominal_pulsa: product.nominal_pulsa,
          harga_produk: product.harga_jual,
          biaya_admin: product.biaya_admin,
          total_pembayaran: totalPayment,
          terverifikasi_pin: true,
          status_transaksi: "PENDING",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
          waktu_transaksi: now,
        },
        include: { operator: true, product: true },
      });

      return serializeTransaction(pendingTx);
    }

    // 5C. Transaksi Normal (SUCCESS): debit saldo + simpan transaksi + mutasi & budget
    const successTx = await prisma.$transaction(async (tx) => {
      await this.debitFundingSourceInTx(
        tx,
        user.id,
        isDemo,
        selectedSource,
        totalPayment,
        now
      );

      const created = await tx.pulsaTransaction.create({
        data: {
          userId: user.id,
          operatorId: product.operatorId,
          productId: product.id,
          kode_referensi_transaksi: reference,
          nomor_hp_tujuan: formattedTarget,
          apakah_nomor_sendiri: isOwnNumber,
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nominal_pulsa: product.nominal_pulsa,
          harga_produk: product.harga_jual,
          biaya_admin: product.biaya_admin,
          total_pembayaran: totalPayment,
          terverifikasi_pin: true,
          status_transaksi: "SUCCESS",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          serial_number_biller: generateBillerSn(),
          jumlah_pengecekan_pending: 0,
          waktu_transaksi: now,
          waktu_selesai: now,
        },
        include: { operator: true, product: true },
      });

      await this.recordPulsaSuccessLedgersInTx(
        tx,
        user.id,
        product.operator.nama_operator,
        Math.round(product.nominal_pulsa),
        totalPayment,
        reference,
        now
      );

      return created;
    });

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(successTx);
  }

  /**
   * Periksa & selesaikan transaksi PENDING tanpa membuat transaksi baru / double processing (BR-04)
   */
  static async refreshPendingStatus(
    input: CheckPendingPulsaInput
  ): Promise<PulsaTransactionReceipt> {
    const validated = checkPendingPulsaSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const isDemo = isDemoAccount(user);

    const existing = await prisma.pulsaTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { operator: true, product: true },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi pulsa tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      return serializeTransaction(existing);
    }

    const sources = await this.getFundingSources(user.id);
    const source = sources.find((s) => s.id === existing.source_id);
    const totalPayment = Math.round(existing.total_pembayaran);
    const now = new Date();

    const completed = await prisma.$transaction(async (tx) => {
      // Atomic guard: hanya transaksi PENDING yang bisa beralih menjadi SUCCESS (mencegah double processing)
      const locked = await tx.pulsaTransaction.updateMany({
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
        await this.debitFundingSourceInTx(
          tx,
          user.id,
          isDemo,
          source,
          totalPayment,
          now
        );
        await this.recordPulsaSuccessLedgersInTx(
          tx,
          user.id,
          existing.operator.nama_operator,
          Math.round(existing.nominal_pulsa),
          totalPayment,
          existing.kode_referensi_transaksi,
          now
        );
      }

      return tx.pulsaTransaction.findUniqueOrThrow({
        where: { id: existing.id },
        include: { operator: true, product: true },
      });
    });

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(completed);
  }
}
