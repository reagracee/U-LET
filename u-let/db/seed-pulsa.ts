import { prisma } from "./client";

export const PULSA_OPERATORS_SEED = [
  {
    kode_operator: "TELKOMSEL",
    nama_operator: "Telkomsel",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/telkomsel@3x.png",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"],
  },
  {
    kode_operator: "XL",
    nama_operator: "XL",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/xl@3x.png",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"],
  },
  {
    kode_operator: "AXIS",
    nama_operator: "AXIS",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/axis@3x.png",
    prefixes: ["0831", "0832", "0833", "0838"],
  },
  {
    kode_operator: "INDOSAT",
    nama_operator: "Indosat",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/im3@3x.png",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
  },
  {
    kode_operator: "TRI",
    nama_operator: "Tri",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/tri@3x.png",
    prefixes: ["0895", "0896", "0897", "0898", "0899"],
  },
  {
    kode_operator: "SMARTFREN",
    nama_operator: "Smartfren",
    url_logo_operator:
      "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/smartfren@3x.png",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"],
  },
] as const;

export const PULSA_PRODUCTS_TEMPLATE = [
  { nominal: 5000, validityDays: 7 },
  { nominal: 10000, validityDays: 15 },
  { nominal: 15000, validityDays: 20 },
  { nominal: 20000, validityDays: 30 },
  { nominal: 25000, validityDays: 30 },
  { nominal: 50000, validityDays: 45 },
  { nominal: 100000, validityDays: 60 },
  { nominal: 150000, validityDays: 90 },
  { nominal: 200000, validityDays: 120 },
] as const;

export async function ensurePulsaCatalogSeeded() {
  const existingOperators = await prisma.cellularOperator.count();
  const existingProducts = await prisma.pulsaProduct.count();
  if (existingOperators >= PULSA_OPERATORS_SEED.length && existingProducts >= 54) {
    return;
  }

  for (const opSeed of PULSA_OPERATORS_SEED) {
    const op = await prisma.cellularOperator.upsert({
      where: { kode_operator: opSeed.kode_operator },
      update: {
        nama_operator: opSeed.nama_operator,
        url_logo_operator: opSeed.url_logo_operator,
        status_aktif: true,
      },
      create: {
        kode_operator: opSeed.kode_operator,
        nama_operator: opSeed.nama_operator,
        url_logo_operator: opSeed.url_logo_operator,
        status_aktif: true,
      },
    });

    for (const prefix of opSeed.prefixes) {
      await prisma.cellularOperatorPrefix.upsert({
        where: { prefix },
        update: { operatorId: op.id },
        create: { operatorId: op.id, prefix },
      });
    }

    for (const prod of PULSA_PRODUCTS_TEMPLATE) {
      const sku = `${opSeed.kode_operator}_${prod.nominal}`;
      await prisma.pulsaProduct.upsert({
        where: { kode_produk_biller: sku },
        update: {
          operatorId: op.id,
          nominal_pulsa: prod.nominal,
          harga_jual: prod.nominal,
          biaya_admin: 0,
          masa_berlaku_hari: prod.validityDays,
          status_tersedia: true,
        },
        create: {
          operatorId: op.id,
          kode_produk_biller: sku,
          nominal_pulsa: prod.nominal,
          harga_jual: prod.nominal,
          biaya_admin: 0,
          masa_berlaku_hari: prod.validityDays,
          status_tersedia: true,
        },
      });
    }
  }
}

export async function seedPulsaData() {
  console.log("Memulai seeding katalog operator & produk Isi Ulang Pulsa...");
  await ensurePulsaCatalogSeeded();
  console.log("✓ Seeding Isi Ulang Pulsa selesai.");
}
