import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/db/client";
import { getUnifiedFundingSources } from "@/lib/funding-sources.service";
import {
  togglePreferenceSchema,
  updatePriorityOrderSchema,
} from "../schemas/pengaturan.schema";
import {
  PengaturanBootstrapData,
  PengaturanFundingAccount,
  PengaturanPreferenceKey,
  PengaturanPreferencesState,
} from "../types";

const PREFERENCE_FIELD_MAP: Record<
  PengaturanPreferenceKey,
  | "privasi_foto_profil"
  | "izin_split_bill"
  | "notif_subscription_reminder"
  | "notif_smart_budgeting"
  | "notif_aktivitas_transaksi"
  | "notif_update_edukasi"
  | "notif_marketing"
> = {
  profilePhoto: "privasi_foto_profil",
  splitBill: "izin_split_bill",
  subscription: "notif_subscription_reminder",
  smartBudgeting: "notif_smart_budgeting",
  transactions: "notif_aktivitas_transaksi",
  updates: "notif_update_edukasi",
  marketing: "notif_marketing",
};

const basicPinFormatSchema = z.object({
  currentPin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN Saat Ini wajib terdiri dari 6 digit angka."),
  newPin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN Baru wajib terdiri dari 6 digit angka."),
  confirmNewPin: z
    .string()
    .trim()
    .regex(
      /^\d{6}$/,
      "Konfirmasi PIN Baru wajib terdiri dari 6 digit angka."
    ),
});

function serializePreferences(hub: {
  privasi_foto_profil: boolean;
  izin_split_bill: boolean;
  notif_subscription_reminder: boolean;
  notif_smart_budgeting: boolean;
  notif_aktivitas_transaksi: boolean;
  notif_update_edukasi: boolean;
  notif_marketing: boolean;
}): PengaturanPreferencesState {
  return {
    profilePhoto: hub.privasi_foto_profil,
    splitBill: hub.izin_split_bill,
    subscription: hub.notif_subscription_reminder,
    smartBudgeting: hub.notif_smart_budgeting,
    transactions: hub.notif_aktivitas_transaksi,
    updates: hub.notif_update_edukasi,
    marketing: hub.notif_marketing,
  };
}

