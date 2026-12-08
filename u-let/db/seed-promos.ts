import { prisma } from "./client";

export const SEED_PROMOS = [
  {
    id: "promo-gopay-qris-01",
    kode_provider: "GOPAY",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Diskon Rp10.000 untuk QRIS",
    jenis_keuntungan: "DISKON_LANGSUNG",
    nilai_keuntungan: 10000,
    minimum_transaksi: 50000,
    maksimal_keuntungan: 10000,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2026-12-31"),
  },
  {
    id: "promo-dana-qris-02",
    kode_provider: "DANA",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Cashback Rp5.000 untuk transaksi QRIS",
    jenis_keuntungan: "CASHBACK",
    nilai_keuntungan: 5000,
    minimum_transaksi: 30000,
    maksimal_keuntungan: 5000,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-02-28"),
  },
  {
    id: "promo-ovo-qris-03",
    kode_provider: "OVO",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Potongan Rp8.000 spesial akhir pekan",
    jenis_keuntungan: "DISKON_LANGSUNG",
    nilai_keuntungan: 8000,
    minimum_transaksi: 40000,
    maksimal_keuntungan: 8000,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-01-15"),
  },
  {
    id: "promo-shopee-qris-04",
    kode_provider: "SHOPEEPAY",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Gratis Biaya Admin + Potongan Rp3.000",
    jenis_keuntungan: "DISKON_LANGSUNG",
    nilai_keuntungan: 3000,
    minimum_transaksi: 25000,
    maksimal_keuntungan: 3000,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-06-30"),
  },
  {
    id: "promo-bca-qris-05",
    kode_provider: "BCA",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Diskon Langsung Rp7.500 transaksi QRIS",
    jenis_keuntungan: "DISKON_LANGSUNG",
    nilai_keuntungan: 7500,
    minimum_transaksi: 45000,
    maksimal_keuntungan: 7500,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-03-31"),
  },
  {
    id: "promo-ulet-qris-06",
    kode_provider: "ULET",
    jenis_transaksi_berlaku: "QRIS",
    judul_promo: "Cashback Internal U-LET Rp2.500",
    jenis_keuntungan: "CASHBACK",
    nilai_keuntungan: 2500,
    minimum_transaksi: 20000,
    maksimal_keuntungan: 2500,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-12-31"),
  },
  // Promos for Transfer & Top Up
  {
    id: "promo-gopay-transfer-07",
    kode_provider: "GOPAY",
    jenis_transaksi_berlaku: "TRANSFER",
    judul_promo: "Gratis Biaya Admin Transfer Antar Akun",
    jenis_keuntungan: "GRATIS_ADMIN",
    nilai_keuntungan: 2500,
    minimum_transaksi: 50000,
    maksimal_keuntungan: 2500,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-12-31"),
  },
  {
    id: "promo-dana-topup-08",
    kode_provider: "DANA",
    jenis_transaksi_berlaku: "TOP_UP",
    judul_promo: "Bebas Biaya Admin Top Up Saldo",
    jenis_keuntungan: "GRATIS_ADMIN",
    nilai_keuntungan: 1000,
    minimum_transaksi: 20000,
    maksimal_keuntungan: 1000,
    status_terverifikasi: true,
    waktu_mulai_berlaku: new Date("2025-01-01"),
    waktu_selesai_berlaku: new Date("2027-12-31"),
  },
];

export async function seedPromosData() {
  console.log("Memulai seeding data Provider Promos...");
  for (const promo of SEED_PROMOS) {
    await prisma.providerPromo.upsert({
      where: { id: promo.id },
      update: {
        kode_provider: promo.kode_provider,
        jenis_transaksi_berlaku: promo.jenis_transaksi_berlaku,
        judul_promo: promo.judul_promo,
        jenis_keuntungan: promo.jenis_keuntungan,
        nilai_keuntungan: promo.nilai_keuntungan,
        minimum_transaksi: promo.minimum_transaksi,
        maksimal_keuntungan: promo.maksimal_keuntungan,
        status_terverifikasi: promo.status_terverifikasi,
        waktu_mulai_berlaku: promo.waktu_mulai_berlaku,
        waktu_selesai_berlaku: promo.waktu_selesai_berlaku,
      },
      create: promo,
    });
  }
  console.log(`✓ ${SEED_PROMOS.length} promo penyedia tersimpan.`);
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedPromosData()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
