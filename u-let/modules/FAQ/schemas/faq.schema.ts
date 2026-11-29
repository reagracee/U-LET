import { z } from "zod";

export const FaqQuerySchema = z.object({
  search: z.string().optional().default(""),
  category: z.string().optional().default("all"),
  feature: z.string().optional().default(""),
  slug: z.string().optional().default(""),
});

export type FaqQueryInput = z.infer<typeof FaqQuerySchema>;

export const FaqQuestionParamSchema = z.object({
  idOrSlug: z.string().min(1, "ID atau Slug pertanyaan tidak boleh kosong"),
});

export const FaqInquirySchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  kategori: z.string().min(1, "Kategori harus dipilih"),
  pertanyaan: z.string().min(10, "Pertanyaan minimal 10 karakter"),
  nomorHp: z.string().optional(),
});

export type FaqInquiryInput = z.infer<typeof FaqInquirySchema>;

export const FaqAuthVerifySchema = z.object({
  userId: z.string().min(1, "User ID diperlukan"),
  pin: z.string().regex(/^\d{6}$/, "PIN harus berupa 6 digit angka"),
});

export type FaqAuthVerifyInput = z.infer<typeof FaqAuthVerifySchema>;
