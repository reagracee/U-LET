import { z } from "zod";

export const donasiNominalSchema = z
  .number({
    message: "Nominal donasi harus berupa angka yang valid",
  })
  .int("Nominal donasi harus berupa bilangan bulat")
  .positive("Nominal donasi harus lebih dari Rp0")
  .max(9_999_999_999_999, "Nominal donasi melebihi batas maksimum");

export const executeDirectDonationSchema = z
  .object({
    action: z.literal("execute"),
    programId: z.string().trim().min(1, "Program tujuan donasi wajib dipilih"),
    amount: donasiNominalSchema,
    sourceId: z.string().trim().min(1, "Sumber dana wajib dipilih"),
    pin: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "PIN harus terdiri dari 6 digit angka"),
    simulatePending: z.boolean().optional().default(false),
    simulateFailed: z.boolean().optional().default(false),
  })
  .refine((data) => !(data.simulatePending && data.simulateFailed), {
    message: "Simulasi status Pending dan Gagal tidak boleh aktif bersamaan",
    path: ["simulateFailed"],
  });

export const checkPendingDonationSchema = z.object({
  action: z.literal("check-pending"),
  referenceCode: z
    .string()
    .trim()
    .min(4, "Kode referensi donasi tidak valid"),
});

export const checkoutMicroDonationSchema = z.object({
  programId: z.string().trim().optional(),
  amount: z
    .number()
    .int()
    .refine((val) => val === 100 || val === 200 || val === 300, {
      message: "Nominal micro-donation checkout harus Rp100, Rp200, atau Rp300",
    }),
  mainTransactionRef: z.string().trim().min(1, "Referensi transaksi utama wajib diisi"),
  sourceId: z.string().trim().min(1, "Sumber dana wajib diisi"),
  sourceName: z.string().trim().min(1, "Nama sumber dana wajib diisi"),
  optInConfirmed: z.literal(true, {
    message: "Persetujuan opt-in manual pengguna diperlukan",
  }),
});

export const donasiPostActionSchema = z.discriminatedUnion("action", [
  executeDirectDonationSchema,
  checkPendingDonationSchema,
]);
