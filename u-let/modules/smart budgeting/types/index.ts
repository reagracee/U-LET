export type BudgetPeriodType = "WEEKLY" | "MONTHLY";

export type BudgetCategoryStatus =
  | "Dalam batas"
  | "Mendekati batas"
  | "Mencapai batas"
  | "Melebihi anggaran";

export interface BudgetHeaderUser {
  id: string;
  nama: string;
  email?: string | null;
  statusKyc: boolean;
  urlFotoProfil?: string | null;
}

export interface CategoryAllocationItem {
  id: string;
  categoryId: string;
  kodeKategori: string;
  namaKategori: string;
  ikonKategori: string;
  nominalAlokasi: number;
  nominalTerpakai: number;
  sisaKategori: number;
  persentasePenggunaan: number;
  status: BudgetCategoryStatus;
  qrisExpenseCount?: number;
}

export interface SmartInsightData {
  topCategoryName: string;
  topCategoryAmount: number;
  topCategoryPercentage: number;
  headline: string;
  description: string;
  alertTitle?: string;
  alertDescription?: string;
  categoriesUsedCount: number;
  overallStatus: "Terkendali" | "Hampir penuh" | "Melewati batas" | "Belum ada data";
}

export interface BudgetNotificationItem {
  id: string;
  type: "MELEBIHI ANGGARAN" | "MENCAPAI BATAS" | "MENDEKATI BATAS";
  categoryName: string;
  conditionText: string;
  summaryText: string;
  percentage: number;
  amountUsed: number;
  amountAllocated: number;
  amountOver?: number;
}

export interface SmartBudgetData {
  user?: BudgetHeaderUser;
  budgetId: string | null;
  periode: BudgetPeriodType;
  periodeLabel: string;
  month: number; // 1 - 12
  year: number; // e.g. 2026
  weekNumber?: number; // 1 - 5 for weekly
  totalAnggaran: number;
  totalTerpakai: number;
  sisaAnggaran: number;
  persentaseSisa: number;
  persentaseTerpakai: number;
  isOverBudget: boolean;
  categories: CategoryAllocationItem[];
  insight: SmartInsightData;
  notifications: BudgetNotificationItem[];
  hasData: boolean;
  isPastPeriod: boolean;
  isSimulatedData?: boolean;
}

export interface SaveBudgetCategoryAllocationInput {
  categoryId: string;
  namaKategori: string;
  nominalAlokasi: number;
}

export type { SaveBudgetInput } from "../schemas/budget.schema";
