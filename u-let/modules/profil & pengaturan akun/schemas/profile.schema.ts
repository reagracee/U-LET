import { z } from "zod";

export const updateProfileSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(100, "Nama lengkap terlalu panjang"),
  nomorHp: z
    .string()
    .trim()
    .min(10, "Nomor HP minimal 10 digit")
    .max(16, "Nomor HP maksimal 16 digit")
    .regex(/^(\+62|62|08)[0-9]{8,13}$/, "Format nomor HP tidak valid (contoh: +6281291998087 atau 081291998087)"),
  email: z
    .string()
    .trim()
    .email("Format alamat email tidak valid"),
  urlFotoProfil: z.string().nullable().optional(),
});

export const changePinSchema = z
  .object({
    pinLama: z
      .string()
      .trim()
      .length(6, "PIN lama harus 6 digit angka")
      .regex(/^\d{6}$/, "PIN lama hanya boleh berupa angka"),
    pinBaru: z
      .string()
      .trim()
      .length(6, "PIN baru harus 6 digit angka")
      .regex(/^\d{6}$/, "PIN baru hanya boleh berupa angka"),
    konfirmasiPinBaru: z
      .string()
      .trim()
      .length(6, "Konfirmasi PIN baru harus 6 digit angka")
      .regex(/^\d{6}$/, "Konfirmasi PIN hanya boleh berupa angka"),
  })
  .refine((data) => data.pinBaru === data.konfirmasiPinBaru, {
    message: "Konfirmasi PIN baru tidak cocok dengan PIN baru",
    path: ["konfirmasiPinBaru"],
  })
  .refine((data) => data.pinLama !== data.pinBaru, {
    message: "PIN baru harus berbeda dari PIN saat ini",
    path: ["pinBaru"],
  });

export const verifyEmailSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  kodeOtp: z
    .string()
    .trim()
    .length(6, "Kode OTP verifikasi email harus 6 digit")
    .regex(/^\d{6}$/, "Kode OTP hanya boleh berisi angka"),
});

export const deleteAccountSchema = z.object({
  pin: z
    .string()
    .trim()
    .length(6, "PIN konfirmasi harus 6 digit")
    .regex(/^\d{6}$/, "PIN hanya boleh berupa angka"),
  konfirmasi: z.literal(true, {
    message: "Konfirmasi penghapusan akun wajib disetujui",
  }),
});

export const languageSchema = z.object({
  language: z.enum(["ID", "EN"], {
    message: "Pilihan bahasa harus ID atau EN",
  }),
});

export const ratingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  kategori: z.string().optional(),
  catatan: z.string().max(500, "Catatan maksimal 500 karakter").optional(),
});
