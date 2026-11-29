export type LoginStep = "step1-identifier" | "step2-otp" | "step3-pin";

export type OtpChannel = "WhatsApp" | "SMS";

export interface LoginFormState {
  nomorHp: string;
  email?: string;
  otpChannel: OtpChannel;
  googleSelected: boolean;
  userId?: string;
  otpCode: string;
  pin: string;
  deviceId: string;
  isNewDevice?: boolean;
  failedAttempts: number;
  lockedUntil?: string | null;
}

export interface CheckIdentifierInput {
  identifier: string; // phone or email
  otpChannel: OtpChannel;
  deviceId: string;
}

export interface VerifyOtpInput {
  userId: string;
  otpCode: string;
  deviceId?: string;
}

export interface VerifyPinInput {
  userId: string;
  pin: string;
  deviceId: string;
}

export interface ResendOtpInput {
  userId: string;
  otpChannel: OtpChannel;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  code?: string;
}
