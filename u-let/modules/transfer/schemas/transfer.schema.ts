import { z } from "zod";
import { TRANSACTION_CATEGORIES } from "../types";

/**
 * Validasi Detail Transfer (Step 2)
 */
export const transferDetailSchema = z
  .object({
    destinationType: z.enum(["BANK", "EWALLET", "ULET"]),
    provider: z.string().min(1, "Penyedia / bank tujuan wajib dipilih"),
    targetNumber: z
      .string()
      .trim()
      .regex(/^\d+$/, "Nomor tujuan hanya boleh berisi angka"),
    amount: z.number().positive("Nominal transfer harus lebih dari Rp0"),
    category: z.enum(TRANSACTION_CATEGORIES, {
      message: "Kategori transaksi wajib dipilih",
    }),
    notes: z.string().max(70, "Catatan maksimal 70 karakter").optional().default(""),
  })
  .superRefine((data, ctx) => {
    const len = data.targetNumber.length;
    if (data.destinationType === "BANK") {
      if (len < 10 || len > 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["targetNumber"],
          message: "Nomor rekening harus berisi 10–20 digit angka.",
        });
      }
    } else {
      if (len < 10 || len > 13) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["targetNumber"],
          message: "Nomor telepon / ID harus berisi 10–13 digit angka.",
        });
      }
    }
  });

export type TransferDetailInput = z.infer<typeof transferDetailSchema>;

/**
 * Validasi Eksekusi Transfer & Otentikasi PIN (Step 5)
 */
export const executeTransferSchema = z.object({
  userId: z.string().optional(),
  destinationType: z.enum(["BANK", "EWALLET", "ULET"]),
  provider: z.string().min(1, "Provider tujuan wajib diisi"),
  targetNumber: z.string().min(10, "Nomor tujuan tidak valid"),
  recipientName: z.string().min(1, "Nama penerima wajib diisi"),
  amount: z.number().positive("Nominal harus lebih besar dari 0"),
  category: z.string().min(1, "Kategori transaksi wajib diisi"),
  notes: z.string().max(70).optional(),
  paymentMethod: z.enum(["SINGLE", "MULTI_PAYMENT"]),
  allocations: z
    .array(
      z
        .object({
          sourceId: z.string(),
          sourceName: z.string(),
          amount: z.union([z.number(), z.string().transform(Number)]).optional(),
          allocatedAmount: z.union([z.number(), z.string().transform(Number)]).optional(),
          adminFee: z.union([z.number(), z.string().transform(Number)]).default(0),
        })
        .transform((item) => ({
          sourceId: item.sourceId,
          sourceName: item.sourceName,
          amount: Number(item.amount ?? item.allocatedAmount ?? 0),
          allocatedAmount: Number(item.allocatedAmount ?? item.amount ?? 0),
          adminFee: Number(item.adminFee || 0),
        }))
        .refine((item) => item.amount > 0, {
          message: "Alokasi harus lebih dari 0",
          path: ["amount"],
        })
    )
    .min(1, "Minimal satu sumber dana harus dipilih"),
  pin: z.string().regex(/^\d{6}$/, "PIN harus berisi 6 digit angka"),
  simulateFailure: z.boolean().optional().default(false),
});

export type ExecuteTransferInput = z.infer<typeof executeTransferSchema>;
