import bcrypt from "bcryptjs";
import { prisma } from "./client";
import { getUnifiedFundingSources } from "@/lib/funding-sources.service";

export async function seedPengaturanData() {
  console.log("Memulai seeding data Pengaturan & Keamanan (US-25)...");

  const { user, connections } = await getUnifiedFundingSources();

  const profile = await prisma.userProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  const existingCredential = await prisma.userSecurityCredential.findUnique({
    where: { userId: user.id },
  });

  if (!existingCredential) {
    const activeHash = user.pin_hash || (await bcrypt.hash("123456", 10));
    await prisma.userSecurityCredential.create({
      data: {
        userId: user.id,
        pin_hash_aktif: activeHash,
        jumlah_gagal_verifikasi: 0,
        status_kunci_pin: false,
      },
    });
  }

  const hub = await prisma.userSettingsNavigationHub.upsert({
    where: { userId: user.id },
    update: {
      profileId: profile?.id ?? null,
      jumlah_ewallet_tertaut: connections.length,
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
    },
  });

  const existingPriorities = await prisma.fundingSourcePriorityItem.count({
    where: { settingsHubId: hub.id },
  });

  if (existingPriorities === 0) {
    const defaultSources = [
      { source_id: "ulet", nama_sumber: "U-LET", detail_akun: "Wallet U-LET" },
      ...connections.slice(0, 4).map((c) => ({
        source_id: c.id,
        nama_sumber: c.name,
        detail_akun: c.account,
      })),
    ];

    for (let i = 0; i < defaultSources.length; i++) {
      await prisma.fundingSourcePriorityItem.create({
        data: {
          settingsHubId: hub.id,
          urutan_prioritas: i + 1,
          source_id: defaultSources[i].source_id,
          nama_sumber: defaultSources[i].nama_sumber,
          detail_akun: defaultSources[i].detail_akun,
        },
      });
    }
  }

  console.log("✓ Seeding Pengaturan Akun & Kredensial Keamanan selesai.");
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
  seedPengaturanData()
    .catch((err) => {
      console.error("Gagal melakukan seeding Pengaturan:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
