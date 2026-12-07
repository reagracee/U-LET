import { prisma } from "./client";

interface FieldSeed {
  field_key: string;
  label: string;
  input_type: "NUMERIC" | "TEXT" | "SELECT";
  placeholder: string;
  helper_text: string;
  min_length?: number;
  max_length?: number;
  validation_pattern?: string;
  full_width?: boolean;
  sort_order: number;
  options?: string[];
}

interface ProductSeed {
  sku: string;
  nama_produk: string;
  rincian_produk: string;
  badge_label?: string;
  jumlah_mata_uang_virtual: number;
  harga_jual: number;
  sort_order: number;
}

interface GameSeed {
  kode_game: "mlbb" | "pubgm" | "freefire" | "genshin" | "roblox" | "valorant";
  nama_game: string;
  genre: string;
  label_badge: "Populer" | "Featured";
  monogram: string;
  accent_color: string;
  memerlukan_zone_id: boolean;
  petunjuk_format_akun: string;
  sort_order: number;
  fields: FieldSeed[];
  products: ProductSeed[];
}

export const GAME_CATALOG_SEED: GameSeed[] = [
  {
    kode_game: "mlbb",
    nama_game: "Mobile Legends: Bang Bang",
    genre: "MOBA",
    label_badge: "Populer",
    monogram: "ML",
    accent_color: "#1c88bd",
    memerlukan_zone_id: true,
    petunjuk_format_akun: "Masukkan User ID (6-12 digit) dan Zone ID (3-6 digit).",
    sort_order: 1,
    fields: [
      {
        field_key: "userId",
        label: "User ID",
        input_type: "NUMERIC",
        placeholder: "Contoh: 123456789",
        helper_text: "6-12 digit angka tanpa spasi",
        min_length: 6,
        max_length: 12,
        validation_pattern: "^\\d{6,12}$",
        sort_order: 1,
      },
      {
        field_key: "zoneId",
        label: "Zone ID",
        input_type: "NUMERIC",
        placeholder: "Contoh: 1234",
        helper_text: "3-6 digit angka server akun",
        min_length: 3,
        max_length: 6,
        validation_pattern: "^\\d{3,6}$",
        sort_order: 2,
      },
    ],
    products: [
      {
        sku: "MLBB-86",
        nama_produk: "86 Diamonds",
        rincian_produk: "86 Diamonds Mobile Legends: Bang Bang",
        jumlah_mata_uang_virtual: 86,
        harga_jual: 20000,
        sort_order: 1,
      },
      {
        sku: "MLBB-172",
        nama_produk: "172 Diamonds",
        rincian_produk: "172 Diamonds Mobile Legends: Bang Bang",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 172,
        harga_jual: 39000,
        sort_order: 2,
      },
      {
        sku: "MLBB-257",
        nama_produk: "257 Diamonds",
        rincian_produk: "257 Diamonds Mobile Legends: Bang Bang",
        jumlah_mata_uang_virtual: 257,
        harga_jual: 58000,
        sort_order: 3,
      },
      {
        sku: "MLBB-344",
        nama_produk: "344 Diamonds",
        rincian_produk: "344 Diamonds Mobile Legends: Bang Bang",
        jumlah_mata_uang_virtual: 344,
        harga_jual: 77000,
        sort_order: 4,
      },
      {
        sku: "MLBB-514",
        nama_produk: "514 Diamonds",
        rincian_produk: "514 Diamonds Mobile Legends: Bang Bang",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 514,
        harga_jual: 115000,
        sort_order: 5,
      },
      {
        sku: "MLBB-706",
        nama_produk: "706 Diamonds",
        rincian_produk: "706 Diamonds Mobile Legends: Bang Bang",
        jumlah_mata_uang_virtual: 706,
        harga_jual: 155000,
        sort_order: 6,
      },
    ],
  },
  {
    kode_game: "pubgm",
    nama_game: "PUBG MOBILE",
    genre: "Battle Royale",
    label_badge: "Populer",
    monogram: "PG",
    accent_color: "#bd7b2f",
    memerlukan_zone_id: false,
    petunjuk_format_akun: "Masukkan Character ID (6-12 digit) dan pilih Region.",
    sort_order: 2,
    fields: [
      {
        field_key: "characterId",
        label: "Character ID",
        input_type: "NUMERIC",
        placeholder: "Contoh: 5123456789",
        helper_text: "6-12 digit angka dari profil PUBG MOBILE",
        min_length: 6,
        max_length: 12,
        validation_pattern: "^\\d{6,12}$",
        sort_order: 1,
      },
      {
        field_key: "region",
        label: "Region",
        input_type: "SELECT",
        placeholder: "Pilih Region",
        helper_text: "Pilih wilayah server akun PUBG MOBILE",
        sort_order: 2,
        options: [
          "Asia",
          "Europe",
          "North America",
          "South America",
          "Middle East",
          "KRJP",
        ],
      },
    ],
    products: [
      {
        sku: "PUBGM-60",
        nama_produk: "60 UC",
        rincian_produk: "60 Unknown Cash",
        jumlah_mata_uang_virtual: 60,
        harga_jual: 16000,
        sort_order: 1,
      },
      {
        sku: "PUBGM-325",
        nama_produk: "325 UC",
        rincian_produk: "325 Unknown Cash",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 325,
        harga_jual: 79000,
        sort_order: 2,
      },
      {
        sku: "PUBGM-660",
        nama_produk: "660 UC",
        rincian_produk: "660 Unknown Cash",
        jumlah_mata_uang_virtual: 660,
        harga_jual: 159000,
        sort_order: 3,
      },
      {
        sku: "PUBGM-1800",
        nama_produk: "1.800 UC",
        rincian_produk: "1.800 Unknown Cash",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 1800,
        harga_jual: 399000,
        sort_order: 4,
      },
    ],
  },
  {
    kode_game: "freefire",
    nama_game: "Free Fire",
    genre: "Battle Royale",
    label_badge: "Populer",
    monogram: "FF",
    accent_color: "#db4627",
    memerlukan_zone_id: false,
    petunjuk_format_akun: "Masukkan Player ID (8-12 digit angka).",
    sort_order: 3,
    fields: [
      {
        field_key: "playerId",
        label: "Player ID",
        input_type: "NUMERIC",
        placeholder: "Contoh: 1234567890",
        helper_text: "8-12 digit angka dari profil Free Fire",
        min_length: 8,
        max_length: 12,
        validation_pattern: "^\\d{8,12}$",
        full_width: true,
        sort_order: 1,
      },
    ],
    products: [
      {
        sku: "FF-70",
        nama_produk: "70 Diamonds",
        rincian_produk: "70 Diamonds Free Fire",
        jumlah_mata_uang_virtual: 70,
        harga_jual: 10000,
        sort_order: 1,
      },
      {
        sku: "FF-140",
        nama_produk: "140 Diamonds",
        rincian_produk: "140 Diamonds Free Fire",
        jumlah_mata_uang_virtual: 140,
        harga_jual: 20000,
        sort_order: 2,
      },
      {
        sku: "FF-355",
        nama_produk: "355 Diamonds",
        rincian_produk: "355 Diamonds Free Fire",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 355,
        harga_jual: 50000,
        sort_order: 3,
      },
      {
        sku: "FF-720",
        nama_produk: "720 Diamonds",
        rincian_produk: "720 Diamonds Free Fire",
        jumlah_mata_uang_virtual: 720,
        harga_jual: 100000,
        sort_order: 4,
      },
      {
        sku: "FF-1450",
        nama_produk: "1.450 Diamonds",
        rincian_produk: "1.450 Diamonds Free Fire",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 1450,
        harga_jual: 200000,
        sort_order: 5,
      },
    ],
  },
  {
    kode_game: "genshin",
    nama_game: "Genshin Impact",
    genre: "Adventure RPG",
    label_badge: "Featured",
    monogram: "GI",
    accent_color: "#597bc4",
    memerlukan_zone_id: false,
    petunjuk_format_akun: "Masukkan UID (tepat 9 digit angka) dan pilih Server.",
    sort_order: 4,
    fields: [
      {
        field_key: "uid",
        label: "UID",
        input_type: "NUMERIC",
        placeholder: "Contoh: 812345678",
        helper_text: "Tepat 9 digit angka dari profil Genshin Impact",
        min_length: 9,
        max_length: 9,
        validation_pattern: "^\\d{9}$",
        sort_order: 1,
      },
      {
        field_key: "server",
        label: "Server",
        input_type: "SELECT",
        placeholder: "Pilih Server",
        helper_text: "Sesuaikan server karakter Genshin Impact",
        sort_order: 2,
        options: ["Asia", "America", "Europe", "TW, HK, MO"],
      },
    ],
    products: [
      {
        sku: "GI-60",
        nama_produk: "60 Genesis Crystals",
        rincian_produk: "60 Genesis Crystals Genshin Impact",
        jumlah_mata_uang_virtual: 60,
        harga_jual: 16000,
        sort_order: 1,
      },
      {
        sku: "GI-WELKIN",
        nama_produk: "Blessing of the Welkin Moon",
        rincian_produk: "300 Genesis Crystals + bonus 30",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 330,
        harga_jual: 79000,
        sort_order: 2,
      },
      {
        sku: "GI-980",
        nama_produk: "980 + 110 Crystals",
        rincian_produk: "980 Genesis Crystals + bonus 110",
        jumlah_mata_uang_virtual: 1090,
        harga_jual: 249000,
        sort_order: 3,
      },
      {
        sku: "GI-1980",
        nama_produk: "1.980 + 260 Crystals",
        rincian_produk: "1.980 Genesis Crystals + bonus 260",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 2240,
        harga_jual: 479000,
        sort_order: 4,
      },
    ],
  },
  {
    kode_game: "roblox",
    nama_game: "Roblox",
    genre: "Gaming Platform",
    label_badge: "Featured",
    monogram: "RB",
    accent_color: "#74838b",
    memerlukan_zone_id: false,
    petunjuk_format_akun: "Masukkan Username Roblox (3-20 karakter huruf, angka, atau underscore).",
    sort_order: 5,
    fields: [
      {
        field_key: "username",
        label: "Username",
        input_type: "TEXT",
        placeholder: "Contoh: Player_Ulet",
        helper_text: "3-20 karakter huruf, angka, atau underscore",
        min_length: 3,
        max_length: 20,
        validation_pattern: "^[A-Za-z0-9_]{3,20}$",
        full_width: true,
        sort_order: 1,
      },
    ],
    products: [
      {
        sku: "RBX-80",
        nama_produk: "80 Robux",
        rincian_produk: "80 Robux Roblox",
        jumlah_mata_uang_virtual: 80,
        harga_jual: 16000,
        sort_order: 1,
      },
      {
        sku: "RBX-400",
        nama_produk: "400 Robux",
        rincian_produk: "400 Robux Roblox",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 400,
        harga_jual: 79000,
        sort_order: 2,
      },
      {
        sku: "RBX-800",
        nama_produk: "800 Robux",
        rincian_produk: "800 Robux Roblox",
        jumlah_mata_uang_virtual: 800,
        harga_jual: 159000,
        sort_order: 3,
      },
      {
        sku: "RBX-1700",
        nama_produk: "1.700 Robux",
        rincian_produk: "1.700 Robux Roblox",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 1700,
        harga_jual: 319000,
        sort_order: 4,
      },
    ],
  },
  {
    kode_game: "valorant",
    nama_game: "VALORANT",
    genre: "Tactical Shooter",
    label_badge: "Featured",
    monogram: "VL",
    accent_color: "#c52e4e",
    memerlukan_zone_id: false,
    petunjuk_format_akun: "Masukkan Riot ID format Nama#Tag dan pilih Region.",
    sort_order: 6,
    fields: [
      {
        field_key: "riotId",
        label: "Riot ID",
        input_type: "TEXT",
        placeholder: "Contoh: NamaPemain#1234",
        helper_text: "Format Nama#Tag, contoh: SagePlayer#ID1",
        min_length: 7,
        max_length: 22,
        validation_pattern: "^[^#]{3,16}#[A-Za-z0-9]{3,5}$",
        sort_order: 1,
      },
      {
        field_key: "region",
        label: "Region",
        input_type: "SELECT",
        placeholder: "Pilih Region",
        helper_text: "Pilih region akun VALORANT",
        sort_order: 2,
        options: [
          "Asia Pacific",
          "Europe",
          "North America",
          "Brazil",
          "Latin America",
        ],
      },
    ],
    products: [
      {
        sku: "VAL-125",
        nama_produk: "125 VP",
        rincian_produk: "125 VALORANT Points",
        jumlah_mata_uang_virtual: 125,
        harga_jual: 15000,
        sort_order: 1,
      },
      {
        sku: "VAL-420",
        nama_produk: "420 VP",
        rincian_produk: "420 VALORANT Points",
        badge_label: "Favorit",
        jumlah_mata_uang_virtual: 420,
        harga_jual: 50000,
        sort_order: 2,
      },
      {
        sku: "VAL-700",
        nama_produk: "700 VP",
        rincian_produk: "700 VALORANT Points",
        jumlah_mata_uang_virtual: 700,
        harga_jual: 80000,
        sort_order: 3,
      },
      {
        sku: "VAL-1375",
        nama_produk: "1.375 VP",
        rincian_produk: "1.375 VALORANT Points",
        jumlah_mata_uang_virtual: 1375,
        harga_jual: 150000,
        sort_order: 4,
      },
      {
        sku: "VAL-2400",
        nama_produk: "2.400 VP",
        rincian_produk: "2.400 VALORANT Points",
        badge_label: "Best value",
        jumlah_mata_uang_virtual: 2400,
        harga_jual: 250000,
        sort_order: 5,
      },
    ],
  },
];

