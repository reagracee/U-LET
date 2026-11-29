import { z } from "zod";

export const kycOcrDataSchema = z.object({
  nik: z
    .string()
    .trim()
    .min(16, "NIK harus terdiri dari 16 digit angka")
    .max(16, "NIK tidak boleh lebih dari 16 digit")
    .regex(/^\d{16}$/, "NIK hanya boleh berisi 16 digit angka numerik"),
  nama: z
    .string()
    .trim()
    .min(2, "Nama pada KTP minimal 2 karakter")
    .max(100, "Nama terlalu panjang"),
  tempatLahir: z.string().trim().optional(),
  tanggalLahir: z
    .string()
    .trim()
    .min(4, "Tanggal lahir wajib diisi"),
  jenisKelamin: z.string().trim().optional(),
  alamat: z
    .string()
    .trim()
    .min(3, "Alamat pada KTP wajib diisi"),
  rtRw: z.string().trim().optional(),
  kelDesa: z.string().trim().optional(),
  kecamatan: z.string().trim().optional(),
  agama: z.string().trim().optional(),
  statusPerkawinan: z.string().trim().optional(),
  pekerjaan: z.string().trim().optional(),
  kewarganegaraan: z.string().trim().default("WNI"),
  berlakuHingga: z.string().trim().default("SEUMUR HIDUP"),
});

export const submitKtpSchema = z.object({
  userId: z.string().min(1, "User ID wajib disertakan"),
  urlFotoKtp: z.string().optional().default("simulated_ktp_encrypted_path.png"),
  ocrData: kycOcrDataSchema,
});

export const submitLivenessSchema = z.object({
  userId: z.string().min(1, "User ID wajib disertakan"),
  tokenLiveness: z.string().min(6, "Token liveness biometrik tidak valid"),
  livenessScore: z.number().min(0).max(1).optional().default(0.98),
});

export const deferKycSchema = z.object({
  userId: z.string().min(1, "User ID wajib disertakan"),
  reason: z.string().optional().default("Deferred by user in Step 1"),
});

export type KycOcrInput = z.infer<typeof kycOcrDataSchema>;
export type SubmitKtpInput = z.infer<typeof submitKtpSchema>;
export type SubmitLivenessInput = z.infer<typeof submitLivenessSchema>;
export type DeferKycInput = z.infer<typeof deferKycSchema>;
