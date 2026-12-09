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
  | "INCOME"
  | "UPDATES"
  | "MARKETING";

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

    const [
      settingsHub,
      subData,
      budgetData,
      pendingSplitBills,
      recentActivities,
    ] = await Promise.all([
      prisma.userSettingsNavigationHub.findUnique({
        where: { userId: user.id },
      }),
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
        where: { userId: user.id, arah_arus_dana: "IN" },
        orderBy: { waktu_transaksi: "desc" },
        take: 5,
      }),
    ]);

    const allowSubscription = settingsHub
      ? settingsHub.notif_subscription_reminder
      : true;
    const allowSmartBudgeting = settingsHub
      ? settingsHub.notif_smart_budgeting
      : true;
    const allowTransactions = settingsHub
      ? settingsHub.notif_aktivitas_transaksi
      : true;
    const allowUpdates = settingsHub
      ? settingsHub.notif_update_edukasi
      : false;
    const allowMarketing = settingsHub ? settingsHub.notif_marketing : false;

    const notifications: UnifiedNotificationItem[] = [];

    // 1. Notifikasi Pengingat Langganan (hanya jika diaktifkan di Pengaturan)
    const activeSubAlerts = computeActiveNotifications(
      subData.subscriptions || [],
      today
    );
    if (allowSubscription) {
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
    }

    // 2. Notifikasi Smart Budgeting (hanya jika diaktifkan di Pengaturan)
    if (allowSmartBudgeting) {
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
    }

    // 3. Notifikasi Aktivitas Transaksi: Split Bill & Uang Masuk (hanya jika diaktifkan di Pengaturan)
    if (allowTransactions) {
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

      for (const act of recentActivities) {
        notifications.push({
          id: `in-${act.id}`,
          source: "INCOME",
          kind: "info",
          chip: "UANG MASUK",
          heading: act.metode_atau_tujuan,
          copy: `+Rp${Math.round(act.nominal).toLocaleString(
            "id-ID"
          )} · ${formatWibDateTime(act.waktu_transaksi)}`,
          href: "/riwayat-transaksi",
        });
      }
    }

    // 4. Notifikasi Update Aplikasi & Edukasi Finansial (jika diaktifkan di Pengaturan)
    if (allowUpdates) {
      const latestArticles = await prisma.financialArticle.findMany({
        where: { status_publikasi: "PUBLISHED" },
        orderBy: { waktu_publikasi: "desc" },
        take: 2,
        select: {
          id: true,
          judul_artikel: true,
          nama_kategori_tampil: true,
          ringkasan_singkat: true,
        },
      });
      if (latestArticles.length > 0) {
        for (const art of latestArticles) {
          notifications.push({
            id: `edu-${art.id}`,
            source: "UPDATES",
            kind: "info",
            chip: art.nama_kategori_tampil || "EDUKASI",
            heading: art.judul_artikel,
            copy: art.ringkasan_singkat,
            href: "/news-insight",
          });
        }
      } else {
        notifications.push({
          id: "edu-ulet-update",
          source: "UPDATES",
          kind: "info",
          chip: "UPDATE & EDUKASI",
          heading: "Tips mengelola cashflow multi-wallet di U-LET",
          copy: "Baca artikel keuangan dan panduan keamanan terbaru di News & Insight.",
          href: "/news-insight",
        });
      }
    }

    // 5. Notifikasi Info & Promo Marketing (jika diaktifkan di Pengaturan)
    if (allowMarketing) {
      const activePromos = await prisma.providerPromo.findMany({
        orderBy: { waktu_mulai_berlaku: "desc" },
        take: 2,
      });
      if (activePromos.length > 0) {
        for (const promo of activePromos) {
          notifications.push({
            id: `promo-${promo.id}`,
            source: "MARKETING",
            kind: "today",
            chip: "INFO & PROMO",
            heading: promo.judul_promo,
            copy: `Berlaku untuk ${promo.jenis_transaksi_berlaku} via ${promo.kode_provider} (min. Rp${Math.round(
              promo.minimum_transaksi
            ).toLocaleString("id-ID")}).`,
            href: "/qris",
          });
        }
      } else {
        notifications.push({
          id: "promo-ulet-qris",
          source: "MARKETING",
          kind: "today",
          chip: "INFO & PROMO",
          heading: "Promo spesial QRIS & Top Up minggu ini",
          copy: "Klaim penawaran bebas biaya admin dan cashback eksklusif di halaman QRIS.",
          href: "/qris",
        });
      }
    }

    return {
      userId: user.id,
      notifications,
      subscriptionReminderCount: allowSubscription ? activeSubAlerts.length : 0,
      totalCount: notifications.length,
    };
  }
}
