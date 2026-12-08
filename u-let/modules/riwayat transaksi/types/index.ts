export const OFFICIAL_TRANSACTION_CATEGORIES = [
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

export type OfficialTransactionCategory =
  (typeof OFFICIAL_TRANSACTION_CATEGORIES)[number];

export type FilterPeriodMode = "" | "date" | "month" | "year" | "range";

export interface RiwayatFilterState {
  period:
    | { type: "date"; value: string }
    | { type: "month"; month: number; year: number }
    | { type: "year"; value: number }
    | { type: "range"; from: string; to: string }
    | null;
  category: string;
}

export interface WalletBreakdownItem {
  providerCode: string;
  providerName: string;
  amount: number;
  settlementRef: string;
}

export interface UnifiedMutationItem {
  id: string;
  referenceCode: string;
  groupId: string | null;
  topUpOwner: "self" | "other-user" | null;
  date: string;
  title: string;
  sources: string[];
  type: string;
  category: string;
  debit: number;
  credit: number;
  isMultiSource: boolean;
  settlementStatus: "SNAP_SETTLED" | "PENDING" | "FAILED" | "REFUNDED";
  dataSource: "ULET_INTERNAL_EXECUTION" | "EXTERNAL_EWALLET_SYNC";
  counterparty: string;
  breakdowns: WalletBreakdownItem[];
  receiptDetails: Array<{ label: string; value: string }>;
}

export interface RiwayatBootstrapData {
  user: {
    id: string;
    fullName: string;
    email: string;
    statusKyc: boolean;
    unreadNotifications: number;
  };
  transactions: UnifiedMutationItem[];
  availableYears: number[];
  summary: {
    totalCount: number;
    totalDebit: number;
    totalCredit: number;
  };
}
