import { prisma } from "./client";

export const PLN_TARIFFS_SEED = [
  {
    kode_tarif: "R1-450",
    golongan_tarif: "R-1/TR",
    daya_va: 450,
    kategori_subsidi: "Bersubsidi",
    label_tarif: "R-1/TR - 450 VA - Bersubsidi",
    tarif_per_kwh: 415.0,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 85,
    defaultPtl: 39245.0,
    defaultPpj: 1177.35,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R1-900-SUB",
    golongan_tarif: "R-1/TR",
    daya_va: 900,
    kategori_subsidi: "Bersubsidi",
    label_tarif: "R-1/TR - 900 VA - Bersubsidi",
    tarif_per_kwh: 605.0,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 130,
    defaultPtl: 77950.0,
    defaultPpj: 2338.5,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R1-900-RTM",
    golongan_tarif: "R-1/TR (RTM)",
    daya_va: 900,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-1/TR (RTM) - 900 VA - Non-Subsidi",
    tarif_per_kwh: 1352.0,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 160,
    defaultPtl: 216320.0,
    defaultPpj: 6489.6,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R1-1300",
    golongan_tarif: "R-1/TR",
    daya_va: 1300,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-1/TR - 1.300 VA - Non-Subsidi",
    tarif_per_kwh: 1444.7,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 240,
    defaultPtl: 346728.0,
    defaultPpj: 10401.84,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R1-2200",
    golongan_tarif: "R-1/TR",
    daya_va: 2200,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-1/TR - 2.200 VA - Non-Subsidi",
    tarif_per_kwh: 1444.7,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 380,
    defaultPtl: 548986.0,
    defaultPpj: 16469.58,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R2-3500",
    golongan_tarif: "R-2/TR",
    daya_va: 3500,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-2/TR - 3.500 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 550,
    defaultPtl: 934741.5,
    defaultPpj: 28042.25,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R2-4400",
    golongan_tarif: "R-2/TR",
    daya_va: 4400,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-2/TR - 4.400 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 680,
    defaultPtl: 1155680.4,
    defaultPpj: 34670.41,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R2-5500",
    golongan_tarif: "R-2/TR",
    daya_va: 5500,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-2/TR - 5.500 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 820,
    defaultPtl: 1393614.6,
    defaultPpj: 41808.44,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R3-6600",
    golongan_tarif: "R-3/TR",
    daya_va: 6600,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-3/TR - 6.600 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0,
    defaultUsage: 980,
    defaultPtl: 1665539.4,
    defaultPpj: 49966.18,
    defaultPpn: 0,
  },
  {
    kode_tarif: "R3-7700",
    golongan_tarif: "R-3/TR",
    daya_va: 7700,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-3/TR - 7.700 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0.11,
    defaultUsage: 1150,
    defaultPtl: 1954459.5,
    defaultPpj: 58633.79,
    defaultPpn: 214990.55,
  },
  {
    kode_tarif: "R3-10600",
    golongan_tarif: "R-3/TR",
    daya_va: 10600,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-3/TR - 10.600 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0.11,
    defaultUsage: 1550,
    defaultPtl: 2634271.5,
    defaultPpj: 79028.15,
    defaultPpn: 289769.87,
  },
  {
    kode_tarif: "R3-11000",
    golongan_tarif: "R-3/TR",
    daya_va: 11000,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-3/TR - 11.000 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0.11,
    defaultUsage: 1620,
    defaultPtl: 2753238.6,
    defaultPpj: 82597.16,
    defaultPpn: 302856.25,
  },
  {
    kode_tarif: "R3-13200",
    golongan_tarif: "R-3/TR",
    daya_va: 13200,
    kategori_subsidi: "Non-Subsidi",
    label_tarif: "R-3/TR - 13.200 VA - Non-Subsidi",
    tarif_per_kwh: 1699.53,
    persen_ppj: 0.03,
    persen_ppn: 0.11,
    defaultUsage: 1950,
    defaultPtl: 3314083.5,
    defaultPpj: 99422.51,
    defaultPpn: 364549.19,
  },
] as const;

export const PLN_CUSTOMERS_SEED = [
  {
    idpel: "531111111111",
    nomor_meter: "10101010101",
    nama_pelanggan: "Faza Aghniya Nafisah",
    tariffCode: "R1-1300",
  },
  {
    idpel: "532222222222",
    nomor_meter: "20202020202",
    nama_pelanggan: "Yudistira Leto",
    tariffCode: "R2-3500",
  },
  {
    idpel: "533333333333",
    nomor_meter: "30303030303",
    nama_pelanggan: "Aletha Yulia",
    tariffCode: "R1-2200",
  },
] as const;

