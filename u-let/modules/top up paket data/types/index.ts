import {
  PulsaBootstrapUser,
  PulsaFundingSource,
  PulsaOperatorCode,
  PulsaRefundStatus,
  PulsaTransactionStatus,
} from "@/modules/top up pulsa/types";

export type DataPackageStep =
  | "detail"
  | "funding"
  | "review"
  | "pin"
  | "success"
  | "pending"
  | "failed";

export interface DataPackageProductItem {
  id: string;
  operatorId: string;
  sku: string;
  packageType: "INTERNET" | "COMBO";
  name: string;
  quota: string;
  detail: string;
  validityDays: number;
  hargaPaket: number;
  biayaAdmin: number;
  totalPayment: number;
  available: boolean;
}

export interface DataPackageOperatorItem {
  id: string;
  code: PulsaOperatorCode;
  name: string;
  logoUrl: string | null;
  prefixes: string[];
  packages: DataPackageProductItem[];
}

export interface DataPackageReceipt {
  id: string;
  referenceNumber: string;
  targetPhone: string;
  operatorCode: PulsaOperatorCode;
  operatorName: string;
  category: "Tagihan";
  packageName: string;
  packageDetail: string;
  quota: string;
  validityDays: number;
  hargaPaket: number;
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

export type DataPackageBootstrapUser = PulsaBootstrapUser;
export type DataPackageFundingSource = PulsaFundingSource;
