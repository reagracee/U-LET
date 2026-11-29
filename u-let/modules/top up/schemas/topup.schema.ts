import { z } from "zod";

/**
 * Validasi Detail Top Up (Step 1)
 * WF 10: Nominal wajib diisi, angka, dan lebih dari Rp0.
 */
export const topupDetailSchema = z.object({
  amount: z
    .number({
      message: "Nominal Top Up harus berupa angka",
    })
    .positive("Nominal Top Up harus lebih dari Rp0"),
});

/**
 * Validasi Alokasi Multi-Payment (Step 2B)
 */
export const multiPaymentAllocationSchema = z.object({
  sourceId: z.string().min(1, "ID sumber pembayaran wajib ada"),
  sourceName: z.string().min(1, "Nama sumber pembayaran wajib ada"),
  allocatedAmount: z
    .number()
    .positive("Nominal alokasi harus lebih dari Rp0"),
});

/**
 * Validasi Eksekusi Top Up dengan PIN Keamanan (Step 4)
 */
export const topupExecutionSchema = z
  .object({
    userId: z.string().min(1, "User ID wajib disertakan"),
    amount: z.number().positive("Nominal Top Up harus lebih dari Rp0"),
    mode: z.enum(["single", "multi"]),
    singleSource: z.string().optional(),
    allocations: z.array(multiPaymentAllocationSchema).optional(),
    pin: z
      .string()
      .length(6, "PIN keamanan harus berisi 6 digit angka")
      .regex(/^\d+$/, "PIN hanya boleh berisi angka"),
    simulateFailure: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "single") {
      if (!data.singleSource || data.singleSource.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["singleSource"],
          message: "Pilih satu sumber dana eksternal",
        });
      }
    } else {
      if (!data.allocations || data.allocations.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["allocations"],
          message: "Minimal satu sumber dana eksternal harus dipilih",
        });
      } else {
        const sum = data.allocations.reduce((t, a) => t + a.allocatedAmount, 0);
        if (sum !== data.amount) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["allocations"],
            message: `Total alokasi (Rp${sum.toLocaleString("id-ID")}) harus sama persis dengan nominal Top Up (Rp${data.amount.toLocaleString("id-ID")})`,
          });
        }
      }
    }
  });

export type TopupDetailInput = z.infer<typeof topupDetailSchema>;
export type TopupExecutionInput = z.infer<typeof topupExecutionSchema>;
