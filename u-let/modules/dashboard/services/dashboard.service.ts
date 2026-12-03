import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { DashboardData } from "../types";
import { isDemoAccount, toLocalPhoneDigits } from "@/lib/user-helpers";
import { SubscriptionService } from "@/modules/subscription reminder/services/subscription.service";
import {
  computeActiveNotifications,
  getTodayMidnight,
} from "@/modules/subscription reminder/utils/subscription-helpers";

export class DashboardService {
  /**
   * Menyiapkan atau mengambil data lengkap dashboard pengguna
   * Sumber kebenaran terpadu: UletInternalWallet + UserEwalletConnection
   */
  static async getDashboardData(userId?: string): Promise<DashboardData> {
    // 1. Dapatkan pengguna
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
      // Buat akun demo default hanya jika database benar-benar kosong
      const hashedPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: false,
          limit_transaksi: 2000000,
        },
      });
    }

    const isDemo = isDemoAccount(user);
    const localPhone = toLocalPhoneDigits(user.nomor_hp) || "081291998087";

    // 2. Dapatkan atau inisialisasi dompet internal U-LET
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

    // 3. Ambil koneksi e-wallet / bank dari user_ewallet_connections
    let dbConnections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
      orderBy: { waktu_terhubung: "asc" },
    });

    // Hanya akun demo yang otomatis di-seed akun tertaut & mutasi awal
    if (isDemo && dbConnections.length === 0) {
      const seedCatalog = [
        { kode: "GOPAY", nama: "GoPay", kategori: "E-WALLET", balance: 420500 },
        { kode: "OVO", nama: "OVO", kategori: "E-WALLET", balance: 255000 },
        { kode: "DANA", nama: "DANA", kategori: "E-WALLET", balance: 625000 },
        { kode: "SHOPEEPAY", nama: "ShopeePay", kategori: "E-WALLET", balance: 149500 },
      ];

      for (const item of seedCatalog) {
        let prov = await prisma.supportedEwalletProvider.findUnique({
          where: { kode_provider: item.kode },
        });
        if (!prov) {
          prov = await prisma.supportedEwalletProvider.create({
            data: {
              kode_provider: item.kode,
              nama_provider: item.nama,
              kategori: item.kategori,
              status_layanan_aktif: true,
            },
          });
        }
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

      dbConnections = await prisma.userEwalletConnection.findMany({
        where: { userId: user.id, status_koneksi: "CONNECTED" },
        include: { provider: true },
        orderBy: { waktu_terhubung: "asc" },
      });
    }

    // 4. Gabungkan saldo internal U-LET + saldo seluruh sumber dana eksternal tertaut (100% sinkron dengan Akun Tertaut)
    const externalSum = dbConnections.reduce((acc, curr) => acc + curr.saldo_terkini, 0);
    const totalAggregated = (internalWallet?.saldo_aktif || 0) + externalSum;

    // Bangun daftar ewallets untuk HeroLiquidityCard & Vault
    const ewalletsPayload = [
      ...(isDemo || (internalWallet?.saldo_aktif || 0) > 0
        ? [
            {
              id: "ulet",
              namaProvider: "U-LET",
              urlLogoProvider: null,
              nomorAkunEwallet: user.nomor_hp || localPhone,
              saldoSaatIni: internalWallet.saldo_aktif,
              statusKoneksi: "CONNECTED" as const,
              waktuPembaruanSaldo: internalWallet.waktu_diperbarui.toISOString(),
            },
          ]
        : []),
      ...dbConnections.map((w) => ({
        id: w.id,
        namaProvider: w.provider.nama_provider,
        urlLogoProvider: w.provider.url_logo || undefined,
        nomorAkunEwallet: w.nomor_akun_ewallet,
        saldoSaatIni: w.saldo_terkini,
        statusKoneksi: w.status_koneksi as "CONNECTED" | "DISCONNECTED" | "TOKEN_EXPIRED",
        waktuPembaruanSaldo: w.waktu_sinkronisasi_terakhir.toISOString(),
      })),
    ];

    // 5. Periksa / perbarui pengaturan dashboard agar total saldo selalu sinkron
    let settings = await prisma.userDashboardSetting.findUnique({
      where: { userId: user.id },
    });

    if (!settings) {
      settings = await prisma.userDashboardSetting.create({
        data: {
          userId: user.id,
          mode_privasi_saldo: false,
          total_saldo_agregasi: totalAggregated,
          waktu_sinkronisasi_terakhir: new Date(),
        },
      });
    } else if (settings.total_saldo_agregasi !== totalAggregated) {
      settings = await prisma.userDashboardSetting.update({
        where: { id: settings.id },
        data: {
          total_saldo_agregasi: totalAggregated,
          waktu_sinkronisasi_terakhir: new Date(),
        },
      });
    }

    // 6. Catatan mutasi terbaru (hanya seed contoh mutasi untuk akun demo)
    let activities = await prisma.dashboardRecentActivity.findMany({
      where: { userId: user.id },
      orderBy: { waktu_transaksi: "desc" },
      take: 5,
    });

    if (isDemo && activities.length === 0) {
      await prisma.dashboardRecentActivity.createMany({
        data: [
          {
            userId: user.id,
            jenis_transaksi: "QRIS",
            metode_atau_tujuan: "Kopi Kenangan · GoPay",
            nominal: 42000,
            arah_arus_dana: "OUT",
            waktu_transaksi: new Date(Date.now() - 25 * 60 * 1000),
          },
          {
            userId: user.id,
            jenis_transaksi: "PPOB",
            metode_atau_tujuan: "Spotify Premium · DANA",
            nominal: 54990,
            arah_arus_dana: "OUT",
            waktu_transaksi: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
          {
            userId: user.id,
            jenis_transaksi: "TOP_UP",
            metode_atau_tujuan: "Top Up ShopeePay · U-LET",
            nominal: 150000,
            arah_arus_dana: "IN",
            waktu_transaksi: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
        ],
      });

      activities = await prisma.dashboardRecentActivity.findMany({
        where: { userId: user.id },
        orderBy: { waktu_transaksi: "desc" },
        take: 5,
      });
    }

    if (isDemo) {
      await SubscriptionService.seedDemoSubscriptionsIfFirstTime(user.id);
    }

    const [profileRecord, subData] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { url_foto_profil: true },
      }),
      SubscriptionService.getDashboardPayload(user.id),
    ]);

    const activeSubs = await prisma.userSubscription.findMany({
      where: { userId: user.id, status_langganan: "ACTIVE" },
      orderBy: [{ tanggal_jatuh_tempo: "asc" }, { nama_layanan: "asc" }],
    });

    const subscriptionReminderCount = computeActiveNotifications(
      subData.subscriptions || [],
      getTodayMidnight()
    ).length;

    return {
      user: {
        id: user.id,
        nama: user.nama || "Pengguna U-LET",
        nomorHp: user.nomor_hp || localPhone,
        email: user.email,
        statusKyc: user.status_kyc,
        limitTransaksi: user.limit_transaksi,
        urlFotoProfil: profileRecord?.url_foto_profil || null,
      },
      settings: {
        id: settings.id,
        modePrivasiSaldo: settings.mode_privasi_saldo,
        totalSaldoAgregasi: settings.total_saldo_agregasi,
        waktuSinkronisasiTerakhir: settings.waktu_sinkronisasi_terakhir.toISOString(),
      },
      ewallets: ewalletsPayload,
      activities: activities.map((a) => ({
        id: a.id,
        transactionId: a.transaction_id,
        jenisTransaksi: a.jenis_transaksi as "KIRIM" | "TOP_UP" | "QRIS" | "PPOB",
        metodeAtauTujuan: a.metode_atau_tujuan,
        nominal: a.nominal,
        arahArusDana: a.arah_arus_dana as "IN" | "OUT",
        waktuTransaksi: a.waktu_transaksi.toISOString(),
      })),
      subscriptions: activeSubs.map((s) => {
        const d = s.tanggal_jatuh_tempo;
        return {
          id: s.id,
          name: s.nama_layanan,
          amount: Math.round(s.nominal_pembayaran),
          dueDate: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
            2,
            "0"
          )}-${String(d.getUTCDate()).padStart(2, "0")}`,
        };
      }),
      subscriptionReminderCount,
    };
  }

  /**
   * Mengubah status mode privasi sensor saldo (AC-03)
   */
  static async togglePrivacyMode(userId: string, enabled: boolean) {
    const settings = await prisma.userDashboardSetting.upsert({
      where: { userId },
      update: { mode_privasi_saldo: enabled },
      create: {
        userId,
        mode_privasi_saldo: enabled,
        total_saldo_agregasi: 0,
      },
    });

    return {
      success: true,
      modePrivasiSaldo: settings.mode_privasi_saldo,
    };
  }

  /**
   * Menghubungkan e-wallet baru ke dalam vault (AC-07, BR-03)
   */
  static async connectEwallet(data: {
    userId: string;
    namaProvider: string;
    nomorAkunEwallet: string;
    saldoAwal?: number;
  }) {
    const saldo = data.saldoAwal ?? 300000;
    const kode = data.namaProvider.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

    let prov = await prisma.supportedEwalletProvider.findUnique({
      where: { kode_provider: kode },
    });
    if (!prov) {
      prov = await prisma.supportedEwalletProvider.create({
        data: {
          kode_provider: kode,
          nama_provider: data.namaProvider,
          kategori: ["BCA", "BRI", "MANDIRI", "BNI", "BSI"].includes(kode) ? "BANK" : "E-WALLET",
          status_layanan_aktif: true,
        },
      });
    }

    const existing = await prisma.userEwalletConnection.findFirst({
      where: {
        userId: data.userId,
        providerId: prov.id,
      },
    });

    if (existing) {
      await prisma.userEwalletConnection.update({
        where: { id: existing.id },
        data: {
          nomor_akun_ewallet: data.nomorAkunEwallet,
          saldo_terkini: saldo,
          status_koneksi: "CONNECTED",
          waktu_sinkronisasi_terakhir: new Date(),
        },
      });
    } else {
      const tokenHash = await bcrypt.hash(`TOKEN_${kode}_${data.userId}`, 6);
      await prisma.userEwalletConnection.create({
        data: {
          userId: data.userId,
          providerId: prov.id,
          nomor_akun_ewallet: data.nomorAkunEwallet,
          saldo_terkini: saldo,
          status_koneksi: "CONNECTED",
          access_token_encrypted: tokenHash,
          waktu_terhubung: new Date(),
          waktu_sinkronisasi_terakhir: new Date(),
        },
      });
    }

    return await this.syncBalance(data.userId);
  }

  /**
   * Sinkronisasi akumulasi total saldo dari dompet internal + sumber eksternal terhubung
   */
  static async syncBalance(userId: string) {
    const [internalWallet, connections] = await Promise.all([
      prisma.uletInternalWallet.findUnique({ where: { userId } }),
      prisma.userEwalletConnection.findMany({
        where: { userId, status_koneksi: "CONNECTED" },
      }),
    ]);

    const externalTotal = connections.reduce((acc, curr) => acc + curr.saldo_terkini, 0);
    const total = (internalWallet?.saldo_aktif || 0) + externalTotal;

    const updated = await prisma.userDashboardSetting.upsert({
      where: { userId },
      update: {
        total_saldo_agregasi: total,
        waktu_sinkronisasi_terakhir: new Date(),
      },
      create: {
        userId,
        total_saldo_agregasi: total,
        mode_privasi_saldo: false,
        waktu_sinkronisasi_terakhir: new Date(),
      },
    });

    return {
      success: true,
      totalSaldoAgregasi: updated.total_saldo_agregasi,
      waktuSinkronisasiTerakhir: updated.waktu_sinkronisasi_terakhir.toISOString(),
    };
  }

  /**
   * Melakukan transaksi cepat (QRIS) dengan validasi PIN
   */
  static async executeQuickTransaction(data: {
    userId: string;
    jenisTransaksi: "KIRIM" | "TOP_UP" | "QRIS" | "PPOB";
    metodeAtauTujuan: string;
    nominal: number;
    arahArusDana: "IN" | "OUT";
    pin?: string;
  }) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    // Jika transaksi keluar (OUT) dan memerlukan PIN, verifikasi ketat dengan bcrypt
    if (data.arahArusDana === "OUT" && data.pin) {
      let isPinValid = false;
      if (user.pin_hash) {
        isPinValid = await bcrypt.compare(data.pin, user.pin_hash);
      } else if (isDemoAccount(user) && data.pin === "123456") {
        isPinValid = true;
      }
      if (!isPinValid) {
        throw new Error("PIN keamanan tidak sesuai. Transaksi dibatalkan.");
      }
    }

    const newActivity = await prisma.dashboardRecentActivity.create({
      data: {
        userId: user.id,
        jenis_transaksi: data.jenisTransaksi,
        metode_atau_tujuan: data.metodeAtauTujuan,
        nominal: data.nominal,
        arah_arus_dana: data.arahArusDana,
        waktu_transaksi: new Date(),
      },
    });

    const primaryWallet = await prisma.userEwalletConnection.findFirst({
      where: { userId: user.id, status_koneksi: "CONNECTED" },
    });

    if (primaryWallet) {
      const newBalance =
        data.arahArusDana === "IN"
          ? primaryWallet.saldo_terkini + data.nominal
          : Math.max(0, primaryWallet.saldo_terkini - data.nominal);

      await prisma.userEwalletConnection.update({
        where: { id: primaryWallet.id },
        data: {
          saldo_terkini: newBalance,
          waktu_sinkronisasi_terakhir: new Date(),
        },
      });
    } else if (data.arahArusDana === "IN") {
      await prisma.uletInternalWallet.upsert({
        where: { userId: user.id },
        update: { saldo_aktif: { increment: data.nominal }, waktu_diperbarui: new Date() },
        create: { userId: user.id, saldo_aktif: data.nominal },
      });
    }

    await this.syncBalance(user.id);

    return {
      success: true,
      activity: newActivity,
      message: `Transaksi ${data.jenisTransaksi} sebesar Rp${data.nominal.toLocaleString("id-ID")} berhasil diproses.`,
    };
  }

  /**
   * Simulasi toggle status e-KYC
   */
  static async toggleKyc(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new Error("Pengguna tidak ditemukan.");

    const nextStatus = !user.status_kyc;
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        status_kyc: nextStatus,
        limit_transaksi: nextStatus ? 20000000 : 2000000,
      },
    });

    return {
      success: true,
      statusKyc: updated.status_kyc,
      limitTransaksi: updated.limit_transaksi,
    };
  }
}

export default DashboardService;
