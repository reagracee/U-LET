export const SPLIT_BILL_CATEGORIES = [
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

export type SplitBillCategory = (typeof SPLIT_BILL_CATEGORIES)[number];

export type SplitBillStatus = "ACTIVE" | "SETTLED" | "CANCELLED";

export type SplitBillMemberPaymentStatus =
  | "CREATOR"
  | "UNPAID"
  | "PAID"
  | "REFUNDED"
  | "CANCELLED";

export type SplitBillSourceId = string;

export interface SplitBillUserRef {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string | null;
  allowSplitBill?: boolean;
}

export interface SplitBillPaymentInfo {
  sourceId: string;
  sourceName: string;
  reference: string;
  status: string;
  paidAt: string;
  refundedAt?: string | null;
}

export interface SplitBillMemberItem {
  id: string;
  userId: string;
  name: string;
  phone: string;
  avatarUrl?: string | null;
  isCreator: boolean;
  addMethod: string;
  share: number;
  roundingAdjustment: number;
  statusPembayaran: SplitBillMemberPaymentStatus;
  paid: boolean;
  refunded: boolean;
  paidAt: string | null;
  payment: SplitBillPaymentInfo | null;
}

export interface SplitBillItem {
  id: string;
  kodeStruk: string;
  title: string;
  total: number;
  category: string;
  note: string;
  image: string;
  jumlahAnggota: number;
  metodePembagian: "EQUAL_SPLIT" | "CUSTOM_MANUAL";
  selisihPembulatan: number;
  status: SplitBillStatus;
  createdAt: string;
  cancelledAt: string | null;
  cancelledBy: string | null;
  creator: SplitBillUserRef;
  members: SplitBillMemberItem[];
}

export interface SplitBillFundingSource {
  id: SplitBillSourceId;
  name: string;
  account: string;
  balance: number;
  connected: boolean;
}

export interface SplitBillReceiptData {
  billId: string;
  billName: string;
  category: string;
  amount: number;
  creatorName: string;
  creatorPhone: string;
  sourceId: string;
  sourceName: string;
  paidAt: string;
  reference: string;
  success: boolean;
  failureReason?: string;
}

export type SplitBillView =
  | "home"
  | "manage"
  | "history"
  | "create-form"
  | "create-members"
  | "created-summary"
  | "detail"
  | "payment-source"
  | "pin"
  | "receipt"
  | "confirm-cancel";
