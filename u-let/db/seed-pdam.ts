import { prisma } from "./client";

export interface PdamSeedEntry {
  kode: string;
  provinsi: string;
  kota: string;
  perusahaan: string;
  biayaAdmin: number;
  aliases: string[];
  urutan: number;
}

export const PDAM_COMPANIES_SEED: PdamSeedEntry[] = [
  { kode: "PDAM-ACEH", provinsi: "Aceh", kota: "Banda Aceh", perusahaan: "PDAM Tirta Daroy Kota Banda Aceh", biayaAdmin: 2500, aliases: ["Nanggroe Aceh Darussalam", "NAD", "Banda Aceh"], urutan: 1 },
  { kode: "PDAM-SUMUT", provinsi: "Sumatera Utara", kota: "Medan", perusahaan: "PDAM Tirtanadi Sumatera Utara", biayaAdmin: 2500, aliases: ["Sumatra Utara", "Sumut", "Medan"], urutan: 2 },
  { kode: "PDAM-SUMBAR", provinsi: "Sumatera Barat", kota: "Padang", perusahaan: "PDAM Kota Padang", biayaAdmin: 2500, aliases: ["Sumatra Barat", "Sumbar", "Padang"], urutan: 3 },
  { kode: "PDAM-RIAU", provinsi: "Riau", kota: "Pekanbaru", perusahaan: "PDAM Tirta Siak Kota Pekanbaru", biayaAdmin: 2500, aliases: ["Pekanbaru"], urutan: 4 },
  { kode: "PDAM-JAMBI", provinsi: "Jambi", kota: "Jambi", perusahaan: "PDAM Tirta Mayang Kota Jambi", biayaAdmin: 2500, aliases: [], urutan: 5 },
  { kode: "PDAM-SUMSEL", provinsi: "Sumatera Selatan", kota: "Palembang", perusahaan: "PDAM Tirta Musi Palembang", biayaAdmin: 2500, aliases: ["Sumatra Selatan", "Sumsel", "Palembang"], urutan: 6 },
  { kode: "PDAM-BENGKULU", provinsi: "Bengkulu", kota: "Bengkulu", perusahaan: "PDAM Tirta Hidayah Kota Bengkulu", biayaAdmin: 2500, aliases: [], urutan: 7 },
  { kode: "PDAM-LAMPUNG", provinsi: "Lampung", kota: "Bandar Lampung", perusahaan: "PDAM Way Rilau Bandar Lampung", biayaAdmin: 2500, aliases: ["Bandar Lampung"], urutan: 8 },
  { kode: "PDAM-BABEL", provinsi: "Kepulauan Bangka Belitung", kota: "Pangkalpinang", perusahaan: "PDAM Tirta Pinang Pangkalpinang", biayaAdmin: 2500, aliases: ["Bangka Belitung", "Babel", "Kep. Bangka Belitung"], urutan: 9 },
  { kode: "PDAM-KEPRI", provinsi: "Kepulauan Riau", kota: "Tanjungpinang", perusahaan: "PDAM Tirta Kepri", biayaAdmin: 2500, aliases: ["Kepri", "Kep. Riau", "Batam"], urutan: 10 },
  { kode: "PDAM-DKJ", provinsi: "Daerah Khusus Jakarta", kota: "Jakarta", perusahaan: "PAM Jaya Daerah Khusus Jakarta", biayaAdmin: 2500, aliases: ["DKJ", "DKI Jakarta", "Jakarta", "PAM Jaya"], urutan: 11 },
  { kode: "PDAM-JABAR", provinsi: "Jawa Barat", kota: "Bandung", perusahaan: "PDAM Tirtawening Jawa Barat", biayaAdmin: 2500, aliases: ["Jabar", "Bandung", "Depok", "Bogor"], urutan: 12 },
  { kode: "PDAM-BANTEN", provinsi: "Banten", kota: "Serang", perusahaan: "PDAM Tirta Albantani Banten", biayaAdmin: 2500, aliases: ["Tangerang", "Serang"], urutan: 13 },
  { kode: "PDAM-JATENG", provinsi: "Jawa Tengah", kota: "Semarang", perusahaan: "PDAM Tirta Moedal Semarang", biayaAdmin: 2500, aliases: ["Jateng", "Semarang", "Solo"], urutan: 14 },
  { kode: "PDAM-DIY", provinsi: "Daerah Istimewa Yogyakarta", kota: "Yogyakarta", perusahaan: "PDAM Tirtamarta Yogyakarta", biayaAdmin: 2500, aliases: ["DI Yogyakarta", "DIY", "Yogyakarta", "Jogja"], urutan: 15 },
  { kode: "PDAM-JATIM", provinsi: "Jawa Timur", kota: "Surabaya", perusahaan: "PDAM Surya Sembada Surabaya", biayaAdmin: 2500, aliases: ["Jatim", "Surabaya", "Malang"], urutan: 16 },
  { kode: "PDAM-BALI", provinsi: "Bali", kota: "Denpasar", perusahaan: "PDAM Tirta Sewakadarma Denpasar", biayaAdmin: 2500, aliases: ["Denpasar"], urutan: 17 },
  { kode: "PDAM-NTB", provinsi: "Nusa Tenggara Barat", kota: "Mataram", perusahaan: "PDAM Giri Menang NTB", biayaAdmin: 2500, aliases: ["NTB", "Mataram"], urutan: 18 },
  { kode: "PDAM-NTT", provinsi: "Nusa Tenggara Timur", kota: "Kupang", perusahaan: "PDAM Kota Kupang", biayaAdmin: 2500, aliases: ["NTT", "Kupang"], urutan: 19 },
  { kode: "PDAM-KALBAR", provinsi: "Kalimantan Barat", kota: "Pontianak", perusahaan: "PDAM Tirta Khatulistiwa Pontianak", biayaAdmin: 2500, aliases: ["Kalbar", "Pontianak"], urutan: 20 },
  { kode: "PDAM-KALTENG", provinsi: "Kalimantan Tengah", kota: "Palangka Raya", perusahaan: "PDAM Kota Palangka Raya", biayaAdmin: 2500, aliases: ["Kalteng", "Palangkaraya"], urutan: 21 },
  { kode: "PDAM-KALSEL", provinsi: "Kalimantan Selatan", kota: "Banjarbaru", perusahaan: "PDAM Intan Banjar", biayaAdmin: 2500, aliases: ["Kalsel", "Banjarmasin", "Banjarbaru"], urutan: 22 },
  { kode: "PDAM-KALTIM", provinsi: "Kalimantan Timur", kota: "Samarinda", perusahaan: "PDAM Tirta Kencana Samarinda", biayaAdmin: 2500, aliases: ["Kaltim", "Samarinda", "Balikpapan"], urutan: 23 },
  { kode: "PDAM-KALTARA", provinsi: "Kalimantan Utara", kota: "Tanjung Selor", perusahaan: "PDAM Apa' Mening Kalimantan Utara", biayaAdmin: 2500, aliases: ["Kaltara", "Tarakan"], urutan: 24 },
  { kode: "PDAM-SULUT", provinsi: "Sulawesi Utara", kota: "Manado", perusahaan: "PDAM Kota Manado", biayaAdmin: 2500, aliases: ["Sulut", "Manado"], urutan: 25 },
  { kode: "PDAM-GORONTALO", provinsi: "Gorontalo", kota: "Gorontalo", perusahaan: "PDAM Muara Tirta Gorontalo", biayaAdmin: 2500, aliases: [], urutan: 26 },
  { kode: "PDAM-SULTENG", provinsi: "Sulawesi Tengah", kota: "Palu", perusahaan: "PDAM Donggala Sulawesi Tengah", biayaAdmin: 2500, aliases: ["Sulteng", "Palu"], urutan: 27 },
  { kode: "PDAM-SULBAR", provinsi: "Sulawesi Barat", kota: "Mamuju", perusahaan: "PDAM Tirta Manakarra Mamuju", biayaAdmin: 2500, aliases: ["Sulbar", "Mamuju"], urutan: 28 },
  { kode: "PDAM-SULSEL", provinsi: "Sulawesi Selatan", kota: "Makassar", perusahaan: "PDAM Kota Makassar", biayaAdmin: 2500, aliases: ["Sulsel", "Makassar"], urutan: 29 },
  { kode: "PDAM-SULTRA", provinsi: "Sulawesi Tenggara", kota: "Kendari", perusahaan: "PDAM Tirta Anoa Kendari", biayaAdmin: 2500, aliases: ["Sultra", "Kendari"], urutan: 30 },
  { kode: "PDAM-MALUKU", provinsi: "Maluku", kota: "Ambon", perusahaan: "PDAM Tirta Yapono Ambon", biayaAdmin: 2500, aliases: ["Ambon"], urutan: 31 },
  { kode: "PDAM-MALUT", provinsi: "Maluku Utara", kota: "Sofifi", perusahaan: "PDAM Kota Ternate & Sofifi", biayaAdmin: 2500, aliases: ["Malut", "Ternate", "Sofifi"], urutan: 32 },
  { kode: "PDAM-PAPUA", provinsi: "Papua", kota: "Jayapura", perusahaan: "PDAM Jayapura", biayaAdmin: 2500, aliases: ["Jayapura"], urutan: 33 },
  { kode: "PDAM-PAPBAR", provinsi: "Papua Barat", kota: "Manokwari", perusahaan: "PDAM Manokwari Papua Barat", biayaAdmin: 2500, aliases: ["Papbar", "Manokwari"], urutan: 34 },
  { kode: "PDAM-PAPSEL", provinsi: "Papua Selatan", kota: "Merauke", perusahaan: "PDAM Kabupaten Merauke", biayaAdmin: 2500, aliases: ["Papsel", "Merauke"], urutan: 35 },
  { kode: "PDAM-PAPTENG", provinsi: "Papua Tengah", kota: "Nabire", perusahaan: "PDAM Tirta Nabire Papua Tengah", biayaAdmin: 2500, aliases: ["Papteng", "Nabire"], urutan: 36 },
  { kode: "PDAM-PAPPEG", provinsi: "Papua Pegunungan", kota: "Wamena", perusahaan: "PDAM Jayawijaya Papua Pegunungan", biayaAdmin: 2500, aliases: ["Wamena"], urutan: 37 },
  { kode: "PDAM-PABARDAYA", provinsi: "Papua Barat Daya", kota: "Sorong", perusahaan: "PDAM Tirta Remu Kota Sorong", biayaAdmin: 2500, aliases: ["Papbar Daya", "Sorong"], urutan: 38 },
];

