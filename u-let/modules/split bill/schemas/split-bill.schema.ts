import { z } from "zod";
import { SPLIT_BILL_CATEGORIES } from "../types";

export const createSplitBillMemberSchema = z.object({
  userId: z.string().min(1, "ID anggota tidak valid."),
  addMethod: z
    .enum(["CREATOR_SELF", "CONTACT_PICKER", "MANUAL_SEARCH"])
    .default("MANUAL_SEARCH"),
  share: z
    .number({ message: "Nominal bagian harus berupa angka." })
    .int("Nominal bagian harus bilangan bulat rupiah.")
    .min(1, "Setiap anggota harus mendapat bagian minimal Rp1."),
});

export const createSplitBillSchema = z
  .object({
    userId: z.string().optional(),
    title: z
      .string()
      .trim()
      .min(1, "Nama Split Bill wajib diisi.")
      .max(70, "Nama Split Bill maksimal 70 karakter."),
    total: z
      .number({ message: "Total Split Bill harus berupa angka." })
      .int("Total Split Bill harus berupa bilangan bulat rupiah.")
      .min(2, "Total Split Bill minimal Rp2.")
      .max(999_999_999_999_999, "Total Split Bill maksimal 15 digit."),
    category: z.enum(SPLIT_BILL_CATEGORIES, {
      message: "Pilih kategori transaksi yang valid.",
    }),
    note: z
      .string()
      .trim()
      .max(600, "Keterangan maksimal 600 karakter.")
      .optional()
      .default(""),
    image: z
      .string()
      .max(5_000_000, "Ukuran foto tagihan terlalu besar.")
      .optional()
      .default(""),
    divisionMethod: z.enum(["EQUAL_SPLIT", "CUSTOM_MANUAL"]).optional(),
    members: z
      .array(createSplitBillMemberSchema)
      .min(2, "Tambahkan minimal satu anggota selain pembuat.")
      .max(50, "Maksimal 50 anggota dalam satu Split Bill."),
  })
  .superRefine((data, ctx) => {
    const uniqueIds = new Set(data.members.map((m) => m.userId));
    if (uniqueIds.size !== data.members.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Setiap anggota hanya dapat ditambahkan satu kali.",
        path: ["members"],
      });
    }

    if (data.total < data.members.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Total tagihan minimal Rp${data.members.length.toLocaleString("id-ID")} agar setiap anggota mendapat bagian minimal Rp1.`,
        path: ["total"],
      });
    }

    const allocatedSum = data.members.reduce((sum, m) => sum + m.share, 0);
    if (allocatedSum !== data.total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pastikan total alokasi sama persis dengan total Split Bill.",
        path: ["members"],
      });
    }
  });

export const paySplitBillSchema = z.object({
  userId: z.string().optional(),
  sourceId: z.enum(["ulet", "gopay", "ovo", "dana", "shopee"], {
    message: "Pilih sumber dana terlebih dahulu.",
  }),
  pin: z
    .string()
    .regex(/^\d{6}$/, "PIN keamanan harus terdiri dari 6 digit angka."),
  simulateFailure: z.boolean().optional().default(false),
});

export const cancelSplitBillSchema = z.object({
  userId: z.string().optional(),
});

export const contactSearchQuerySchema = z.object({
  userId: z.string().optional(),
  q: z.string().max(80).optional().default(""),
});

export type CreateSplitBillInput = z.infer<typeof createSplitBillSchema>;
export type PaySplitBillInput = z.infer<typeof paySplitBillSchema>;
export type CancelSplitBillInput = z.infer<typeof cancelSplitBillSchema>;
