import { prisma } from "./client";
import { ensurePulsaCatalogSeeded } from "./seed-pulsa";

export const DATA_PACKAGE_TEMPLATES = [
  {
    skuSuffix: "DAILY_2GB",
    jenis_paket: "INTERNET",
    nama_paket: "Paket Harian",
    kuota_label: "2 GB",
    rincian_kuota: "Kuota utama · 24 jam",
    masa_berlaku_hari: 1,
    harga_jual: 10000,
  },
  {
    skuSuffix: "WEEKLY_5GB",
    jenis_paket: "INTERNET",
    nama_paket: "Paket Mingguan",
    kuota_label: "5 GB",
    rincian_kuota: "Kuota utama · 24 jam",
    masa_berlaku_hari: 7,
    harga_jual: 22000,
  },
  {
    skuSuffix: "MONTHLY_10GB",
    jenis_paket: "INTERNET",
    nama_paket: "Paket Bulanan Lite",
    kuota_label: "10 GB",
    rincian_kuota: "Kuota utama · 24 jam",
    masa_berlaku_hari: 30,
    harga_jual: 35000,
  },
  {
    skuSuffix: "MONTHLY_20GB",
    jenis_paket: "INTERNET",
    nama_paket: "Paket Bulanan Plus",
    kuota_label: "20 GB",
    rincian_kuota: "Kuota utama · 24 jam",
    masa_berlaku_hari: 30,
    harga_jual: 55000,
  },
  {
    skuSuffix: "MONTHLY_35GB",
    jenis_paket: "INTERNET",
    nama_paket: "Paket Bulanan Max",
    kuota_label: "35 GB",
    rincian_kuota: "Kuota utama · 24 jam",
    masa_berlaku_hari: 30,
    harga_jual: 75000,
  },
  {
    skuSuffix: "COMBO_15GB",
    jenis_paket: "COMBO",
    nama_paket: "Paket Combo",
    kuota_label: "15 GB",
    rincian_kuota: "Kuota utama + 50 menit telepon",
    masa_berlaku_hari: 30,
    harga_jual: 65000,
  },
] as const;

export async function ensureDataPackageCatalogSeeded() {
  await ensurePulsaCatalogSeeded();
  const existingPackages = await prisma.dataPackageProduct.count();
  if (existingPackages >= 36) return;

  const operators = await prisma.cellularOperator.findMany({
    where: { status_aktif: true },
  });

  for (const op of operators) {
    for (const pkg of DATA_PACKAGE_TEMPLATES) {
      const sku = `DATA_${op.kode_operator}_${pkg.skuSuffix}`;
      await prisma.dataPackageProduct.upsert({
        where: { kode_produk_biller: sku },
        update: {
          operatorId: op.id,
          jenis_paket: pkg.jenis_paket,
          nama_paket: pkg.nama_paket,
          kuota_label: pkg.kuota_label,
          rincian_kuota: pkg.rincian_kuota,
          masa_berlaku_hari: pkg.masa_berlaku_hari,
          harga_jual: pkg.harga_jual,
          biaya_admin: 0,
          status_tersedia: true,
        },
        create: {
          operatorId: op.id,
          kode_produk_biller: sku,
          jenis_paket: pkg.jenis_paket,
          nama_paket: pkg.nama_paket,
          kuota_label: pkg.kuota_label,
          rincian_kuota: pkg.rincian_kuota,
          masa_berlaku_hari: pkg.masa_berlaku_hari,
          harga_jual: pkg.harga_jual,
          biaya_admin: 0,
          status_tersedia: true,
        },
      });
    }
  }
}

export async function seedDataPackageData() {
  console.log("Memulai seeding katalog Isi Ulang Paket Data...");
  await ensureDataPackageCatalogSeeded();
  console.log("✓ Seeding Isi Ulang Paket Data selesai.");
}
