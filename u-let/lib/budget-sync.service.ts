import type { Prisma } from "@prisma/client";
import { DEFAULT_BUDGET_CATEGORIES } from "@/db/seed-budget";

export function normalizeBudgetCategoryName(
  rawCategory: string | null | undefined,
  knownNames: string[]
): string {
  const trimmed = String(rawCategory || "").trim();
  if (!trimmed) return "Lainnya";
  const matched = knownNames.find(
    (name) => name.toLowerCase() === trimmed.toLowerCase()
  );
  return matched || "Lainnya";
}

export async function ensureBudgetCategoriesInTx(tx: Prisma.TransactionClient) {
  let categories = await tx.budgetCategory.findMany({
    orderBy: { nama_kategori: "asc" },
  });

  const existingCodes = new Set(categories.map((c) => c.kode_kategori));
  const missing = DEFAULT_BUDGET_CATEGORIES.filter(
    (c) => !existingCodes.has(c.kode_kategori)
  );

  if (missing.length > 0) {
    await tx.budgetCategory.createMany({
      data: missing.map((c) => ({
        kode_kategori: c.kode_kategori,
        nama_kategori: c.nama_kategori,
        ikon_kategori: c.ikon_kategori,
      })),
      skipDuplicates: true,
    });
    categories = await tx.budgetCategory.findMany({
      orderBy: { nama_kategori: "asc" },
    });
  }

  return categories;
}

export interface SyncExpenseToBudgetParams {
  userId: string;
  transactionRef: string;
  title: string;
  categoryName?: string | null;
  amount: number;
  occurredAt: Date;
  autoCategorized?: boolean;
}

/**
 * Sinkronkan transaksi keluar ke seluruh UserBudget aktif (Bulanan & Mingguan)
 * secara atomik: membuat BudgetExpenseRecord + update total_terpakai & alokasi kategori.
 */
export async function syncExpenseToActiveBudgetsInTx(
  tx: Prisma.TransactionClient,
  params: SyncExpenseToBudgetParams
) {
  const cleanAmount = Math.round(Number(params.amount) || 0);
  if (cleanAmount <= 0) return;

  const activeBudgets = await tx.userBudget.findMany({
    where: {
      userId: params.userId,
      status_aktif: true,
      tanggal_mulai: { lte: params.occurredAt },
      tanggal_selesai: { gte: params.occurredAt },
    },
    include: {
      allocations: { include: { category: true } },
    },
  });

  if (activeBudgets.length === 0) return;

  const categories = await ensureBudgetCategoriesInTx(tx);
  const knownNames = categories.map((c) => c.nama_kategori);
  const resolvedName = normalizeBudgetCategoryName(params.categoryName, knownNames);
  const targetCategory =
    categories.find((c) => c.nama_kategori === resolvedName) ||
    categories.find((c) => c.nama_kategori === "Lainnya") ||
    categories[0];

  if (!targetCategory) return;

  for (const budget of activeBudgets) {
    let alloc = budget.allocations.find(
      (a) => a.categoryId === targetCategory.id
    );

    if (!alloc) {
      const createdAlloc = await tx.budgetCategoryAllocation.create({
        data: {
          budgetId: budget.id,
          userId: params.userId,
          categoryId: targetCategory.id,
          nominal_alokasi: 0,
          nominal_terpakai: 0,
          sisa_kategori: 0,
          persentase_penggunaan: 0,
        },
        include: { category: true },
      });
      alloc = createdAlloc;
    }

    const nextSpent = Math.round(alloc.nominal_terpakai + cleanAmount);
    const nextRemaining = Math.round(alloc.nominal_alokasi - nextSpent);
    const nextPct =
      alloc.nominal_alokasi > 0
        ? Math.round((nextSpent / alloc.nominal_alokasi) * 100)
        : nextSpent > 0
        ? 100
        : 0;

    await Promise.all([
      tx.budgetCategoryAllocation.update({
        where: { id: alloc.id },
        data: {
          nominal_terpakai: nextSpent,
          sisa_kategori: nextRemaining,
          persentase_penggunaan: nextPct,
          waktu_diperbarui: params.occurredAt,
        },
      }),
      tx.userBudget.update({
        where: { id: budget.id },
        data: {
          total_terpakai: Math.round(budget.total_terpakai + cleanAmount),
          sisa_anggaran: Math.round(budget.sisa_anggaran - cleanAmount),
          waktu_diperbarui: params.occurredAt,
        },
      }),
      tx.budgetExpenseRecord.create({
        data: {
          budgetId: budget.id,
          allocationId: alloc.id,
          userId: params.userId,
          transaction_id: params.transactionRef,
          sumber_pencatatan: "AUTO_ULET_TRANSACTION",
          judul_pengeluaran: params.title,
          nominal_pengeluaran: cleanAmount,
          dikategorikan_otomatis: params.autoCategorized ?? true,
          status_transaksi: "SUCCESS",
          waktu_transaksi: params.occurredAt,
        },
      }),
    ]);

    if (alloc.nominal_alokasi > 0 && nextPct >= 80) {
      const isOver = nextPct > 100;
      await tx.budgetInsightAndAlert.create({
        data: {
          budgetId: budget.id,
          allocationId: alloc.id,
          userId: params.userId,
          ambang_batas_persen: isOver ? 100 : 80,
          notifikasi_aktif: true,
          jenis_insight: isOver ? "OVER_BUDGET_100" : "THRESHOLD_80_REACHED",
          pesan_insight: `${targetCategory.nama_kategori} mencapai ${nextPct}% setelah transaksi ${params.title}.`,
        },
      });
    }
  }
}