export async function ensurePdamCatalogSeeded() {
  const existingCount = await prisma.pdamCompany.count();
  if (existingCount >= PDAM_COMPANIES_SEED.length) return;

  await prisma.pdamCompany.createMany({
    data: PDAM_COMPANIES_SEED.map((item) => ({
      kode_pdam_biller: item.kode,
      nama_perusahaan: item.perusahaan,
      provinsi: item.provinsi,
      kabupaten_kota: item.kota,
      biaya_admin: item.biayaAdmin,
      status_aktif: true,
      urutan_tampil: item.urutan,
    })),
    skipDuplicates: true,
  });

  const companies = await prisma.pdamCompany.findMany({
    select: { id: true, kode_pdam_biller: true },
  });
  const idByCode = new Map(companies.map((c) => [c.kode_pdam_biller, c.id]));

  const aliasRows: Array<{ companyId: string; alias: string }> = [];
  for (const item of PDAM_COMPANIES_SEED) {
    const cid = idByCode.get(item.kode);
    if (!cid) continue;
    for (const alias of item.aliases) {
      aliasRows.push({ companyId: cid, alias });
    }
  }

  if (aliasRows.length > 0) {
    await prisma.pdamProvinceAlias.createMany({
      data: aliasRows,
      skipDuplicates: true,
    });
  }
}

export async function seedPdamData() {
  console.log("Memulai seeding katalog PDAM (38 Provinsi)...");
  await ensurePdamCatalogSeeded();
  console.log(`✓ ${PDAM_COMPANIES_SEED.length} wilayah provinsi PDAM tersimpan.`);
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedPdamData()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error("Gagal melakukan seed PDAM:", e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
