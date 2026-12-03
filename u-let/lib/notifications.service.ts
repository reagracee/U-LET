import prisma from "@/db/client";
import { formatWibDateTime } from "@/lib/date-time";
import { SubscriptionService } from "@/modules/subscription reminder/services/subscription.service";
import {
  computeActiveNotifications,
  getTodayMidnight,
} from "@/modules/subscription reminder/utils/subscription-helpers";
import { BudgetService } from "@/modules/smart budgeting/services/budget.service";

export type UnifiedNotificationKind = "overdue" | "today" | "warn" | "info";
export type UnifiedNotificationSource =
  | "SUBSCRIPTION"
  | "BUDGET"
  | "SPLIT_BILL"
  | "SECURITY"
  | "ACTIVITY";

export interface UnifiedNotificationItem {
  id: string;
  source: UnifiedNotificationSource;
  kind: UnifiedNotificationKind;
  chip: string;
  heading: string;
  copy: string;
  href: string;
  dueDate?: string;
  categoryName?: string;
}

export class NotificationCenterService {
  static async getNotificationsForUser(userId?: string): Promise<{
    userId: string;
    notifications: UnifiedNotificationItem[];
    subscriptionReminderCount: number;
    totalCount: number;
  }> {
    const user = await SubscriptionService.resolveUser(userId);
    const today = getTodayMidnight();

    const [subData, budgetData, pendingSplitBills, recentActivities] =
      await Promise.all([
        SubscriptionService.getDashboardPayload(user.id),
        BudgetService.getSmartBudgetData(user.id),
        prisma.splitBillMember.findMany({
          where: {
            memberUserId: user.id,
            apakah_pembuat: false,
            status_pembayaran: "UNPAID",
            splitBill: { status_split_bill: "ACTIVE" },
          },
          include: {
            splitBill: {
              include: {
                creator: { select: { nama: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
        prisma.dashboardRecentActivity.findMany({
          where: { userId: user.id },
          orderBy: { waktu_transaksi: "desc" },
          take: 3,
        }),
      ]);

    const notifications: UnifiedNotificationItem[] = [];

    // 1. Notifikasi Pengingat Langganan (MU 13_Subscription Reminder.html)
    const activeSubAlerts = computeActiveNotifications(
      subData.subscriptions || [],
      today
    );
    for (const item of activeSubAlerts) {
      notifications.push({
        id: item.id,
        source: "SUBSCRIPTION",
        kind: item.kind,
        chip: item.chip,
        heading: item.heading,
        copy: item.copy,
        href: "/subscription-reminder",
        dueDate: item.dueDate,
      });
    }

    // 2. Notifikasi Smart Budgeting (>= 80% atau Melebihi Batas)
    for (const bNotif of budgetData.notifications || []) {
      notifications.push({
        id: bNotif.id,
        source: "BUDGET",
        kind: bNotif.type === "MELEBIHI ANGGARAN" ? "overdue" : "warn",
        chip: bNotif.type,
        heading: bNotif.conditionText,
        copy: bNotif.summaryText,
        href: "/smart-budgeting",
        categoryName: bNotif.categoryName,
      });
    }

    // 3. Notifikasi Split Bill Belum Dibayar
    for (const sb of pendingSplitBills) {
      notifications.push({
        id: `sb-unpaid-${sb.id}`,
        source: "SPLIT_BILL",
        kind: "today",
        chip: "SPLIT BILL",
        heading: `Tagihan: ${sb.splitBill.nama_tagihan}`,
        copy: `Bagian kamu Rp${Math.round(sb.nominal_kewajiban).toLocaleString(
          "id-ID"
        )} dari ${sb.splitBill.creator?.nama || "Pengguna U-LET"}.`,
        href: "/split-bill?view=manage&tab=received",
      });
    }

    // 4. Notifikasi Keamanan / KYC jika belum verifikasi KTP
    if (!user.status_kyc) {
      notifications.push({
        id: `kyc-reminder-${user.id}`,
        source: "SECURITY",
        kind: "warn",
        chip: "KEAMANAN",
        heading: "Verifikasi KTP diperlukan",
        copy: "Verifikasi identitas untuk mengakses fitur transfer dan menautkan akun.",
        href: "/verifikasi-ktp",
      });
    }

    // 5. Aktivitas Transaksi Terbaru
    for (const act of recentActivities) {
      const sign = act.arah_arus_dana === "IN" ? "+" : "-";
      notifications.push({
        id: `act-${act.id}`,
        source: "ACTIVITY",
        kind: "info",
        chip: "AKTIVITAS",
        heading: act.metode_atau_tujuan,
        copy: `${sign}Rp${Math.round(act.nominal).toLocaleString(
          "id-ID"
        )} · ${formatWibDateTime(act.waktu_transaksi)}`,
        href: "/dashboard?view=transactions",
      });
    }

    return {
      userId: user.id,
      notifications,
      subscriptionReminderCount: activeSubAlerts.length,
      totalCount: notifications.length,
    };
  }
}
