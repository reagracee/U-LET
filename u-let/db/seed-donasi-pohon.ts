import { prisma } from "./client";

const DONASI_PROGRAMS_SEED = [
  {
    kode_mitra: "MITRA-KONV-PESISIR",
    nama_mitra: "Mitra Konservasi Pesisir",
    legalitas_resmi: "SK Kemenkumham No. AHU-0014821.AH.01.07.Tahun 2021",
    kontak_pic: "konservasi.pesisir@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-BSI-PESISIR-901283",
    slug: "mangrove",
    nama_program: "Restorasi Hutan Mangrove",
    tag_program: "PESISIR & MANGROVE",
    lokasi_program: "Demak, Jawa Tengah",
    fokus_program: "Perlindungan pesisir",
    jenis_kontribusi: "Pemulihan ekosistem pesisir",
    deskripsi_program:
      "Mendukung pemulihan kawasan pesisir melalui penanaman dan perawatan mangrove bersama masyarakat setempat.",
    nilai_ekuivalen_per_pohon: 10000,
    urutan_tampil: 1,
  },
  {
    kode_mitra: "MITRA-REHAB-HUTAN",
    nama_mitra: "Mitra Rehabilitasi Hutan",
    legalitas_resmi: "SK Kemenkumham No. AHU-0021904.AH.01.07.Tahun 2020",
    kontak_pic: "rehabilitasi.hutan@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-MANDIRI-TROPIS-882104",
    slug: "tropical",
    nama_program: "Hutan Hujan Tropis",
    tag_program: "REBOISASI HUTAN",
    lokasi_program: "Kalimantan Timur",
    fokus_program: "Pemulihan tutupan hutan",
    jenis_kontribusi: "Rehabilitasi hutan",
    deskripsi_program:
      "Mendorong tumbuhnya kembali hutan tropis melalui penanaman pohon lokal dan pemulihan area terdegradasi.",
    nilai_ekuivalen_per_pohon: 15000,
    urutan_tampil: 2,
  },
  {
    kode_mitra: "MITRA-RTH-KOTA",
    nama_mitra: "Mitra Ruang Terbuka Hijau",
    legalitas_resmi: "SK Kemenkumham No. AHU-0030812.AH.01.07.Tahun 2022",
    kontak_pic: "rth.kota@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-BCA-RTH-449120",
    slug: "urban",
    nama_program: "Ruang Hijau Perkotaan",
    tag_program: "KOTA LEBIH HIJAU",
    lokasi_program: "Jakarta, DKI Jakarta",
    fokus_program: "Pohon peneduh kota",
    jenis_kontribusi: "Penghijauan perkotaan",
    deskripsi_program:
      "Mendukung penambahan pohon peneduh dan ruang hijau agar lingkungan perkotaan terasa lebih nyaman.",
    nilai_ekuivalen_per_pohon: 12500,
    urutan_tampil: 3,
  },
  {
    kode_mitra: "MITRA-KONV-DAS",
    nama_mitra: "Mitra Konservasi DAS",
    legalitas_resmi: "SK Kemenkumham No. AHU-0018742.AH.01.07.Tahun 2019",
    kontak_pic: "konservasi.das@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-BNI-DAS-773190",
    slug: "watershed",
    nama_program: "Pemulihan Daerah Aliran Sungai",
    tag_program: "KONSERVASI AIR",
    lokasi_program: "Bogor, Jawa Barat",
    fokus_program: "Tanah dan resapan air",
    jenis_kontribusi: "Konservasi tanah dan air",
    deskripsi_program:
      "Mendukung vegetasi di kawasan aliran sungai untuk membantu menjaga tanah, air, dan area resapan.",
    nilai_ekuivalen_per_pohon: 10000,
    urutan_tampil: 4,
  },
  {
    kode_mitra: "MITRA-AKSI-KOMUNITAS",
    nama_mitra: "Mitra Penggerak Komunitas",
    legalitas_resmi: "SK Kemenkumham No. AHU-0041205.AH.01.07.Tahun 2023",
    kontak_pic: "aksi.komunitas@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-BRI-KOMUNITAS-558231",
    slug: "community",
    nama_program: "Kebun Pohon Komunitas",
    tag_program: "AKSI KOMUNITAS",
    lokasi_program: "Yogyakarta, DI Yogyakarta",
    fokus_program: "Penghijauan warga",
    jenis_kontribusi: "Penghijauan bersama warga",
    deskripsi_program:
      "Mendukung kelompok warga menumbuhkan kebun pohon yang dirawat bersama dan memberi manfaat jangka panjang.",
    nilai_ekuivalen_per_pohon: 10000,
    urutan_tampil: 5,
  },
  {
    kode_mitra: "MITRA-PERLINDUNGAN-HABITAT",
    nama_mitra: "Mitra Perlindungan Habitat",
    legalitas_resmi: "SK Kemenkumham No. AHU-0050921.AH.01.07.Tahun 2021",
    kontak_pic: "perlindungan.habitat@ulet-partner.id",
    rekening_penyaluran_terenkripsi: "ENC-MANDIRI-HABITAT-662019",
    slug: "biodiversity",
    nama_program: "Koridor Satwa & Biodiversitas",
    tag_program: "KEANEKARAGAMAN HAYATI",
    lokasi_program: "Sumatera, Indonesia",
    fokus_program: "Konektivitas habitat",
    jenis_kontribusi: "Perlindungan habitat",
    deskripsi_program:
      "Mendukung koridor hijau yang menghubungkan habitat dan membantu menjaga keanekaragaman hayati.",
    nilai_ekuivalen_per_pohon: 20000,
    urutan_tampil: 6,
  },
];

