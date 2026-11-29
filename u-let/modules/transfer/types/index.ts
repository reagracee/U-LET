export type TransferStep =
  | "DESTINATION"
  | "DETAIL"
  | "SINGLE_SOURCE"
  | "MULTI_PAYMENT"
  | "REVIEW"
  | "PIN"
  | "RESULT";

export type TransferDestinationType = "BANK" | "EWALLET" | "ULET";

export const TRANSACTION_CATEGORIES = [
  "Kebutuhan Pokok",
  "Tagihan",
  "Kesehatan",
  "Perawatan Diri",
  "Transportasi",
  "Gaya Hidup & Hiburan",
  "Kewajiban Finansial",
  "Sosial & Keluarga",
  "Lainnya",
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export interface BankProvider {
  id: string;
  name: string;
  code: string;
}

export interface EwalletProvider {
  id: string;
  name: string;
  code: string;
}

export interface TransferFormData {
  destinationType: TransferDestinationType;
  provider: string;
  targetNumber: string;
  recipientName: string;
  amount: number;
  category: TransactionCategory;
  notes: string;
}

export interface FundingSource {
  id: string; // e.g. "ulet", "gopay", "ovo", "dana", "shopee", "bca"
  name: string;
  balance: number;
  kind: "E-Wallet" | "Bank";
  account: string;
  accountNumber?: string;
  isUlet?: boolean;
}

export interface MultiAllocationItem {
  sourceId: string;
  sourceName: string;
  selected: boolean;
  allocatedAmount: number;
  availableBalance: number;
  adminFee: number;
  accountNumber?: string;
  aiSuggested?: boolean;
}

export interface TransferReceiptData {
  success: boolean;
  transactionId: string;
  referenceNumber: string;
  timestamp: string;
  destinationType: TransferDestinationType;
  provider: string;
  targetNumber: string;
  recipientName: string;
  amount: number;
  totalAdminFee: number;
  totalDebited: number;
  category: string;
  notes?: string;
  paymentMethod: "SINGLE" | "MULTI_PAYMENT";
  fundingBreakdown: {
    sourceId: string;
    sourceName: string;
    amount: number;
    adminFee: number;
  }[];
  failureReason?: string;
}
