import { z } from "zod";
import { QRIS_TRANSACTION_CATEGORIES } from "../types";

export const analyzeRecommendationSchema = z.object({
  userId: z.string().optional(),
  transactionType: z.enum(["QRIS", "TRANSFER", "TOP_UP"]).default("QRIS"),
  amount: z.number().positive("Nominal transaksi harus lebih dari Rp0"),
  merchantInfo: z
    .object({
      merchantName: z.string().default("Kedai Kopi Pagi"),
      merchantId: z.string().default("ID20261129001"),
      location: z.string().default("Jakarta Selatan"),
      provider: z.string().default("QRIS"),
    })
    .optional(),
});

export type AnalyzeRecommendationInput = z.infer<typeof analyzeRecommendationSchema>;

export const executeQrisPaymentSchema = z.object({
  userId: z.string().optional(),
  sessionId: z.string().optional(),
  pin: z.string().regex(/^\d{6}$/, "PIN harus 6 digit angka"),
  mode: z.enum(["smart", "manual"]).default("smart"),
  bill: z.number().positive("Nominal tagihan harus lebih dari Rp0"),
  discount: z.number().nonnegative().default(0),
  category: z.enum(QRIS_TRANSACTION_CATEGORIES, {
    message: "Kategori Transaksi wajib dipilih sebelum pembayaran dapat dilanjutkan.",
  }),
  allocations: z
    .array(
      z.object({
        sourceId: z.string().min(1, "Sumber dana wajib ditentukan"),
        amount: z.number().positive("Nominal alokasi harus lebih dari Rp0"),
        connectionId: z.string().optional(),
      })
    )
    .min(1, "Pilih setidaknya satu sumber dana"),
  merchantInfo: z
    .object({
      merchantName: z.string().default("Kedai Kopi Pagi"),
      merchantId: z.string().default("ID20261129001"),
      location: z.string().default("Jakarta Selatan"),
      provider: z.string().default("QRIS"),
    })
    .default({
      merchantName: "Kedai Kopi Pagi",
      merchantId: "ID20261129001",
      location: "Jakarta Selatan",
      provider: "QRIS",
    }),
  simulateFailure: z.boolean().optional().default(false),
});

export type ExecuteQrisPaymentInput = z.infer<typeof executeQrisPaymentSchema>;
