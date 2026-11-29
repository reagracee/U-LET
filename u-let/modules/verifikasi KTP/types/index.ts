export type KycStatus = "UNVERIFIED" | "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED";

export type KycStep = "step1-panduan" | "step2-scan-ktp" | "step3-scan-wajah";

export interface KycOcrData {
  nik: string;
  nama: string;
  tempatLahir?: string;
  tanggalLahir: string; // DD-MM-YYYY
  jenisKelamin?: string;
  alamat: string;
  rtRw?: string;
  kelDesa?: string;
  kecamatan?: string;
  agama?: string;
  statusPerkawinan?: string;
  pekerjaan?: string;
  kewarganegaraan?: string;
  berlakuHingga?: string;
}

export interface UserAccountLimitInfo {
  id?: string;
  userId: string;
  batas_maksimal_saldo: number;
  akses_transfer: boolean;
  akses_tarik_tunai: boolean;
  akses_fitur_lanjutan: boolean;
  waktu_diperbarui: Date | string;
}

export interface KycVerificationInfo {
  id?: string;
  userId: string;
  status_kyc: KycStatus;
  ditunda_sementara: boolean;
  url_foto_ktp?: string | null;
  token_liveness?: string | null;
  alasan_penolakan?: string | null;
  waktu_pengajuan?: Date | string;
  waktu_diverifikasi?: Date | string | null;
}

export interface KycStatusResponse {
  success: boolean;
  user: {
    id: string;
    nama: string;
    email?: string | null;
    nomor_hp?: string | null;
    status_kyc: boolean;
    limit_transaksi: number;
  };
  kycVerification?: KycVerificationInfo | null;
  accountLimit?: UserAccountLimitInfo | null;
  error?: string;
}
