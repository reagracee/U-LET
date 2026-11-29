export type TopupStep =
  | "detail"
  | "funding"
  | "review"
  | "pin"
  | "success"
  | "failed";

export type FundingMode = "single" | "multi";

export interface TopupSourceItem {
  id: string; // e.g. "gopay", "ovo", "dana", "shopee", "bca"
  name: string;
  balance: number;
  account: string;
  logoUrl?: string;
}

export type SelectedSourcesMap = { [sourceId: string]: boolean };
export type MultiAllocationMap = { [sourceId: string]: number };

export interface TopupFormData {
  amount: number;
  mode: FundingMode;
  singleSource: string;
  selectedSources: SelectedSourcesMap;
  allocations: MultiAllocationMap;
}

export interface FundingBreakdownItem {
  sourceId: string;
  name: string;
  amount: number;
}

export interface TopupReceiptData {
  success: boolean;
  transactionId: string;
  referenceNumber: string;
  timestamp: string;
  amount: number;
  totalPaid: number;
  adminFee: number;
  targetWallet: string; // "U-LET"
  userPhone: string;
  category: string; // "Lainnya"
  notes: string;
  mode: FundingMode;
  fundingBreakdown: FundingBreakdownItem[];
  statusText: string;
}

export interface TopupPaymentMethodItem {
  id: string;
  kode_metode: string;
  nama_metode: string;
  kategori_metode: string;
  jenis_kanal: string;
  batas_minimum: number;
  batas_maksimum: number;
  biaya_admin: number;
}
