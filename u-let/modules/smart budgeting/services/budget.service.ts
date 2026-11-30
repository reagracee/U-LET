import bcrypt from "bcryptjs";
import { prisma } from "@/db/client";
import { isDemoAccount } from "@/lib/user-helpers";
import {
  BudgetCategoryStatus,
  CategoryAllocationItem,
  SmartBudgetData,
  BudgetNotificationItem,
  SmartInsightData,
} from "../types";
import { QueryBudgetInput, SaveBudgetInput } from "../schemas/budget.schema";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DEFAULT_9_CATEGORIES = [
  { kode: "KEBUTUHAN_POKOK", nama: "Kebutuhan Pokok", ikon: "Utensils" },
  { kode: "TAGIHAN", nama: "Tagihan", ikon: "Receipt" },
  { kode: "KESEHATAN", nama: "Kesehatan", ikon: "HeartPulse" },
  { kode: "PERAWATAN_DIRI", nama: "Perawatan Diri", ikon: "Sparkles" },
  { kode: "TRANSPORTASI", nama: "Transportasi", ikon: "Bus" },
  { kode: "GAYA_HIDUP_HIBURAN", nama: "Gaya Hidup & Hiburan", ikon: "Film" },
  { kode: "KEWAJIBAN_FINANSIAL", nama: "Kewajiban Finansial", ikon: "Landmark" },
  { kode: "SOSIAL_KELUARGA", nama: "Sosial & Keluarga", ikon: "Users" },
  { kode: "LAINNYA", nama: "Lainnya", ikon: "MoreHorizontal" },
];

