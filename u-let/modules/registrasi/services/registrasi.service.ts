import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { Step1DataDiriSchema, Step3PinSchema } from "../schemas/registrasi.schema";

export function formatNomorHp(nomor: string): string {
  const clean = nomor.replace(/[^0-9]/g, "");
  if (clean.startsWith("62")) {
    return `+${clean}`;
  }
  if (clean.startsWith("0")) {
    return `+62${clean.slice(1)}`;
  }
  return `+62${clean}`;
}

export class RegistrasiService {
  /**
   * Langkah 1: Validasi Data Diri, cek keunikan, simpan user awal (status_verifikasi = false), dan kirim OTP
   */
  static async startRegistration(data: {
    nama: string;
    nomorHp: string;
    email: string;
    kanalPengiriman: "whatsapp" | "sms";
    password?: string;
  }) {
    const formattedPhone = formatNomorHp(data.nomorHp);
    const emailLower = data.email.toLowerCase().trim();

    // 1. Cek ketersediaan nomor HP & email di database (AC-02)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ nomor_hp: formattedPhone }, { email: emailLower }],
      },
    });

    if (existingUser) {
      if (existingUser.status_verifikasi) {
        if (existingUser.nomor_hp === formattedPhone) {
          throw new Error("Nomor HP sudah terdaftar. Silakan gunakan nomor lain atau masuk ke akun Anda.");
        }
        if (existingUser.email === emailLower) {
          throw new Error("Alamat email sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.");
        }
      } else {
        // Jika akun belum diverifikasi sebelumnya, kita perbarui datanya
        let passwordHash: string | undefined = undefined;
        if (data.password) {
          passwordHash = await bcrypt.hash(data.password, 10);
        }

        const updatedUser = await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            nama: data.nama,
            nomor_hp: formattedPhone,
            email: emailLower,
            ...(passwordHash ? { passwordHash } : {}),
            waktu_daftar: new Date(),
          },
        });

        // Buat kode OTP baru (6 digit)
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 menit

        await prisma.otpVerification.create({
          data: {
            userId: updatedUser.id,
            kode_otp: otpCode,
            kanal_pengiriman: data.kanalPengiriman,
            sudah_terverifikasi: false,
            waktu_kadaluarsa: expiresAt,
          },
        });

        return {
          userId: updatedUser.id,
          phone: formattedPhone,
          channel: data.kanalPengiriman,
          debugOtp: otpCode,
          expiresAt: expiresAt.toISOString(),
        };
      }
    }

    // 2. Jika user baru, hash password awal jika ada dan buat record user (status_verifikasi: false)
    let passwordHash: string | undefined = undefined;
    if (data.password) {
      passwordHash = await bcrypt.hash(data.password, 10);
    }

    const newUser = await prisma.user.create({
      data: {
        nama: data.nama,
        nomor_hp: formattedPhone,
        email: emailLower,
        passwordHash: passwordHash || null,
        status_verifikasi: false,
        status_kyc: false,
        limit_transaksi: 2000000,
      },
    });

    // 3. Buat dan kirim kode OTP 6 digit (AC-03, BR-03)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 menit

    await prisma.otpVerification.create({
      data: {
        userId: newUser.id,
        kode_otp: otpCode,
        kanal_pengiriman: data.kanalPengiriman,
        sudah_terverifikasi: false,
        waktu_kadaluarsa: expiresAt,
      },
    });

    return {
      userId: newUser.id,
      phone: formattedPhone,
      channel: data.kanalPengiriman,
      debugOtp: otpCode,
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Langkah 2: Verifikasi Kode OTP (AC-04)
   */
  static async verifyOtp(userId: string, otpCode: string) {
    const latestOtp = await prisma.otpVerification.findFirst({
      where: {
        userId,
        sudah_terverifikasi: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!latestOtp) {
      throw new Error("Permintaan OTP tidak ditemukan atau sudah kadaluarsa. Silakan kirim ulang kode.");
    }

    if (new Date() > latestOtp.waktu_kadaluarsa) {
      throw new Error("Kode OTP telah kedaluwarsa. Silakan tekan 'Kirim ulang kode'.");
    }

    if (latestOtp.kode_otp !== otpCode) {
      throw new Error("Kode OTP yang Anda masukkan salah. Periksa kembali SMS atau WhatsApp Anda.");
    }

    // Tandai OTP dan User sebagai terverifikasi
    await prisma.otpVerification.update({
      where: { id: latestOtp.id },
      data: { sudah_terverifikasi: true },
    });

    await prisma.user.update({
      where: { id: userId },
      data: { status_verifikasi: true },
    });

    return { success: true };
  }

  /**
   * Kirim Ulang OTP (Resend OTP - BR-03)
   */
  static async resendOtp(userId: string, kanal?: "whatsapp" | "sms") {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan");
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.otpVerification.create({
      data: {
        userId: user.id,
        kode_otp: otpCode,
        kanal_pengiriman: kanal || "whatsapp",
        sudah_terverifikasi: false,
        waktu_kadaluarsa: expiresAt,
      },
    });

    return {
      debugOtp: otpCode,
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Langkah 3: Simpan PIN Keamanan & Password (AC-05, BR-02)
   * PIN dan Password di-hash menggunakan bcrypt
   */
  static async setPinAndPassword(userId: string, pin: string, password?: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("Pengguna tidak ditemukan");
    }

    // Hash PIN dengan bcrypt (10 rounds)
    const pinHash = await bcrypt.hash(pin, 10);

    let passwordHash = user.passwordHash;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        pin_hash: pinHash,
        ...(passwordHash ? { passwordHash } : {}),
      },
    });

    // Pastikan dompet internal dan pengaturan dashboard baru mulai dengan saldo 0
    await prisma.uletInternalWallet.upsert({
      where: { userId: updatedUser.id },
      update: {},
      create: {
        userId: updatedUser.id,
        saldo_aktif: 0,
      },
    });

    await prisma.userDashboardSetting.upsert({
      where: { userId: updatedUser.id },
      update: {},
      create: {
        userId: updatedUser.id,
        mode_privasi_saldo: false,
        total_saldo_agregasi: 0,
      },
    });

    return {
      id: updatedUser.id,
      nama: updatedUser.nama,
      nomor_hp: updatedUser.nomor_hp,
      email: updatedUser.email,
      status_verifikasi: updatedUser.status_verifikasi,
      status_kyc: updatedUser.status_kyc,
      limit_transaksi: updatedUser.limit_transaksi,
    };
  }

  /**
   * Langkah 4: Penanganan Pilihan e-KYC (AC-06)
   */
  static async updateKyc(userId: string, choice: "now" | "later") {
    // Pengguna tetap berstatus belum KYC sampai verifikasi KTP dan Wajah diselesaikan
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        status_kyc: false,
        limit_transaksi: 2000000,
      },
    });

    return {
      id: user.id,
      nama: user.nama,
      email: user.email,
      nomor_hp: user.nomor_hp,
      status_kyc: false,
      limit_transaksi: 2000000,
    };
  }
}
