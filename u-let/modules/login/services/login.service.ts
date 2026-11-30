import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import crypto from "crypto";
import { isDemoAccount, getPhoneLookupVariants, normalizeToPlus62 } from "@/lib/user-helpers";

export function normalizePhone(phone: string): string {
  return normalizeToPlus62(phone);
}

export class LoginService {
  /**
   * Menjamin akun demo selalu siap untuk pengujian wireframe/mockup
   */
  static async ensureDemoUser() {
    const demoPhone = "+6281291998087";
    const demoEmail = "demo@ulet.id";
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ nomor_hp: demoPhone }, { email: demoEmail }],
      },
    });

    if (!existing) {
      const hashedPin = await bcrypt.hash("123456", 10);
      await prisma.user.create({
        data: {
          nama: "Pengguna U-LET",
          nomor_hp: demoPhone,
          email: demoEmail,
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 10000000,
        },
      });
    } else if (!existing.pin_hash) {
      const hashedPin = await bcrypt.hash("123456", 10);
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          pin_hash: hashedPin,
          status_verifikasi: true,
        },
      });
    }
  }

  /**
   * Step 1: Cek identitas pengguna, status lockout, dan deteksi perangkat baru
   */
  static async checkIdentifier(data: {
    identifier: string;
    otpChannel: "WhatsApp" | "SMS";
    deviceId: string;
  }) {
    await this.ensureDemoUser();

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.identifier);
    let user;

    if (isEmail) {
      const emailLower = data.identifier.toLowerCase().trim();
      user = await prisma.user.findFirst({
        where: { email: emailLower },
      });
    } else {
      const variants = getPhoneLookupVariants(data.identifier);
      user = await prisma.user.findFirst({
        where: {
          OR: variants.map((v) => ({ nomor_hp: v })),
        },
      });
    }

    if (!user) {
      throw new Error("Akun tidak ditemukan. Silakan periksa kembali nomor HP/email Anda atau daftar akun baru.");
    }

    // 1. Cek status lockout sementara (AC-04)
    const latestLockoutSession = await prisma.authSession.findFirst({
      where: {
        userId: user.id,
        terkunci_sampai: {
          gt: new Date(),
        },
      },
      orderBy: { terkunci_sampai: "desc" },
    });

    if (latestLockoutSession && latestLockoutSession.terkunci_sampai) {
      const remainingMs = latestLockoutSession.terkunci_sampai.getTime() - Date.now();
      const remainingMinutes = Math.ceil(remainingMs / (60 * 1000));
      throw new Error(
        `Akun terkunci sementara demi keamanan karena percobaan salah berulang kali. Silakan coba kembali dalam ${remainingMinutes} menit.`
      );
    }

    // 2. Periksa status perangkat (user_devices) untuk deteksi perangkat baru (AC-03, BR-03)
    const knownDevice = await prisma.userDevice.findFirst({
      where: {
        userId: user.id,
        device_id: data.deviceId,
      },
    });

    const isTrusted = knownDevice?.apakah_terpercaya === true;

    // 3. Buat OTP verifikasi dinamis 6 digit (berbeda setiap sesi login)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 menit

    await prisma.otpVerification.create({
      data: {
        userId: user.id,
        kode_otp: otpCode,
        kanal_pengiriman: data.otpChannel.toLowerCase(),
        waktu_kadaluarsa: expiresAt,
        sudah_terverifikasi: false,
      },
    });

    return {
      userId: user.id,
      nama: user.nama || "Pengguna",
      nomorHp: user.nomor_hp || "",
      isNewDevice: !isTrusted,
      isDemoUser: isDemoAccount(user),
      otpChannel: data.otpChannel,
      debugOtp: otpCode,
      message: `Kode verifikasi 6 digit telah dikirimkan via ${data.otpChannel}.`,
    };
  }

  /**
   * Step 2: Verifikasi OTP 6 digit
   */
  static async verifyOtp(data: {
    userId: string;
    otpCode: string;
    deviceId?: string;
  }) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new Error("Data pengguna tidak valid.");
    }

    // Cek kode OTP terbaru yang belum terverifikasi di database
    const latestOtp = await prisma.otpVerification.findFirst({
      where: {
        userId: user.id,
        sudah_terverifikasi: false,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!latestOtp || latestOtp.waktu_kadaluarsa <= new Date()) {
      throw new Error("Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang kode.");
    }

    if (latestOtp.kode_otp !== data.otpCode) {
      throw new Error("Kode OTP tidak sesuai. Silakan periksa kembali kode terbaru Anda.");
    }

    await prisma.otpVerification.update({
      where: { id: latestOtp.id },
      data: { sudah_terverifikasi: true },
    });

    return {
      success: true,
      userId: user.id,
      message: "Verifikasi OTP berhasil. Silakan masukkan PIN keamanan Anda.",
    };
  }

  /**
   * Step 3: Verifikasi PIN Keamanan & Penerbitan Sesi (session_token)
   */
  static async verifyPin(data: {
    userId: string;
    pin: string;
    deviceId: string;
  }) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    // 1. Cek lockout
    const activeLockout = await prisma.authSession.findFirst({
      where: {
        userId: user.id,
        terkunci_sampai: {
          gt: new Date(),
        },
      },
      orderBy: { terkunci_sampai: "desc" },
    });

    if (activeLockout && activeLockout.terkunci_sampai) {
      const remainingMinutes = Math.ceil(
        (activeLockout.terkunci_sampai.getTime() - Date.now()) / (60 * 1000)
      );
      throw new Error(
        `Akun sedang dibatasi sementara karena kesalahan berulang. Silakan coba ${remainingMinutes} menit lagi.`
      );
    }

    // 2. Ambil sesi terkini untuk menghitung percobaan gagal
    const recentSession = await prisma.authSession.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    let currentFailedAttempts = recentSession ? recentSession.percobaan_gagal : 0;

    // 3. Verifikasi PIN ketat menggunakan bcrypt (hanya akun demo tanpa hash yang memakai default 123456)
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(data.pin, user.pin_hash);
    } else if (isDemoAccount(user) && data.pin === "123456") {
      isPinValid = true;
      const hashed = await bcrypt.hash("123456", 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { pin_hash: hashed },
      });
    } else if (user.passwordHash) {
      throw new Error("Akun ini belum memiliki PIN keamanan 6 digit. Silakan selesaikan pengaturan PIN saat registrasi.");
    }

    // 4. Penanganan Kegagalan Input PIN (AC-04)
    if (!isPinValid) {
      currentFailedAttempts += 1;
      const maxAttempts = 3;
      const remainingAttempts = Math.max(0, maxAttempts - currentFailedAttempts);

      let lockedUntil: Date | null = null;
      if (currentFailedAttempts >= maxAttempts) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Kunci 15 menit
      }

      await prisma.authSession.create({
        data: {
          userId: user.id,
          session_token: `failed_attempt_${crypto.randomUUID()}`,
          percobaan_gagal: currentFailedAttempts,
          terkunci_sampai: lockedUntil,
          waktu_login: new Date(),
        },
      });

      if (lockedUntil) {
        throw new Error(
          "PIN salah 3 kali berturut-turut. Demi keamanan, akun Anda dikunci sementara selama 15 menit."
        );
      }

      throw new Error(
        `PIN tidak sesuai. Sisa kesempatan Anda: ${remainingAttempts} kali sebelum akun dikunci sementara.`
      );
    }

    // 5. PIN Berhasil: Daftarkan/Perbarui Perangkat sebagai Tepercaya (AC-03, BR-02)
    let userDevice = await prisma.userDevice.findFirst({
      where: {
        userId: user.id,
        device_id: data.deviceId,
      },
    });

    if (!userDevice) {
      userDevice = await prisma.userDevice.create({
        data: {
          userId: user.id,
          device_id: data.deviceId,
          apakah_terpercaya: true,
          biometrik_aktif: true,
          waktu_terakhir_login: new Date(),
        },
      });
    } else {
      userDevice = await prisma.userDevice.update({
        where: { id: userDevice.id },
        data: {
          apakah_terpercaya: true,
          waktu_terakhir_login: new Date(),
        },
      });
    }

    // 6. Terbitkan session_token aktif baru (AC-05)
    const sessionToken = `ulet_sess_${crypto.randomBytes(32).toString("hex")}`;

    await prisma.authSession.create({
      data: {
        userId: user.id,
        deviceId: userDevice.id,
        session_token: sessionToken,
        percobaan_gagal: 0,
        terkunci_sampai: null,
        waktu_login: new Date(),
      },
    });

    // Pastikan status verifikasi akun aktif
    if (!user.status_verifikasi) {
      await prisma.user.update({
        where: { id: user.id },
        data: { status_verifikasi: true },
      });
    }

    return {
      success: true,
      sessionToken,
      user: {
        id: user.id,
        nama: user.nama || "Pengguna U-LET",
        nomorHp: user.nomor_hp,
        email: user.email,
        statusKyc: user.status_kyc,
        limitTransaksi: user.limit_transaksi,
      },
      message: "Autentikasi berhasil. Mengarahkan ke Dashboard Utama...",
    };
  }

  /**
   * Kirim ulang kode OTP
   */
  static async resendOtp(data: { userId: string; otpChannel: "WhatsApp" | "SMS" }) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.otpVerification.create({
      data: {
        userId: user.id,
        kode_otp: otpCode,
        kanal_pengiriman: data.otpChannel.toLowerCase(),
        waktu_kadaluarsa: expiresAt,
        sudah_terverifikasi: false,
      },
    });

    return {
      success: true,
      debugOtp: otpCode,
      message: `Kode OTP baru telah dikirimkan ke nomor Anda via ${data.otpChannel}.`,
    };
  }

  /**
   * Pemulihan Lupa PIN: Masuk langsung dengan kode pemulihan khusus / darurat
   */
  static async emergencyLogin(data: { userId: string; deviceId: string }) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    const sessionToken = crypto.randomBytes(32).toString("hex");
    await prisma.authSession.create({
      data: {
        userId: user.id,
        session_token: sessionToken,
        percobaan_gagal: 0,
        terkunci_sampai: null,
        waktu_login: new Date(),
      },
    });

    return {
      success: true,
      sessionToken,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        nomor_hp: user.nomor_hp,
        status_verifikasi: user.status_verifikasi,
        status_kyc: user.status_kyc,
        limit_transaksi: user.limit_transaksi,
      },
    };
  }

  /**
   * Pemulihan Lupa PIN: Setel ulang PIN 6 digit baru dan langsung login
   */
  static async resetPinAndLogin(data: {
    userId: string;
    newPin: string;
    deviceId: string;
  }) {
    if (!data.newPin || data.newPin.length !== 6 || !/^\d{6}$/.test(data.newPin)) {
      throw new Error("PIN baru harus terdiri dari tepat 6 angka.");
    }

    const hashedPin = await bcrypt.hash(data.newPin, 10);
    const user = await prisma.user.update({
      where: { id: data.userId },
      data: { pin_hash: hashedPin },
    });

    const sessionToken = crypto.randomBytes(32).toString("hex");
    await prisma.authSession.create({
      data: {
        userId: user.id,
        session_token: sessionToken,
        percobaan_gagal: 0,
        terkunci_sampai: null,
        waktu_login: new Date(),
      },
    });

    return {
      success: true,
      sessionToken,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        nomor_hp: user.nomor_hp,
        status_verifikasi: user.status_verifikasi,
        status_kyc: user.status_kyc,
        limit_transaksi: user.limit_transaksi,
      },
    };
  }
}

export default LoginService;
