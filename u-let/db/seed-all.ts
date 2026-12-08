import { prisma } from "./client";
import { seedFaqData } from "./seed-faq";
import { seedPromosData } from "./seed-promos";
import { seedQrisPromosData } from "./seed-qris-promos";
import { seedBudgetData } from "./seed-budget";
import { seedSubscriptionsData } from "./seed-subscriptions";
import { seedSplitBillsData } from "./seed-split-bill";
import { seedPulsaData } from "./seed-pulsa";
import { seedDataPackageData } from "./seed-paket-data";
import { seedGameData } from "./seed-game";
import { seedPlnData } from "./seed-pln";
import { seedPdamData } from "./seed-pdam";
import { seedDonasiPohonData } from "./seed-donasi-pohon";
import { seedWithdrawData } from "./seed-withdraw";
import { seedRiwayatTransaksiData } from "./seed-riwayat-transaksi";
import { seedPengaturanData } from "./seed-pengaturan";
import { seedPusatBantuanData } from "./seed-pusat-bantuan";
import { seedNewsData } from "./seed-news";
import bcrypt from "bcryptjs";

async function seedDemoUser() {
  console.log("Memulai seeding demo user...");

  const pinHash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: { email: "demo@ulet.id" },
    update: {},
    create: {
      nama: "Demo User",
      nomor_hp: "+6281291998087",
      email: "demo@ulet.id",
      pin_hash: pinHash,
      status_verifikasi: true,
      status_kyc: true,
      limit_transaksi: 20000000,
    },
  });

  // Ambil user yang baru dibuat
  const user = await prisma.user.findUnique({ where: { email: "demo@ulet.id" } });
  if (!user) return;

  // Buat profile
  await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      nama_lengkap: "Demo User",
      nomor_hp: "+6281291998087",
      email: "demo@ulet.id",
      status_verifikasi_email: true,
      status_kyc: "VERIFIED",
      kode_referral: "DEMO2024",
    },
  });

  // Buat internal wallet
  await prisma.uletInternalWallet.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      saldo_aktif: 1500000,
    },
  });

  // Buat dashboard settings
  await prisma.userDashboardSetting.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      mode_privasi_saldo: false,
      total_saldo_agregasi: 3750000,
    },
  });

  console.log("✓ Demo user tersimpan.");
}

async function main() {
  console.log("=== SEED ALL DATA ===\n");

  await seedDemoUser();
  await seedFaqData();
  await seedPromosData();
  await seedQrisPromosData();
  await seedBudgetData();
  await seedSubscriptionsData();
  await seedSplitBillsData();
  await seedPulsaData();
  await seedDataPackageData();
  await seedGameData();
  await seedPlnData();
  await seedPdamData();
  await seedDonasiPohonData();
  await seedWithdrawData();
  await seedRiwayatTransaksiData();
  await seedPengaturanData();
  await seedPusatBantuanData();
  await seedNewsData();

  console.log("\n=== SEEDING SELESAI ===");
}

main()
  .catch((e) => {
    console.error("Gagal melakukan seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
