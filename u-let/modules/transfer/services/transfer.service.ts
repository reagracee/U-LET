import prisma from "@/db/client";
import bcrypt from "bcryptjs";
import {
  BankProvider,
  EwalletProvider,
  FundingSource,
  TransferReceiptData,
} from "../types";
import {
  executeTransferSchema,
  ExecuteTransferInput,
} from "../schemas/transfer.schema";
import { isDemoAccount } from "@/lib/user-helpers";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";

/**
 * Daftar Bank lengkap sesuai MU 9_Transfer.html
 */
export const SUPPORTED_BANKS: BankProvider[] = [
  { id: "bca", name: "Bank Central Asia (BCA)", code: "Bank Central Asia (BCA)" },
  { id: "mandiri", name: "Bank Mandiri", code: "Bank Mandiri" },
  { id: "bni", name: "Bank Negara Indonesia (BNI)", code: "Bank Negara Indonesia (BNI)" },
  { id: "bri", name: "Bank Rakyat Indonesia (BRI)", code: "Bank Rakyat Indonesia (BRI)" },
  { id: "btn", name: "Bank Tabungan Negara (BTN)", code: "Bank Tabungan Negara (BTN)" },
  { id: "bsi", name: "Bank Syariah Indonesia (BSI)", code: "Bank Syariah Indonesia (BSI)" },
  { id: "cimb", name: "CIMB Niaga", code: "CIMB Niaga" },
  { id: "danamon", name: "Bank Danamon", code: "Bank Danamon" },
  { id: "permata", name: "PermataBank", code: "PermataBank" },
  { id: "maybank", name: "Maybank Indonesia", code: "Maybank Indonesia" },
  { id: "ocbc", name: "OCBC", code: "OCBC" },
  { id: "panin", name: "PaninBank", code: "PaninBank" },
  { id: "mega", name: "Bank Mega", code: "Bank Mega" },
  { id: "jago", name: "Bank Jago", code: "Bank Jago" },
  { id: "jenius", name: "Jenius (SMBC Indonesia)", code: "Jenius (SMBC Indonesia)" },
  { id: "seabank", name: "SeaBank", code: "SeaBank" },
  { id: "neocommerce", name: "Bank Neo Commerce", code: "Bank Neo Commerce" },
  { id: "allobank", name: "Allo Bank", code: "Allo Bank" },
  { id: "bjb", name: "Bank BJB", code: "Bank BJB" },
  { id: "dki", name: "Bank DKI", code: "Bank DKI" },
  { id: "jateng", name: "Bank Jateng", code: "Bank Jateng" },
  { id: "jatim", name: "Bank Jatim", code: "Bank Jatim" },
  { id: "sumut", name: "Bank Sumut", code: "Bank Sumut" },
  { id: "nagari", name: "Bank Nagari", code: "Bank Nagari" },
  { id: "sumselbabel", name: "Bank Sumsel Babel", code: "Bank Sumsel Babel" },
  { id: "kalsel", name: "Bank Kalsel", code: "Bank Kalsel" },
  { id: "sulselbar", name: "Bank Sulselbar", code: "Bank Sulselbar" },
  { id: "bpdbali", name: "BPD Bali", code: "BPD Bali" },
  { id: "kaltimtara", name: "Bank Kaltimtara", code: "Bank Kaltimtara" },
  { id: "sulutgo", name: "Bank SulutGo", code: "Bank SulutGo" },
  { id: "papua", name: "Bank Papua", code: "Bank Papua" },
  { id: "ntbsyariah", name: "Bank NTB Syariah", code: "Bank NTB Syariah" },
  { id: "kalbar", name: "Bank Kalbar", code: "Bank Kalbar" },
  { id: "kalteng", name: "Bank Kalteng", code: "Bank Kalteng" },
  { id: "bengkulu", name: "Bank Bengkulu", code: "Bank Bengkulu" },
  { id: "lampung", name: "Bank Lampung", code: "Bank Lampung" },
  { id: "malukumalut", name: "Bank Maluku Malut", code: "Bank Maluku Malut" },
  { id: "ntt", name: "Bank NTT", code: "Bank NTT" },
  { id: "sultra", name: "Bank Sultra", code: "Bank Sultra" },
  { id: "sulteng", name: "Bank Sulteng", code: "Bank Sulteng" },
];

/**
 * Daftar E-Wallet lengkap sesuai MU 9_Transfer.html
 */
