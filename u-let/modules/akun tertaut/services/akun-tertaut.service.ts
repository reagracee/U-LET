import prisma from "@/db/client";
import bcrypt from "bcryptjs";
import {
  verifyIdentifierSchema,
  connectAccountSchema,
  disconnectAccountSchema,
  VerifyIdentifierInput,
  ConnectAccountInput,
  DisconnectAccountInput,
} from "../schemas/akun-tertaut.schema";
import { ConnectedAccountItem, ProviderItem } from "../types";
import {
  isDemoAccount,
  maskAccountNumber,
  toLocalPhoneDigits,
} from "@/lib/user-helpers";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";

/**
 * Daftar penyedia Bank (BCA, BRI, Mandiri, BNI, BSI) & seluruh E-Wallet dari MU 9_Transfer.html
 */
export const DEFAULT_PROVIDERS: ProviderItem[] = [
  // E-Wallet sesuai MU 9_Transfer.html
  { id: "gopay", name: "GoPay", kind: "E-Wallet", account: "Dompet digital", balance: 420500, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "ovo", name: "OVO", kind: "E-Wallet", account: "Dompet digital", balance: 255000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "dana", name: "DANA", kind: "E-Wallet", account: "Dompet digital", balance: 625000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "shopee", name: "ShopeePay", kind: "E-Wallet", account: "Dompet digital", balance: 149500, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "linkaja", name: "LinkAja", kind: "E-Wallet", account: "Dompet digital", balance: 160000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "isaku", name: "iSaku", kind: "E-Wallet", account: "Dompet digital", balance: 125000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "sakuku", name: "Sakuku", kind: "E-Wallet", account: "Dompet digital", balance: 200000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "astrapay", name: "AstraPay", kind: "E-Wallet", account: "Dompet digital", balance: 185000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "doku", name: "DOKU", kind: "E-Wallet", account: "Dompet digital", balance: 150000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "motionpay", name: "MotionPay", kind: "E-Wallet", account: "Dompet digital", balance: 140000, sync: "Baru saja", source: "Dompet digital", canManage: true },
  { id: "jakonepay", name: "JakOne Pay", kind: "E-Wallet", account: "Dompet digital", balance: 175000, sync: "Baru saja", source: "Dompet digital", canManage: true },

  // Bank yang diminta: BCA, BRI, Mandiri, BNI, BSI
  { id: "bca", name: "BCA", kind: "Bank", account: "Rekening bank", balance: 1250000, sync: "Baru saja", source: "Rekening bank", canManage: true },
  { id: "bri", name: "BRI", kind: "Bank", account: "Rekening bank", balance: 850000, sync: "Baru saja", source: "Rekening bank", canManage: true },
  { id: "mandiri", name: "Mandiri", kind: "Bank", account: "Rekening bank", balance: 950000, sync: "Baru saja", source: "Rekening bank", canManage: true },
  { id: "bni", name: "BNI", kind: "Bank", account: "Rekening bank", balance: 750000, sync: "Baru saja", source: "Rekening bank", canManage: true },
  { id: "bsi", name: "BSI", kind: "Bank", account: "Rekening bank", balance: 650000, sync: "Baru saja", source: "Rekening bank", canManage: true },
];

export class AkunTertautService {
  /**
   * Pastikan penyedia bawaan (Bank & E-Wallet) telah terdaftar di tabel supported_ewallet_providers
   */
  static async ensureSeedProviders() {
    for (const item of DEFAULT_PROVIDERS) {
      const kode = item.id.toUpperCase();
      const kategori = item.kind === "Bank" ? "BANK" : "E-WALLET";
      const existing = await prisma.supportedEwalletProvider.findUnique({
        where: { kode_provider: kode },
      });
      if (!existing) {
        await prisma.supportedEwalletProvider.create({
          data: {
            kode_provider: kode,
            nama_provider: item.name,
            kategori,
            status_layanan_aktif: true,
          },
        });
      }
    }
  }

