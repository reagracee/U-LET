import { z } from "zod";

export const BILLING_CYCLES = [
  "Bulanan",
  "Tahunan",
  "Mingguan",
  "Sekali bayar",
] as const;

export const PAYMENT_SOURCES = [
  "Belum ditentukan",
  "GoPay",
  "DANA",
  "OVO",
  "ShopeePay",
  "Bank",
  "Kartu debit/kredit",
  "Lainnya",
] as const;

export const subscriptionPayloadSchema = z
  .object({
    userId: z.string().optional(),
    name: z
      .string()
      .trim()
      .min(1, "Masukkan nama layanan.")
      .max(60, "Nama layanan maksimal 60 karakter."),
    amount: z
      .number({ message: "Nominal harus berupa angka." })
      .positive("Nominal harus lebih besar dari Rp 0."),
    dueDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal jatuh tempo."),
    cycle: z.enum(BILLING_CYCLES).default("Bulanan"),
    source: z.string().trim().min(1).default("Belum ditentukan"),
    reminderFrequency: z.enum(["custom", "daily"]).default("custom"),
    reminderLeads: z
      .array(z.union([z.literal(7), z.literal(3), z.literal(1), z.literal(0)]))
      .default([3]),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Format warna kartu tidak valid.")
      .default("#E3404C"),
    amountColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Format warna nominal tidak valid.")
      .default("#FFFFFF"),
  })
  .refine(
    (data) => {
      if (data.reminderFrequency === "custom") {
        return data.reminderLeads.length > 0;
      }
      return true;
    },
    {
      message: "Pilih minimal satu waktu pengingat.",
      path: ["reminderLeads"],
    }
  );

export const updateSubscriptionSchema = subscriptionPayloadSchema;

export const subscriptionActionSchema = z.object({
  userId: z.string().optional(),
  action: z.enum(["mark-paid", "deactivate"]),
});

export type SubscriptionPayloadInput = z.infer<
  typeof subscriptionPayloadSchema
>;
