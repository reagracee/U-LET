import { prisma } from "./client";

export const DEFAULT_BUDGET_CATEGORIES = [
  {
    kode_kategori: "KEBUTUHAN_POKOK",
    nama_kategori: "Kebutuhan Pokok",
    ikon_kategori: "Utensils",
  },
  {
    kode_kategori: "TAGIHAN",
    nama_kategori: "Tagihan",
    ikon_kategori: "Receipt",
  },
  {
    kode_kategori: "KESEHATAN",
    nama_kategori: "Kesehatan",
    ikon_kategori: "HeartPulse",
  },
  {
    kode_kategori: "PERAWATAN_DIRI",
    nama_kategori: "Perawatan Diri",
    ikon_kategori: "Sparkles",
  },
  {
    kode_kategori: "TRANSPORTASI",
    nama_kategori: "Transportasi",
    ikon_kategori: "Bus",
  },
  {
    kode_kategori: "GAYA_HIDUP_HIBURAN",
    nama_kategori: "Gaya Hidup & Hiburan",
    ikon_kategori: "Film",
  },
  {
    kode_kategori: "KEWAJIBAN_FINANSIAL",
    nama_kategori: "Kewajiban Finansial",
    ikon_kategori: "Landmark",
  },
  {
    kode_kategori: "SOSIAL_KELUARGA",
    nama_kategori: "Sosial & Keluarga",
    ikon_kategori: "Users",
  },
  {
    kode_kategori: "LAINNYA",
    nama_kategori: "Lainnya",
    ikon_kategori: "MoreHorizontal",
  },
];

// Baseline persis MU_Smart Budgeting.html untuk November 2026
export const MU_NOV_2026_ALLOCATIONS = [
  { nama: "Kebutuhan Pokok", alokasi: 1000000, terpakai: 720000 },
  { nama: "Tagihan", alokasi: 600000, terpakai: 420000 },
  { nama: "Kesehatan", alokasi: 350000, terpakai: 115000 },
  { nama: "Perawatan Diri", alokasi: 250000, terpakai: 180000 },
  { nama: "Transportasi", alokasi: 450000, terpakai: 310000 },
  { nama: "Gaya Hidup & Hiburan", alokasi: 550000, terpakai: 465000 },
  { nama: "Kewajiban Finansial", alokasi: 500000, terpakai: 290000 },
  { nama: "Sosial & Keluarga", alokasi: 200000, terpakai: 75000 },
  { nama: "Lainnya", alokasi: 100000, terpakai: 105000 },
];

export async function seedBudgetData() {
  console.log("Memulai seeding data Smart Budgeting...");

  const categoryMap = new Map<string, string>();
  for (const cat of DEFAULT_BUDGET_CATEGORIES) {
    const record = await prisma.budgetCategory.upsert({
      where: { kode_kategori: cat.kode_kategori },
      update: {
        nama_kategori: cat.nama_kategori,
        ikon_kategori: cat.ikon_kategori,
      },
      create: {
        kode_kategori: cat.kode_kategori,
        nama_kategori: cat.nama_kategori,
        ikon_kategori: cat.ikon_kategori,
        status_aktif: true,
      },
    });
    categoryMap.set(cat.nama_kategori, record.id);
  }
  console.log(`✓ ${DEFAULT_BUDGET_CATEGORIES.length} kategori anggaran tersimpan.`);

  const demoUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
    },
  });

  if (!demoUser) {
    console.log("Demo user belum ada, skip budget seeding.");
    return;
  }

  const novStartDate = new Date("2026-11-01T00:00:00Z");
  const novEndDate = new Date("2026-11-30T23:59:59Z");

  const existingNovBudget = await prisma.userBudget.findFirst({
    where: {
      userId: demoUser.id,
      periode_anggaran: "MONTHLY",
      tanggal_mulai: novStartDate,
    },
  });

  if (!existingNovBudget) {
    const budget = await prisma.userBudget.create({
      data: {
        userId: demoUser.id,
        periode_anggaran: "MONTHLY",
        total_anggaran: 4000000,
        total_terpakai: 2680000,
        sisa_anggaran: 1320000,
        tanggal_mulai: novStartDate,
        tanggal_selesai: novEndDate,
        status_aktif: true,
      },
    });

    for (const item of MU_NOV_2026_ALLOCATIONS) {
      const catId = categoryMap.get(item.nama);
      if (catId) {
        const sisa = item.alokasi - item.terpakai;
        const persentase = (item.terpakai / item.alokasi) * 100;

        const alloc = await prisma.budgetCategoryAllocation.create({
          data: {
            budgetId: budget.id,
            userId: demoUser.id,
            categoryId: catId,
            nominal_alokasi: item.alokasi,
            nominal_terpakai: item.terpakai,
            sisa_kategori: sisa,
            persentase_penggunaan: persentase,
          },
        });

        if (persentase >= 80) {
          await prisma.budgetInsightAndAlert.create({
            data: {
              budgetId: budget.id,
              allocationId: alloc.id,
              userId: demoUser.id,
              ambang_batas_persen: persentase > 100 ? 100 : 80,
              jenis_insight:
                persentase > 100 ? "OVER_BUDGET_100" : "THRESHOLD_80_REACHED",
              pesan_insight: `${item.nama} telah menggunakan ${persentase.toFixed(0)}% dari anggaran.`,
              notifikasi_aktif: true,
            },
          });
        }
      }
    }

    console.log("✓ Rencana anggaran November 2026 (MU_Smart Budgeting) tersimpan.");
  }

  console.log("Seeding Smart Budgeting selesai dengan sukses!");
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedBudgetData()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
