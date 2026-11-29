import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { RegisterAuthSchema, SessionTrackSchema, RegisterAuthInput } from "../schemas/auth.schema";
import { isDemoAccount } from "@/lib/user-helpers";

/**
 * Mencatat atau memperbarui sesi pembukaan aplikasi (US-01 Landing Page & Splash Screen)
 * Tabel: app_sessions
 */
export async function recordAppSession(params?: {
  sessionId?: string;
  pilihan_aksi?: "daftar" | "masuk" | null;
  userAgent?: string;
  ipAddress?: string;
}) {
  const validated = SessionTrackSchema.parse({
    pilihan_aksi: params?.pilihan_aksi ?? null,
    sudah_lihat_landing: true,
    userAgent: params?.userAgent,
  });

  if (params?.sessionId) {
    try {
      const existing = await prisma.appSession.findUnique({
        where: { id: params.sessionId },
      });
      if (existing) {
        return await prisma.appSession.update({
          where: { id: params.sessionId },
          data: {
            sudah_lihat_landing: true,
            pilihan_aksi: validated.pilihan_aksi || existing.pilihan_aksi,
            waktu_akses: new Date(),
          },
        });
      }
    } catch {
      // jika gagal mencari by id, buat baru
    }
  }

  return await prisma.appSession.create({
    data: {
      sudah_lihat_landing: true,
      pilihan_aksi: validated.pilihan_aksi ?? null,
      waktu_akses: new Date(),
      userAgent: params?.userAgent,
      ipAddress: params?.ipAddress,
    },
  });
}

/**
 * Memproses pendaftaran / autentikasi cepat pengguna dari landing page modal
 * - Validasi input dengan Zod
 * - Hash password menggunakan bcrypt
 * - Menyimpan pengguna ke tabel users
 * - Menghubungkan sesi ke tabel app_sessions
 */
export async function processAuthFromLanding(rawInput: unknown, meta?: { userAgent?: string; ipAddress?: string }) {
  // 1. Validasi input dengan Zod
  const validated: RegisterAuthInput = RegisterAuthSchema.parse(rawInput);

  // 2. Hash kata sandi dengan bcrypt (salt rounds = 10)
  const passwordHash = await bcrypt.hash(validated.password, 10);

  const identifier = validated.emailOrPhone.trim();
  const isEmail = identifier.includes("@");
  const email = isEmail ? identifier.toLowerCase() : null;
  const nomor_hp = !isEmail ? identifier.replace(/[\s-]/g, "") : null;

  // 3. Simpan atau perbarui user di database
  let user = null;
  if (email) {
    user = await prisma.user.findUnique({ where: { email } });
  } else if (nomor_hp) {
    user = await prisma.user.findUnique({ where: { nomor_hp } });
  }

  if (validated.actionChoice === "daftar") {
    if (!user) {
      user = await prisma.user.create({
        data: {
          nama: validated.nama || (email ? email.split("@")[0] : `User ${nomor_hp?.slice(-4)}`),
          email,
          nomor_hp,
          passwordHash,
          status_verifikasi: false,
          status_kyc: false,
          limit_transaksi: 2000000,
          waktu_daftar: new Date(),
        },
      });
      await prisma.uletInternalWallet.create({
        data: { userId: user.id, saldo_aktif: 0 },
      });
      await prisma.userDashboardSetting.create({
        data: { userId: user.id, mode_privasi_saldo: false, total_saldo_agregasi: 0 },
      });
    } else {
      // Perbarui password hash jika user sudah ada namun belum berstatus verifikasi
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          nama: validated.nama || user.nama,
        },
      });
    }
  } else {
    // Mode masuk (login)
    if (user && user.passwordHash) {
      const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
      if (!isMatch) {
        throw new Error("Kombinasi email/nomor HP dan kata sandi tidak cocok");
      }
    } else if (!user) {
      if (isDemoAccount({ email, nomor_hp })) {
        // Akun demo fallback
        const demoPinHash = await bcrypt.hash("123456", 10);
        user = await prisma.user.create({
          data: {
            nama: validated.nama || "Faza Aghniya Nafisah",
            email: "demo@ulet.id",
            nomor_hp: "+6281291998087",
            passwordHash,
            pin_hash: demoPinHash,
            status_verifikasi: true,
            status_kyc: false,
            limit_transaksi: 2000000,
            waktu_daftar: new Date(),
          },
        });
      } else {
        throw new Error("Akun tidak ditemukan. Silakan periksa kembali atau daftar akun baru.");
      }
    }
  }

  // 4. Catat ke tabel app_sessions dengan relasi userId dan pilihan_aksi
  const session = await prisma.appSession.create({
    data: {
      userId: user.id,
      sudah_lihat_landing: true,
      pilihan_aksi: validated.actionChoice,
      waktu_akses: new Date(),
      userAgent: meta?.userAgent,
      ipAddress: meta?.ipAddress,
    },
  });

  return {
    success: true,
    action: validated.actionChoice,
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      nomor_hp: user.nomor_hp,
      status_verifikasi: user.status_verifikasi,
    },
    session: {
      id: session.id,
      sudah_lihat_landing: session.sudah_lihat_landing,
      pilihan_aksi: session.pilihan_aksi,
      waktu_akses: session.waktu_akses,
    },
  };
}