export async function ensureGameCatalogSeeded() {
  const [gameCount, productCount, fieldCount] = await Promise.all([
    prisma.gameCatalog.count(),
    prisma.gameTopupProduct.count(),
    prisma.gameAccountField.count(),
  ]);

  if (gameCount >= 6 && productCount >= 28 && fieldCount >= 10) {
    return;
  }

  for (const gameSeed of GAME_CATALOG_SEED) {
    const game = await prisma.gameCatalog.upsert({
      where: { kode_game: gameSeed.kode_game },
      update: {
        nama_game: gameSeed.nama_game,
        genre: gameSeed.genre,
        label_badge: gameSeed.label_badge,
        monogram: gameSeed.monogram,
        accent_color: gameSeed.accent_color,
        memerlukan_zone_id: gameSeed.memerlukan_zone_id,
        petunjuk_format_akun: gameSeed.petunjuk_format_akun,
        sort_order: gameSeed.sort_order,
        status_aktif: true,
      },
      create: {
        kode_game: gameSeed.kode_game,
        nama_game: gameSeed.nama_game,
        genre: gameSeed.genre,
        label_badge: gameSeed.label_badge,
        monogram: gameSeed.monogram,
        accent_color: gameSeed.accent_color,
        memerlukan_zone_id: gameSeed.memerlukan_zone_id,
        petunjuk_format_akun: gameSeed.petunjuk_format_akun,
        sort_order: gameSeed.sort_order,
        status_aktif: true,
      },
    });

    for (const fSeed of gameSeed.fields) {
      const field = await prisma.gameAccountField.upsert({
        where: {
          gameId_field_key: {
            gameId: game.id,
            field_key: fSeed.field_key,
          },
        },
        update: {
          label: fSeed.label,
          input_type: fSeed.input_type,
          placeholder: fSeed.placeholder,
          helper_text: fSeed.helper_text,
          min_length: fSeed.min_length ?? null,
          max_length: fSeed.max_length ?? null,
          validation_pattern: fSeed.validation_pattern ?? null,
          full_width: Boolean(fSeed.full_width),
          sort_order: fSeed.sort_order,
        },
        create: {
          gameId: game.id,
          field_key: fSeed.field_key,
          label: fSeed.label,
          input_type: fSeed.input_type,
          placeholder: fSeed.placeholder,
          helper_text: fSeed.helper_text,
          min_length: fSeed.min_length ?? null,
          max_length: fSeed.max_length ?? null,
          validation_pattern: fSeed.validation_pattern ?? null,
          full_width: Boolean(fSeed.full_width),
          sort_order: fSeed.sort_order,
        },
      });

      if (fSeed.options && fSeed.options.length > 0) {
        for (let idx = 0; idx < fSeed.options.length; idx++) {
          const optVal = fSeed.options[idx];
          await prisma.gameAccountFieldOption.upsert({
            where: {
              fieldId_value: {
                fieldId: field.id,
                value: optVal,
              },
            },
            update: {
              label: optVal,
              sort_order: idx + 1,
            },
            create: {
              fieldId: field.id,
              value: optVal,
              label: optVal,
              sort_order: idx + 1,
            },
          });
        }
      }
    }

    for (const pSeed of gameSeed.products) {
      await prisma.gameTopupProduct.upsert({
        where: { kode_produk_biller: pSeed.sku },
        update: {
          gameId: game.id,
          nama_produk: pSeed.nama_produk,
          rincian_produk: pSeed.rincian_produk,
          badge_label: pSeed.badge_label ?? null,
          jumlah_mata_uang_virtual: pSeed.jumlah_mata_uang_virtual,
          harga_jual: pSeed.harga_jual,
          biaya_admin: 0,
          status_tersedia: true,
          sort_order: pSeed.sort_order,
        },
        create: {
          gameId: game.id,
          kode_produk_biller: pSeed.sku,
          nama_produk: pSeed.nama_produk,
          rincian_produk: pSeed.rincian_produk,
          badge_label: pSeed.badge_label ?? null,
          jumlah_mata_uang_virtual: pSeed.jumlah_mata_uang_virtual,
          harga_jual: pSeed.harga_jual,
          biaya_admin: 0,
          status_tersedia: true,
          sort_order: pSeed.sort_order,
        },
      });
    }
  }

  const existingBanner = await prisma.gamePromoBanner.findFirst();
  if (!existingBanner) {
    const mlbb = await prisma.gameCatalog.findUnique({
      where: { kode_game: "mlbb" },
    });
    const now = new Date();
    const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await prisma.gamePromoBanner.create({
      data: {
        gameId: mlbb?.id ?? null,
        judul_banner: "Game favorit, top up lebih praktis.",
        subjudul_banner:
          "Pilih game dan temukan produk top up yang sesuai dengan akunmu.",
        label_tag: "U-LET GAME ZONE",
        url_gambar_banner: "/images/game-zone-banner.png",
        status_aktif: true,
        waktu_mulai_tayang: now,
        waktu_selesai_tayang: nextYear,
      },
    });
  }
}

export async function seedGameData() {
  console.log("Memulai seeding katalog Top Up Game (US-17)...");
  await ensureGameCatalogSeeded();
  console.log("✓ 6 Game, field akun dinamis, banner promo, & 28 produk tersimpan.");
}