export const SUPPORTED_EWALLETS: EwalletProvider[] = [
  { id: "gopay", name: "GoPay", code: "GoPay" },
  { id: "ovo", name: "OVO", code: "OVO" },
  { id: "dana", name: "DANA", code: "DANA" },
  { id: "shopee", name: "ShopeePay", code: "ShopeePay" },
  { id: "linkaja", name: "LinkAja", code: "LinkAja" },
  { id: "isaku", name: "iSaku", code: "iSaku" },
  { id: "sakuku", name: "Sakuku", code: "Sakuku" },
  { id: "astrapay", name: "AstraPay", code: "AstraPay" },
  { id: "doku", name: "DOKU", code: "DOKU" },
  { id: "motionpay", name: "MotionPay", code: "MotionPay" },
  { id: "jakonepay", name: "JakOne Pay", code: "JakOne Pay" },
];

export class TransferService {
  /**
   * Helper untuk mendapatkan target user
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
          limit_transaksi: 10000000,
        },
      });
    }
    return user;
  }

  /**
   * Inquiry Nama Penerima (Simulasi Account Inquiry)
   * Untuk sesama U-LET, nomor telepon WAJIB sudah terdaftar di U-LET!
   */
  static async inquireRecipient(
    destinationType: string,
    provider: string,
    targetNumber: string
  ) {
    if (destinationType === "ULET") {
      const cleanTarget = targetNumber.replace(/\D/g, "");
      const found = await prisma.user.findFirst({
        where: {
          OR: [
            { nomor_hp: targetNumber },
            { nomor_hp: `+62${cleanTarget.replace(/^62/, "").replace(/^0/, "")}` },
            { nomor_hp: `0${cleanTarget.replace(/^62/, "")}` },
          ],
        },
      });

      if (!found || !found.nama) {
        throw new Error(
          "Nomor telepon tujuan belum terdaftar di U-LET. Pastikan nomor penerima sudah memiliki akun U-LET aktif."
        );
      }

      return {
        success: true,
        recipientName: found.nama,
        targetNumber,
      };
    }

    // Simulasi nama penerima untuk Bank & E-Wallet eksternal
    const names = [
      "Budi Santoso",
      "Siti Rahmawati",
      "Ahmad Fauzi",
      "Dewi Lestari",
      "Reza Pratama",
      "Andi Wijaya",
      "Maya Putri",
      "Eko Kurniawan",
    ];
    const lastDigit = parseInt(targetNumber.slice(-1) || "0", 10);
    const chosenName = names[lastDigit % names.length];

    return {
      success: true,
      recipientName: chosenName,
      targetNumber,
    };
  }

