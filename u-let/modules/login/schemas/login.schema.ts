import { z } from "zod";

export const Step1IdentifierSchema = z.object({
  identifier: z
    .string()
    .min(1, "Nomor HP atau email wajib diisi.")
    .refine((val) => {
      const cleanDigits = val.replace(/\D/g, "");
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = cleanDigits.length >= 9 && cleanDigits.length <= 15;
      return isEmail || isPhone;
    }, "Masukkan nomor HP aktif (9-14 digit) atau format email yang valid."),
  otpChannel: z.enum(["WhatsApp", "SMS"], {
    message: "Pilih kanal verifikasi OTP yang valid (WhatsApp atau SMS).",
  }),
  deviceId: z.string().min(1, "Identitas perangkat wajib disertakan."),
});

export const Step2OtpSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid."),
  otpCode: z
    .string()
    .length(6, "Kode OTP harus tepat 6 digit.")
    .regex(/^\d{6}$/, "Kode OTP hanya boleh berisi angka."),
  deviceId: z.string().optional(),
});

export const Step3PinSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid."),
  pin: z
    .string()
    .length(6, "PIN harus tepat 6 digit.")
    .regex(/^\d{6}$/, "PIN hanya boleh berisi angka."),
  deviceId: z.string().min(1, "Identitas perangkat wajib disertakan."),
});

export const ResendOtpSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid."),
  otpChannel: z.enum(["WhatsApp", "SMS"]),
});

export type Step1IdentifierInput = z.infer<typeof Step1IdentifierSchema>;
export type Step2OtpInput = z.infer<typeof Step2OtpSchema>;
export type Step3PinInput = z.infer<typeof Step3PinSchema>;