  /**
   * Helper untuk mendapatkan target user (user terdaftar sesuai ID atau fallback demo)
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
      const demoPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: demoPin,
          status_verifikasi: true,
          status_kyc: false,
          limit_transaksi: 2000000,
        },
      });
    }
    return user;
  }

  /**
   * Ambil semua sumber dana untuk pengguna (sinkron 100% dengan Dashboard)
   */
  static async getAccounts(userId?: string) {
    await this.ensureSeedProviders();
    const user = await this.resolveUser(userId);
    const isDemo = isDemoAccount(user);
    const localPhone = toLocalPhoneDigits(user.nomor_hp) || "081291998087";

    // Ambil preferensi privasi saldo & dompet internal
    const settings = await prisma.userDashboardSetting.findUnique({
      where: { userId: user.id },
    });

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

    // Ambil koneksi sumber dana dari database
    let dbConnections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: {
        provider: true,
      },
      orderBy: { waktu_terhubung: "asc" },
    });

    // Seed koneksi awal HANYA untuk akun demo
    if (isDemo && dbConnections.length === 0) {
      const seedDefaults = [
        { kode: "GOPAY", nama: "GoPay", balance: 420500, sync: "2 menit lalu" },
        { kode: "OVO", nama: "OVO", balance: 255000, sync: "3 menit lalu" },
        { kode: "DANA", nama: "DANA", balance: 625000, sync: "Baru saja" },
        { kode: "SHOPEE", nama: "ShopeePay", balance: 149500, sync: "5 menit lalu" },
      ];

      for (const item of seedDefaults) {
        const prov = await prisma.supportedEwalletProvider.findFirst({
          where: {
            OR: [{ kode_provider: item.kode }, { nama_provider: item.nama }],
          },
        });
        if (prov) {
          const fakeToken = await bcrypt.hash(`TOKEN_${item.kode}_${user.id}`, 6);
          await prisma.userEwalletConnection.create({
            data: {
              userId: user.id,
              providerId: prov.id,
              nomor_akun_ewallet: localPhone,
              saldo_terkini: item.balance,
              status_koneksi: "CONNECTED",
              access_token_encrypted: fakeToken,
            },
          });
        }
      }

      dbConnections = await prisma.userEwalletConnection.findMany({
        where: { userId: user.id, status_koneksi: "CONNECTED" },
        include: { provider: true },
        orderBy: { waktu_terhubung: "asc" },
      });
    }

    const accounts: ConnectedAccountItem[] = [];

    // Sertakan Wallet U-LET jika demo atau sudah punya saldo > 0
    if (isDemo || internalWallet.saldo_aktif > 0) {
      accounts.push({
        id: "ulet",
        providerId: "ulet",
        name: "U-LET",
        kind: "E-Wallet",
        account: maskAccountNumber(user.nomor_hp || localPhone),
        rawNumber: user.nomor_hp || localPhone,
        balance: internalWallet.saldo_aktif,
        sync: "Baru saja",
        source: "Dompet U-LET",
        canManage: true,
        statusKoneksi: "CONNECTED",
        waktuTerhubung: internalWallet.createdAt.toISOString(),
        waktuSinkronisasiTerakhir: internalWallet.waktu_diperbarui.toISOString(),
      });
    }

    // Masukkan seluruh sumber dana eksternal yang tertaut di database
    for (const conn of dbConnections) {
      const isEwallet = conn.provider.kategori !== "BANK";
      const effectiveNumber = isEwallet && user.nomor_hp && conn.nomor_akun_ewallet.startsWith("08123456")
        ? localPhone
        : conn.nomor_akun_ewallet;

      accounts.push({
        id: conn.provider.kode_provider.toLowerCase(),
        providerId: conn.provider.id,
        name: conn.provider.nama_provider,
        kind: conn.provider.kategori === "BANK" ? "Bank" : "E-Wallet",
        account: maskAccountNumber(effectiveNumber),
        rawNumber: effectiveNumber,
        balance: conn.saldo_terkini,
        sync: "Baru saja",
        source: conn.provider.kategori === "BANK" ? "Rekening bank" : "Dompet digital",
        canManage: true,
        statusKoneksi: "CONNECTED",
        waktuTerhubung: conn.waktu_terhubung.toISOString(),
        waktuSinkronisasiTerakhir: conn.waktu_sinkronisasi_terakhir.toISOString(),
      });
    }

    // Total likuiditas = saldo internal U-LET + semua sumber eksternal tertaut (sama persis dengan Dashboard)
    const totalLikuiditas =
      internalWallet.saldo_aktif +
      dbConnections.reduce((acc, curr) => acc + curr.saldo_terkini, 0);

    // Pastikan total_saldo_agregasi di user_dashboard_settings selalu tersinkron
    await DashboardService.syncBalance(user.id);

    return {
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        nomorHp: user.nomor_hp,
        statusKyc: user.status_kyc,
        limitTransaksi: user.limit_transaksi,
      },
      accounts,
      externalCount: dbConnections.length,
      summary: {
        totalLikuiditas,
        akunAktif: accounts.length,
        terakhirSinkron: "Baru saja",
        modePrivasiSaldo: settings?.mode_privasi_saldo ?? false,
      },
    };
  }

  /**
   * Verifikasi nomor telepon atau rekening sebelum otorisasi (Modal 2)
   */
  static verifyIdentifier(input: VerifyIdentifierInput) {
    const validated = verifyIdentifierSchema.parse(input);
    return {
      success: true,
      message: `${validated.kind === "Bank" ? "Rekening" : "Nomor"} berhasil diverifikasi.`,
      identifier: validated.identifier,
    };
  }

  /**
   * Hubungkan akun penyedia baru dengan enkripsi token (bcrypt) dan persetujuan akses
   */
  static async connectAccount(input: ConnectAccountInput) {
    const validated = connectAccountSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    await this.ensureSeedProviders();

    const provCode = validated.providerId.toUpperCase();
    const defaultMeta = DEFAULT_PROVIDERS.find(
      (p) => p.id.toUpperCase() === provCode || p.name.toUpperCase() === provCode
    );

    let provider = await prisma.supportedEwalletProvider.findFirst({
      where: {
        OR: [
          { id: validated.providerId },
          { kode_provider: provCode },
          { kode_provider: validated.providerId.replace(/[^a-zA-Z]/g, "").toUpperCase() },
        ],
      },
    });

    if (!provider) {
      const isBank =
        defaultMeta?.kind === "Bank" ||
        ["BCA", "BRI", "MANDIRI", "BNI", "BSI"].includes(provCode);
      provider = await prisma.supportedEwalletProvider.create({
        data: {
          kode_provider: provCode,
          nama_provider:
            defaultMeta?.name ||
            validated.providerId.charAt(0).toUpperCase() + validated.providerId.slice(1),
          kategori: isBank ? "BANK" : "E-WALLET",
          status_layanan_aktif: true,
        },
      });
    }

    // Cek apakah penyedia sudah terhubung sebelumnya
    const existingConn = await prisma.userEwalletConnection.findFirst({
      where: {
        userId: user.id,
        providerId: provider.id,
        status_koneksi: "CONNECTED",
      },
    });

    if (existingConn) {
      throw new Error(`${provider.nama_provider} sudah terhubung dengan akun Anda.`);
    }

    const sensitiveApiToken = `OAUTH_${provider.kode_provider}_${user.id}_${Date.now()}`;
    const tokenHash = await bcrypt.hash(sensitiveApiToken, 10);

    const simulatedBalance =
      validated.simulatedBalance ?? defaultMeta?.balance ?? 300000;

    const connection = await prisma.userEwalletConnection.create({
      data: {
        userId: user.id,
        providerId: provider.id,
        nomor_akun_ewallet: validated.identifier,
        saldo_terkini: simulatedBalance,
        status_koneksi: "CONNECTED",
        access_token_encrypted: tokenHash,
        waktu_terhubung: new Date(),
        waktu_sinkronisasi_terakhir: new Date(),
      },
    });

    await prisma.ewalletAccessConsent.create({
      data: {
        connectionId: connection.id,
        userId: user.id,
        ruang_lingkup_akses: "READ_BALANCE,READ_TRANSACTIONS",
        tujuan_penggunaan: "Agregasi saldo dan riwayat transaksi pada U-LET",
        status_persetujuan: true,
        waktu_disetujui: new Date(),
      },
    });

    await prisma.ewalletConnectionLog.create({
      data: {
        userId: user.id,
        providerId: provider.id,
        jenis_aktivitas: "CONNECT",
        status_hasil: "SUCCESS",
        keterangan_pesan: `Akun ${provider.nama_provider} berhasil dihubungkan.`,
      },
    });

    // Sinkronkan saldo agregasi Dashboard
    await DashboardService.syncBalance(user.id);

    return {
      success: true,
      message: `${provider.nama_provider} berhasil ditautkan.`,
      connectionId: connection.id,
    };
  }

  /**
   * Cabut akses sumber dana (Modal 4)
   */
  static async disconnectAccount(input: DisconnectAccountInput) {
    const validated = disconnectAccountSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    if (validated.accountId.toLowerCase() === "ulet") {
      throw new Error("Dompet U-LET adalah sumber dana internal dan tidak dapat dicabut.");
    }

    const provCode = validated.accountId.toUpperCase();
    const provider = await prisma.supportedEwalletProvider.findFirst({
      where: {
        OR: [{ id: validated.accountId }, { kode_provider: provCode }],
      },
    });

    if (provider) {
      const connections = await prisma.userEwalletConnection.findMany({
        where: {
          userId: user.id,
          providerId: provider.id,
          status_koneksi: "CONNECTED",
        },
      });

      for (const conn of connections) {
        await prisma.ewalletAccessConsent.updateMany({
          where: { connectionId: conn.id },
          data: {
            status_persetujuan: false,
            waktu_dicabut: new Date(),
          },
        });

        await prisma.userEwalletConnection.delete({
          where: { id: conn.id },
        });

        await prisma.ewalletConnectionLog.create({
          data: {
            userId: user.id,
            providerId: provider.id,
            jenis_aktivitas: "DISCONNECT",
            status_hasil: "SUCCESS",
            keterangan_pesan: `Pencabutan akses akun ${provider.nama_provider} oleh pengguna.`,
          },
        });
      }

      await DashboardService.syncBalance(user.id);

      return {
        success: true,
        message: `Akses ${provider.nama_provider} berhasil dicabut.`,
      };
    }

    return {
      success: true,
      message: `Akses akun berhasil dicabut.`,
    };
  }

  /**
   * Toggle sensor mata saldo
   */
  static async togglePrivacy(userId: string | undefined, enabled: boolean) {
    const user = await this.resolveUser(userId);
    await prisma.userDashboardSetting.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        mode_privasi_saldo: enabled,
      },
      update: {
        mode_privasi_saldo: enabled,
      },
    });
    return { success: true, enabled };
  }
}
