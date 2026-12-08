import { z } from "zod";

export const inquiryPdamSchema = z.object({
  userId: z.string().optional(),
  pdamCompanyId: z.string().trim().min(1, "Pilih wilayah provinsi PDAM terlebih dahulu."),
  customerId: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "ID Pelanggan harus terdiri dari 10 digit angka."),
});

export const executePdamPurchaseSchema = z
  .object({
    userId: z.string().optional(),
    inquiryId: z.string().trim().min(1, "Data inquiry tagihan PDAM tidak ditemukan."),
    sourceId: z.string().trim().min(1, "Pilih sumber dana terlebih dahulu."),
    pin: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "PIN harus terdiri dari 6 digit angka."),
    simulatePending: z.boolean().optional().default(false),
    simulateFailed: z.boolean().optional().default(false),
    simulateDebitedFailure: z.boolean().optional().default(false),
  })
  .refine((data) => !(data.simulatePending && data.simulateFailed), {
    message: "Simulasi Pending dan Gagal tidak boleh aktif bersamaan.",
    path: ["simulatePending"],
  });

export const checkPendingPdamSchema = z.object({
  userId: z.string().optional(),
  transactionId: z.string().trim().min(1, "ID transaksi PDAM wajib diisi."),
});

export type InquiryPdamInput = z.infer<typeof inquiryPdamSchema>;
export type ExecutePdamPurchaseInput = z.infer<typeof executePdamPurchaseSchema>;
export type CheckPendingPdamInput = z.infer<typeof checkPendingPdamSchema>;
