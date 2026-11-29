export type ProviderKind = "E-Wallet" | "Bank";

export type ConnectionStatus = "CONNECTED" | "DISCONNECTED" | "EXPIRED" | "FAILED";

export interface ProviderItem {
  id: string; // e.g. "ulet", "gopay", "ovo", "dana", "shopee", "bca", "linkaja"
  name: string;
  kind: ProviderKind;
  account: string;
  balance: number;
  sync: string;
  source: string;
  canManage: boolean;
  logoUrl?: string;
}

export interface ConnectedAccountItem {
  id: string;
  providerId: string;
  name: string;
  kind: ProviderKind;
  account: string; // Masked e.g. "•••• 2841" or "Wallet U-LET"
  rawNumber?: string;
  balance: number;
  sync: string;
  source: string;
  canManage: boolean;
  statusKoneksi: ConnectionStatus;
  waktuTerhubung: string;
  waktuSinkronisasiTerakhir: string;
}

export interface AkunTertautSummaryData {
  totalLikuiditas: number;
  akunAktif: number;
  terakhirSinkron: string;
  modePrivasiSaldo: boolean;
}

export type AkunTertautModalMode = "providers" | "authorize" | "manage" | "confirm-unlink" | null;

export interface NumberFieldConfig {
  isBank: boolean;
  label: string;
  min: number;
  max: number;
  placeholder: string;
  hint: string;
  verifyAction: string;
  verifiedLabel: string;
  loadingLabel: string;
}
