import {
  BillingCycleLabel,
  ReminderLeadDay,
  SubscriptionItem,
  SubscriptionNotificationItem,
} from "../types";

export const PRESET_COLORS = [
  "#E3404C",
  "#1F9A65",
  "#252B32",
  "#4778D2",
  "#7050BD",
  "#F0BD45",
  "#138A9D",
  "#FFFFFF",
];

export const REMINDER_LEAD_OPTIONS: {
  value: ReminderLeadDay;
  code: string;
  shortLabel: string;
  desc: string;
}[] = [
  {
    value: 7,
    code: "7_DAYS_BEFORE",
    shortLabel: "H-7",
    desc: "7 hari sebelum",
  },
  {
    value: 3,
    code: "3_DAYS_BEFORE",
    shortLabel: "H-3",
    desc: "3 hari sebelum",
  },
  {
    value: 1,
    code: "1_DAY_BEFORE",
    shortLabel: "H-1",
    desc: "1 hari sebelum",
  },
  {
    value: 0,
    code: "ON_DUE_DATE",
    shortLabel: "Hari-H",
    desc: "Tanggal jatuh tempo",
  },
];

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Number(n) || 0));
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function getTodayMidnight(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value || 2026);
  const month = Number(parts.find((p) => p.type === "month")?.value || 1);
  const day = Number(parts.find((p) => p.type === "day")?.value || 1);
  return new Date(year, month - 1, day);
}

export function parseLocalDate(value?: string | null): Date | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export function addDays(date: Date, n: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function dayDiffFromToday(date: Date, today: Date = getTodayMidnight()): number {
  const utcDate = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((utcDate - utcToday) / 86400000);
}

function toJakartaNoon(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0));
}

export function formatShortDate(d: Date, withYear = true): string {
  return toJakartaNoon(d).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

export function formatMonthYear(d: Date): string {
  return toJakartaNoon(d).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    month: "long",
    year: "numeric",
  });
}

export function formatFullToday(d: Date): string {
  return toJakartaNoon(d).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function normalizeHexColor(
  c?: string | null,
  fallback = "#E3404C"
): string {
  if (c && /^#[0-9a-f]{6}$/i.test(c.trim())) {
    return c.trim().toUpperCase();
  }
  return fallback.toUpperCase();
}

export function getContrastTextColor(hex: string): string {
  const clean = normalizeHexColor(hex).slice(1);
  const rgb = [0, 2, 4]
    .map((i) => parseInt(clean.slice(i, i + 2), 16) / 255)
    .map((v) =>
      v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    );
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return lum > 0.48 ? "#022f3a" : "#ffffff";
}

export function normalizeReminderLeads(
  leads?: number[] | null
): ReminderLeadDay[] {
  const allowed: ReminderLeadDay[] = [7, 3, 1, 0];
  if (!Array.isArray(leads) || leads.length === 0) return [3];
  const filtered = allowed.filter((v) => leads.map(Number).includes(v));
  return filtered.length > 0 ? filtered : [3];
}

export function computeNextDueDate(
  paidAt: Date,
  cycle: BillingCycleLabel
): Date | null {
  const d = new Date(paidAt.getFullYear(), paidAt.getMonth(), paidAt.getDate());
  if (cycle === "Sekali bayar") return null;
  if (cycle === "Mingguan") {
    d.setDate(d.getDate() + 7);
    return d;
  }
  if (cycle === "Tahunan") {
    const month = d.getMonth();
    const day = d.getDate();
    const year = d.getFullYear() + 1;
    const last = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(day, last));
  }
  // Bulanan: maju 1 bulan dengan clamp hari terakhir bulan tujuan
  const day = d.getDate();
  const targetMonth = d.getMonth() + 1;
  const year = d.getFullYear() + Math.floor(targetMonth / 12);
  const month = targetMonth % 12;
  const last = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(day, last));
}

