export type RegistrationStep = "data-diri" | "otp" | "pin" | "ekyc";

export type VerificationChannel = "whatsapp" | "sms";

export interface RegistrationFormData {
  // Step 1: Data Diri
  nama: string;
  nomorHp: string;
  email: string;
  kanalPengiriman: VerificationChannel;
  password: string;
  persetujuan: boolean;

  // Step 2: OTP
  otpCode: string;
  otpVerified: boolean;

  // Step 3: PIN
  pin: string;
  confirmPin: string;

  // Step 4: e-KYC
  kycChoice: "now" | "later";
  userId?: string;
}

export interface OtpResponse {
  success: boolean;
  message: string;
  debugOtp?: string; // OTP dikembalikan pada mode dev/demo
  expiresAt?: string;
}

export interface RegisterResult {
  success: boolean;
  message: string;
  user?: {
    id: string;
    nama: string | null;
    nomor_hp: string | null;
    email: string | null;
    status_verifikasi: boolean;
    status_kyc: boolean;
    limit_transaksi: number;
  };
}
