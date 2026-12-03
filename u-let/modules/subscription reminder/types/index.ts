export type BillingCycleLabel =
  | "Bulanan"
  | "Tahunan"
  | "Mingguan"
  | "Sekali bayar";

export type ReminderFrequency = "custom" | "daily";

export type ReminderLeadDay = 7 | 3 | 1 | 0;

export interface SubscriptionHeaderUser {
  id: string;
  nama: string;
  email?: string | null;
  statusKyc: boolean;
  urlFotoProfil?: string | null;
}

export interface SubscriptionItem {
  id: string;
  userId: string;
  name: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  cycle: BillingCycleLabel;
  source: string;
  reminderFrequency: ReminderFrequency;
  reminderLeads: ReminderLeadDay[];
  reminderLead: ReminderLeadDay;
  color: string;
  amountColor: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubscriptionNotificationItem {
  id: string;
  subscriptionId: string;
  dueDate: string;
  kind: "overdue" | "today" | "warn";
  chip: string;
  label: string;
  heading: string;
  copy: string;
  sub: SubscriptionItem;
}

export interface SubscriptionDashboardPayload {
  user: SubscriptionHeaderUser;
  subscriptions: SubscriptionItem[];
}
