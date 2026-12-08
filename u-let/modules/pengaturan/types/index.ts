export type PengaturanPreferenceKey =
  | "profilePhoto"
  | "splitBill"
  | "subscription"
  | "smartBudgeting"
  | "transactions"
  | "updates"
  | "marketing";

export type PengaturanPreferencesState = Record<
  PengaturanPreferenceKey,
  boolean
>;

export interface PengaturanFundingAccount {
  id: string;
  name: string;
  detail: string;
  orderIndex: number;
}

export interface PengaturanBootstrapData {
  user: {
    id: string;
    fullName: string;
    email: string;
    statusKyc: boolean;
    pinUpdatedAt: string;
    isDemo: boolean;
  };
  linkedSourcesCount: number;
  linkedEwalletsCount: number;
  accounts: PengaturanFundingAccount[];
  priorityOrder: string[];
  preferences: PengaturanPreferencesState;
}
