import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { SubmitKtpInput, SubmitLivenessInput } from "../schemas/kyc.schema";

export class KycService {
  /**
   * Helper untuk mencari atau menyiapkan pengguna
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
        orderBy: { waktu_daftar: "desc" },
      });
    }

    if (!user) {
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

    return user;
  }

  /**
   * Mengambil status verifikasi KYC & limit akun pengguna
   */
  static async getKycStatus(userId?: string) {
    const user = await this.resolveUser(userId);

    // Ambil riwayat verifikasi kyc terbaru
    const latestKyc = await prisma.kycVerification.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    // Pastikan konfigurasi limit akun tersedia
    let accountLimit = await prisma.userAccountLimit.findUnique({
      where: { userId: user.id },
    });

    if (!accountLimit) {
      accountLimit = await prisma.userAccountLimit.create({
        data: {
          userId: user.id,
          batas_maksimal_saldo: user.status_kyc ? 20000000 : 2000000,
          akses_transfer: user.status_kyc,
          akses_tarik_tunai: user.status_kyc,
          akses_fitur_lanjutan: user.status_kyc,
        },
      });
    }

    return {
      user: {
        id: user.id,
        nama: user.nama || "Faza Aghniya Nafisah",
        email: user.email,
        nomor_hp: user.nomor_hp,
        status_kyc: user.status_kyc,
        limit_transaksi: user.limit_transaksi,
      },
      kycVerification: latestKyc,
      accountLimit,
    };
  }

  /**
   * AC-01: Opsi Deferred e-KYC (Verify Later / Tunda Verifikasi)
   * Menetapkan limit akun standar Rp2.000.000 dan membatasi akses transfer/tarik tunai
   */
  static async deferKyc(userId?: string) {
    const user = await this.resolveUser(userId);

    // Catat log deferred di kyc_verifications
    const kycRecord = await prisma.kycVerification.create({
      data: {
        userId: user.id,
        status_kyc: "UNVERIFIED",
        ditunda_sementara: true,
        alasan_penolakan: null,
      },
    });

    // Perbarui konfigurasi limit saldo unverified (Rp2.000.000)
    const accountLimit = await prisma.userAccountLimit.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        batas_maksimal_saldo: 2000000,
        akses_transfer: false,
        akses_tarik_tunai: false,
        akses_fitur_lanjutan: false,
      },
      update: {
        batas_maksimal_saldo: 2000000,
        akses_transfer: false,
        akses_tarik_tunai: false,
        akses_fitur_lanjutan: false,
        waktu_diperbarui: new Date(),
      },
    });

    // Update user row
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        status_kyc: false,
        limit_transaksi: 2000000,
      },
    });

    return {
      success: true,
      status_kyc: "UNVERIFIED",
      ditunda_sementara: true,
      user: updatedUser,
      accountLimit,
      kycRecord,
    };
  }

  /**
   * AC-02: Unggah foto KTP dan simpan hasil konfirmasi OCR
   */
  static async submitKtp(userId: string | undefined, input: SubmitKtpInput) {
    const user = await this.resolveUser(userId);

    // Catat data KTP
    const kycRecord = await prisma.kycVerification.create({
      data: {
        userId: user.id,
        status_kyc: "PENDING_VERIFICATION",
        ditunda_sementara: false,
        url_foto_ktp: input.urlFotoKtp,
        waktu_pengajuan: new Date(),
      },
    });

    // Update nama user jika nama KTP valid
    if (input.ocrData.nama && (!user.nama || user.nama === "Pengguna U-LET")) {
      await prisma.user.update({
        where: { id: user.id },
        data: { nama: input.ocrData.nama },
      });
      await prisma.userProfile.updateMany({
        where: { userId: user.id },
        data: { nama_lengkap: input.ocrData.nama, waktu_diperbarui: new Date() },
      });
    }

    return {
      success: true,
      status_kyc: "PENDING_VERIFICATION",
      kycRecord,
      ocrData: input.ocrData,
    };
  }

  /**
   * AC-03 & AC-04: Liveness Check & Pembaruan Status Akun menjadi VERIFIED
   * Menaikkan batas limit saldo ke Rp20.000.000 dan membuka seluruh hak akses transaksi
   */
  static async submitLivenessAndVerify(userId: string | undefined, input: SubmitLivenessInput) {
    const user = await this.resolveUser(userId);

    // Cari rekaman kyc terakhir yang masih pending atau buat baru
    const existingKyc = await prisma.kycVerification.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    let kycRecord;
    if (existingKyc && existingKyc.status_kyc === "PENDING_VERIFICATION") {
      kycRecord = await prisma.kycVerification.update({
        where: { id: existingKyc.id },
        data: {
          status_kyc: "VERIFIED",
          token_liveness: input.tokenLiveness,
          waktu_diverifikasi: new Date(),
          ditunda_sementara: false,
        },
      });
    } else {
      kycRecord = await prisma.kycVerification.create({
        data: {
          userId: user.id,
          status_kyc: "VERIFIED",
          token_liveness: input.tokenLiveness,
          waktu_pengajuan: new Date(),
          waktu_diverifikasi: new Date(),
          ditunda_sementara: false,
        },
      });
    }

    // Update limit akun menjadi Rp20.000.000 (BR-02: Hak Akses Akun Terverifikasi Penuh)
    const accountLimit = await prisma.userAccountLimit.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        batas_maksimal_saldo: 20000000,
        akses_transfer: true,
        akses_tarik_tunai: true,
        akses_fitur_lanjutan: true,
      },
      update: {
        batas_maksimal_saldo: 20000000,
        akses_transfer: true,
        akses_tarik_tunai: true,
        akses_fitur_lanjutan: true,
        waktu_diperbarui: new Date(),
      },
    });

    // Update table User
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        status_kyc: true,
        limit_transaksi: 20000000,
      },
    });

    await prisma.userProfile.updateMany({
      where: { userId: user.id },
      data: {
        status_kyc: "VERIFIED",
        waktu_diperbarui: new Date(),
      },
    });

    return {
      success: true,
      status_kyc: "VERIFIED",
      user: updatedUser,
      accountLimit,
      kycRecord,
    };
  }
}
