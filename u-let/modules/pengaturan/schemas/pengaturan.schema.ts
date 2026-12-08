import { z } from "zod";

export const togglePreferenceSchema = z.object({
  action: z.literal("toggle-preference"),
  key: z.enum([
    "profilePhoto",
    "splitBill",
    "subscription",
    "smartBudgeting",
    "transactions",
    "updates",
    "marketing",
  ]),
  value: z.boolean(),
});

export const updatePriorityOrderSchema = z.object({
  action: z.literal("update-priority"),
  priorityOrder: z
    .array(z.string().trim().min(1))
    .min(1, "Urutan sumber dana minimal 1 akun.")
    .max(50, "Maksimal 50 sumber dana prioritas.")
    .refine((arr) => new Set(arr).size === arr.length, {
      message: "Satu sumber dana tidak boleh muncul pada dua urutan sekaligus.",
    }),
});

export const changePinSchema = z
  .object({
    action: z.literal("change-pin"),
    currentPin: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "PIN Saat Ini wajib terdiri dari 6 digit angka."),
    newPin: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "PIN Baru wajib terdiri dari 6 digit angka."),
    confirmNewPin: z
      .string()
      .trim()
      .regex(
        /^\d{6}$/,
        "Konfirmasi PIN Baru wajib terdiri dari 6 digit angka."
      ),
  })
  .refine((data) => data.newPin !== data.currentPin, {
    message: "PIN Baru harus berbeda dari PIN sebelumnya.",
    path: ["newPin"],
  })
  .refine((data) => data.newPin === data.confirmNewPin, {
    message: "Konfirmasi PIN Baru tidak cocok.",
    path: ["confirmNewPin"],
  });

export const pengaturanPostActionSchema = z.discriminatedUnion("action", [
  togglePreferenceSchema,
  updatePriorityOrderSchema,
  changePinSchema,
]);
