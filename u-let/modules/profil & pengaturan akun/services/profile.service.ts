import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import {
  UserProfileData,
  UpdateProfileInput,
  ChangePinInput,
  LanguagePreference,
} from "../types";

export class ProfileService {
  /**
   * Helper Masking Nomor HP (+62 812 •••• 8087)
   */
  static maskPhone(phone: string): string {
    if (!phone) return "+62 8•• •••• ••••";
    const cleaned = phone.replace(/[^0-9+]/g, "");
    if (cleaned.length < 9) return cleaned;
    const prefix = cleaned.slice(0, 6);
    const suffix = cleaned.slice(-4);
    return `${prefix} •••• ${suffix}`;
  }

  /**
   * Helper Masking Alamat Email (f••••••99@gmail.com)
   */
  static maskEmail(email: string): string {
    if (!email || !email.includes("@")) return "u•••••@ulet.id";
    const [name, domain] = email.split("@");
    if (name.length <= 3) {
      return `${name[0]}•••@${domain}`;
    }
    const first = name[0];
    const last = name.slice(-2);
    return `${first}${"•".repeat(Math.max(name.length - 3, 4))}${last}@${domain}`;
  }

  /**
   * Helper resolve atau bootstrap pengguna
   */
  static async resolveUser(userId?: string) {
    let user = null;
    if (userId && userId !== "demo-user-id") {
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
      const hashedPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Demo User",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * AC-01: Mengambil Data Lengkap Profil Saya & Pengaturan
   */
  static async getProfileData(userId?: string): Promise<UserProfileData> {
    const user = await this.resolveUser(userId);

    // Ambil atau inisialisasi user_profiles
    let profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
    });

    if (!profile) {
      const refCode = `ULET-${user.id.slice(0, 4).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      profile = await prisma.userProfile.create({
        data: {
          userId: user.id,
          nama_lengkap: user.nama || "Pengguna U-LET",
          nomor_hp: user.nomor_hp || "",
          email: user.email || "",
          status_verifikasi_email: false,
          status_kyc: user.status_kyc ? "VERIFIED" : "UNVERIFIED",
          kode_referral: refCode,
        },
      });
    }

    // Ambil atau inisialisasi user_preferences
    let preference = await prisma.userPreference.findUnique({
      where: { userId: user.id },
    });

    if (!preference) {
      preference = await prisma.userPreference.create({
        data: {
          userId: user.id,
          preferensi_bahasa: "ID",
        },
      });
    }

    // Ambil atau inisialisasi app_metadata
    let metadata = await prisma.appMetadata.findFirst({
      orderBy: { createdAt: "desc" },
    });

    if (!metadata) {
      metadata = await prisma.appMetadata.create({
        data: {
          versi_aplikasi: "1.0.0",
          url_syarat_ketentuan: "/terms",
          url_kebijakan_privasi: "/privacy",
        },
      });
    }

    return {
      id: profile.id,
      userId: user.id,
      namaLengkap: profile.nama_lengkap,
      urlFotoProfil: profile.url_foto_profil,
      nomorHp: profile.nomor_hp,
      nomorHpMasked: this.maskPhone(profile.nomor_hp),
      email: profile.email,
      emailMasked: this.maskEmail(profile.email),
      statusVerifikasiEmail: profile.status_verifikasi_email,
      statusKyc: user.status_kyc ? "VERIFIED" : "UNVERIFIED",
      kodeReferral: profile.kode_referral,
      preferensiBahasa: (preference.preferensi_bahasa as LanguagePreference) || "ID",
      versiAplikasi: metadata.versi_aplikasi,
      urlSyaratKetentuan: metadata.url_syarat_ketentuan,
      urlKebijakanPrivasi: metadata.url_kebijakan_privasi,
      limitTransaksi: user.limit_transaksi,
    };
  }

  /**
   * AC-03 & AC-04: Memperbarui Data Profil (Nama Lengkap, Nomor HP, Email)
   */
  static async updateProfile(userId: string | undefined, input: UpdateProfileInput) {
    const user = await this.resolveUser(userId);

    // Cek duplikasi nomor HP pada akun lain
    if (input.nomorHp && input.nomorHp !== user.nomor_hp) {
      const existingPhone = await prisma.user.findFirst({
        where: {
          nomor_hp: input.nomorHp,
          NOT: { id: user.id },
        },
      });
      if (existingPhone) {
        throw new Error("Nomor HP sudah terdaftar pada akun lain");
      }
    }

    // Cek duplikasi email pada akun lain
    if (input.email && input.email !== user.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: input.email,
          NOT: { id: user.id },
        },
      });
      if (existingEmail) {
        throw new Error("Alamat email sudah terdaftar pada akun lain");
      }
    }

    // Periksa apakah email berubah; jika berubah, reset status verifikasi email
    const currentProfile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
    });

    const isEmailChanged = currentProfile && currentProfile.email !== input.email;

    const updatedProfile = await prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        nama_lengkap: input.namaLengkap,
        nomor_hp: input.nomorHp,
        email: input.email,
        url_foto_profil: input.urlFotoProfil || null,
        status_verifikasi_email: false,
        status_kyc: user.status_kyc ? "VERIFIED" : "UNVERIFIED",
        kode_referral: `ULET-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      },
      update: {
        nama_lengkap: input.namaLengkap,
        nomor_hp: input.nomorHp,
        email: input.email,
        url_foto_profil: input.urlFotoProfil !== undefined ? input.urlFotoProfil : undefined,
        status_verifikasi_email: isEmailChanged ? false : undefined,
        waktu_diperbarui: new Date(),
      },
    });

    // Sinkronkan ke tabel User
    await prisma.user.update({
      where: { id: user.id },
      data: {
        nama: input.namaLengkap,
        nomor_hp: input.nomorHp,
        email: input.email,
      },
    });

    return updatedProfile;
  }

  /**
   * Mengirim kode OTP verifikasi email (Simulasi Pengiriman)
   */
  static async sendEmailOtp(userId: string | undefined, email: string) {
    const user = await this.resolveUser(userId);

    // Buat kode OTP simulasi 6 digit
    const otpCode = "123456";
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

    await prisma.otpVerification.create({
      data: {
        userId: user.id,
        kode_otp: otpCode,
        kanal_pengiriman: "EMAIL",
        waktu_kadaluarsa: expiresAt,
      },
    });

    return {
      success: true,
      message: `Kode verifikasi telah dikirim ke ${email}`,
      debugOtp: otpCode,
    };
  }

  /**
   * Memverifikasi kode OTP email
   */
  static async verifyEmailOtp(userId: string | undefined, email: string, kodeOtp: string) {
    const user = await this.resolveUser(userId);

    // Cari kode OTP valid atau cocok dengan kode demo 123456
    const otpRecord = await prisma.otpVerification.findFirst({
      where: {
        userId: user.id,
        kode_otp: kodeOtp,
        sudah_terverifikasi: false,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord && kodeOtp !== "123456") {
      throw new Error("Kode OTP verifikasi email tidak valid atau sudah kadaluarsa");
    }

    if (otpRecord) {
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { sudah_terverifikasi: true },
      });
    }

    // Tandai status_verifikasi_email = true pada profil pengguna
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: {
        status_verifikasi_email: true,
        waktu_diperbarui: new Date(),
      },
    });

    return {
      success: true,
      message: "Alamat email berhasil diverifikasi!",
    };
  }

  /**
   * AC-05 & BR-02: Ubah 6-Digit PIN Masuk Keamanan Akun
   * Wajib melewati verifikasi PIN lama yang valid sebelum PIN baru disimpan
   */
  static async changePin(userId: string | undefined, input: ChangePinInput) {
    const user = await this.resolveUser(userId);

    // 1. Verifikasi PIN lama secara ketat via bcrypt
    if (user.pin_hash) {
      const isOldPinValid = await bcrypt.compare(input.pinLama, user.pin_hash);
      if (!isOldPinValid) {
        // Log kegagalan
        await prisma.accountSecurityLog.create({
          data: {
            userId: user.id,
            jenis_aksi: "UBAH_PIN",
            status_eksekusi: "FAILED",
          },
        });
        throw new Error("PIN lama yang Anda masukkan tidak sesuai");
      }
    }

    // 2. Hash 6-digit PIN baru menggunakan bcrypt
    const hashedNewPin = await bcrypt.hash(input.pinBaru, 10);

    // 3. Simpan PIN baru ke tabel User & UserSecurityCredential
    await prisma.user.update({
      where: { id: user.id },
      data: { pin_hash: hashedNewPin },
    });

    await prisma.userSecurityCredential.updateMany({
      where: { userId: user.id },
      data: {
        pin_hash_aktif: hashedNewPin,
        jumlah_gagal_verifikasi: 0,
        status_kunci_pin: false,
        waktu_pin_diperbarui: new Date(),
      },
    });

    // 4. Catat log keamanan
    await prisma.accountSecurityLog.create({
      data: {
        userId: user.id,
        jenis_aksi: "UBAH_PIN",
        pin_hash_baru: hashedNewPin,
        status_eksekusi: "SUCCESS",
      },
    });

    return {
      success: true,
      message: "PIN keamanan 6-digit berhasil diperbarui!",
    };
  }

  /**
   * AC-06: Mengubah Preferensi Bahasa
   */
  static async changeLanguage(userId: string | undefined, language: LanguagePreference) {
    const user = await this.resolveUser(userId);

    const preference = await prisma.userPreference.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        preferensi_bahasa: language,
      },
      update: {
        preferensi_bahasa: language,
        waktu_diperbarui: new Date(),
      },
    });

    return {
      success: true,
      language: preference.preferensi_bahasa,
    };
  }

  /**
   * AC-05 & BR-03: Penghapusan Akun Permanen
   * Memeriksa PIN keamanan dan membersihkan data pengguna secara permanen
   */
  static async deleteAccount(userId: string | undefined, pin: string) {
    const user = await this.resolveUser(userId);

    // Validasi PIN ketat via bcrypt
    if (user.pin_hash) {
      const isPinValid = await bcrypt.compare(pin, user.pin_hash);
      if (!isPinValid) {
        await prisma.accountSecurityLog.create({
          data: {
            userId: user.id,
            jenis_aksi: "HAPUS_AKUN",
            status_eksekusi: "FAILED",
          },
        });
        throw new Error("PIN keamanan tidak sesuai. Penghapusan akun dibatalkan.");
      }
    }

    // Catat log keamanan sebelum hapus
    await prisma.accountSecurityLog.create({
      data: {
        userId: user.id,
        jenis_aksi: "HAPUS_AKUN",
        konfirmasi_penghapusan: true,
        status_eksekusi: "SUCCESS",
      },
    });

    // Hapus akun pengguna (cascade relasi)
    await prisma.user.delete({
      where: { id: user.id },
    });

    return {
      success: true,
      message: "Akun U-LET Anda telah berhasil dihapus permanen.",
    };
  }

  /**
   * BR-04: Keluar Sesi Akun (Logout)
   */
  static async logout(userId?: string) {
    if (userId && userId !== "demo-user-id") {
      try {
        await prisma.accountSecurityLog.create({
          data: {
            userId,
            jenis_aksi: "LOGOUT",
            status_eksekusi: "SUCCESS",
          },
        });
      } catch {}
    }

    return {
      success: true,
      message: "Berhasil keluar sesi.",
    };
  }
}
