import { prisma } from "./client";

const DEMO_UNIFIED_TRANSACTIONS_SEED = [
  {
    kode_transaksi_unik: "ULET-20261205-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-05T18:25:00+07:00"),
    nama_pihak_terkait: "Kedai Kopi Pagi",
    jenis_transaksi: "Pembayaran QRIS",
    kategori_transaksi: "Gaya Hidup & Hiburan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 50000,
    apakah_multi_source: true,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "GOPAY", nama: "GoPay", porsi: 30000, ref: "SNAP-GOPAY-20261205-001" },
      { kode: "OVO", nama: "OVO", porsi: 20000, ref: "SNAP-OVO-20261205-002" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261205-002-IN",
    group_id: "TOPUP-SELF-20261205-001",
    top_up_owner: "self",
    waktu_transaksi: new Date("2026-12-05T17:40:00+07:00"),
    nama_pihak_terkait: "Top Up U-LET: Faza Aghniya Nafisah - DANA",
    jenis_transaksi: "Top Up U-LET",
    kategori_transaksi: "Lainnya",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "INFLOW",
    nominal_total: 250000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 250000, ref: "ULET-IN-20261205-002" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261205-002-OUT",
    group_id: "TOPUP-SELF-20261205-001",
    top_up_owner: "self",
    waktu_transaksi: new Date("2026-12-05T17:40:00+07:00"),
    nama_pihak_terkait: "Top Up U-LET",
    jenis_transaksi: "Top Up U-LET",
    kategori_transaksi: "Lainnya",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 250000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "DANA", nama: "DANA", porsi: 250000, ref: "SNAP-DANA-20261205-002" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261205-003",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-05T17:15:00+07:00"),
    nama_pihak_terkait: "Transfer Masuk: Yudistira Leto - U-LET",
    jenis_transaksi: "Antar U-LET",
    kategori_transaksi: "Sosial & Keluarga",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "INFLOW",
    nominal_total: 350000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 350000, ref: "ULET-TRF-IN-20261205" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261205-004",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-05T15:05:00+07:00"),
    nama_pihak_terkait: "Transfer: Bima Arya - BCA",
    jenis_transaksi: "Transfer Bank",
    kategori_transaksi: "Kewajiban Finansial",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 450000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 450000, ref: "ULET-TRF-20261205-004" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261205-005",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-05T12:30:00+07:00"),
    nama_pihak_terkait: "Makan Siang Tim - Yudistira Leto",
    jenis_transaksi: "Split Bill",
    kategori_transaksi: "Kebutuhan Pokok",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "INFLOW",
    nominal_total: 40000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 40000, ref: "ULET-SB-20261205-005" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261204-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-04T19:20:00+07:00"),
    nama_pihak_terkait: "Transfer: Aletha Yulia - OVO",
    jenis_transaksi: "Transfer E-Wallet",
    kategori_transaksi: "Sosial & Keluarga",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 125000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "DANA", nama: "DANA", porsi: 125000, ref: "SNAP-DANA-20261204-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261204-002",
    group_id: "TOPUP-OTHER-20261204-001",
    top_up_owner: "other-user",
    waktu_transaksi: new Date("2026-12-04T13:10:00+07:00"),
    nama_pihak_terkait: "Top Up U-LET: Yudistira Leto - GoPay",
    jenis_transaksi: "Top Up U-LET",
    kategori_transaksi: "Lainnya",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "INFLOW",
    nominal_total: 100000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 100000, ref: "ULET-TU-OTHER-20261204" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261203-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-03T16:45:00+07:00"),
    nama_pihak_terkait: "Patungan Villa",
    jenis_transaksi: "Split Bill",
    kategori_transaksi: "Gaya Hidup & Hiburan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 50000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "DANA", nama: "DANA", porsi: 50000, ref: "SNAP-DANA-20261203-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261202-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-02T08:30:00+07:00"),
    nama_pihak_terkait: "Telkomsel - +62 812 9199 8087",
    jenis_transaksi: "Isi Ulang Pulsa",
    kategori_transaksi: "Tagihan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 50000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "GOPAY", nama: "GoPay", porsi: 50000, ref: "SNAP-GOPAY-20261202-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261201-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-12-01T10:05:00+07:00"),
    nama_pihak_terkait: "Paket Bulanan Plus - +62 813 7890 1234",
    jenis_transaksi: "Isi Ulang Paket Data",
    kategori_transaksi: "Tagihan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 55000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "DANA", nama: "DANA", porsi: 55000, ref: "SNAP-DANA-20261201-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261130-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-30T20:10:00+07:00"),
    nama_pihak_terkait: "Mobile Legends: Bang Bang - 172 Diamonds",
    jenis_transaksi: "Top Up Game",
    kategori_transaksi: "Gaya Hidup & Hiburan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 39000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "OVO", nama: "OVO", porsi: 39000, ref: "SNAP-OVO-20261130-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261129-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-29T09:35:00+07:00"),
    nama_pihak_terkait: "PLN/531111111111 - Prabayar Rp200.000",
    jenis_transaksi: "PLN Prabayar",
    kategori_transaksi: "Tagihan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 202500,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "OVO", nama: "OVO", porsi: 202500, ref: "SNAP-OVO-20261129-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261128-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-28T10:20:00+07:00"),
    nama_pihak_terkait: "PLN/531111111111 - Pascabayar November 2026",
    jenis_transaksi: "PLN Pascabayar",
    kategori_transaksi: "Tagihan",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 359629.84,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 359629.84, ref: "ULET-PLN-20261128" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261127-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-27T14:50:00+07:00"),
    nama_pihak_terkait: "PLN/531111111111 - NT-PLN-2026-001",
    jenis_transaksi: "PLN Non-Taglis",
    kategori_transaksi: "Tagihan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 867500,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "SHOPEEPAY", nama: "ShopeePay", porsi: 867500, ref: "SNAP-SHOPEE-20261127" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261126-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-26T11:05:00+07:00"),
    nama_pihak_terkait: "PDAM/1291998087 - November 2026",
    jenis_transaksi: "PDAM",
    kategori_transaksi: "Tagihan",
    sumber_data: "EXTERNAL_EWALLET_SYNC",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 136000,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "OVO", nama: "OVO", porsi: 136000, ref: "SNAP-OVO-20261126-001" },
    ],
  },
  {
    kode_transaksi_unik: "ULET-20261125-001",
    group_id: null,
    top_up_owner: null,
    waktu_transaksi: new Date("2026-11-25T16:35:00+07:00"),
    nama_pihak_terkait: "Withdraw U-LET - ATM Bank",
    jenis_transaksi: "Withdraw U-LET",
    kategori_transaksi: "Lainnya",
    sumber_data: "ULET_INTERNAL_EXECUTION",
    arah_arus_dana: "OUTFLOW",
    nominal_total: 254500,
    apakah_multi_source: false,
    status_penyelesaian: "SNAP_SETTLED",
    breakdowns: [
      { kode: "ULET_MAIN", nama: "U-LET", porsi: 254500, ref: "ULET-WD-20261125-001" },
    ],
  },
];

