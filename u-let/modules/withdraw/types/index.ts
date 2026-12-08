export type WithdrawStep =
  | "method"
  | "amount"
  | "review"
  | "pin"
  | "code"
  | "success"
  | "failed";

export type WithdrawMethodCode = "INDOMARET" | "ALFAMART" | "ATM_BANK";

export type WithdrawTransactionStatus =
  | "PENDING"
  | "SUCCESS"
  | "EXPIRED"
  | "FAILED"
  | "CANCELLED";

export type WithdrawRefundStatus =
  | "NOT_REQUIRED"
  | "PENDING_REFUND"
  | "REFUNDED";

export interface WithdrawMethodOption {
  id: string;
  code: WithdrawMethodCode;
  name: string;
  serviceType: string;
  codePrefix: string;
  supportsBarcode: boolean;
  minAmount: number;
  maxAmount: number;
  adminFee: number;
}

export interface WithdrawTransactionItem {
  id: string;
  referenceNumber: string;
  transactionCode: string;
  barcodeData: string | null;
  methodId: string;
  methodCode: WithdrawMethodCode;
  methodName: string;
  supportsBarcode: boolean;
  amount: number;
  adminFee: number;
  totalHeld: number;
  status: WithdrawTransactionStatus;
  refundStatus: WithdrawRefundStatus;
  createdAt: string;
  expiresAt: string;
  completedAt: string | null;
}

export interface WithdrawBootstrapData {
  user: {
    id: string;
    fullName: string;
    isDemo: boolean;
  };
  mainBalance: number;
  methods: WithdrawMethodOption[];
  recentTransactions: WithdrawTransactionItem[];
}

export interface WithdrawActionResponse {
  mainBalance: number;
  transaction: WithdrawTransactionItem;
  recentTransactions: WithdrawTransactionItem[];
}
