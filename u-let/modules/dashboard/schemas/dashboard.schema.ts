import { z } from "zod";

export const TogglePrivacyModeSchema = z.object({
  userId: z.string().uuid("ID Pengguna tidak valid."),
  enabled: z.boolean(),
});

export const SyncBalanceSchema = z.object({
  userId: z.string().uuid("ID Pengguna tidak valid."),
});

export const ConnectEwalletSchema = z.object({
  userId: z.string().uuid("ID Pengguna tidak valid."),
  namaProvider: z.enum(["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"], {
    message: "Pilih penyedia e-wallet yang didukung.",
  }),
  nomorAkunEwallet: z
    .string()
    .min(9, "Nomor akun e-wallet minimal 9 digit.")
    .max(15, "Nomor akun e-wallet maksimal 15 digit.")
    .regex(/^\+?[0-9]+$/, "Nomor akun e-wallet hanya boleh berisi angka."),
  saldoAwal: z.number().min(0).default(500000),
});

export const QuickTransactionSchema = z.object({
  userId: z.string().uuid("ID Pengguna tidak valid."),
  jenisTransaksi: z.enum(["KIRIM", "TOP_UP", "QRIS", "PPOB"]),
  metodeAtauTujuan: z.string().min(2, "Sumber atau tujuan transaksi wajib diisi."),
  nominal: z.number().positive("Nominal transaksi harus lebih besar dari 0."),
  arahArusDana: z.enum(["IN", "OUT"]),
  pin: z.string().length(6, "PIN verifikasi harus tepat 6 digit.").optional(),
});

export type TogglePrivacyModeInput = z.infer<typeof TogglePrivacyModeSchema>;
export type ConnectEwalletInput = z.infer<typeof ConnectEwalletSchema>;
export type QuickTransactionInput = z.infer<typeof QuickTransactionSchema>;
