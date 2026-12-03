export type PulsaOperatorCode =
  | "TELKOMSEL"
  | "XL"
  | "AXIS"
  | "INDOSAT"
  | "TRI"
  | "SMARTFREN";

export type PulsaStep =
  | "detail"
  | "funding"
  | "review"
  | "pin"
  | "success"
  | "pending"
  | "failed";

export type PulsaTransactionStatus = "PENDING" | "SUCCESS" | "FAILED";
export type PulsaRefundStatus = "NOT_REQUIRED" | "PENDING_REFUND" | "REFUNDED";

export interface PulsaProductItem {
  id: string;
  operatorId: string;
  sku: string;
  nominal: number;
  hargaJual: number;
  biayaAdmin: number;
  hargaAkhir: number;
  masaBerlakuHari: number;
  available: boolean;
}

export interface PulsaOperatorItem {
  id: string;
  code: PulsaOperatorCode;
  name: string;
  logoUrl: string | null;
  prefixes: string[];
  products: PulsaProductItem[];
}

export interface PulsaFundingSource {
  id: string;
  name: string;
  account: string;
  balance: number;
  logoCode: string;
  connected: boolean;
}

export interface PulsaTransactionReceipt {
  id: string;
  referenceNumber: string;
  targetPhone: string;
  operatorCode: PulsaOperatorCode;
  operatorName: string;
  category: "Tagihan";
  validityDays: number;
  nominal: number;
  hargaProduk: number;
  biayaAdmin: number;
  totalPayment: number;
  sourceId: string;
  sourceName: string;
  status: PulsaTransactionStatus;
  refundStatus: PulsaRefundStatus;
  refundMessage: string;
  serialNumber?: string | null;
  pendingChecks: number;
  transactionAt: string;
  completedAt?: string | null;
}

export interface PulsaBootstrapUser {
  id: string;
  name: string;
  phone: string;
  isDemo: boolean;
}
