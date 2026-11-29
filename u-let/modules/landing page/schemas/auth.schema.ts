import { z } from "zod";

// Schema validasi pendaftaran / autentikasi cepat
export const RegisterAuthSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(100, "Nama terlalu panjang")
    .optional()
    .or(z.literal("")),
  emailOrPhone: z
    .string()
    .trim()
    .min(4, "Email atau nomor HP wajib diisi")
    .refine(
      (val) => {
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        const isPhone = /^(\+62|62|0)[0-9]{8,15}$/.test(val.replace(/[\s-]/g, ""));
        return isEmail || isPhone;
      },
      {
        message: "Format harus berupa alamat email valid atau nomor telepon seluler aktif",
      }
    ),
  password: z
    .string()
    .min(6, "Kata sandi atau PIN keamanan minimal 6 karakter")
    .max(50, "Kata sandi maksimal 50 karakter"),
  actionChoice: z.enum(["daftar", "masuk"]).default("daftar"),
});

export type RegisterAuthInput = z.infer<typeof RegisterAuthSchema>;

// Schema validasi pencatatan sesi (US-01: app_sessions)
export const SessionTrackSchema = z.object({
  pilihan_aksi: z.enum(["daftar", "masuk"]).nullable().optional(),
  sudah_lihat_landing: z.boolean().default(true),
  userAgent: z.string().optional(),
});

export type SessionTrackInput = z.infer<typeof SessionTrackSchema>;
