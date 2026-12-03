import { z } from "zod";
import { normalizeLocalPhone } from "../utils/phone";

export const detectOperatorSchema = z.object({
  phone: z.string().trim().min(4, "Masukkan nomor telepon tujuan."),
});

export const executePulsaPurchaseSchema = z.object({
  userId: z.string().optional(),
  targetPhone: z
    .string()
    .trim()
    .transform((val) => normalizeLocalPhone(val))
    .refine(
      (normalized) => /^08\d{8,11}$/.test(normalized),
      "Nomor telepon harus valid (10–13 digit dengan awalan 08 / +62)."
    ),
  operatorCode: z.enum(
    ["TELKOMSEL", "XL", "AXIS", "INDOSAT", "TRI", "SMARTFREN"],
    { message: "Operator seluler tidak didukung." }
  ),
  productId: z.string().min(1, "Pilih nominal pulsa terlebih dahulu."),
  sourceId: z.string().min(1, "Pilih satu sumber dana terlebih dahulu."),
  pin: z
    .string()
    .regex(/^\d{6}$/, "PIN keamanan harus terdiri dari 6 digit angka."),
  simulatePending: z.boolean().optional().default(false),
  simulateFailed: z.boolean().optional().default(false),
  simulateDebitedFailure: z.boolean().optional().default(false),
});

export const checkPendingPulsaSchema = z.object({
  userId: z.string().optional(),
  transactionId: z.string().min(1, "ID transaksi tidak valid."),
});

export type ExecutePulsaPurchaseInput = z.infer<typeof executePulsaPurchaseSchema>;
export type CheckPendingPulsaInput = z.infer<typeof checkPendingPulsaSchema>;
