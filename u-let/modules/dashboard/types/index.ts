export type KycStatus = "VERIFIED" | "UNVERIFIED";

export interface UserProfile {
  id: string;
  nama: string;
  nomorHp: string;
  email?: string | null;
  statusKyc: boolean;
  limitTransaksi: number;
  urlFotoProfil?: string | null;
}

export interface DashboardSettings {
  id?: string;
  modePrivasiSaldo: boolean;
  totalSaldoAgregasi: number;
  waktuSinkronisasiTerakhir: string;
}

export interface ConnectedEwalletItem {
  id: string;
  namaProvider: string; // GoPay, OVO, DANA, ShopeePay, LinkAja
  urlLogoProvider?: string | null;
  nomorAkunEwallet: string;
  saldoSaatIni: number;
  statusKoneksi: "CONNECTED" | "DISCONNECTED" | "TOKEN_EXPIRED";
  waktuPembaruanSaldo: string;
}

export interface RecentActivityItem {
  id: string;
  transactionId?: string | null;
  jenisTransaksi: "KIRIM" | "TOP_UP" | "QRIS" | "PPOB";
  metodeAtauTujuan: string;
  nominal: number;
  arahArusDana: "IN" | "OUT";
  waktuTransaksi: string;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  cost: number;
  dueDate: number; // hari dalam bulan (18, 21, 25)
  category: string;
}

export interface DashboardSubscriptionItem {
  id: string;
  name: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
}

export interface DashboardData {
  user: UserProfile;
  settings: DashboardSettings;
  ewallets: ConnectedEwalletItem[];
  activities: RecentActivityItem[];
  subscriptions?: DashboardSubscriptionItem[];
  subscriptionReminderCount?: number;
}

export type DashboardModalType =
  | "topup"
  | "transfer"
  | "split-bill"
  | "pulsa"
  | "paket-data"
  | "game"
  | "pln"
  | "pdam"
  | "donasi-pohon"
  | "withdraw"
  | "vault"
  | "qris"
  | "notifications"
  | null;
