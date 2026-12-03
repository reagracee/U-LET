import bcrypt from "bcryptjs";
import { prisma } from "@/db/client";
import { isDemoAccount } from "@/lib/user-helpers";
import { SubscriptionPayloadInput } from "../schemas/subscription.schema";
import {
  ReminderLeadDay,
  SubscriptionDashboardPayload,
  SubscriptionHeaderUser,
  SubscriptionItem,
} from "../types";
import {
  buildNotifyState,
  computeNextDueDate,
  cycleFromDb,
  cycleToDb,
  getTodayMidnight,
  kodeToLead,
  leadToKode,
  normalizeHexColor,
  normalizeReminderLeads,
  parseLocalDate,
  toIsoDate,
} from "../utils/subscription-helpers";

export const DEMO_DEFAULT_SUBSCRIPTIONS = [
  {
    nama_layanan: "Netflix",
    nominal_pembayaran: 186000,
    tanggal_jatuh_tempo: "2026-12-07",
    periode_tagihan: "MONTHLY",
    sumber_dana: "GoPay",
    frekuensi_pengingat: "CUSTOM",
    leads: [7] as ReminderLeadDay[],
    warna_kartu: "#E3404C",
    warna_nominal_tag: "#FFFFFF",
  },
  {
    nama_layanan: "Spotify Premium",
    nominal_pembayaran: 54990,
    tanggal_jatuh_tempo: "2026-12-03",
    periode_tagihan: "MONTHLY",
    sumber_dana: "DANA",
    frekuensi_pengingat: "DAILY",
    leads: [3] as ReminderLeadDay[],
    warna_kartu: "#1F9A65",
    warna_nominal_tag: "#FFFFFF",
  },
  {
    nama_layanan: "Notion Plus",
    nominal_pembayaran: 80000,
    tanggal_jatuh_tempo: "2026-12-01",
    periode_tagihan: "MONTHLY",
    sumber_dana: "OVO",
    frekuensi_pengingat: "CUSTOM",
    leads: [1] as ReminderLeadDay[],
    warna_kartu: "#252B32",
    warna_nominal_tag: "#FFFFFF",
  },
  {
    nama_layanan: "Google One",
    nominal_pembayaran: 26900,
    tanggal_jatuh_tempo: "2026-11-30",
    periode_tagihan: "MONTHLY",
    sumber_dana: "Bank",
    frekuensi_pengingat: "DAILY",
    leads: [0] as ReminderLeadDay[],
    warna_kartu: "#4778D2",
    warna_nominal_tag: "#FFFFFF",
  },
  {
    nama_layanan: "Canva Pro",
    nominal_pembayaran: 95000,
    tanggal_jatuh_tempo: "2026-12-15",
    periode_tagihan: "YEARLY",
    sumber_dana: "Kartu debit/kredit",
    frekuensi_pengingat: "CUSTOM",
    leads: [7] as ReminderLeadDay[],
    warna_kartu: "#138A9D",
    warna_nominal_tag: "#FFFFFF",
  },
];

