import { prisma } from "./client";

export const SEED_QRIS_PROMOS = [
  {
    id: "promo-qris-gopay-mu",
    kode_promo: "GOPAY_QRIS_10",
    nama_provider: "GoPay",
    judul_promo: "Cashback 10% di merchant pilihan",
    deskripsi_syarat: "Min. transaksi Rp50.000 · Berlaku s.d. 30 Nov 2026",
    nominal_potongan: 5000,
    minimum_transaksi: 50000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2027-12-31"),
  },
  {
    id: "promo-qris-dana-mu",
    kode_promo: "DANA_QRIS_8K",
    nama_provider: "DANA",
    judul_promo: "Diskon langsung hingga Rp8.000",
    deskripsi_syarat: "Min. transaksi Rp60.000 · Berlaku s.d. 20 Nov 2026",
    nominal_potongan: 8000,
    minimum_transaksi: 60000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2027-12-31"),
  },
  {
    id: "promo-qris-shopee-mu",
    kode_promo: "SHOPEE_QRIS_7",
    nama_provider: "ShopeePay",
    judul_promo: "Bonus koin 7% untuk QRIS",
    deskripsi_syarat: "Min. transaksi Rp40.000 · Berlaku s.d. 25 Nov 2026",
    nominal_potongan: 3500,
    minimum_transaksi: 40000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2027-12-31"),
  },
  {
    id: "promo-qris-ovo-mu",
    kode_promo: "OVO_QRIS_6",
    nama_provider: "OVO",
    judul_promo: "Cashback 6% transaksi QRIS",
    deskripsi_syarat: "Min. transaksi Rp30.000 · Berlaku s.d. 28 Nov 2026",
    nominal_potongan: 3000,
    minimum_transaksi: 30000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2027-12-31"),
  },
];

export const LEGACY_QRIS_PROMO_CODES = [
  "GOPAYHEMAT10",
  "DANAPESTA15",
  "OVOSMART12",
  "SHOPEEQRIS8",
  "ULETAUTO5",
];

export async function seedQrisPromosData() {
  console.log("Memulai seeding data QRIS Promos...");

  await prisma.qrisPromo.updateMany({
    where: { kode_promo: { in: LEGACY_QRIS_PROMO_CODES } },
    data: { status_aktif: false },
  });

  for (const promo of SEED_QRIS_PROMOS) {
    await prisma.qrisPromo.upsert({
      where: { kode_promo: promo.kode_promo },
      update: {
        nama_provider: promo.nama_provider,
        judul_promo: promo.judul_promo,
        deskripsi_syarat: promo.deskripsi_syarat,
        nominal_potongan: promo.nominal_potongan,
        minimum_transaksi: promo.minimum_transaksi,
        status_aktif: promo.status_aktif,
        waktu_berlaku_mulai: promo.waktu_berlaku_mulai,
        waktu_berlaku_selesai: promo.waktu_berlaku_selesai,
      },
      create: promo,
    });
  }
  console.log(`✓ ${SEED_QRIS_PROMOS.length} promo QRIS tersimpan.`);
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedQrisPromosData()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
