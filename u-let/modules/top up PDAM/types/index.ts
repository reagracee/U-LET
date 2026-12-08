export type PdamStep =
  | "provider"
  | "customer"
  | "bill"
  | "funding"
  | "review"
  | "pin"
  | "result";

export type PdamTransactionStatus = "SUCCESS" | "PENDING" | "FAILED";
export type PdamRefundStatus = "NOT_REQUIRED" | "PENDING_REFUND" | "REFUNDED";

export interface PdamProvinceOption {
  id: string;
  code: string;
  companyName: string;
  provinceName: string;
  cityName: string;
  adminFee: number;
  aliases: string[];
}

export interface PdamBootstrapUser {
  id: string;
  name: string;
  phone: string;
  phoneFormatted: string;
  expectedCustomerId: string;
  isDemo: boolean;
}

export interface PdamFundingSource {
  id: string;
  name: string;
  account: string;
  balance: number;
  logoCode: string;
  connected: boolean;
}

export interface PdamInquiryResult {
  inquiryId: string;
  pdamCompanyId: string;
  companyName: string;
  provinceName: string;
  customerId: string;
  customerName: string;
  address: string;
  tariffGroup: string;
  period: string;
  waterUsageM3: number;
  waterAmount: number;
  penaltyAmount: number;
  adminFee: number;
  totalAmount: number;
  status: "UNPAID" | "ALREADY_PAID" | "NOT_FOUND";
}

export interface PdamTransactionReceipt {
  id: string;
  referenceNumber: string;
  billerReference: string | null;
  status: PdamTransactionStatus;
  refundStatus: PdamRefundStatus;
  refundMessage: string;
  transactionType: string;
  category: string;
  customerName: string;
  customerId: string;
  provinceName: string;
  companyName: string;
  address: string;
  tariffGroup: string;
  period: string;
  waterUsageM3: number;
  waterAmount: number;
  penaltyAmount: number;
  adminFee: number;
  totalPayment: number;
  sourceId: string;
  sourceName: string;
  pendingChecks: number;
  transactionAt: string;
  completedAt: string | null;
}
