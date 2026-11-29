import { z } from "zod";

// Helper validator untuk memeriksa PIN tidak berurutan / angka sama (BR-02)
const isSequentialOrRepeated = (pin: string): boolean => {
  if (pin.length !== 6) return false;
  // Semua angka sama (misal 111111, 000000)
  if (/^(\d)\1{5}$/.test(pin)) return true;

  const asc = "0123456789";
  const desc = "9876543210";
  // Urutan naik atau turun (misal 123456, 654321)
  if (asc.includes(pin) || desc.includes(pin)) return true;

  return false;
};

// Step 1: Validasi Data Diri (BR-01, AC-01)
export const Step1DataDiriSchema = z.object({
  nama: z
    .string()
    .min(3, "Nama lengkap harus memiliki minimal 3 karakter")
    .max(100, "Nama terlalu panjang"),
  nomorHp: z
    .string()
    .regex(
      /^(?:\+62|62|0)?8[1-9][0-9]{6,10}$/,
      "Nomor HP harus berupa nomor seluler Indonesia yang valid (contoh: 81234567890)"
    ),
  email: z
    .string()
    .email("Format email tidak valid (contoh: nama@email.com)")
    .max(100, "Email terlalu panjang"),
  kanalPengiriman: z.enum(["whatsapp", "sms"], {
    error: "Pilih salah satu kanal verifikasi (WhatsApp atau SMS)",
  }),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .regex(/[A-Z]/, "Kata sandi wajib mengandung minimal satu huruf kapital (A-Z)")
    .regex(/[a-z]/, "Kata sandi wajib mengandung minimal satu huruf kecil (a-z)")
    .regex(/[0-9]/, "Kata sandi wajib mengandung minimal satu angka (0-9)"),
  persetujuan: z.literal(true, {
    error: "Anda wajib menyetujui Syarat & Ketentuan dan Kebijakan Privasi",
  }),
});

// Step 2: Validasi OTP (BR-03, AC-04)
export const Step2OtpSchema = z.object({
  otpCode: z
    .string()
    .length(6, "Kode OTP harus terdiri dari tepat 6 digit angka")
    .regex(/^\d{6}$/, "Kode OTP hanya boleh berisi angka"),
});

// Step 3: Validasi PIN Keamanan (BR-02, AC-05)
export const Step3PinSchema = z
  .object({
    pin: z
      .string()
      .length(6, "PIN harus terdiri dari tepat 6 digit angka")
      .regex(/^\d{6}$/, "PIN hanya boleh berupa angka numerik")
      .refine(
        (pin) => !isSequentialOrRepeated(pin),
        "PIN terlalu mudah ditebak! Jangan gunakan angka berurutan (misal: 123456) atau angka yang sama (misal: 111111)"
      ),
    confirmPin: z
      .string()
      .length(6, "Konfirmasi PIN harus terdiri dari 6 digit"),
  })
  .refine((data) => data.pin === data.confirmPin, {
    message: "Konfirmasi PIN tidak cocok dengan PIN yang dibuat",
    path: ["confirmPin"],
  });

// Schema gabungan untuk penyelesaian registrasi
export const CompleteRegistrationSchema = z.object({
  nama: z.string().min(3),
  nomorHp: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
  pin: z.string().length(6),
  kanalPengiriman: z.enum(["whatsapp", "sms"]),
  otpCode: z.string().length(6),
});
