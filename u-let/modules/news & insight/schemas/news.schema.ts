import { z } from "zod";

export const NEWS_READ_SOURCES = [
  "DASHBOARD_PREVIEW",
  "TRENDING_NOW_CAROUSEL",
  "FEATURED_ARTICLE_LIST",
] as const;

export const getNewsQuerySchema = z.object({
  q: z.string().trim().max(120, "Kata kunci pencarian terlalu panjang.").optional(),
});

export const openArticleLogSchema = z.object({
  userId: z.string().optional(),
  articleId: z.string().min(1, "ID artikel wajib disertakan."),
  sumberAkses: z.enum(NEWS_READ_SOURCES, {
    message: "Sumber akses artikel tidak valid.",
  }),
});

export const closeArticleLogSchema = z.object({
  userId: z.string().optional(),
  readLogId: z.string().min(1, "ID log baca artikel wajib disertakan."),
});

export type OpenArticleLogInput = z.infer<typeof openArticleLogSchema>;
export type CloseArticleLogInput = z.infer<typeof closeArticleLogSchema>;
