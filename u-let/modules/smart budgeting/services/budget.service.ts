import bcrypt from "bcryptjs";
import { prisma } from "@/db/client";
import { DEFAULT_BUDGET_CATEGORIES } from "@/db/seed-budget";
import {
  BudgetCategoryStatus,
  BudgetHeaderUser,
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

function getCurrentJakartaYearMonth(): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = Number(parts.find((p) => p.type === "year")?.value || 2026);
  const month = Number(parts.find((p) => p.type === "month")?.value || 12);
  return { year, month };
}

function normalizeCategoryName(
  raw: string | null | undefined,
  knownCategories: string[]
): string {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "Lainnya";
  const matched = knownCategories.find(
    (k) => k.toLowerCase() === trimmed.toLowerCase()
  );
  return matched || "Lainnya";
}

export class BudgetService {
  /**
   * Mengambil atau memastikan user aktif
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
          nama: "Demo User",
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
   * Mengambil data ringkas profil user untuk Header Smart Budgeting
   */
  static async getHeaderUser(user: {
    id: string;
    nama: string | null;
    email: string | null;
    status_kyc: boolean;
  }): Promise<BudgetHeaderUser> {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: {
        nama_lengkap: true,
        url_foto_profil: true,
        status_kyc: true,
      },
    });

    return {
      id: user.id,
      nama: profile?.nama_lengkap || user.nama || "Pengguna U-LET",
      email: user.email,
      statusKyc: Boolean(user.status_kyc || profile?.status_kyc === "VERIFIED"),
      urlFotoProfil: profile?.url_foto_profil || null,
    };
  }

  /**
   * Memastikan master 9 kategori tersedia di DB
   */
  private static async ensureCategories() {
    let dbCategories = await prisma.budgetCategory.findMany({
      where: { status_aktif: true },
      orderBy: { createdAt: "asc" },
    });

    if (dbCategories.length < DEFAULT_BUDGET_CATEGORIES.length) {
      for (const cat of DEFAULT_BUDGET_CATEGORIES) {
        await prisma.budgetCategory.upsert({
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
      }
      dbCategories = await prisma.budgetCategory.findMany({
        where: { status_aktif: true },
      });
    }

    const order = DEFAULT_BUDGET_CATEGORIES.map((c) => c.kode_kategori);
    return [...dbCategories].sort(
      (a, b) => order.indexOf(a.kode_kategori) - order.indexOf(b.kode_kategori)
    );
  }

  /**
   * Agregasi real seluruh transaksi pengeluaran akun dalam rentang waktu periode tertentu
   * (QRIS, Transfer keluar, Pulsa, Paket Data, Split Bill dibayar, dan catatan BudgetExpenseRecord)
   */
  private static async aggregateRealCategorySpending(
    userId: string,
    startRange: Date,
    endRange: Date,
    knownCategoryNames: string[],
    categoryIdToName: Map<string, string>
  ): Promise<{
    spentByCategory: Map<string, number>;
    countByCategory: Map<string, number>;
    totalActivityCount: number;
  }> {
    const spentByCategory = new Map<string, number>();
    const countByCategory = new Map<string, number>();
    const seenTransactionRefs = new Set<string>();
    let totalActivityCount = 0;

    const addExpense = (
      categoryRaw: string | null | undefined,
      amount: number,
      refKeys?: string | Array<string | null | undefined> | null
    ) => {
      const cleanAmt = Math.round(Number(amount) || 0);
      if (cleanAmt <= 0) return;
      const keys = Array.isArray(refKeys)
        ? refKeys.filter((k): k is string => Boolean(k))
        : refKeys
        ? [refKeys]
        : [];
      if (keys.some((k) => seenTransactionRefs.has(k))) return;
      for (const k of keys) {
        seenTransactionRefs.add(k);
      }
      const catName = normalizeCategoryName(categoryRaw, knownCategoryNames);
      spentByCategory.set(catName, (spentByCategory.get(catName) || 0) + cleanAmt);
      countByCategory.set(catName, (countByCategory.get(catName) || 0) + 1);
      totalActivityCount += 1;
    };

    const [
      expenseRecords,
      qrisTxs,
      transferTxs,
      pulsaTxs,
      dataPackageTxs,
      gameTopupTxs,
      plnTxs,
      pdamTxs,
      treeDonations,
      withdrawTxs,
      topupTxs,
      splitBillPayments,
    ] = await Promise.all([
      prisma.budgetExpenseRecord.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        include: {
          allocation: {
            include: { category: true },
          },
        },
      }),
      prisma.qrisTransaction.findMany({
        where: {
          userId,
          status_settlement_snap: "SETTLED",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_transaksi_unik: true,
          kategori_transaksi: true,
          total_bayar_akhir: true,
        },
      }),
      prisma.transferTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_dibuat: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          kategori_transaksi: true,
          nominal_transfer: true,
        },
      }),
      prisma.pulsaTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          total_pembayaran: true,
        },
      }),
      prisma.dataPackageTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          total_pembayaran: true,
        },
      }),
      prisma.gameTopupTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          total_pembayaran: true,
        },
      }),
      prisma.plnTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          total_pembayaran: true,
        },
      }),
      prisma.pdamTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_transaksi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_transaksi: true,
          total_pembayaran: true,
        },
      }),
      prisma.treeDonation.findMany({
        where: {
          userId,
          status_pembayaran: "SUCCESS",
          waktu_donasi: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi_donasi: true,
          nominal_donasi: true,
        },
      }),
      prisma.withdrawTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_dicairkan: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_referensi: true,
          total_saldo_ditahan: true,
        },
      }),
      prisma.topupTransaction.findMany({
        where: {
          userId,
          status_transaksi: "SUCCESS",
          waktu_dibayar: { gte: startRange, lte: endRange },
        },
        select: {
          id: true,
          kode_transaksi_unik: true,
          total_pembayaran: true,
        },
      }),
      prisma.splitBillPayment.findMany({
        where: {
          payerUserId: userId,
          status_transaksi: "SUCCESS",
          waktu_bayar: { gte: startRange, lte: endRange },
        },
        include: {
          splitBill: {
            select: { kategori_transaksi: true },
          },
        },
      }),
    ]);

    // 1. Proses source transactions aktual terlebih dahulu (mendaftarkan semua refKey unik)
    for (const q of qrisTxs) {
      addExpense(q.kategori_transaksi, q.total_bayar_akhir, [
        q.kode_transaksi_unik,
        q.id,
      ]);
    }
    for (const t of transferTxs) {
      addExpense(t.kategori_transaksi, t.nominal_transfer, [
        t.kode_referensi_transaksi,
        t.id,
      ]);
    }
    for (const p of pulsaTxs) {
      addExpense("Tagihan", p.total_pembayaran, [
        p.kode_referensi_transaksi,
        p.id,
      ]);
    }
    for (const d of dataPackageTxs) {
      addExpense("Tagihan", d.total_pembayaran, [
        d.kode_referensi_transaksi,
        d.id,
      ]);
    }
    for (const g of gameTopupTxs) {
      addExpense("Gaya Hidup & Hiburan", g.total_pembayaran, [
        g.kode_referensi_transaksi,
        g.id,
      ]);
    }
    for (const pln of plnTxs) {
      addExpense("Tagihan", pln.total_pembayaran, [
        pln.kode_referensi_transaksi,
        pln.id,
      ]);
    }
    for (const pdam of pdamTxs) {
      addExpense("Tagihan", pdam.total_pembayaran, [
        pdam.kode_referensi_transaksi,
        pdam.id,
      ]);
    }
    for (const donation of treeDonations) {
      addExpense("Sosial & Keluarga", donation.nominal_donasi, [
        donation.kode_referensi_donasi,
        donation.id,
      ]);
    }
    for (const wd of withdrawTxs) {
      addExpense("Lainnya", wd.total_saldo_ditahan, [
        wd.kode_referensi,
        wd.id,
      ]);
    }
    for (const topup of topupTxs) {
      addExpense("Lainnya", topup.total_pembayaran, [
        topup.kode_transaksi_unik,
        topup.id,
      ]);
    }
    for (const s of splitBillPayments) {
      addExpense(
        s.splitBill?.kategori_transaksi || "Sosial & Keluarga",
        s.nominal_bayar,
        [s.nomor_referensi, s.id]
      );
    }

    // 2. Tambahkan BudgetExpenseRecord manual atau transaksi lama yang belum ter-cover oleh source tables
    for (const e of expenseRecords) {
      const catName =
        e.allocation?.category?.nama_kategori ||
        (e.allocation?.categoryId
          ? categoryIdToName.get(e.allocation.categoryId)
          : undefined) ||
        "Lainnya";
      addExpense(catName, e.nominal_pengeluaran, e.transaction_id || e.id);
    }

    return { spentByCategory, countByCategory, totalActivityCount };
  }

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

  private static buildNotifications(
    categories: CategoryAllocationItem[]
  ): BudgetNotificationItem[] {
    const notifications: BudgetNotificationItem[] = [];
    for (const c of categories) {
      if (c.nominalAlokasi <= 0) continue;
      if (c.status === "Melebihi anggaran") {
        notifications.push({
          id: `notif-${c.id}-over`,
          type: "MELEBIHI ANGGARAN",
          categoryName: c.namaKategori,
          conditionText: `${c.namaKategori} melebihi batas anggaran`,
          summaryText: `Terpakai Rp${c.nominalTerpakai.toLocaleString(
            "id-ID"
          )} dari batas Rp${c.nominalAlokasi.toLocaleString("id-ID")}`,
          percentage: c.persentasePenggunaan,
          amountUsed: c.nominalTerpakai,
          amountAllocated: c.nominalAlokasi,
          amountOver: Math.max(0, c.nominalTerpakai - c.nominalAlokasi),
        });
      } else if (c.status === "Mencapai batas") {
        notifications.push({
          id: `notif-${c.id}-limit`,
          type: "MENCAPAI BATAS",
          categoryName: c.namaKategori,
          conditionText: `${c.namaKategori} mencapai batas anggaran (100%)`,
          summaryText: `Terpakai pas Rp${c.nominalTerpakai.toLocaleString(
            "id-ID"
          )}`,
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
          summaryText: `Terpakai Rp${c.nominalTerpakai.toLocaleString(
            "id-ID"
          )} dari Rp${c.nominalAlokasi.toLocaleString("id-ID")}`,
          percentage: c.persentasePenggunaan,
          amountUsed: c.nominalTerpakai,
          amountAllocated: c.nominalAlokasi,
        });
      }
    }
    return notifications;
  }

  private static buildInsight(
    categories: CategoryAllocationItem[],
    totalAnggaran: number,
    totalTerpakai: number,
    periodeLabel: string
  ): SmartInsightData {
    if (totalTerpakai === 0 && totalAnggaran === 0) {
      return {
        topCategoryName: "-",
        topCategoryAmount: 0,
        topCategoryPercentage: 0,
        headline: "Data untuk periode ini belum tersedia",
        description: `Belum ada aktivitas transaksi maupun anggaran yang diatur pada periode ${periodeLabel}. Semua angka masih Rp0 sampai transaksi dilakukan atau anggaran ditetapkan.`,
        categoriesUsedCount: 0,
        overallStatus: "Belum ada data",
      };
    }

    if (totalTerpakai === 0 && totalAnggaran > 0) {
      return {
        topCategoryName: "-",
        topCategoryAmount: 0,
        topCategoryPercentage: 0,
        headline: "Rencana Anggaran Tersusun",
        description: `Belum ada aktivitas transaksi pengeluaran tercatat pada periode ${periodeLabel}. Transaksi U-LET yang Anda lakukan akan otomatis masuk ke kategori terkait.`,
        categoriesUsedCount: 0,
        overallStatus: "Terkendali",
      };
    }

    const sortedByExpense = [...categories].sort(
      (a, b) => b.nominalTerpakai - a.nominalTerpakai
    );
    const topCat = sortedByExpense[0];
    const topPercentage =
      totalTerpakai > 0 ? (topCat.nominalTerpakai / totalTerpakai) * 100 : 0;

    if (totalAnggaran === 0 && totalTerpakai > 0) {
      return {
        topCategoryName: topCat.namaKategori,
        topCategoryAmount: topCat.nominalTerpakai,
        topCategoryPercentage: parseFloat(topPercentage.toFixed(1)),
        headline: `Pengeluaran terbesar ada di ${topCat.namaKategori}`,
        description: `${topCat.namaKategori} menyumbang ${topPercentage
          .toFixed(1)
          .replace(".", ",")}% dari pengeluaran Anda (${periodeLabel}). Anggaran periode ini belum diatur (Rp0).`,
        alertTitle: "Anggaran belum diatur",
        alertDescription:
          "Klik tombol Atur Budget di bagian bawah untuk menentukan batas alokasi setiap kategori.",
        categoriesUsedCount: categories.filter((c) => c.nominalTerpakai > 0)
          .length,
        overallStatus: "Belum ada data",
      };
    }

    const overBudgetCats = categories.filter(
      (c) => c.status === "Melebihi anggaran"
    );
    const nearLimitCats = categories.filter(
      (c) => c.status === "Mendekati batas" || c.status === "Mencapai batas"
    );

    const overallStatus =
      totalTerpakai > totalAnggaran || overBudgetCats.length > 0
        ? "Melewati batas"
        : totalTerpakai >= totalAnggaran * 0.65 || nearLimitCats.length > 0
        ? "Hampir penuh"
        : "Terkendali";

    let alertTitle: string | undefined;
    let alertDescription: string | undefined;

    if (overBudgetCats.length > 0) {
      const first = overBudgetCats[0];
      alertTitle = `Perlu perhatian: ${first.namaKategori}`;
      alertDescription = `${
        first.namaKategori
      } melebihi batas alokasi sebesar Rp${(
        first.nominalTerpakai - first.nominalAlokasi
      ).toLocaleString("id-ID")}${
        nearLimitCats.length > 0
          ? `, dan ${nearLimitCats[0].namaKategori} sudah mencapai ${nearLimitCats[0].persentasePenggunaan}%.`
          : "."
      }`;
    } else if (nearLimitCats.length > 0) {
      const first = nearLimitCats[0];
      alertTitle = `Mendekati batas: ${first.namaKategori}`;
      alertDescription = `${first.namaKategori} telah mencapai ${first.persentasePenggunaan}% dari batas alokasi.`;
    }

    return {
      topCategoryName: topCat.namaKategori,
      topCategoryAmount: topCat.nominalTerpakai,
      topCategoryPercentage: parseFloat(topPercentage.toFixed(1)),
      headline: `Pengeluaran terbesar ada di ${topCat.namaKategori}`,
      description: `${topCat.namaKategori} mendominasi pengeluaran Anda sebesar ${topPercentage
        .toFixed(1)
        .replace(".", ",")}% dari total terpakai.`,
      alertTitle,
      alertDescription,
      categoriesUsedCount: categories.filter((c) => c.nominalTerpakai > 0)
        .length,
      overallStatus,
    };
  }

  /**
   * Mengambil data lengkap Smart Budgeting murni berbasis aktivitas transaksi akun dan anggaran tersimpan
   */
  static async getSmartBudgetData(
    userId?: string,
    query?: QueryBudgetInput
  ): Promise<SmartBudgetData> {
    const user = await this.resolveUser(userId);
    const headerUser = await this.getHeaderUser(user);
    const dbCategories = await this.ensureCategories();
    const knownCategoryNames = dbCategories.map((c) => c.nama_kategori);
    const categoryIdToName = new Map(
      dbCategories.map((c) => [c.id, c.nama_kategori])
    );

    const currentJakarta = getCurrentJakartaYearMonth();
    const year = query?.year || currentJakarta.year;
    const month = query?.month || currentJakarta.month;
    const periode = query?.periode || "MONTHLY";
    const weekNumber = query?.weekNumber;

    const monthName = MONTH_NAMES[month - 1] || "Desember";
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    let periodeLabel = `${monthName} ${year}`;
    if (periode === "WEEKLY") {
      const w = weekNumber || 1;
      const startDay = (w - 1) * 7 + 1;
      const endDay = Math.min(w * 7, daysInMonth);
      periodeLabel = `Minggu ${w} (${startDay}–${endDay} ${monthName.slice(
        0,
        3
      )} ${year})`;
    }

    const startRange =
      periode === "WEEKLY"
        ? new Date(
            Date.UTC(year, month - 1, ((weekNumber || 1) - 1) * 7 + 1, 0, 0, 0) -
              7 * 3600 * 1000
          )
        : new Date(Date.UTC(year, month - 1, 1, 0, 0, 0) - 7 * 3600 * 1000);

    const endRange =
      periode === "WEEKLY"
        ? new Date(
            Date.UTC(
              year,
              month - 1,
              Math.min((weekNumber || 1) * 7, daysInMonth),
              23,
              59,
              59,
              999
            ) -
              7 * 3600 * 1000
          )
        : new Date(
            Date.UTC(year, month - 1, daysInMonth, 23, 59, 59, 999) -
              7 * 3600 * 1000
          );

    const [existingBudget, realActivity] = await Promise.all([
      prisma.userBudget.findFirst({
        where: {
          userId: user.id,
          periode_anggaran: periode,
          tanggal_mulai: { gte: startRange, lte: endRange },
        },
        include: {
          allocations: { include: { category: true } },
        },
      }),
      this.aggregateRealCategorySpending(
        user.id,
        startRange,
        endRange,
        knownCategoryNames,
        categoryIdToName
      ),
    ]);

    const allocationMap = new Map<string, { id: string; alokasi: number }>();
    if (existingBudget) {
      for (const a of existingBudget.allocations) {
        allocationMap.set(a.categoryId, {
          id: a.id,
          alokasi: Math.round(a.nominal_alokasi),
        });
      }
    }

    const categories: CategoryAllocationItem[] = dbCategories.map((cat) => {
      const alloc = allocationMap.get(cat.id);
      const nominalAlokasi = alloc?.alokasi || 0;
      const nominalTerpakai =
        realActivity.spentByCategory.get(cat.nama_kategori) || 0;
      const count = realActivity.countByCategory.get(cat.nama_kategori) || 0;
      const persentase =
        nominalAlokasi > 0
          ? Math.round((nominalTerpakai / nominalAlokasi) * 100)
          : 0;

      return {
        id: alloc?.id || `cat-${year}-${month}-${cat.id}`,
        categoryId: cat.id,
        kodeKategori: cat.kode_kategori,
        namaKategori: cat.nama_kategori,
        ikonKategori: cat.ikon_kategori || "MoreHorizontal",
        nominalAlokasi,
        nominalTerpakai,
        sisaKategori: Math.max(0, nominalAlokasi - nominalTerpakai),
        persentasePenggunaan: persentase,
        status: this.determineCategoryStatus(nominalTerpakai, nominalAlokasi),
        qrisExpenseCount: count,
      };
    });

    const totalAnggaran = existingBudget
      ? Math.round(existingBudget.total_anggaran)
      : 0;
    const totalTerpakai = categories.reduce(
      (sum, c) => sum + c.nominalTerpakai,
      0
    );
    const sisaAnggaran = Math.max(0, totalAnggaran - totalTerpakai);
    const persentaseTerpakai =
      totalAnggaran > 0 ? Math.round((totalTerpakai / totalAnggaran) * 100) : 0;
    const persentaseSisa =
      totalAnggaran > 0 ? Math.max(0, 100 - persentaseTerpakai) : 0;

    const hasAnyActivityOrBudget = Boolean(existingBudget) || totalTerpakai > 0;

    return {
      user: headerUser,
      budgetId: existingBudget?.id || null,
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
      isOverBudget: totalAnggaran > 0 && totalTerpakai > totalAnggaran,
      categories,
      insight: this.buildInsight(
        categories,
        totalAnggaran,
        totalTerpakai,
        periodeLabel
      ),
      notifications: this.buildNotifications(categories),
      hasData: hasAnyActivityOrBudget,
      isPastPeriod: !hasAnyActivityOrBudget,
      isSimulatedData: false,
    };
  }

  /**
   * Menyimpan / memperbarui alokasi anggaran (Atur Budget Modal) dengan perhitungan realisasi aktual
   */
  static async saveBudget(
    userId: string | undefined,
    input: SaveBudgetInput
  ): Promise<SmartBudgetData> {
    const user = await this.resolveUser(userId || input.userId);
    const dbCategories = await this.ensureCategories();
    const knownCategoryNames = dbCategories.map((c) => c.nama_kategori);
    const categoryIdToName = new Map(
      dbCategories.map((c) => [c.id, c.nama_kategori])
    );

    const daysInMonth = new Date(
      Date.UTC(input.year, input.month, 0)
    ).getUTCDate();

    const startRange =
      input.periode === "WEEKLY"
        ? new Date(
            Date.UTC(
              input.year,
              input.month - 1,
              ((input.weekNumber || 1) - 1) * 7 + 1,
              0,
              0,
              0
            )
          )
        : new Date(Date.UTC(input.year, input.month - 1, 1, 0, 0, 0));

    const endRange =
      input.periode === "WEEKLY"
        ? new Date(
            Date.UTC(
              input.year,
              input.month - 1,
              Math.min((input.weekNumber || 1) * 7, daysInMonth),
              23,
              59,
              59
            )
          )
        : new Date(
            Date.UTC(input.year, input.month - 1, daysInMonth, 23, 59, 59)
          );

    const realActivity = await this.aggregateRealCategorySpending(
      user.id,
      new Date(startRange.getTime() - 7 * 3600 * 1000),
      new Date(endRange.getTime() - 7 * 3600 * 1000),
      knownCategoryNames,
      categoryIdToName
    );

    const actualTotalSpent = Array.from(
      realActivity.spentByCategory.values()
    ).reduce((sum, val) => sum + val, 0);

    await prisma.$transaction(
      async (tx) => {
        let budget = await tx.userBudget.findFirst({
          where: {
            userId: user.id,
            periode_anggaran: input.periode,
            tanggal_mulai: {
              gte: new Date(startRange.getTime() - 8 * 3600 * 1000),
              lte: endRange,
            },
          },
        });

        const now = new Date();

        if (!budget) {
          budget = await tx.userBudget.create({
            data: {
              userId: user.id,
              periode_anggaran: input.periode,
              total_anggaran: input.totalAnggaran,
              total_terpakai: actualTotalSpent,
              sisa_anggaran: input.totalAnggaran - actualTotalSpent,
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
              total_terpakai: actualTotalSpent,
              sisa_anggaran: input.totalAnggaran - actualTotalSpent,
              waktu_diperbarui: now,
            },
          });
        }

        const existingAllocations = await tx.budgetCategoryAllocation.findMany({
          where: { budgetId: budget.id },
        });
        const existingByCategoryId = new Map(
          existingAllocations.map((a) => [a.categoryId, a])
        );

        const updateOps: Array<Promise<unknown>> = [];
        const toCreate: Array<{
          budgetId: string;
          userId: string;
          categoryId: string;
          nominal_alokasi: number;
          nominal_terpakai: number;
          sisa_kategori: number;
          persentase_penggunaan: number;
        }> = [];

        for (const item of input.allocations) {
          const realSpent =
            realActivity.spentByCategory.get(item.namaKategori) || 0;
          const sisa = item.nominalAlokasi - realSpent;
          const persentase =
            item.nominalAlokasi > 0
              ? (realSpent / item.nominalAlokasi) * 100
              : 0;

          const existingAlloc = existingByCategoryId.get(item.categoryId);
          if (existingAlloc) {
            updateOps.push(
              tx.budgetCategoryAllocation.update({
                where: { id: existingAlloc.id },
                data: {
                  nominal_alokasi: item.nominalAlokasi,
                  nominal_terpakai: realSpent,
                  sisa_kategori: sisa,
                  persentase_penggunaan: persentase,
                  waktu_diperbarui: now,
                },
              })
            );
          } else {
            toCreate.push({
              budgetId: budget.id,
              userId: user.id,
              categoryId: item.categoryId,
              nominal_alokasi: item.nominalAlokasi,
              nominal_terpakai: realSpent,
              sisa_kategori: sisa,
              persentase_penggunaan: persentase,
            });
          }
        }

        if (updateOps.length > 0) {
          await Promise.all(updateOps);
        }
        if (toCreate.length > 0) {
          await tx.budgetCategoryAllocation.createMany({ data: toCreate });
        }
      },
      { maxWait: 10000, timeout: 30000 }
    );

    return this.getSmartBudgetData(user.id, {
      periode: input.periode,
      year: input.year,
      month: input.month,
      weekNumber: input.weekNumber,
    });
  }
}