function mapDbSubscription(row: {
  id: string;
  userId: string;
  nama_layanan: string;
  nominal_pembayaran: number;
  tanggal_jatuh_tempo: Date;
  periode_tagihan: string;
  sumber_dana: string | null;
  waktu_pengingat: string;
  frekuensi_pengingat: string;
  warna_kartu: string;
  warna_nominal_tag: string;
  status_langganan: string;
  createdAt: Date;
  updatedAt: Date;
  reminderSchedules?: { lead_days: number; kode_waktu: string }[];
}): SubscriptionItem {
  const leadsFromSchedules =
    row.reminderSchedules && row.reminderSchedules.length > 0
      ? row.reminderSchedules.map((s) => s.lead_days as ReminderLeadDay)
      : [kodeToLead(row.waktu_pengingat)];
  const leads = normalizeReminderLeads(leadsFromSchedules);

  const d = row.tanggal_jatuh_tempo;
  const dueDate = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getUTCDate()).padStart(2, "0")}`;

  return {
    id: row.id,
    userId: row.userId,
    name: row.nama_layanan,
    amount: Math.round(row.nominal_pembayaran),
    dueDate,
    cycle: cycleFromDb(row.periode_tagihan),
    source: row.sumber_dana || "Belum ditentukan",
    reminderFrequency:
      row.frekuensi_pengingat.toUpperCase() === "DAILY" ? "daily" : "custom",
    reminderLeads: leads,
    reminderLead: leads[0] ?? 3,
    color: normalizeHexColor(row.warna_kartu, "#E3404C"),
    amountColor: normalizeHexColor(row.warna_nominal_tag, "#FFFFFF"),
    active: row.status_langganan.toUpperCase() === "ACTIVE",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toUtcMidnightDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
}

export class SubscriptionService {
  /**
   * Mengambil atau memastikan pengguna aktif
   */
  static async resolveUser(userId?: string) {
    let user = null;
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
        },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        orderBy: { waktu_daftar: "desc" },
      });
    }

    if (!user) {
      const hashedPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  static async getHeaderUser(user: {
    id: string;
    nama: string | null;
    email: string | null;
    status_kyc: boolean;
  }): Promise<SubscriptionHeaderUser> {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: {
        nama_lengkap: true,
        url_foto_profil: true,
        status_kyc: true,
      },
    });

    return {
      id: user.id,
      nama: profile?.nama_lengkap || user.nama || "Pengguna U-LET",
      email: user.email,
      statusKyc: Boolean(user.status_kyc || profile?.status_kyc === "VERIFIED"),
      urlFotoProfil: profile?.url_foto_profil || null,
    };
  }

  /**
   * Memastikan data awal langganan untuk akun demo di-seed tepat satu kali
   */
  static async seedDemoSubscriptionsIfFirstTime(userId: string) {
    const marker = await prisma.accountSecurityLog.findFirst({
      where: {
        userId,
        jenis_aksi: "SUBSCRIPTION_DEMO_SEEDED",
      },
    });
    if (marker) return;

    const existingCount = await prisma.userSubscription.count({
      where: { userId },
    });
    if (existingCount > 0) {
      await prisma.accountSecurityLog.create({
        data: {
          userId,
          jenis_aksi: "SUBSCRIPTION_DEMO_SEEDED",
          status_eksekusi: "SUCCESS",
        },
      });
      return;
    }

    await prisma.$transaction(async (tx) => {
      for (const item of DEMO_DEFAULT_SUBSCRIPTIONS) {
        const sub = await tx.userSubscription.create({
          data: {
            userId,
            nama_layanan: item.nama_layanan,
            nominal_pembayaran: item.nominal_pembayaran,
            tanggal_jatuh_tempo: toUtcMidnightDate(item.tanggal_jatuh_tempo),
            periode_tagihan: item.periode_tagihan,
            sumber_dana: item.sumber_dana,
            waktu_pengingat: leadToKode(item.leads[0]),
            frekuensi_pengingat: item.frekuensi_pengingat,
            warna_kartu: item.warna_kartu,
            warna_nominal_tag: item.warna_nominal_tag,
            status_langganan: "ACTIVE",
          },
        });

        for (const lead of item.leads) {
          await tx.subscriptionReminderSchedule.create({
            data: {
              subscriptionId: sub.id,
              lead_days: lead,
              kode_waktu: leadToKode(lead),
            },
          });
        }
      }

      await tx.accountSecurityLog.create({
        data: {
          userId,
          jenis_aksi: "SUBSCRIPTION_DEMO_SEEDED",
          status_eksekusi: "SUCCESS",
        },
      });
    });
  }

  /**
   * Sinkronkan SubscriptionReminderLog dengan langganan aktif saat ini
   */
  private static async syncReminderLogForSubscription(sub: SubscriptionItem) {
    if (!sub.active) return;
    const due = parseLocalDate(sub.dueDate);
    if (!due) return;

    const today = getTodayMidnight();
    const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
    const shouldDispatch =
      sub.reminderFrequency === "daily" ||
      sub.reminderLeads.includes(diff as ReminderLeadDay);

    if (!shouldDispatch) return;

    const targetDate = toUtcMidnightDate(sub.dueDate);
    const existingLog = await prisma.subscriptionReminderLog.findFirst({
      where: {
        subscriptionId: sub.id,
        tanggal_jatuh_tempo_target: targetDate,
        status_pengiriman: "SENT",
      },
    });

    if (!existingLog) {
      const state = buildNotifyState(sub, today);
      await prisma.subscriptionReminderLog.create({
        data: {
          subscriptionId: sub.id,
          userId: sub.userId,
          tanggal_jatuh_tempo_target: targetDate,
          judul_notifikasi: state.heading,
          pesan_notifikasi: state.copy,
          status_pengiriman: "SENT",
          sudah_dibaca: false,
          waktu_dijadwalkan: new Date(),
          waktu_terkirim: new Date(),
        },
      });
    }
  }

  /**
   * Mengambil data lengkap halaman Subscription Reminder
   */
  static async getDashboardPayload(
    userId?: string
  ): Promise<SubscriptionDashboardPayload> {
    const user = await this.resolveUser(userId);
    const headerUser = await this.getHeaderUser(user);

    if (isDemoAccount(user)) {
      await this.seedDemoSubscriptionsIfFirstTime(user.id);
    }

    const rows = await prisma.userSubscription.findMany({
      where: {
        userId: user.id,
        status_langganan: "ACTIVE",
      },
      include: {
        reminderSchedules: true,
      },
      orderBy: [{ tanggal_jatuh_tempo: "asc" }, { nama_layanan: "asc" }],
    });

    const subscriptions = rows.map(mapDbSubscription);

    // Catat log notifikasi pengingat secara idempotent apabila jadwal pengingat tercapai
    for (const sub of subscriptions) {
      await this.syncReminderLogForSubscription(sub);
    }

    return {
      user: headerUser,
      subscriptions,
    };
  }

  /**
   * Menambahkan langganan baru (AC-01..AC-08)
   */
  static async createSubscription(
    userId: string | undefined,
    input: SubscriptionPayloadInput
  ): Promise<SubscriptionItem> {
    const user = await this.resolveUser(userId || input.userId);
    const leads =
      input.reminderFrequency === "daily"
        ? ([3] as ReminderLeadDay[])
        : normalizeReminderLeads(input.reminderLeads);
    const primaryLead = leads[0] ?? 3;

    const created = await prisma.$transaction(async (tx) => {
      const sub = await tx.userSubscription.create({
        data: {
          userId: user.id,
          nama_layanan: input.name.trim(),
          nominal_pembayaran: Math.round(input.amount),
          tanggal_jatuh_tempo: toUtcMidnightDate(input.dueDate),
          periode_tagihan: cycleToDb(input.cycle),
          sumber_dana: input.source || "Belum ditentukan",
          waktu_pengingat: leadToKode(primaryLead),
          frekuensi_pengingat:
            input.reminderFrequency === "daily" ? "DAILY" : "CUSTOM",
          warna_kartu: normalizeHexColor(input.color, "#E3404C"),
          warna_nominal_tag: normalizeHexColor(input.amountColor, "#FFFFFF"),
          status_langganan: "ACTIVE",
        },
      });

      for (const lead of leads) {
        await tx.subscriptionReminderSchedule.create({
          data: {
            subscriptionId: sub.id,
            lead_days: lead,
            kode_waktu: leadToKode(lead),
          },
        });
      }

      return tx.userSubscription.findUniqueOrThrow({
        where: { id: sub.id },
        include: { reminderSchedules: true },
      });
    });

    const mapped = mapDbSubscription(created);
    await this.syncReminderLogForSubscription(mapped);
    return mapped;
  }

  /**
   * Memperbarui data langganan yang sudah ada (AC-16)
   */
  static async updateSubscription(
    id: string,
    userId: string | undefined,
    input: SubscriptionPayloadInput
  ): Promise<SubscriptionItem> {
    const user = await this.resolveUser(userId || input.userId);
    const existing = await prisma.userSubscription.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Catatan langganan tidak ditemukan.");
    }

    const leads =
      input.reminderFrequency === "daily"
        ? ([3] as ReminderLeadDay[])
        : normalizeReminderLeads(input.reminderLeads);
    const primaryLead = leads[0] ?? 3;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.userSubscription.update({
        where: { id },
        data: {
          nama_layanan: input.name.trim(),
          nominal_pembayaran: Math.round(input.amount),
          tanggal_jatuh_tempo: toUtcMidnightDate(input.dueDate),
          periode_tagihan: cycleToDb(input.cycle),
          sumber_dana: input.source || "Belum ditentukan",
          waktu_pengingat: leadToKode(primaryLead),
          frekuensi_pengingat:
            input.reminderFrequency === "daily" ? "DAILY" : "CUSTOM",
          warna_kartu: normalizeHexColor(input.color, "#E3404C"),
          warna_nominal_tag: normalizeHexColor(input.amountColor, "#FFFFFF"),
          status_langganan: "ACTIVE",
        },
      });

      await tx.subscriptionReminderSchedule.deleteMany({
        where: { subscriptionId: id },
      });

      for (const lead of leads) {
        await tx.subscriptionReminderSchedule.create({
          data: {
            subscriptionId: id,
            lead_days: lead,
            kode_waktu: leadToKode(lead),
          },
        });
      }

      return tx.userSubscription.findUniqueOrThrow({
        where: { id },
        include: { reminderSchedules: true },
      });
    });

    const mapped = mapDbSubscription(updated);
    await this.syncReminderLogForSubscription(mapped);
    return mapped;
  }

  /**
   * Menandai tagihan "Sudah Bayar" dan memajukan tanggal jatuh tempo berikutnya (atau nonaktifkan jika Sekali bayar)
   */
  static async handleAction(
    id: string,
    userId: string | undefined,
    action: "mark-paid" | "deactivate"
  ): Promise<SubscriptionItem> {
    const user = await this.resolveUser(userId);
    const existing = await prisma.userSubscription.findUnique({
      where: { id },
      include: { reminderSchedules: true },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Catatan langganan tidak ditemukan.");
    }

    if (action === "deactivate") {
      const updated = await prisma.$transaction(async (tx) => {
        const sub = await tx.userSubscription.update({
          where: { id },
          data: { status_langganan: "INACTIVE" },
          include: { reminderSchedules: true },
        });
        await tx.subscriptionReminderLog.updateMany({
          where: { subscriptionId: id, status_pengiriman: "SCHEDULED" },
          data: { status_pengiriman: "CANCELLED" },
        });
        return sub;
      });
      return mapDbSubscription(updated);
    }

    // mark-paid
    const cycle = cycleFromDb(existing.periode_tagihan);
    const today = getTodayMidnight();
    const nextDate = computeNextDueDate(today, cycle);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.subscriptionReminderLog.updateMany({
        where: { subscriptionId: id, status_pengiriman: "SCHEDULED" },
        data: { status_pengiriman: "CANCELLED" },
      });

      if (!nextDate) {
        return tx.userSubscription.update({
          where: { id },
          data: { status_langganan: "INACTIVE" },
          include: { reminderSchedules: true },
        });
      }

      return tx.userSubscription.update({
        where: { id },
        data: {
          tanggal_jatuh_tempo: toUtcMidnightDate(toIsoDate(nextDate)),
          status_langganan: "ACTIVE",
        },
        include: { reminderSchedules: true },
      });
    });

    const mapped = mapDbSubscription(updated);
    if (mapped.active) {
      await this.syncReminderLogForSubscription(mapped);
    }
    return mapped;
  }

  /**
   * Menghapus langganan permanen dan menghentikan jadwal pengingat (BR-05, AC-17)
   */
  static async deleteSubscription(id: string, userId: string | undefined) {
    const user = await this.resolveUser(userId);
    const existing = await prisma.userSubscription.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Catatan langganan tidak ditemukan.");
    }

    await prisma.userSubscription.delete({
      where: { id },
    });

    return { deletedId: id };
  }
}
