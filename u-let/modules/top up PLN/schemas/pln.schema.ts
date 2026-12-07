import { z } from "zod";

export const PLN_SERVICE_TYPES = ["TOKEN", "POSTPAID", "NON_TAGLIS"] as const;

export const inquiryPlnSchema = z
  .object({
    userId: z.string().optional(),
    serviceType: z.enum(PLN_SERVICE_TYPES, {
      message: "Jenis layanan PLN tidak valid.",
    }),
    identifier: z.string().trim().min(1, "Nomor identifikasi wajib diisi."),
  })
  .superRefine((data, ctx) => {
    if (data.serviceType === "TOKEN") {
      if (!/^\d{11,12}$/.test(data.identifier)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "IDPEL harus terdiri dari 12 digit atau Nomor Meter 11 digit.",
        });
      }
    } else if (data.serviceType === "POSTPAID") {
      if (!/^\d{12}$/.test(data.identifier)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message: "IDPEL harus terdiri dari 12 digit.",
        });
      }
    } else if (data.serviceType === "NON_TAGLIS") {
      if (!/^[A-Z0-9-]{4,32}$/.test(data.identifier.toUpperCase())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["identifier"],
          message:
            "Nomor registrasi tidak dikenali. Periksa kembali nomor yang dimasukkan.",
        });
      }
    }
  });

export const executePlnPurchaseSchema = z
  .object({
    userId: z.string().optional(),
    serviceType: z.enum(PLN_SERVICE_TYPES, {
      message: "Jenis layanan PLN tidak valid.",
    }),
    inquiryId: z.string().min(1, "Data inquiry pelanggan PLN wajib disertakan."),
    tokenProductId: z.string().optional(),
    sourceId: z.string().min(1, "Pilih sumber dana pembayaran terlebih dahulu."),
    pin: z.string().regex(/^\d{6}$/, "PIN harus 6 digit angka."),
    simulatePending: z.boolean().optional().default(false),
    simulateFailed: z.boolean().optional().default(false),
    simulateDebitedFailure: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.serviceType === "TOKEN" && !data.tokenProductId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tokenProductId"],
        message: "Pilih nominal token listrik terlebih dahulu.",
      });
    }
  });

export const checkPendingPlnSchema = z.object({
  userId: z.string().optional(),
  transactionId: z.string().min(1, "ID transaksi PLN wajib disertakan."),
});

export type InquiryPlnInput = z.infer<typeof inquiryPlnSchema>;
export type ExecutePlnPurchaseInput = z.infer<typeof executePlnPurchaseSchema>;
export type CheckPendingPlnInput = z.infer<typeof checkPendingPlnSchema>;