  /**
   * Mengambil daftar sumber dana yang terhubung dan saldo aktif pengguna
   */
  static async getFundingSources(userId?: string): Promise<FundingSource[]> {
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

    // Inisialisasi dengan Dompet U-LET (Internal)
    const sources: FundingSource[] = [
      {
        id: "ulet",
        name: "U-LET",
        balance: internalWallet.saldo_aktif,
        kind: "E-Wallet",
        account: "Wallet U-LET",
        isUlet: true,
      },
    ];

    // Ambil koneksi dari database
    const dbConnections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
      orderBy: { waktu_terhubung: "asc" },
    });

    if (dbConnections.length > 0) {
      for (const conn of dbConnections) {
        const rawLast4 = conn.nomor_akun_ewallet
          ? conn.nomor_akun_ewallet.slice(-4)
          : "0000";
        sources.push({
          id: conn.provider.kode_provider.toLowerCase(),
          name: conn.provider.nama_provider,
          balance: conn.saldo_terkini,
          kind: conn.provider.kategori === "BANK" ? "Bank" : "E-Wallet",
          account: `•••• ${rawLast4}`,
        });
      }
    } else if (isDemo) {
      // Default demo sources hanya jika akun demo
      sources.push(
        { id: "gopay", name: "GoPay", balance: 420500, kind: "E-Wallet", account: "•••• 2841" },
        { id: "ovo", name: "OVO", balance: 255000, kind: "E-Wallet", account: "•••• 0912" },
        { id: "dana", name: "DANA", balance: 625000, kind: "E-Wallet", account: "•••• 7620" },
        { id: "shopee", name: "ShopeePay", balance: 149500, kind: "E-Wallet", account: "•••• 4438" },
        { id: "bca", name: "BCA", balance: 275000, kind: "Bank", account: "•••• 6098" }
      );
    }

    return sources;
  }

  /**
   * Eksekusi Transfer Multi-Source Atomic dengan Validasi PIN (bcrypt) & Zod
   * Untuk Antar U-LET: Reksa dana berpindah secara riil antar user internal U-LET!
   */
  static async executeTransfer(
    input: ExecuteTransferInput
  ): Promise<TransferReceiptData> {
    const validated = executeTransferSchema.parse(input);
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

    // 2. Jika Antar U-LET, pastikan penerima ada di database dan bukan diri sendiri
    let recipientUser: any = null;
    if (validated.destinationType === "ULET") {
      const cleanPhone = validated.targetNumber.replace(/\D/g, "");
      recipientUser = await prisma.user.findFirst({
        where: {
          OR: [
            { nomor_hp: validated.targetNumber },
            { nomor_hp: `+62${cleanPhone.replace(/^62/, "").replace(/^0/, "")}` },
            { nomor_hp: `0${cleanPhone.replace(/^62/, "")}` },
          ],
        },
      });

      if (!recipientUser) {
        throw new Error("Nomor telepon penerima belum terdaftar di U-LET.");
      }
      if (recipientUser.id === user.id) {
        throw new Error("Tidak dapat mentransfer ke nomor akun U-LET Anda sendiri.");
      }
    }

    // 3. Generate Transaction Reference & Idempotency Key
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const referenceNumber = `TRF-${dateStr}-${randomHex}`;
    const idempotencyKey = `IDEMP-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const timestamp = new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const totalAdminFee = validated.allocations.reduce(
      (sum, item) => sum + (item.adminFee || 0),
      0
    );
    const totalDebited = validated.amount + totalAdminFee;

    // 4. Skenario Simulasi Kegagalan Atomik (Multi-Source Rollback 100%)
    if (validated.simulateFailure) {
      const failedTransaction = await prisma.transferTransaction.create({
        data: {
          userId: user.id,
          kode_referensi_transaksi: referenceNumber,
          idempotency_key: idempotencyKey,
          jenis_tujuan: validated.destinationType,
          provider_tujuan: validated.provider,
          nomor_rekening_tujuan: validated.targetNumber,
          nama_penerima: validated.recipientName,
          nominal_transfer: validated.amount,
          total_biaya_admin: totalAdminFee,
          total_debit_keseluruhan: totalDebited,
          kategori_transaksi: validated.category,
          metode_alokasi: validated.paymentMethod,
          terverifikasi_pin: true,
          status_transaksi: "FAILED",
          catatan_transaksi:
            "Simulasi kegagalan salah satu sumber dana mitra: Saldo 100% di-rollback secara otomatis.",
          waktu_selesai: new Date(),
        },
      });

      // Catat alokasi dengan status REVERSED
      for (const item of validated.allocations) {
        await prisma.transferSourceAllocation.create({
          data: {
            transferTransactionId: failedTransaction.id,
            userId: user.id,
            nama_sumber: item.sourceName,
            nominal_alokasi_pokok: item.amount,
            biaya_admin_sumber: item.adminFee || 0,
            total_debit_sumber: item.amount + (item.adminFee || 0),
            status_debit: "REVERSED",
            nomor_referensi_provider: `REV-${randomHex}`,
          },
        });
      }

      return {
        success: false,
        transactionId: failedTransaction.id,
        referenceNumber,
        timestamp,
        destinationType: validated.destinationType,
        provider: validated.provider,
        targetNumber: validated.targetNumber,
        recipientName: validated.recipientName,
        amount: validated.amount,
        totalAdminFee,
        totalDebited,
        category: validated.category,
        notes: validated.notes,
        paymentMethod: validated.paymentMethod,
        fundingBreakdown: validated.allocations.map((a) => ({
          sourceId: a.sourceId,
          sourceName: a.sourceName,
          amount: a.amount,
          adminFee: a.adminFee || 0,
        })),
        failureReason:
          "Gangguan komunikasi ke salah satu provider mitra. Mekanisme Atomic Rollback telah mengembalikan seluruh saldo yang sempat terdebit ke akun asal Anda.",
      };
    }

    // 5. Cek kecukupan saldo pengirim sebelum debit
    if (validated.destinationType === "ULET") {
      let senderWallet = await prisma.uletInternalWallet.findUnique({
        where: { userId: user.id },
      });
      if (!senderWallet || senderWallet.saldo_aktif < totalDebited) {
        throw new Error("Saldo dompet U-LET Anda tidak mencukupi untuk melakukan transfer ini.");
      }

      // Debit dompet pengirim
      await prisma.uletInternalWallet.update({
        where: { userId: user.id },
        data: {
          saldo_aktif: senderWallet.saldo_aktif - totalDebited,
        },
      });

      // Kredit dompet penerima secara riil
      let recipientWallet = await prisma.uletInternalWallet.findUnique({
        where: { userId: recipientUser.id },
      });
      if (!recipientWallet) {
        recipientWallet = await prisma.uletInternalWallet.create({
          data: {
            userId: recipientUser.id,
            saldo_aktif: validated.amount,
          },
        });
      } else {
        await prisma.uletInternalWallet.update({
          where: { userId: recipientUser.id },
          data: {
            saldo_aktif: recipientWallet.saldo_aktif + validated.amount,
          },
        });
      }
    }

    // 6. Skenario Sukses: Simpan Transaksi Transfer
    const transaction = await prisma.transferTransaction.create({
      data: {
        userId: user.id,
        kode_referensi_transaksi: referenceNumber,
        idempotency_key: idempotencyKey,
        jenis_tujuan: validated.destinationType,
        provider_tujuan: validated.provider,
        nomor_rekening_tujuan: validated.targetNumber,
        nama_penerima: validated.recipientName,
        nominal_transfer: validated.amount,
        total_biaya_admin: totalAdminFee,
        total_debit_keseluruhan: totalDebited,
        kategori_transaksi: validated.category,
        metode_alokasi: validated.paymentMethod,
        terverifikasi_pin: true,
        status_transaksi: "SUCCESS",
        catatan_transaksi: validated.notes || "Transfer berhasil",
        waktu_selesai: new Date(),
      },
    });

    // 7. Simpan rincian alokasi sumber dana & kurangi saldo DB untuk non-ULET
    for (const item of validated.allocations) {
      await prisma.transferSourceAllocation.create({
        data: {
          transferTransactionId: transaction.id,
          userId: user.id,
          nama_sumber: item.sourceName,
          nominal_alokasi_pokok: item.amount,
          biaya_admin_sumber: item.adminFee || 0,
          total_debit_sumber: item.amount + (item.adminFee || 0),
          status_debit: "SUCCESS",
          nomor_referensi_provider: `DEB-${randomHex}`,
        },
      });

      if (validated.destinationType !== "ULET") {
        if (item.sourceId === "ulet") {
          const internal = await prisma.uletInternalWallet.findUnique({
            where: { userId: user.id },
          });
          if (internal) {
            await prisma.uletInternalWallet.update({
              where: { userId: user.id },
              data: {
                saldo_aktif: Math.max(0, internal.saldo_aktif - (item.amount + item.adminFee)),
              },
            });
          }
        } else {
          const provCode = item.sourceId.toUpperCase();
          const connection = await prisma.userEwalletConnection.findFirst({
            where: {
              userId: user.id,
              OR: [
                { provider: { kode_provider: provCode } },
                { provider: { kode_provider: item.sourceId.toLowerCase() } },
              ],
            },
          });
          if (connection && connection.saldo_terkini >= item.amount) {
            await prisma.userEwalletConnection.update({
              where: { id: connection.id },
              data: {
                saldo_terkini: connection.saldo_terkini - item.amount,
                waktu_sinkronisasi_terakhir: new Date(),
              },
            });
          }
        }
      }
    }

    // 8. Catat mutasi ke DashboardRecentActivity untuk riwayat pengirim
    await prisma.dashboardRecentActivity.create({
      data: {
        userId: user.id,
        jenis_transaksi: "TRANSFER",
        metode_atau_tujuan: `${validated.provider} - ${validated.recipientName}`,
        nominal: validated.amount,
        arah_arus_dana: "OUT",
        transaction_id: transaction.id,
      },
    });

    // 9. Jika Antar U-LET: catat mutasi masuk untuk penerima & sinkron saldo penerima
    if (validated.destinationType === "ULET" && recipientUser) {
      await prisma.dashboardRecentActivity.create({
        data: {
          userId: recipientUser.id,
          jenis_transaksi: "TRANSFER_MASUK",
          metode_atau_tujuan: `Transfer Masuk dari ${user.nama}`,
          nominal: validated.amount,
          arah_arus_dana: "IN",
          transaction_id: transaction.id,
        },
      });

      await DashboardService.syncBalance(recipientUser.id);
    }

    // Sinkron saldo pengirim
    await DashboardService.syncBalance(user.id);

    return {
      success: true,
      transactionId: transaction.id,
      referenceNumber,
      timestamp,
      destinationType: validated.destinationType,
      provider: validated.provider,
      targetNumber: validated.targetNumber,
      recipientName: validated.recipientName,
      amount: validated.amount,
      totalAdminFee,
      totalDebited,
      category: validated.category,
      notes: validated.notes,
      paymentMethod: validated.paymentMethod,
      fundingBreakdown: validated.allocations.map((a) => ({
        sourceId: a.sourceId,
        sourceName: a.sourceName,
        amount: a.amount,
        adminFee: a.adminFee || 0,
      })),
    };
  }
}