export async function seedRiwayatTransaksiData() {
  console.log("Memulai seeding Riwayat Transaksi Multi-Wallet (US-21)...");

  const demoUser = await prisma.user.findUnique({
    where: { email: "demo@ulet.id" },
    select: { id: true },
  });

  if (!demoUser) {
    console.log("⚠ Demo user belum ditemukan, melewati seeding Riwayat Transaksi.");
    return;
  }

  for (const item of DEMO_UNIFIED_TRANSACTIONS_SEED) {
    const existing = await prisma.unifiedTransaction.findUnique({
      where: { kode_transaksi_unik: item.kode_transaksi_unik },
      select: { id: true },
    });

    if (existing) continue;

    await prisma.unifiedTransaction.create({
      data: {
        userId: demoUser.id,
        kode_transaksi_unik: item.kode_transaksi_unik,
        group_id: item.group_id,
        top_up_owner: item.top_up_owner,
        jenis_transaksi: item.jenis_transaksi,
        kategori_transaksi: item.kategori_transaksi,
        sumber_data: item.sumber_data,
        nama_pihak_terkait: item.nama_pihak_terkait,
        arah_arus_dana: item.arah_arus_dana,
        nominal_total: item.nominal_total,
        apakah_multi_source: item.apakah_multi_source,
        status_penyelesaian: item.status_penyelesaian,
        waktu_transaksi: item.waktu_transaksi,
        breakdowns: {
          create: item.breakdowns.map((b, idx) => ({
            userId: demoUser.id,
            kode_provider: b.kode,
            nama_provider: b.nama,
            nominal_porsi: b.porsi,
            referensi_settlement_provider: b.ref,
            urutan_tampilan: idx + 1,
          })),
        },
      },
    });
  }

  console.log("✓ Seeding Riwayat Transaksi Multi-Wallet (17 catatan sinkronisasi) selesai.");
}

export async function ensureRiwayatSeeded() {
  const count = await prisma.unifiedTransaction.count();
  if (count > 0) return;
  await seedRiwayatTransaksiData();
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
  seedRiwayatTransaksiData()
    .catch((err) => {
      console.error("Gagal melakukan seeding Riwayat Transaksi:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
