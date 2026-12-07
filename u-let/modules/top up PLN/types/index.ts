export type PlnServiceType = "TOKEN" | "POSTPAID" | "NON_TAGLIS";

export type PlnTransactionStatus = "PENDING" | "SUCCESS" | "FAILED";
export type PlnRefundStatus = "NOT_REQUIRED" | "PENDING_REFUND" | "REFUNDED";

export type PlnStep =
  | "service"
  | "customer"
  | "registration"
  | "token"
  | "postpaidBill"
  | "nontaglisBill"
  | "funding"
  | "review"
  | "pin"
  | "result";

export interface PlnBootstrapUser {
  id: string;
  name: string;
  phone: string;
  isDemo: boolean;
}

export interface PlnTokenProductItem {
  id: string;
  sku: string;
  nominal: number;
  hargaJual: number;
  biayaAdmin: number;
  totalBayar: number;
}

export interface PlnFundingSource {
  id: string;
  name: string;
  account: string;
  balance: number;
  logoCode: string;
  connected: boolean;
}

export interface PlnCustomerInfo {
  id: string;
  idpel: string;
  meterNumber: string;
  name: string;
  tariffCode: string;
  tariffGroup: string;
  dayaVa: number;
  tariffLabel: string;
  shortTariffLabel: string;
  ratePerKwh: number;
  ppjRate: number;
  ppnRate: number;
}

export interface PlnPostpaidBillInfo {
  id: string;
  period: string;
  usageKwh: number;
  ptl: number;
  ppj: number;
  ppn: number;
  totalBill: number;
  adminFee: number;
  status: "UNPAID" | "ALREADY_PAID";
}

export interface PlnNontaglisInfo {
  id: string;
  registrationNumber: string;
  serviceLabel: string;
  serviceDetail: string;
  registrationDetail: string;
  serviceAmount: number;
  adminFee: number;
  status: "UNPAID" | "ALREADY_PAID";
}

export interface PlnInquiryResult {
  inquiryId: string;
  serviceType: PlnServiceType;
  identifier: string;
  customer: PlnCustomerInfo;
  postpaidBill?: PlnPostpaidBillInfo | null;
  nontaglis?: PlnNontaglisInfo | null;
}

export interface PlnTransactionReceipt {
  id: string;
  referenceNumber: string;
  billerReference?: string | null;
  serviceType: PlnServiceType;
  serviceLabel: "PLN Prabayar" | "PLN Pascabayar" | "PLN Non-Taglis";
  category: "Tagihan";
  customerName: string;
  idpel: string;
  meterNumber: string;
  tariffLabel: string;
  periodeTagihan?: string | null;
  pemakaianKwh?: number | null;
  registrationNumber?: string | null;
  nontaglisServiceLabel?: string | null;
  nontaglisServiceDetail?: string | null;
  nominalPokok: number;
  biayaAdmin: number;
  totalPayment: number;
  kwhReceived?: number | null;
  stroomToken?: string | null;
  sourceId: string;
  sourceName: string;
  status: PlnTransactionStatus;
  refundStatus: PlnRefundStatus;
  statusMessage: string;
  pendingChecks: number;
  transactionAt: string;
  completedAt?: string | null;
}

export interface PlnNontaglisExample {
  registrationNumber: string;
  label: string;
}
