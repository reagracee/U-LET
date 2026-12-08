import { z } from "zod";

export const submitSupportTicketSchema = z.object({
  action: z.literal("submit-ticket").optional().default("submit-ticket"),
  categoryCode: z
    .string()
    .trim()
    .min(1, "Silakan pilih kategori kendala."),
  referenceId: z
    .string()
    .trim()
    .max(40, "Reference ID maksimal 40 karakter.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(10, "Jelaskan kendala minimal 10 karakter.")
    .max(1000, "Deskripsi kendala maksimal 1.000 karakter."),
});

export const verifySupportPinSchema = z.object({
  action: z.literal("verify-pin"),
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN harus terdiri dari 6 digit angka."),
});
