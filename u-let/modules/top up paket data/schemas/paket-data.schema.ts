import { z } from "zod";
import { normalizeLocalPhone } from "@/modules/top up pulsa/utils/phone";

export const executeDataPackagePurchaseSchema = z.object({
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
  productId: z.string().min(1, "Pilih paket data terlebih dahulu."),
  sourceId: z.string().min(1, "Pilih satu sumber dana terlebih dahulu."),
  pin: z
    .string()
    .regex(/^\d{6}$/, "PIN keamanan harus terdiri dari 6 digit angka."),
  simulatePending: z.boolean().optional().default(false),
  simulateFailed: z.boolean().optional().default(false),
  simulateDebitedFailure: z.boolean().optional().default(false),
});

export const checkPendingDataPackageSchema = z.object({
  userId: z.string().optional(),
  transactionId: z.string().min(1, "ID transaksi tidak valid."),
});

export type ExecuteDataPackagePurchaseInput = z.infer<
  typeof executeDataPackagePurchaseSchema
>;
export type CheckPendingDataPackageInput = z.infer<
  typeof checkPendingDataPackageSchema
>;
