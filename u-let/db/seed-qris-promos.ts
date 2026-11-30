import { prisma } from "./client";

export const SEED_QRIS_PROMOS = [
  {
    id: "promo-qris-gopay-01",
    kode_promo: "GOPAYHEMAT10",
    nama_provider: "GoPay",
    judul_promo: "Diskon Rp10.000 QRIS GoPay",
    deskripsi_syarat: "Min. transaksi Rp50.000 di semua merchant QRIS",
    nominal_potongan: 10000,
    minimum_transaksi: 50000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2026-12-31"),
  },
  {
    id: "promo-qris-dana-02",
    kode_promo: "DANAPESTA15",
    nama_provider: "DANA",
    judul_promo: "Potongan Langsung Rp15.000 DANA",
    deskripsi_syarat: "Min. transaksi Rp75.000 untuk kuliner & retail",
    nominal_potongan: 15000,
    minimum_transaksi: 75000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2026-12-31"),
  },
  {
    id: "promo-qris-ovo-03",
    kode_promo: "OVOSMART12",
    nama_provider: "OVO",
    judul_promo: "Cashback Spesial Rp12.000 OVO Points",
    deskripsi_syarat: "Min. pembayaran Rp60.000 pada merchant rekanan",
    nominal_potongan: 12000,
    minimum_transaksi: 60000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2026-12-31"),
  },
  {
    id: "promo-qris-shopeepay-04",
    kode_promo: "SHOPEEQRIS8",
    nama_provider: "ShopeePay",
    judul_promo: "Voucher Diskon Rp8.000 ShopeePay",
    deskripsi_syarat: "Min. transaksi Rp30.000 di seluruh QRIS nasional",
    nominal_potongan: 8000,
    minimum_transaksi: 30000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2026-12-31"),
  },
  {
    id: "promo-qris-ulet-05",
    kode_promo: "ULETAUTO5",
    nama_provider: "U-LET",
    judul_promo: "Bonus Saldo Rp5.000 U-LET Auto-Split",
    deskripsi_syarat: "Min. transaksi Rp25.000 pakai saldo internal U-LET",
    nominal_potongan: 5000,
    minimum_transaksi: 25000,
    status_aktif: true,
    waktu_berlaku_mulai: new Date("2025-01-01"),
    waktu_berlaku_selesai: new Date("2026-12-31"),
  },
];

export async function seedQrisPromosData() {
  console.log("Memulai seeding data QRIS Promos...");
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

if (require.main === module) {
  seedQrisPromosData()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