export class PengaturanService {
  private static async ensureHubAndCredential(userId?: string) {
    const unified = await getUnifiedFundingSources(userId);
    const { user, isDemo, connections } = unified;

    const availableAccounts: PengaturanFundingAccount[] = [
      {
        id: "ulet",
        name: "U-LET",
        detail: "Wallet U-LET",
        orderIndex: 1,
      },
      ...connections.map((c, idx) => ({
        id: c.id,
        name: c.name,
        detail: c.account,
        orderIndex: idx + 2,
      })),
    ];

    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        status_kyc: true,
        nama_lengkap: true,
        email: true,
        nomor_hp: true,
        url_foto_profil: true,
      },
    });

    let credential = await prisma.userSecurityCredential.findUnique({
      where: { userId: user.id },
    });

    if (!credential) {
      const initialHash = user.pin_hash || (await bcrypt.hash("123456", 10));
      credential = await prisma.userSecurityCredential.create({
        data: {
          userId: user.id,
          pin_hash_aktif: initialHash,
          jumlah_gagal_verifikasi: 0,
          status_kunci_pin: false,
        },
      });
    }

    const now = new Date();
    const hub = await prisma.userSettingsNavigationHub.upsert({
      where: { userId: user.id },
      update: {
        profileId: profile?.id ?? null,
        jumlah_ewallet_tertaut: connections.length,
        waktu_akses_settings_terakhir: now,
      },
      create: {
        userId: user.id,
        profileId: profile?.id ?? null,
        jumlah_ewallet_tertaut: connections.length,
        privasi_foto_profil: false,
        izin_split_bill: false,
        notif_subscription_reminder: true,
        notif_smart_budgeting: true,
        notif_aktivitas_transaksi: true,
        notif_update_edukasi: false,
        notif_marketing: false,
        waktu_akses_settings_terakhir: now,
      },
      include: {
        priorities: { orderBy: { urutan_prioritas: "asc" } },
      },
    });

    const validIds = new Set(availableAccounts.map((a) => a.id));
    const existingSavedOrder = hub.priorities
      .map((p) => p.source_id)
      .filter((id) => validIds.has(id));
    const priorityOrder = [...existingSavedOrder];

    for (const acc of availableAccounts) {
      if (!priorityOrder.includes(acc.id)) {
        priorityOrder.push(acc.id);
      }
    }

    const orderDiffersFromDb =
      hub.priorities.length !== priorityOrder.length ||
      hub.priorities.some((p, idx) => p.source_id !== priorityOrder[idx]);

    if (orderDiffersFromDb && priorityOrder.length > 0) {
      await prisma.$transaction(
        async (tx) => {
          await tx.fundingSourcePriorityItem.deleteMany({
            where: { settingsHubId: hub.id },
          });
          for (let i = 0; i < priorityOrder.length; i++) {
            const acc = availableAccounts.find((a) => a.id === priorityOrder[i]);
            if (!acc) continue;
            await tx.fundingSourcePriorityItem.create({
              data: {
                settingsHubId: hub.id,
                urutan_prioritas: i + 1,
                source_id: acc.id,
                nama_sumber: acc.name,
                detail_akun: acc.detail,
              },
            });
          }
        },
        { maxWait: 10000, timeout: 30000 }
      );
    }

    return {
      user,
      profile,
      isDemo,
      connections,
      availableAccounts,
      credential,
      hub,
      priorityOrder,
    };
  }

  static async getBootstrapData(
    userId?: string
  ): Promise<PengaturanBootstrapData> {
    const {
      user,
      profile,
      isDemo,
      connections,
      availableAccounts,
      credential,
      hub,
      priorityOrder,
    } = await this.ensureHubAndCredential(userId);

    return {
      user: {
        id: user.id,
        fullName: profile?.nama_lengkap || user.nama || "Pengguna U-LET",
        email: profile?.email || user.email || "demo@ulet.id",
        statusKyc: Boolean(user.status_kyc || profile?.status_kyc === "VERIFIED"),
        pinUpdatedAt: credential.waktu_pin_diperbarui.toISOString(),
        isDemo,
      },
      linkedSourcesCount: availableAccounts.length,
      linkedEwalletsCount: connections.length,
      accounts: availableAccounts,
      priorityOrder,
      preferences: serializePreferences(hub),
    };
  }

  static async togglePreference(
    rawInput: unknown,
    userId?: string
  ): Promise<PengaturanPreferencesState> {
    const validated = togglePreferenceSchema.parse(rawInput);
    const { hub } = await this.ensureHubAndCredential(userId);

    const dbColumn = PREFERENCE_FIELD_MAP[validated.key];
    const updated = await prisma.userSettingsNavigationHub.update({
      where: { id: hub.id },
      data: {
        [dbColumn]: validated.value,
      },
    });

    return serializePreferences(updated);
  }

  static async updatePriorityOrder(
    rawInput: unknown,
    userId?: string
  ): Promise<string[]> {
    const validated = updatePriorityOrderSchema.parse(rawInput);
    const { hub, availableAccounts } = await this.ensureHubAndCredential(userId);

    const accountMap = new Map(availableAccounts.map((a) => [a.id, a]));
    const cleanOrder = validated.priorityOrder.filter((id) =>
      accountMap.has(id)
    );
    if (cleanOrder.length === 0) {
      throw new Error("Daftar prioritas sumber dana tidak valid.");
    }

    await prisma.$transaction(
      async (tx) => {
        await tx.fundingSourcePriorityItem.deleteMany({
          where: { settingsHubId: hub.id },
        });

        for (let i = 0; i < cleanOrder.length; i++) {
          const acc = accountMap.get(cleanOrder[i]);
          if (!acc) continue;
          await tx.fundingSourcePriorityItem.create({
            data: {
              settingsHubId: hub.id,
              urutan_prioritas: i + 1,
              source_id: acc.id,
              nama_sumber: acc.name,
              detail_akun: acc.detail,
            },
          });
        }
      },
      { maxWait: 10000, timeout: 30000 }
    );

    return cleanOrder;
  }

  static async changePin(
    rawInput: unknown,
    userId?: string
  ): Promise<{ pinUpdatedAt: string }> {
    const parsedFormat = basicPinFormatSchema.parse(rawInput);
    const { user, credential } = await this.ensureHubAndCredential(userId);

    const activeHash = credential.pin_hash_aktif || user.pin_hash || "";
    const isOldPinValid = activeHash
      ? await bcrypt.compare(parsedFormat.currentPin, activeHash)
      : false;

    if (!isOldPinValid) {
      await prisma.$transaction(
        async (tx) => {
          await tx.userSecurityCredential.update({
            where: { id: credential.id },
            data: {
              jumlah_gagal_verifikasi: { increment: 1 },
            },
          });
          await tx.pinChangeAuditLog.create({
            data: {
              userId: user.id,
              status_verifikasi_pin_lama: false,
              status_perubahan: "FAILED_WRONG_OLD_PIN",
              keterangan_validasi: "PIN Saat Ini tidak sesuai.",
            },
          });
        },
        { maxWait: 10000, timeout: 30000 }
      );
      throw new Error("PIN Saat Ini tidak sesuai.");
    }

    const isSameAsActive =
      parsedFormat.newPin === parsedFormat.currentPin ||
      (activeHash
        ? await bcrypt.compare(parsedFormat.newPin, activeHash)
        : false);

    if (isSameAsActive) {
      await prisma.pinChangeAuditLog.create({
        data: {
          userId: user.id,
          status_verifikasi_pin_lama: true,
          status_perubahan: "FAILED_SAME_AS_OLD",
          keterangan_validasi: "PIN Baru harus berbeda dari PIN sebelumnya.",
        },
      });
      throw new Error("PIN Baru harus berbeda dari PIN sebelumnya.");
    }

    if (parsedFormat.newPin !== parsedFormat.confirmNewPin) {
      await prisma.pinChangeAuditLog.create({
        data: {
          userId: user.id,
          status_verifikasi_pin_lama: true,
          status_perubahan: "FAILED_MISMATCH_CONFIRM",
          keterangan_validasi: "Konfirmasi PIN Baru tidak cocok.",
        },
      });
      throw new Error("Konfirmasi PIN Baru tidak cocok.");
    }

    const newPinHash = await bcrypt.hash(parsedFormat.newPin, 10);
    const now = new Date();

    await prisma.$transaction(
      async (tx) => {
        await tx.user.update({
          where: { id: user.id },
          data: { pin_hash: newPinHash },
        });

        await tx.userSecurityCredential.update({
          where: { id: credential.id },
          data: {
            pin_hash_sebelumnya: activeHash || null,
            pin_hash_aktif: newPinHash,
            jumlah_gagal_verifikasi: 0,
            status_kunci_pin: false,
            waktu_pin_diperbarui: now,
          },
        });

        await tx.pinChangeAuditLog.create({
          data: {
            userId: user.id,
            status_verifikasi_pin_lama: true,
            status_perubahan: "SUCCESS",
            keterangan_validasi: "PIN Keamanan berhasil diperbarui.",
            waktu_percobaan: now,
          },
        });

        await tx.accountSecurityLog.create({
          data: {
            userId: user.id,
            jenis_aksi: "UBAH_PIN",
            pin_hash_baru: newPinHash,
            status_eksekusi: "SUCCESS",
            waktu_eksekusi: now,
          },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    return { pinUpdatedAt: now.toISOString() };
  }
}
