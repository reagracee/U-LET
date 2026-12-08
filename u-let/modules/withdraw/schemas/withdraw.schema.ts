import { z } from "zod";

export const withdrawNominalSchema = z
  .number({
    message: "Nominal penarikan harus berupa angka yang valid",
  })
  .int("Nominal penarikan harus berupa bilangan bulat")
  .positive("Masukkan nominal penarikan yang valid.")
  .max(10_000_000, "Nominal penarikan melebihi batas maksimum Rp10.000.000.");

export const createWithdrawSchema = z
  .object({
    action: z.literal("create"),
    methodCode: z.enum(["INDOMARET", "ALFAMART", "ATM_BANK"], {
      message: "Pilih metode penarikan terlebih dahulu.",
    }),
    amount: withdrawNominalSchema,
    pin: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "PIN harus terdiri dari 6 digit angka"),
    simulateFailed: z.boolean().optional().default(false),
  })
  .superRefine((val, ctx) => {
    const minAmount = val.methodCode === "ATM_BANK" ? 50_000 : 20_000;
    if (val.amount < minAmount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["amount"],
        message: `Nominal minimum penarikan ${
          val.methodCode === "ATM_BANK" ? "ATM Bank" : "Indomaret & Alfamart"
        } adalah Rp${minAmount.toLocaleString("id-ID")}.`,
      });
    }
  });

export const confirmWithdrawDisbursementSchema = z.object({
  action: z.literal("confirm-disbursement"),
  transactionId: z.string().trim().min(1, "ID transaksi withdraw wajib diisi"),
});

export const resolveExpiredWithdrawSchema = z.object({
  action: z.literal("resolve-expired"),
  transactionId: z.string().trim().min(1, "ID transaksi withdraw wajib diisi"),
  partnerProcessing: z.boolean().optional().default(false),
  forceExpire: z.boolean().optional().default(false),
});

export const cancelWithdrawSchema = z.object({
  action: z.literal("cancel"),
  transactionId: z.string().trim().min(1, "ID transaksi withdraw wajib diisi"),
});

export const withdrawPostActionSchema = z.discriminatedUnion("action", [
  createWithdrawSchema,
  confirmWithdrawDisbursementSchema,
  resolveExpiredWithdrawSchema,
  cancelWithdrawSchema,
]);