export const PLN_TOKEN_PRODUCTS_SEED = [
  { sku: "PLN-TOKEN-20K", nominal: 20000, sort_order: 1 },
  { sku: "PLN-TOKEN-50K", nominal: 50000, sort_order: 2 },
  { sku: "PLN-TOKEN-100K", nominal: 100000, sort_order: 3 },
  { sku: "PLN-TOKEN-200K", nominal: 200000, sort_order: 4 },
  { sku: "PLN-TOKEN-500K", nominal: 500000, sort_order: 5 },
  { sku: "PLN-TOKEN-1000K", nominal: 1000000, sort_order: 6 },
] as const;

export const PLN_NONTAGLIS_SEED = [
  {
    nomor_registrasi: "NT-PLN-2026-001",
    customerIdpel: "531111111111",
    jenis_transaksi_nontaglis: "Perubahan Daya",
    rincian_layanan: "Penyesuaian daya sambungan listrik rumah tangga",
    detail_registrasi: "Daya awal 1.300 VA · Daya baru 2.200 VA",
    nominal_biaya_layanan: 865000,
  },
  {
    nomor_registrasi: "NT-PLN-2026-002",
    customerIdpel: "532222222222",
    jenis_transaksi_nontaglis: "Penyambungan Baru",
    rincian_layanan: "Pemasangan sambungan listrik baru satu fasa",
    detail_registrasi: "Sambungan 1 fasa · Daya 2.200 VA",
    nominal_biaya_layanan: 1250000,
  },
  {
    nomor_registrasi: "NT-PLN-2026-003",
    customerIdpel: "533333333333",
    jenis_transaksi_nontaglis: "Migrasi Layanan",
    rincian_layanan: "Migrasi layanan listrik sesuai permohonan pelanggan",
    detail_registrasi: "Migrasi layanan · Rumah tangga",
    nominal_biaya_layanan: 175000,
  },
  {
    nomor_registrasi: "NT-PLN-2026-004",
    customerIdpel: "531111111111",
    jenis_transaksi_nontaglis: "Penerangan Sementara",
    rincian_layanan:
      "Penyediaan penerangan sementara untuk kebutuhan kegiatan",
    detail_registrasi: "Penerangan sementara · 30 hari",
    nominal_biaya_layanan: 500000,
  },
  {
    nomor_registrasi: "NT-PLN-2026-005",
    customerIdpel: "532222222222",
    jenis_transaksi_nontaglis: "Perubahan Nama",
    rincian_layanan: "Perubahan nama pelanggan pada data sambungan listrik",
    detail_registrasi: "Pembaruan data pelanggan",
    nominal_biaya_layanan: 150000,
  },
  {
    nomor_registrasi: "NT-PLN-2026-006",
    customerIdpel: "533333333333",
    jenis_transaksi_nontaglis: "Penyelesaian P2TL",
    rincian_layanan:
      "Penyelesaian kewajiban berdasarkan hasil pemeriksaan P2TL",
    detail_registrasi: "Penyelesaian hasil pemeriksaan P2TL",
    nominal_biaya_layanan: 2350000,
  },
] as const;

