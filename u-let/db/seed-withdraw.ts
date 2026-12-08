import { prisma } from "./client";

const WITHDRAW_METHODS_SEED = [
  {
    kode_metode: "INDOMARET",
    nama_metode: "Indomaret",
    jenis_layanan: "Barcode + Kode",
    kode_awalan: "WD",
    mendukung_barcode: true,
    batas_minimum: 1,
    batas_maksimum: 10000000,
    biaya_admin: 0,
    urutan_tampil: 1,
  },
  {
    kode_metode: "ALFAMART",
    nama_metode: "Alfamart",
    jenis_layanan: "Barcode + Kode",
    kode_awalan: "WD",
    mendukung_barcode: true,
    batas_minimum: 1,
    batas_maksimum: 10000000,
    biaya_admin: 0,
    urutan_tampil: 2,
  },
  {
    kode_metode: "ATM_BANK",
    nama_metode: "ATM Bank",
    jenis_layanan: "Kode Transaksi",
    kode_awalan: "ATM",
    mendukung_barcode: false,
    batas_minimum: 1,
    batas_maksimum: 10000000,
    biaya_admin: 0,
    urutan_tampil: 3,
  },
];

export async function seedWithdrawData() {
  console.log("Memulai seeding data metode Withdraw (US-23)...");

  for (const method of WITHDRAW_METHODS_SEED) {
    await prisma.withdrawMethod.upsert({
      where: { kode_metode: method.kode_metode },
      update: {
        nama_metode: method.nama_metode,
        jenis_layanan: method.jenis_layanan,
        kode_awalan: method.kode_awalan,
        mendukung_barcode: method.mendukung_barcode,
        batas_minimum: method.batas_minimum,
        batas_maksimum: method.batas_maksimum,
        biaya_admin: method.biaya_admin,
        urutan_tampil: method.urutan_tampil,
        status_aktif: true,
      },
      create: {
        ...method,
        status_aktif: true,
      },
    });
  }

  console.log("✓ Seeding 3 metode Withdraw (Indomaret, Alfamart, ATM Bank) selesai.");
}

export async function ensureWithdrawCatalogSeeded() {
  const existing = await prisma.withdrawMethod.count({
    where: { status_aktif: true },
  });
  if (existing >= WITHDRAW_METHODS_SEED.length) {
    return;
  }
  await seedWithdrawData();
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
  seedWithdrawData()
    .catch((err) => {
      console.error("Gagal melakukan seeding Withdraw:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