export class BudgetService {
  /**
   * Mengambil atau memastikan user terdaftar
   */
  static async resolveUser(userId?: string) {
    let user = null;
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
        },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        orderBy: { waktu_daftar: "desc" },
      });
    }

    if (!user) {
      const hashedPin = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: hashedPin,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Menghitung status rasio penggunaan kategori
   */
  private static determineCategoryStatus(
    nominalTerpakai: number,
    nominalAlokasi: number
  ): BudgetCategoryStatus {
    if (nominalAlokasi <= 0) {
      return nominalTerpakai > 0 ? "Melebihi anggaran" : "Dalam batas";
    }
    const ratio = nominalTerpakai / nominalAlokasi;
    if (ratio > 1) return "Melebihi anggaran";
    if (ratio === 1) return "Mencapai batas";
    if (ratio >= 0.8) return "Mendekati batas";
    return "Dalam batas";
  }

  /**
   * Mengambil data lengkap Smart Budgeting berdasarkan periode aktif
   */
  static async getSmartBudgetData(
    userId?: string,
    query?: QueryBudgetInput
  ): Promise<SmartBudgetData> {
    const user = await this.resolveUser(userId);
    const year = query?.year || 2026;
    const month = query?.month || 11;
    const periode = query?.periode || "MONTHLY";
    const weekNumber = query?.weekNumber;

    // Pastikan master kategori ada di DB
    let dbCategories = await prisma.budgetCategory.findMany({
      where: { status_aktif: true },
      orderBy: { createdAt: "asc" },
    });

    if (dbCategories.length === 0) {
      for (const cat of DEFAULT_9_CATEGORIES) {
        await prisma.budgetCategory.upsert({
          where: { kode_kategori: cat.kode },
          update: { nama_kategori: cat.nama, ikon_kategori: cat.ikon },
          create: {
            kode_kategori: cat.kode,
            nama_kategori: cat.nama,
            ikon_kategori: cat.ikon,
            status_aktif: true,
          },
        });
      }
      dbCategories = await prisma.budgetCategory.findMany({
        where: { status_aktif: true },
      });
    }

    // Format Label Periode
    const monthName = MONTH_NAMES[month - 1] || "November";
    let periodeLabel = `${monthName} ${year}`;
    if (periode === "WEEKLY") {
      const w = weekNumber || 1;
      const startDay = (w - 1) * 7 + 1;
      const endDay = Math.min(w * 7, 30);
      periodeLabel = `Minggu ${w} (${startDay}–${endDay} ${monthName.slice(0, 3)} ${year})`;
    }

    // Cek apakah periode lampau tanpa data (< Oktober 2026)
    const isPastEmpty =
      year < 2026 || (year === 2026 && month < 10);
    const isFuturePeriod =
      year > 2026 || (year === 2026 && month > 11);

    // Cari budget di database
    const startRange = new Date(Date.UTC(year, month - 1, 1));
    const endRange = new Date(Date.UTC(year, month, 0, 23, 59, 59));

    const existingBudget = await prisma.userBudget.findFirst({
      where: {
        userId: user.id,
        periode_anggaran: periode,
        tanggal_mulai: { gte: startRange, lte: endRange },
      },
      include: {
        allocations: {
          include: { category: true },
        },
        insightsAndAlerts: true,
      },
    });

    if (existingBudget && existingBudget.allocations.length > 0) {
      // Data ditemukan di DB
      const categories: CategoryAllocationItem[] = existingBudget.allocations.map(
        (a) => ({
          id: a.id,
          categoryId: a.categoryId,
          kodeKategori: a.category.kode_kategori,
          namaKategori: a.category.nama_kategori,
          ikonKategori: a.category.ikon_kategori || "Tag",
          nominalAlokasi: a.nominal_alokasi,
          nominalTerpakai: a.nominal_terpakai,
          sisaKategori: Math.max(0, a.nominal_alokasi - a.nominal_terpakai),
          persentasePenggunaan:
            a.nominal_alokasi > 0
              ? Math.round((a.nominal_terpakai / a.nominal_alokasi) * 100)
              : 0,
          status: this.determineCategoryStatus(
            a.nominal_terpakai,
            a.nominal_alokasi
          ),
        })
      );

      // Hitung insight & alerts
      const sortedByExpense = [...categories].sort(
        (a, b) => b.nominalTerpakai - a.nominalTerpakai
      );
      const topCat = sortedByExpense[0] || {
        namaKategori: "Kebutuhan Pokok",
        nominalTerpakai: 0,
      };
      const topPercentage =
        existingBudget.total_terpakai > 0
          ? (topCat.nominalTerpakai / existingBudget.total_terpakai) * 100
          : 0;

      const overBudgetCat = categories.find(
        (c) => c.status === "Melebihi anggaran"
      );
      const nearLimitCat = categories.find(
        (c) => c.status === "Mendekati batas" || c.status === "Mencapai batas"
      );

      const overallStatus =
        existingBudget.total_terpakai > existingBudget.total_anggaran ||
        overBudgetCat
          ? "Melewati batas"
          : existingBudget.total_terpakai >=
            existingBudget.total_anggaran * 0.85
          ? "Hampir penuh"
          : "Terkendali";

      // Notifikasi
      const notifications: BudgetNotificationItem[] = [];
      for (const c of categories) {
        if (c.status === "Melebihi anggaran") {
          notifications.push({
            id: `notif-${c.id}-over`,
            type: "MELEBIHI ANGGARAN",
            categoryName: c.namaKategori,
            conditionText: `${c.namaKategori} melewati batas anggaran`,
            summaryText: `Terpakai Rp${c.nominalTerpakai.toLocaleString("id-ID")} dari batas Rp${c.nominalAlokasi.toLocaleString("id-ID")}`,
            percentage: c.persentasePenggunaan,
            amountUsed: c.nominalTerpakai,
            amountAllocated: c.nominalAlokasi,
            amountOver: c.nominalTerpakai - c.nominalAlokasi,
          });
        } else if (c.status === "Mencapai batas") {
          notifications.push({
            id: `notif-${c.id}-limit`,
            type: "MENCAPAI BATAS",
            categoryName: c.namaKategori,
            conditionText: `${c.namaKategori} telah mencapai 100% anggaran`,
            summaryText: `Terpakai pas Rp${c.nominalTerpakai.toLocaleString("id-ID")}`,
            percentage: 100,
            amountUsed: c.nominalTerpakai,
            amountAllocated: c.nominalAlokasi,
          });
        } else if (c.status === "Mendekati batas") {
          notifications.push({
            id: `notif-${c.id}-near`,
            type: "MENDEKATI BATAS",
            categoryName: c.namaKategori,
            conditionText: `${c.namaKategori} mendekati batas anggaran (${c.persentasePenggunaan}%)`,
            summaryText: `Terpakai Rp${c.nominalTerpakai.toLocaleString("id-ID")} dari Rp${c.nominalAlokasi.toLocaleString("id-ID")}`,
            percentage: c.persentasePenggunaan,
            amountUsed: c.nominalTerpakai,
            amountAllocated: c.nominalAlokasi,
          });
        }
      }

      const totalSisa = existingBudget.total_anggaran - existingBudget.total_terpakai;
      const persentaseSisa =
        existingBudget.total_anggaran > 0
          ? Math.max(0, Math.round((totalSisa / existingBudget.total_anggaran) * 100))
          : 0;
      const persentaseTerpakai =
        existingBudget.total_anggaran > 0
          ? Math.round(
              (existingBudget.total_terpakai / existingBudget.total_anggaran) * 100
            )
          : 0;

      return {
        budgetId: existingBudget.id,
        periode,
        periodeLabel,
        month,
        year,
        weekNumber,
        totalAnggaran: existingBudget.total_anggaran,
        totalTerpakai: existingBudget.total_terpakai,
        sisaAnggaran: Math.max(0, totalSisa),
        persentaseSisa,
        persentaseTerpakai,
        isOverBudget: existingBudget.total_terpakai > existingBudget.total_anggaran,
        categories,
        insight: {
          topCategoryName: topCat.namaKategori,
          topCategoryAmount: topCat.nominalTerpakai,
          topCategoryPercentage: parseFloat(topPercentage.toFixed(1)),
          headline: `Pengeluaran terbesar ada di ${topCat.namaKategori}`,
          description: `${topCat.namaKategori} mendominasi alokasi pengeluaran Anda pada periode aktif.`,
          alertTitle: overBudgetCat
            ? `Perlu perhatian: ${overBudgetCat.namaKategori}`
            : nearLimitCat
            ? `Mendekati batas: ${nearLimitCat.namaKategori}`
            : undefined,
          alertDescription: overBudgetCat
            ? `${overBudgetCat.namaKategori} melebihi batas alokasi sebesar Rp${(overBudgetCat.nominalTerpakai - overBudgetCat.nominalAlokasi).toLocaleString("id-ID")}.`
            : nearLimitCat
            ? `${nearLimitCat.namaKategori} telah mencapai ${nearLimitCat.persentasePenggunaan}% dari anggaran.`
            : undefined,
          categoriesUsedCount: categories.filter((c) => c.nominalTerpakai > 0).length,
          overallStatus,
        },
        notifications,
        hasData: true,
        isPastPeriod: isPastEmpty,
      };
    }

    // Jika belum ada di DB, buat data simulasi wireframe responsif:
    if (isPastEmpty) {
      // Periode lampau tanpa data
      return {
        budgetId: null,
        periode,
        periodeLabel,
        month,
        year,
        weekNumber,
        totalAnggaran: 0,
        totalTerpakai: 0,
        sisaAnggaran: 0,
        persentaseSisa: 0,
        persentaseTerpakai: 0,
        isOverBudget: false,
        categories: dbCategories.map((c) => ({
          id: `empty-${c.id}`,
          categoryId: c.id,
          kodeKategori: c.kode_kategori,
          namaKategori: c.nama_kategori,
          ikonKategori: c.ikon_kategori || "Tag",
          nominalAlokasi: 0,
          nominalTerpakai: 0,
          sisaKategori: 0,
          persentasePenggunaan: 0,
          status: "Dalam batas",
        })),
        insight: {
          topCategoryName: "-",
          topCategoryAmount: 0,
          topCategoryPercentage: 0,
          headline: "Data untuk periode ini belum tersedia",
          description: "Belum ada pencatatan anggaran atau transaksi pada periode yang dipilih.",
          categoriesUsedCount: 0,
          overallStatus: "Belum ada data",
        },
        notifications: [],
        hasData: false,
        isPastPeriod: true,
      };
    }

    // Baseline Default (Oktober / November / Masa Datang)
    // Sesuai Wireframe 12: Total Rp4.000.000, Terpakai Rp2.680.000
    const baselineAllocations = [
      { nama: "Kebutuhan Pokok", alokasi: 1000000, terpakai: isFuturePeriod ? 0 : 720000 },
      { nama: "Tagihan", alokasi: 600000, terpakai: isFuturePeriod ? 0 : 450000 },
      { nama: "Kesehatan", alokasi: 300000, terpakai: isFuturePeriod ? 0 : 150000 },
      { nama: "Perawatan Diri", alokasi: 250000, terpakai: isFuturePeriod ? 0 : 200000 },
      { nama: "Transportasi", alokasi: 400000, terpakai: isFuturePeriod ? 0 : 320000 },
      { nama: "Gaya Hidup & Hiburan", alokasi: 450000, terpakai: isFuturePeriod ? 0 : 300000 },
      { nama: "Kewajiban Finansial", alokasi: 500000, terpakai: isFuturePeriod ? 0 : 250000 },
      { nama: "Sosial & Keluarga", alokasi: 300000, terpakai: isFuturePeriod ? 0 : 180000 },
      { nama: "Lainnya", alokasi: 200000, terpakai: isFuturePeriod ? 0 : 110000 },
    ];

    const totalAnggaran = 4000000;
    const totalTerpakai = isFuturePeriod ? 0 : 2680000;
    const sisaAnggaran = totalAnggaran - totalTerpakai;
    const persentaseSisa = Math.round((sisaAnggaran / totalAnggaran) * 100);
    const persentaseTerpakai = Math.round((totalTerpakai / totalAnggaran) * 100);

    const categories: CategoryAllocationItem[] = baselineAllocations.map(
      (b, idx) => {
        const cat = dbCategories.find(
          (c) => c.nama_kategori.toLowerCase() === b.nama.toLowerCase()
        ) || {
          id: `cat-${idx}`,
          kode_kategori: b.nama.toUpperCase().replace(/\s+/g, "_"),
          nama_kategori: b.nama,
          ikon_kategori: "Tag",
        };

        const persentase =
          b.alokasi > 0 ? Math.round((b.terpakai / b.alokasi) * 100) : 0;

        return {
          id: `alloc-sim-${idx}`,
          categoryId: cat.id,
          kodeKategori: cat.kode_kategori,
          namaKategori: cat.nama_kategori,
          ikonKategori: cat.ikon_kategori || "Tag",
          nominalAlokasi: b.alokasi,
          nominalTerpakai: b.terpakai,
          sisaKategori: Math.max(0, b.alokasi - b.terpakai),
          persentasePenggunaan: persentase,
          status: this.determineCategoryStatus(b.terpakai, b.alokasi),
        };
      }
    );

    const notifications: BudgetNotificationItem[] = [];
    for (const c of categories) {
      if (c.status === "Mendekati batas") {
        notifications.push({
          id: `notif-${c.id}`,
          type: "MENDEKATI BATAS",
          categoryName: c.namaKategori,
          conditionText: `${c.namaKategori} mendekati batas anggaran (${c.persentasePenggunaan}%)`,
          summaryText: `Terpakai Rp${c.nominalTerpakai.toLocaleString("id-ID")} dari Rp${c.nominalAlokasi.toLocaleString("id-ID")}`,
          percentage: c.persentasePenggunaan,
          amountUsed: c.nominalTerpakai,
          amountAllocated: c.nominalAlokasi,
        });
      }
    }

    return {
      budgetId: "budget-sim-nov-2026",
      periode,
      periodeLabel,
      month,
      year,
      weekNumber,
      totalAnggaran,
      totalTerpakai,
      sisaAnggaran,
      persentaseSisa,
      persentaseTerpakai,
      isOverBudget: false,
      categories,
      insight: {
        topCategoryName: "Kebutuhan Pokok",
        topCategoryAmount: isFuturePeriod ? 0 : 720000,
        topCategoryPercentage: isFuturePeriod ? 0 : 26.9,
        headline: isFuturePeriod
          ? "Rencana Anggaran Tersusun"
          : "Pengeluaran terbesar ada di Kebutuhan Pokok",
        description: isFuturePeriod
          ? "Rencana batas anggaran telah disiapkan untuk periode mendatang."
          : "Kebutuhan Pokok merupakan pengeluaran terbesar Anda bulan ini dengan kontribusi 26,9%.",
        alertTitle: isFuturePeriod
          ? undefined
          : "Perlu perhatian: Transportasi & Perawatan Diri",
        alertDescription: isFuturePeriod
          ? undefined
          : "Transportasi dan Perawatan Diri telah mencapai 80% dari batas alokasi.",
        categoriesUsedCount: isFuturePeriod ? 0 : 9,
        overallStatus: isFuturePeriod ? "Terkendali" : "Hampir penuh",
      },
      notifications,
      hasData: true,
      isPastPeriod: false,
    };
  }

  /**
   * Menyimpan / memperbarui alokasi anggaran (Atur Budget Modal)
   */
  static async saveBudget(
    userId: string | undefined,
    input: SaveBudgetInput
  ): Promise<SmartBudgetData> {
    const user = await this.resolveUser(userId);

    const startRange = new Date(Date.UTC(input.year, input.month - 1, 1));
    const endRange = new Date(Date.UTC(input.year, input.month, 0, 23, 59, 59));

    await prisma.$transaction(async (tx) => {
      // 1. Upsert Budget Induk
      let budget = await tx.userBudget.findFirst({
        where: {
          userId: user.id,
          periode_anggaran: input.periode,
          tanggal_mulai: { gte: startRange, lte: endRange },
        },
      });

      if (!budget) {
        budget = await tx.userBudget.create({
          data: {
            userId: user.id,
            periode_anggaran: input.periode,
            total_anggaran: input.totalAnggaran,
            total_terpakai: 0,
            sisa_anggaran: input.totalAnggaran,
            tanggal_mulai: startRange,
            tanggal_selesai: endRange,
            status_aktif: true,
          },
        });
      } else {
        await tx.userBudget.update({
          where: { id: budget.id },
          data: {
            total_anggaran: input.totalAnggaran,
            sisa_anggaran: input.totalAnggaran - budget.total_terpakai,
            waktu_diperbarui: new Date(),
          },
        });
      }

      // 2. Upsert Category Allocations
      for (const item of input.allocations) {
        const existingAlloc = await tx.budgetCategoryAllocation.findFirst({
          where: {
            budgetId: budget.id,
            categoryId: item.categoryId,
          },
        });

        if (existingAlloc) {
          const sisa = item.nominalAlokasi - existingAlloc.nominal_terpakai;
          const persentase =
            item.nominalAlokasi > 0
              ? (existingAlloc.nominal_terpakai / item.nominalAlokasi) * 100
              : 0;

          await tx.budgetCategoryAllocation.update({
            where: { id: existingAlloc.id },
            data: {
              nominal_alokasi: item.nominalAlokasi,
              sisa_kategori: sisa,
              persentase_penggunaan: persentase,
              waktu_diperbarui: new Date(),
            },
          });
        } else {
          await tx.budgetCategoryAllocation.create({
            data: {
              budgetId: budget.id,
              userId: user.id,
              categoryId: item.categoryId,
              nominal_alokasi: item.nominalAlokasi,
              nominal_terpakai: 0,
              sisa_kategori: item.nominalAlokasi,
              persentase_penggunaan: 0,
            },
          });
        }
      }
    });

    return this.getSmartBudgetData(user.id, {
      periode: input.periode,
      year: input.year,
      month: input.month,
      weekNumber: input.weekNumber,
    });
  }
}
