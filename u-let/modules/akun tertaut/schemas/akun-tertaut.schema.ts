import { z } from "zod";

/**
 * Validasi untuk verifikasi nomor rekening / telepon (Modal 2)
 * Bank: 10-20 digit angka
 * E-Wallet: 10-13 digit angka
 */
export const verifyIdentifierSchema = z.object({
  providerId: z.string().min(1, "ID penyedia wajib diisi"),
  kind: z.enum(["E-Wallet", "Bank"]),
  identifier: z
    .string()
    .trim()
    .regex(/^\d+$/, "Nomor hanya boleh berisi angka"),
}).superRefine((data, ctx) => {
  const len = data.identifier.length;
  if (data.kind === "Bank") {
    if (len < 10 || len > 20) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["identifier"],
        message: "Nomor rekening harus berisi 10–20 digit angka.",
      });
    }
  } else {
    if (len < 10 || len > 13) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["identifier"],
        message: "Nomor telepon harus berisi 10–13 digit angka.",
      });
    }
  }
});

export type VerifyIdentifierInput = z.infer<typeof verifyIdentifierSchema>;

/**
 * Validasi otorisasi & penghubungan sumber dana (Modal 2 CTA)
 */
export const connectAccountSchema = z.object({
  userId: z.string().optional(),
  providerId: z.string().min(1, "ID penyedia wajib diisi"),
  identifier: z
    .string()
    .trim()
    .regex(/^\d+$/, "Nomor hanya boleh berisi angka")
    .min(10, "Nomor minimal 10 digit"),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: "Persetujuan akses wajib dicentang sebelum menghubungkan akun.",
  }),
  simulatedBalance: z.number().nonnegative().optional(),
});

export type ConnectAccountInput = z.infer<typeof connectAccountSchema>;

/**
 * Validasi pencabutan akses sumber dana (Modal 4)
 */
export const disconnectAccountSchema = z.object({
  userId: z.string().optional(),
  accountId: z.string().min(1, "ID akun wajib diisi"),
});

export type DisconnectAccountInput = z.infer<typeof disconnectAccountSchema>;

/**
 * Validasi toggle privasi sensor saldo
 */
export const togglePrivacySchema = z.object({
  userId: z.string().optional(),
  enabled: z.boolean(),
});

export type TogglePrivacyInput = z.infer<typeof togglePrivacySchema>;
