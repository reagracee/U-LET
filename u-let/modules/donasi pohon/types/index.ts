export type DonasiStep =
  | "home"
  | "programs"
  | "history"
  | "amount"
  | "funding"
  | "review"
  | "pin"
  | "success"
  | "pending"
  | "failed";

export type DonasiProgramArtCode =
  | "mangrove"
  | "tropical"
  | "urban"
  | "watershed"
  | "community"
  | "biodiversity";

export interface DonasiProgramItem {
  id: string;
  slug: DonasiProgramArtCode | string;
  name: string;
  tag: string;
  partnerId: string;
  partnerName: string;
  location: string;
  focus: string;
  community: string;
  description: string;
  equivalentPerTree: number;
  totalCollected: number;
  totalTreesFunded: number;
}

export interface DonasiFundingSource {
  id: string;
  name: string;
  accountNumber: string;
  type: "INTERNAL" | "EWALLET" | "BANK";
  balance: number;
}

export type DonasiPaymentStatus = "SUCCESS" | "PENDING" | "FAILED";
export type DonasiDistributionStatus =
  | "WAITING_DISTRIBUTION"
  | "DISTRIBUTED"
  | null;

export interface DonasiHistoryRecord {
  id: string;
  referenceCode: string;
  programId: string;
  programSlug: string;
  programName: string;
  partnerName: string;
  amount: number;
  adminFee: number;
  sourceId: string;
  sourceName: string;
  donationType: "DIRECT_DONATION" | "CHECKOUT_DONATION";
  paymentStatus: DonasiPaymentStatus;
  distributionStatus: DonasiDistributionStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface DonasiBootstrapData {
  user: {
    id: string;
    fullName: string;
    isDemo: boolean;
  };
  programs: DonasiProgramItem[];
  sources: DonasiFundingSource[];
  history: DonasiHistoryRecord[];
  summary: {
    totalAccumulated: number;
    successCount: number;
    distributedCount: number;
  };
}

export interface DonasiExecutionResult {
  donation: DonasiHistoryRecord;
  paymentStatus: DonasiPaymentStatus;
  distributionStatus: DonasiDistributionStatus;
  updatedSources: DonasiFundingSource[];
  history: DonasiHistoryRecord[];
  summary: {
    totalAccumulated: number;
    successCount: number;
    distributedCount: number;
  };
}