export async function ensurePlnCatalogSeeded() {
  const [tariffCount, tokenCount, customerCount, nontaglisCount] =
    await Promise.all([
      prisma.plnTariff.count(),
      prisma.plnTokenProduct.count(),
      prisma.plnCustomer.count(),
      prisma.plnNontaglisService.count(),
    ]);

  if (
    tariffCount >= 13 &&
    tokenCount >= 6 &&
    customerCount >= 3 &&
    nontaglisCount >= 6
  ) {
    return;
  }

  const tariffMap = new Map<string, string>();
  const tariffDataMap = new Map<string, (typeof PLN_TARIFFS_SEED)[number]>();

  for (const t of PLN_TARIFFS_SEED) {
    const record = await prisma.plnTariff.upsert({
      where: { kode_tarif: t.kode_tarif },
      update: {
        golongan_tarif: t.golongan_tarif,
        daya_va: t.daya_va,
        kategori_subsidi: t.kategori_subsidi,
        label_tarif: t.label_tarif,
        tarif_per_kwh: t.tarif_per_kwh,
        persen_ppj: t.persen_ppj,
        persen_ppn: t.persen_ppn,
      },
      create: {
        kode_tarif: t.kode_tarif,
        golongan_tarif: t.golongan_tarif,
        daya_va: t.daya_va,
        kategori_subsidi: t.kategori_subsidi,
        label_tarif: t.label_tarif,
        tarif_per_kwh: t.tarif_per_kwh,
        persen_ppj: t.persen_ppj,
        persen_ppn: t.persen_ppn,
      },
    });
    tariffMap.set(t.kode_tarif, record.id);
    tariffDataMap.set(t.kode_tarif, t);
  }

  for (const tp of PLN_TOKEN_PRODUCTS_SEED) {
    await prisma.plnTokenProduct.upsert({
      where: { kode_produk_biller: tp.sku },
      update: {
        nominal_token: tp.nominal,
        harga_jual: tp.nominal,
        biaya_admin: 2500,
        status_tersedia: true,
        sort_order: tp.sort_order,
      },
      create: {
        kode_produk_biller: tp.sku,
        nominal_token: tp.nominal,
        harga_jual: tp.nominal,
        biaya_admin: 2500,
        status_tersedia: true,
        sort_order: tp.sort_order,
      },
    });
  }

  const customerMap = new Map<string, string>();
  for (const c of PLN_CUSTOMERS_SEED) {
    const tariffId = tariffMap.get(c.tariffCode);
    const tData = tariffDataMap.get(c.tariffCode);
    if (!tariffId || !tData) continue;

    const cust = await prisma.plnCustomer.upsert({
      where: { idpel: c.idpel },
      update: {
        tariffId,
        nomor_meter: c.nomor_meter,
        nama_pelanggan: c.nama_pelanggan,
        status_aktif: true,
      },
      create: {
        tariffId,
        idpel: c.idpel,
        nomor_meter: c.nomor_meter,
        nama_pelanggan: c.nama_pelanggan,
        status_aktif: true,
      },
    });
    customerMap.set(c.idpel, cust.id);

    const existingBill = await prisma.plnPostpaidBill.findUnique({
      where: {
        customerId_periode_tagihan: {
          customerId: cust.id,
          periode_tagihan: "November 2026",
        },
      },
    });

    if (!existingBill) {
      const totalPokok =
        Math.round(
          (tData.defaultPtl + tData.defaultPpj + tData.defaultPpn) * 100
        ) / 100;
      await prisma.plnPostpaidBill.create({
        data: {
          customerId: cust.id,
          tariffId,
          periode_tagihan: "November 2026",
          pemakaian_kwh: tData.defaultUsage,
          ptl_pokok: tData.defaultPtl,
          ppj_pbjt_tl: tData.defaultPpj,
          ppn: tData.defaultPpn,
          nominal_tagihan_pokok: totalPokok,
          biaya_admin: 2500,
          status_tagihan: "UNPAID",
        },
      });
    }
  }

  for (const nt of PLN_NONTAGLIS_SEED) {
    const custId = customerMap.get(nt.customerIdpel);
    if (!custId) continue;

    await prisma.plnNontaglisService.upsert({
      where: { nomor_registrasi: nt.nomor_registrasi },
      update: {
        customerId: custId,
        jenis_transaksi_nontaglis: nt.jenis_transaksi_nontaglis,
        rincian_layanan: nt.rincian_layanan,
        detail_registrasi: nt.detail_registrasi,
        nominal_biaya_layanan: nt.nominal_biaya_layanan,
        biaya_admin: 2500,
      },
      create: {
        customerId: custId,
        nomor_registrasi: nt.nomor_registrasi,
        jenis_transaksi_nontaglis: nt.jenis_transaksi_nontaglis,
        rincian_layanan: nt.rincian_layanan,
        detail_registrasi: nt.detail_registrasi,
        nominal_biaya_layanan: nt.nominal_biaya_layanan,
        biaya_admin: 2500,
        status_tagihan: "UNPAID",
      },
    });
  }
}

export async function seedPlnData() {
  console.log("Memulai seeding katalog Top Up PLN (US-18)...");
  await ensurePlnCatalogSeeded();
  console.log(
    "✓ 13 golongan tarif, 3 pelanggan PLN, tagihan pascabayar, 6 layanan Non-Taglis, & 6 produk token tersimpan."
  );
}
