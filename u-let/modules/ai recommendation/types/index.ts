export type AiTransactionType = "QRIS" | "TRANSFER" | "TOP_UP";

export type PromoBenefitType = "DISKON_LANGSUNG" | "CASHBACK" | "GRATIS_ADMIN";

export interface FundingSourceInfo {
  id: string; // 'ulet', 'gopay', 'ovo', 'dana', 'shopee', 'bca'
  connectionId?: string;
  name: string;
  providerCode: string;
  category: "INTERNAL" | "E-WALLET" | "BANK";
  accountNumber: string;
  balance: number;
  logoUrl?: string;
}

export interface ProviderPromoItem {
  id: string;
  provider: string; // e.g. 'GOPAY', 'DANA'
  title: string;
  description: string;
  benefitType: PromoBenefitType;
  benefitValue: number;
  min: number;
  maxBenefit: number;
  expiry: string;
  discount: number;
  isVerified: boolean;
}

export interface RecommendedAllocationItem {
  sourceId: string;
  amount: number;
  adminFee: number;
  benefit: number;
  priority: number;
  promoId?: string;
  connectionId?: string;
}

export interface RecommendationAnalysisResult {
  sessionId: string;
  isAvailable: boolean;
  isMultiWallet: boolean;
  billAmount: number;
  totalDiscount: number;
  totalAdminFee: number;
  payableAmount: number;
  reason: string;
  recommendedSourceId?: string;
  recommendedAllocations: RecommendedAllocationItem[];
  availablePromos: ProviderPromoItem[];
  sources: FundingSourceInfo[];
}

export interface QrisMerchantInfo {
  merchantName: string;
  merchantId: string;
  location: string;
  provider: string;
}

export interface QrisPaymentReceipt {
  referenceNumber: string;
  transactionDate: string;
  merchantName: string;
  merchantId: string;
  merchantLocation: string;
  totalBill: number;
  discount: number;
  totalPaid: number;
  category: string;
  allocations: Array<{
    sourceName: string;
    amount: number;
  }>;
  status: "SUCCESS" | "FAILED";
  message?: string;
}

export const QRIS_TRANSACTION_CATEGORIES = [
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

export type QrisTransactionCategory = (typeof QRIS_TRANSACTION_CATEGORIES)[number];
