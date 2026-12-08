import { z } from "zod";
import { OFFICIAL_TRANSACTION_CATEGORIES } from "../types";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const riwayatFilterSchema = z
  .object({
    mode: z.enum(["date", "month", "year", "range"]).optional(),
    date: z.string().regex(isoDateRegex, "Format tanggal harus YYYY-MM-DD").optional(),
    month: z.number().int().min(1).max(12).optional(),
    year: z.number().int().min(2020).max(2099).optional(),
    fromDate: z.string().regex(isoDateRegex, "Format tanggal mulai tidak valid").optional(),
    toDate: z.string().regex(isoDateRegex, "Format tanggal akhir tidak valid").optional(),
    category: z
      .string()
      .trim()
      .refine(
        (val) =>
          val === "" ||
          (OFFICIAL_TRANSACTION_CATEGORIES as readonly string[]).includes(val),
        { message: "Kategori transaksi tidak valid." }
      )
      .optional(),
  })
  .refine(
    (data) => {
      if (data.mode === "range" && data.fromDate && data.toDate) {
        return data.fromDate <= data.toDate;
      }
      return true;
    },
    {
      message: "Tanggal mulai ('Dari') tidak boleh melebihi tanggal akhir ('Sampai').",
      path: ["toDate"],
    }
  );

export const logExportSchema = z.object({
  action: z.literal("log-export"),
  exportKind: z.enum(["MUTATION_REPORT", "SINGLE_RECEIPT"]),
  format: z.enum(["PDF", "CSV", "PNG"]),
  filterType: z.enum([
    "ALL",
    "DATE",
    "MONTH",
    "YEAR",
    "CUSTOM_RANGE",
    "SINGLE_TX",
  ]),
  categoryFilter: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  exportedCount: z.number().int().min(0),
});

export const verifyAuditPinSchema = z.object({
  action: z.literal("verify-pin"),
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN harus terdiri dari 6 digit angka."),
});

export const riwayatPostActionSchema = z.discriminatedUnion("action", [
  logExportSchema,
  verifyAuditPinSchema,
]);