export function buildNotifyState(
  sub: SubscriptionItem,
  today: Date = getTodayMidnight()
): {
  kind: "overdue" | "today" | "warn";
  chip: string;
  label: string;
  heading: string;
  copy: string;
} {
  const parsed = parseLocalDate(sub.dueDate) || today;
  const d = dayDiffFromToday(parsed, today);
  if (d < 0) {
    return {
      kind: "overdue",
      chip: "TERLEWAT",
      label: `Terlambat ${Math.abs(d)} hari`,
      heading: `${sub.name} sudah melewati tanggal tagihan`,
      copy: `Tagihan ${formatRupiah(sub.amount)} jatuh tempo pada ${formatShortDate(
        parsed
      )}.`,
    };
  }
  if (d === 0) {
    return {
      kind: "today",
      chip: "HARI INI",
      label: "Hari ini",
      heading: `${sub.name} jatuh tempo hari ini`,
      copy: `Siapkan pembayaran ${formatRupiah(sub.amount)} untuk hari ini.`,
    };
  }
  if (d === 1) {
    return {
      kind: "warn",
      chip: "H-1",
      label: "Besok",
      heading: `${sub.name} jatuh tempo besok`,
      copy: `Tagihan ${formatRupiah(sub.amount)} dijadwalkan pada ${formatShortDate(
        parsed
      )}.`,
    };
  }
  return {
    kind: "warn",
    chip: `H-${d}`,
    label: `${d} hari lagi`,
    heading: `${sub.name} akan jatuh tempo`,
    copy: `Tagihan ${formatRupiah(sub.amount)} dijadwalkan pada ${formatShortDate(
      parsed
    )}.`,
  };
}

export function computeActiveNotifications(
  subscriptions: SubscriptionItem[],
  today: Date = getTodayMidnight()
): SubscriptionNotificationItem[] {
  const list: SubscriptionNotificationItem[] = [];
  for (const s of subscriptions) {
    if (!s.active) continue;
    const due = parseLocalDate(s.dueDate);
    if (!due) continue;
    const days = dayDiffFromToday(due, today);
    const freq = s.reminderFrequency === "daily" ? "daily" : "custom";
    const leads = normalizeReminderLeads(s.reminderLeads);
    const matched =
      days < 0 || freq === "daily" || leads.includes(days as ReminderLeadDay);
    if (matched) {
      const state = buildNotifyState(s, today);
      list.push({
        id: `sub-notif-${s.id}-${s.dueDate}`,
        subscriptionId: s.id,
        dueDate: s.dueDate,
        ...state,
        sub: s,
      });
    }
  }

  const order: Record<string, number> = { overdue: 0, today: 1, warn: 2 };
  return list.sort((a, b) => {
    const oa = order[a.kind] ?? 3;
    const ob = order[b.kind] ?? 3;
    if (oa !== ob) return oa - ob;
    const da = parseLocalDate(a.dueDate)?.getTime() || 0;
    const db = parseLocalDate(b.dueDate)?.getTime() || 0;
    return da - db;
  });
}

export function cycleToDb(cycle: BillingCycleLabel): string {
  switch (cycle) {
    case "Mingguan":
      return "WEEKLY";
    case "Tahunan":
      return "YEARLY";
    case "Sekali bayar":
      return "ONCE";
    default:
      return "MONTHLY";
  }
}

export function cycleFromDb(dbVal?: string | null): BillingCycleLabel {
  switch ((dbVal || "").toUpperCase()) {
    case "WEEKLY":
      return "Mingguan";
    case "YEARLY":
      return "Tahunan";
    case "ONCE":
      return "Sekali bayar";
    default:
      return "Bulanan";
  }
}

export function leadToKode(lead: ReminderLeadDay): string {
  switch (lead) {
    case 7:
      return "7_DAYS_BEFORE";
    case 1:
      return "1_DAY_BEFORE";
    case 0:
      return "ON_DUE_DATE";
    default:
      return "3_DAYS_BEFORE";
  }
}

export function kodeToLead(kode?: string | null): ReminderLeadDay {
  switch ((kode || "").toUpperCase()) {
    case "7_DAYS_BEFORE":
      return 7;
    case "1_DAY_BEFORE":
      return 1;
    case "ON_DUE_DATE":
      return 0;
    default:
      return 3;
  }
}
