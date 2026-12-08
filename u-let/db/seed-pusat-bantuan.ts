import { prisma } from "./client";

const SUPPORT_CATEGORIES_SEED = [
  {
    kode_kategori: "USER_ACCOUNT",
    nama_kategori: "Akun Pengguna",
    deskripsi_singkat: "Kendala data profil, akses masuk, atau informasi akun.",
    urutan_tampil: 1,
  },
  {
    kode_kategori: "LINKED_ACCOUNTS",
    nama_kategori: "Akun Tertaut",
    deskripsi_singkat: "Kendala koneksi atau sinkronisasi e-wallet dan bank.",
    urutan_tampil: 2,
  },
  {
    kode_kategori: "BALANCE_TRANSACTION",
    nama_kategori: "Saldo & Transaksi",
    deskripsi_singkat: "Kendala pembayaran, transfer, atau mutasi saldo.",
    urutan_tampil: 3,
  },
  {
    kode_kategori: "FEATURES_SERVICES",
    nama_kategori: "Fitur & Layanan",
    deskripsi_singkat: "Kendala layanan PPOB, Split Bill, Smart Budgeting, atau lainnya.",
    urutan_tampil: 4,
  },
  {
    kode_kategori: "IDENTITY_VERIFICATION",
    nama_kategori: "Verifikasi Identitas",
    deskripsi_singkat: "Kendala proses E-KYC KTP dan verifikasi status akun.",
    urutan_tampil: 5,
  },
  {
    kode_kategori: "SECURITY_PRIVACY",
    nama_kategori: "Keamanan & Privasi",
    deskripsi_singkat: "Kendala PIN keamanan, aktivitas mencurigakan, atau izin akun.",
    urutan_tampil: 6,
  },
  {
    kode_kategori: "OTHERS",
    nama_kategori: "Lainnya",
    deskripsi_singkat: "Kendala atau pertanyaan umum di luar kategori di atas.",
    urutan_tampil: 7,
  },
];

const HELP_GUIDES_SEED = [
  {
    kode_panduan: "GUIDE-HOW-ULET-WORKS",
    jenis_informasi: "HOW_ULET_WORKS",
    kicker: "CARA KERJA U-LET",
    judul_panduan: "Dana tetap di akun asal",
    isi_panduan:
      "U-LET membantu mengatur pembayaran tanpa menampung saldo sebagai dana perantara.",
    urutan_tampil: 1,
  },
  {
    kode_panduan: "GUIDE-REFERENCE-ID",
    jenis_informasi: "HOW_ULET_WORKS",
    kicker: "SAAT MELAPOR",
    judul_panduan: "Sertakan Reference ID",
    isi_panduan:
      "Tambahkan ID transaksi jika kendala yang kamu alami berkaitan dengan pembayaran.",
    urutan_tampil: 2,
  },
  {
    kode_panduan: "GUIDE-CALL-CENTER",
    jenis_informasi: "CALL_CENTER_INFO",
    kicker: "SUPPORT INSIGHT · CALL CENTER",
    judul_panduan: "Butuh bantuan secara langsung?",
    isi_panduan:
      "Untuk kendala yang perlu dibahas lebih lanjut, tim call center U-LET dapat menjadi jalur pendampingan agar kamu mendapat bantuan yang tepat.",
    urutan_tampil: 3,
  },
];

export async function seedPusatBantuanData() {
  console.log("Memulai seeding data Pusat Bantuan (US-26)...");

  for (const cat of SUPPORT_CATEGORIES_SEED) {
    await prisma.supportTicketCategory.upsert({
      where: { kode_kategori: cat.kode_kategori },
      update: {
        nama_kategori: cat.nama_kategori,
        deskripsi_singkat: cat.deskripsi_singkat,
        urutan_tampil: cat.urutan_tampil,
        status_aktif: true,
      },
      create: {
        ...cat,
        status_aktif: true,
      },
    });
  }

  for (const guide of HELP_GUIDES_SEED) {
    await prisma.helpCenterGuide.upsert({
      where: { kode_panduan: guide.kode_panduan },
      update: {
        jenis_informasi: guide.jenis_informasi,
        kicker: guide.kicker,
        judul_panduan: guide.judul_panduan,
        isi_panduan: guide.isi_panduan,
        urutan_tampil: guide.urutan_tampil,
        status_aktif: true,
      },
      create: {
        ...guide,
        status_aktif: true,
      },
    });
  }

  console.log("✓ Seeding Pusat Bantuan (7 kategori & panduan) selesai.");
}

export async function ensurePusatBantuanSeeded() {
  const count = await prisma.supportTicketCategory.count({
    where: { status_aktif: true },
  });
  if (count >= SUPPORT_CATEGORIES_SEED.length) return;
  await seedPusatBantuanData();
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
  seedPusatBantuanData()
    .catch((err) => {
      console.error("Gagal melakukan seeding Pusat Bantuan:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
