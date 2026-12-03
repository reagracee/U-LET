import { z } from "zod";

export const saveBudgetCategoryAllocationSchema = z.object({
  categoryId: z.string().min(1, "Category ID wajib diisi"),
  namaKategori: z.string().min(1, "Nama kategori wajib diisi"),
  nominalAlokasi: z
    .number()
    .min(0, "Nominal alokasi tidak boleh bernilai negatif"),
});

export const saveBudgetSchema = z
  .object({
    userId: z.string().optional(),
    periode: z.enum(["WEEKLY", "MONTHLY"]),
    year: z.number().int().min(2020).max(2035),
    month: z.number().int().min(1).max(12),
    weekNumber: z.number().int().min(1).max(5).optional(),
    totalAnggaran: z.number().min(1, "Total anggaran harus lebih dari Rp 0"),
    allocations: z
      .array(saveBudgetCategoryAllocationSchema)
      .min(1, "Minimal satu kategori alokasi wajib diisi"),
  })
  .refine(
    (data) => {
      const sum = data.allocations.reduce(
        (acc, item) => acc + item.nominalAlokasi,
        0
      );
      return Math.abs(sum - data.totalAnggaran) < 1;
    },
    {
      message:
        "Jumlah seluruh alokasi kategori harus sama persis dengan total anggaran yang ditentukan.",
      path: ["allocations"],
    }
  );

export const queryBudgetSchema = z.object({
  periode: z.enum(["WEEKLY", "MONTHLY"]).default("MONTHLY"),
  year: z.coerce.number().int().default(2026),
  month: z.coerce.number().int().default(11),
  weekNumber: z.coerce.number().int().optional(),
  autoLatest: z.coerce.boolean().optional(),
});

export type SaveBudgetInput = z.infer<typeof saveBudgetSchema>;
export type QueryBudgetInput = z.infer<typeof queryBudgetSchema>;
