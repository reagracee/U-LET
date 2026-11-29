export type LanguagePreference = "ID" | "EN";

export type SecurityActionType = "UBAH_PIN" | "UBAH_NOMOR_HP" | "LOGOUT" | "HAPUS_AKUN";

export interface UserProfileData {
  id: string;
  userId: string;
  namaLengkap: string;
  urlFotoProfil: string | null;
  nomorHp: string;
  nomorHpMasked: string;
  email: string;
  emailMasked: string;
  statusVerifikasiEmail: boolean;
  statusKyc: "VERIFIED" | "UNVERIFIED";
  kodeReferral: string;
  preferensiBahasa: LanguagePreference;
  versiAplikasi: string;
  urlSyaratKetentuan: string;
  urlKebijakanPrivasi: string;
  limitTransaksi: number;
}

export interface UpdateProfileInput {
  namaLengkap: string;
  nomorHp: string;
  email: string;
  urlFotoProfil?: string | null;
}

export interface ChangePinInput {
  pinLama: string;
  pinBaru: string;
  konfirmasiPinBaru: string;
}

export interface VerifyEmailInput {
  email: string;
  kodeOtp: string;
}

export interface DeleteAccountInput {
  pin: string;
  konfirmasi: boolean;
}

export interface SubmitRatingInput {
  rating: number;
  kategori?: string;
  catatan?: string;
}

export interface ProfileApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