export async function seedDonasiPohonData() {
  console.log("Memulai seeding data Donasi Pohon (US-20)...");

  const programIdBySlug = new Map<string, { id: string; partnerId: string }>();

  for (const item of DONASI_PROGRAMS_SEED) {
    const partner = await prisma.greenPartner.upsert({
      where: { kode_mitra: item.kode_mitra },
      update: {
        nama_mitra: item.nama_mitra,
        legalitas_resmi: item.legalitas_resmi,
        kontak_pic: item.kontak_pic,
        rekening_penyaluran_terenkripsi: item.rekening_penyaluran_terenkripsi,
        status_mitra: "ACTIVE",
      },
      create: {
        kode_mitra: item.kode_mitra,
        nama_mitra: item.nama_mitra,
        legalitas_resmi: item.legalitas_resmi,
        kontak_pic: item.kontak_pic,
        rekening_penyaluran_terenkripsi: item.rekening_penyaluran_terenkripsi,
        status_mitra: "ACTIVE",
      },
    });

    const program = await prisma.treeDonationProgram.upsert({
      where: { slug: item.slug },
      update: {
        partnerId: partner.id,
        nama_program: item.nama_program,
        tag_program: item.tag_program,
        lokasi_program: item.lokasi_program,
        fokus_program: item.fokus_program,
        jenis_kontribusi: item.jenis_kontribusi,
        deskripsi_program: item.deskripsi_program,
        nilai_ekuivalen_per_pohon: item.nilai_ekuivalen_per_pohon,
        urutan_tampil: item.urutan_tampil,
        status_aktif: true,
      },
      create: {
        slug: item.slug,
        partnerId: partner.id,
        nama_program: item.nama_program,
        tag_program: item.tag_program,
        lokasi_program: item.lokasi_program,
        fokus_program: item.fokus_program,
        jenis_kontribusi: item.jenis_kontribusi,
        deskripsi_program: item.deskripsi_program,
        nilai_ekuivalen_per_pohon: item.nilai_ekuivalen_per_pohon,
        total_dana_terkumpul: 0,
        total_pohon_terdanai: 0,
        urutan_tampil: item.urutan_tampil,
        status_aktif: true,
      },
    });

    programIdBySlug.set(item.slug, { id: program.id, partnerId: partner.id });
  }

  // Seed initial impact report for tropical batch
  const tropical = programIdBySlug.get("tropical");
  if (tropical) {
    await prisma.treeImpactReport.upsert({
      where: {
        programId_periode_batch: {
          programId: tropical.id,
          periode_batch: "BATCH-2026-11",
        },
      },
      update: {
        jumlah_dana_tersalurkan: 75000,
        jumlah_pohon_tertanam: 5,
        lokasi_tanam: "Kutai Kartanegara, Kalimantan Timur",
        koordinat_gps: "-0.4402, 117.1544",
      },
      create: {
        programId: tropical.id,
        partnerId: tropical.partnerId,
        periode_batch: "BATCH-2026-11",
        jumlah_dana_tersalurkan: 75000,
        jumlah_pohon_tertanam: 5,
        lokasi_tanam: "Kutai Kartanegara, Kalimantan Timur",
        koordinat_gps: "-0.4402, 117.1544",
        url_bukti_tanam: "/images/donasi-certificate-template.png",
        tanggal_rilis_laporan: new Date("2026-11-10T10:00:00+07:00"),
      },
    });
  }

  // Seed sample history for primary demo user only if no tree donations exist yet
  const demoUser = await prisma.user.findUnique({
    where: { email: "demo@ulet.id" },
    select: { id: true },
  });

  if (demoUser) {
    const existingCount = await prisma.treeDonation.count({
      where: { userId: demoUser.id },
    });

    if (existingCount === 0) {
      const sampleRecords = [
        {
          kode_referensi_donasi: "DPN-20261009-0001",
          slug: "mangrove",
          nominal_donasi: 50000,
          waktu_donasi: new Date("2026-10-09T10:35:00+07:00"),
          status_pembayaran: "SUCCESS",
          status_penyaluran: "WAITING_DISTRIBUTION",
          source_id: "gopay",
          source_name: "GoPay",
        },
        {
          kode_referensi_donasi: "DPN-20261104-0002",
          slug: "tropical",
          nominal_donasi: 75000,
          waktu_donasi: new Date("2026-11-04T14:12:00+07:00"),
          status_pembayaran: "SUCCESS",
          status_penyaluran: "DISTRIBUTED",
          source_id: "dana",
          source_name: "DANA",
        },
        {
          kode_referensi_donasi: "DPN-20261123-0003",
          slug: "urban",
          nominal_donasi: 25000,
          waktu_donasi: new Date("2026-11-23T09:08:00+07:00"),
          status_pembayaran: "SUCCESS",
          status_penyaluran: "WAITING_DISTRIBUTION",
          source_id: "ulet",
          source_name: "U-LET",
        },
      ];

      for (const sample of sampleRecords) {
        const prog = programIdBySlug.get(sample.slug);
        if (!prog) continue;

        await prisma.treeDonation.upsert({
          where: { kode_referensi_donasi: sample.kode_referensi_donasi },
          update: {},
          create: {
            userId: demoUser.id,
            programId: prog.id,
            kode_referensi_donasi: sample.kode_referensi_donasi,
            jenis_donasi: "DIRECT_DONATION",
            source_id: sample.source_id,
            source_name: sample.source_name,
            nominal_donasi: sample.nominal_donasi,
            biaya_admin: 0,
            persetujuan_opt_in_manual: true,
            terverifikasi_pin: true,
            status_pembayaran: sample.status_pembayaran,
            status_penyaluran: sample.status_penyaluran,
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            waktu_donasi: sample.waktu_donasi,
            waktu_selesai: sample.waktu_donasi,
          },
        });
      }
    }
  }

  console.log("✓ Seeding Donasi Pohon (6 mitra, 6 program, laporan & riwayat awal) selesai.");
}

export async function ensureDonasiCatalogSeeded() {
  const existing = await prisma.treeDonationProgram.count({
    where: { status_aktif: true },
  });
  if (existing >= DONASI_PROGRAMS_SEED.length) {
    return;
  }
  await seedDonasiPohonData();
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
  seedDonasiPohonData()
    .catch((err) => {
      console.error("Gagal melakukan seeding Donasi Pohon:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
