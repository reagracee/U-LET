import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensureDonasiCatalogSeeded } from "@/db/seed-donasi-pohon";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  syncUserAggregatedBalance,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import {
  checkoutMicroDonationSchema,
  checkPendingDonationSchema,
  executeDirectDonationSchema,
} from "../schemas/donasi.schema";
import {
  DonasiBootstrapData,
  DonasiDistributionStatus,
  DonasiExecutionResult,
  DonasiFundingSource,
  DonasiHistoryRecord,
  DonasiPaymentStatus,
  DonasiProgramItem,
} from "../types";

type DonationWithProgram = Prisma.TreeDonationGetPayload<{
  include: {
    program: {
      include: { partner: true };
    };
  };
}>;

function generateDonationReference(): string {
  const datePart = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `DPN-${datePart}-${suffix}`;
}

function serializeProgram(
  row: Prisma.TreeDonationProgramGetPayload<{ include: { partner: true } }>
): DonasiProgramItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.nama_program,
    tag: row.tag_program,
    partnerId: row.partnerId,
    partnerName: row.partner.nama_mitra,
    location: row.lokasi_program,
    focus: row.fokus_program,
    community: row.jenis_kontribusi,
    description: row.deskripsi_program,
    equivalentPerTree: Math.round(row.nilai_ekuivalen_per_pohon),
    totalCollected: Math.round(row.total_dana_terkumpul),
    totalTreesFunded: row.total_pohon_terdanai,
  };
}

function serializeHistoryItem(row: DonationWithProgram): DonasiHistoryRecord {
  return {
    id: row.id,
    referenceCode: row.kode_referensi_donasi,
    programId: row.programId,
    programSlug: row.program.slug,
    programName: row.program.nama_program,
    partnerName: row.program.partner.nama_mitra,
    amount: Math.round(row.nominal_donasi),
    adminFee: Math.round(row.biaya_admin),
    sourceId: row.source_id,
    sourceName: row.source_name,
    donationType:
      row.jenis_donasi === "CHECKOUT_DONATION"
        ? "CHECKOUT_DONATION"
        : "DIRECT_DONATION",
    paymentStatus: row.status_pembayaran as DonasiPaymentStatus,
    distributionStatus:
      (row.status_penyaluran as DonasiDistributionStatus) ?? null,
    createdAt: row.waktu_donasi.toISOString(),
    completedAt: row.waktu_selesai ? row.waktu_selesai.toISOString() : null,
  };
}

function summarizeHistory(history: DonasiHistoryRecord[]) {
  const successes = history.filter((item) => item.paymentStatus === "SUCCESS");
  const totalAccumulated = successes.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const distributedCount = successes.filter(
    (item) => item.distributionStatus === "DISTRIBUTED"
  ).length;
  return {
    totalAccumulated,
    successCount: successes.length,
    distributedCount,
  };
}

async function mapFundingSources(userId?: string): Promise<{
  user: Awaited<ReturnType<typeof getUnifiedFundingSources>>["user"];
  isDemo: boolean;
  sources: DonasiFundingSource[];
}> {
  const unified = await getUnifiedFundingSources(userId);
  const sources: DonasiFundingSource[] = [
    {
      id: "ulet",
      name: "U-LET",
      accountNumber: "Dompet U-LET",
      type: "INTERNAL",
      balance: Math.round(unified.internalWallet.saldo_aktif),
    },
    ...unified.connections.map((conn) => ({
      id: conn.id,
      name: conn.name,
      accountNumber: conn.account,
      type: (conn.kind === "Bank" ? "BANK" : "EWALLET") as "BANK" | "EWALLET",
      balance: Math.round(conn.balance),
    })),
  ];

  return {
    user: unified.user,
    isDemo: unified.isDemo,
    sources,
  };
}

async function fetchUserHistory(userId: string): Promise<DonasiHistoryRecord[]> {
  const rows = await prisma.treeDonation.findMany({
    where: { userId },
    include: {
      program: {
        include: { partner: true },
      },
    },
    orderBy: { waktu_donasi: "desc" },
  });
  return rows.map(serializeHistoryItem);
}

export class DonasiService {
  static async getBootstrapData(userId?: string): Promise<DonasiBootstrapData> {
    await ensureDonasiCatalogSeeded();
    const { user, isDemo, sources } = await mapFundingSources(userId);

    const [userProfile, programs, history] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { nama_lengkap: true },
      }),
      prisma.treeDonationProgram.findMany({
        where: {
          status_aktif: true,
          partner: { status_mitra: "ACTIVE" },
        },
        include: { partner: true },
        orderBy: { urutan_tampil: "asc" },
      }),
      fetchUserHistory(user.id),
    ]);

    return {
      user: {
        id: user.id,
        fullName: userProfile?.nama_lengkap || user.nama || "Pengguna U-LET",
        isDemo,
      },
      programs: programs.map(serializeProgram),
      sources,
      history,
      summary: summarizeHistory(history),
    };
  }

  static async executeDonation(
    input: unknown,
    userId?: string
  ): Promise<DonasiExecutionResult> {
    await ensureDonasiCatalogSeeded();
    const validated = executeDirectDonationSchema.parse(input);
    const { user, isDemo, sources } = await mapFundingSources(userId);

    // 1. Verifikasi PIN Keamanan (bcrypt + demo pin fallback)
    let isPinValid = false;
    if (user.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    if (!isPinValid && isDemo && validated.pin === "123456") {
      isPinValid = true;
    }
    if (!isPinValid) {
      throw new Error("PIN tidak sesuai. Silakan coba kembali.");
    }

    // 2. Validasi Program Tujuan Donasi & Mitra Aktif
    const program = await prisma.treeDonationProgram.findFirst({
      where: {
        OR: [{ id: validated.programId }, { slug: validated.programId }],
        status_aktif: true,
        partner: { status_mitra: "ACTIVE" },
      },
      include: { partner: true },
    });
    if (!program) {
      throw new Error("Program donasi yang dipilih tidak tersedia atau tidak aktif.");
    }

    // 3. Validasi Sumber Dana & Kecukupan Saldo (Single Funding Source)
    const selectedSource = sources.find(
      (src) => src.id.toLowerCase() === validated.sourceId.toLowerCase()
    );
    if (!selectedSource) {
      throw new Error("Sumber dana terpilih belum tertaut di akun Anda.");
    }
    if (selectedSource.balance < validated.amount) {
      throw new Error("Saldo pada sumber dana terpilih belum mencukupi.");
    }

    const referenceCode = generateDonationReference();
    const now = new Date();

    // 4A. Simulasi Gagal (tanpa memotong saldo)
    if (validated.simulateFailed) {
      const createdFailed = await prisma.treeDonation.create({
        data: {
          userId: user.id,
          programId: program.id,
          kode_referensi_donasi: referenceCode,
          jenis_donasi: "DIRECT_DONATION",
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nominal_donasi: validated.amount,
          biaya_admin: 0,
          persetujuan_opt_in_manual: true,
          terverifikasi_pin: true,
          status_pembayaran: "FAILED",
          status_penyaluran: null,
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
          waktu_donasi: now,
          waktu_selesai: now,
        },
        include: {
          program: { include: { partner: true } },
        },
      });

      const history = await fetchUserHistory(user.id);
      return {
        donation: serializeHistoryItem(createdFailed),
        paymentStatus: "FAILED",
        distributionStatus: null,
        updatedSources: sources,
        history,
        summary: summarizeHistory(history),
      };
    }

    // 4B. Simulasi Pending (BR-04: belum memotong saldo hingga konfirmasi final)
    if (validated.simulatePending) {
      const createdPending = await prisma.treeDonation.create({
        data: {
          userId: user.id,
          programId: program.id,
          kode_referensi_donasi: referenceCode,
          jenis_donasi: "DIRECT_DONATION",
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nominal_donasi: validated.amount,
          biaya_admin: 0,
          persetujuan_opt_in_manual: true,
          terverifikasi_pin: true,
          status_pembayaran: "PENDING",
          status_penyaluran: null,
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
          waktu_donasi: now,
        },
        include: {
          program: { include: { partner: true } },
        },
      });

      const history = await fetchUserHistory(user.id);
      return {
        donation: serializeHistoryItem(createdPending),
        paymentStatus: "PENDING",
        distributionStatus: null,
        updatedSources: sources,
        history,
        summary: summarizeHistory(history),
      };
    }

    // 4C. Donasi Langsung Berhasil (Debit atomik + Dashboard + Smart Budgeting Sosial & Keluarga)
    const createdSuccess = await prisma.$transaction(
      async (tx) => {
        await debitFundingSourceInTx(
          tx,
          user.id,
          selectedSource.id,
          selectedSource.name,
          validated.amount,
          now
        );

        const equivalentTrees = Math.max(
          0,
          Math.floor(
            validated.amount / Math.max(1, program.nilai_ekuivalen_per_pohon)
          )
        );
        await tx.treeDonationProgram.update({
          where: { id: program.id },
          data: {
            total_dana_terkumpul: { increment: validated.amount },
            total_pohon_terdanai: { increment: equivalentTrees },
          },
        });

        const donation = await tx.treeDonation.create({
          data: {
            userId: user.id,
            programId: program.id,
            kode_referensi_donasi: referenceCode,
            jenis_donasi: "DIRECT_DONATION",
            source_id: selectedSource.id,
            source_name: selectedSource.name,
            nominal_donasi: validated.amount,
            biaya_admin: 0,
            persetujuan_opt_in_manual: true,
            terverifikasi_pin: true,
            status_pembayaran: "SUCCESS",
            status_penyaluran: "WAITING_DISTRIBUTION",
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            jumlah_pengecekan_pending: 0,
            waktu_donasi: now,
            waktu_selesai: now,
          },
          include: {
            program: { include: { partner: true } },
          },
        });

        const title = `Donasi Pohon · ${program.nama_program}`;
        await tx.dashboardRecentActivity.create({
          data: {
            userId: user.id,
            jenis_transaksi: "DONASI",
            metode_atau_tujuan: title,
            nominal: validated.amount,
            arah_arus_dana: "OUT",
            transaction_id: referenceCode,
          },
        });

        await syncExpenseToActiveBudgetsInTx(tx, {
          userId: user.id,
          transactionRef: referenceCode,
          title,
          categoryName: "Sosial & Keluarga",
          amount: validated.amount,
          occurredAt: now,
          autoCategorized: true,
        });

        return donation;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    const { sources: updatedSources } = await mapFundingSources(user.id);
    const history = await fetchUserHistory(user.id);

    return {
      donation: serializeHistoryItem(createdSuccess),
      paymentStatus: "SUCCESS",
      distributionStatus: "WAITING_DISTRIBUTION",
      updatedSources,
      history,
      summary: summarizeHistory(history),
    };
  }

  static async refreshPendingStatus(
    input: unknown,
    userId?: string
  ): Promise<DonasiExecutionResult> {
    const validated = checkPendingDonationSchema.parse(input);
    const { user, sources } = await mapFundingSources(userId);

    const existing = await prisma.treeDonation.findUnique({
      where: { kode_referensi_donasi: validated.referenceCode },
      include: {
        program: { include: { partner: true } },
      },
    });
    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi donasi pohon tidak ditemukan.");
    }

    // Idempotency guard: if already finalized, do not debit again
    if (existing.status_pembayaran !== "PENDING") {
      const history = await fetchUserHistory(user.id);
      const paymentStatus = existing.status_pembayaran as DonasiPaymentStatus;
      const distributionStatus =
        (existing.status_penyaluran as DonasiDistributionStatus) ?? null;
      return {
        donation: serializeHistoryItem(existing),
        paymentStatus,
        distributionStatus,
        updatedSources: sources,
        history,
        summary: summarizeHistory(history),
      };
    }

    const now = new Date();
    const selectedSource = sources.find(
      (src) => src.id.toLowerCase() === existing.source_id.toLowerCase()
    );

    if (!selectedSource || selectedSource.balance < existing.nominal_donasi) {
      const failedRow = await prisma.treeDonation.update({
        where: { id: existing.id },
        data: {
          status_pembayaran: "FAILED",
          status_penyaluran: null,
          jumlah_pengecekan_pending: { increment: 1 },
          waktu_selesai: now,
        },
        include: {
          program: { include: { partner: true } },
        },
      });
      const history = await fetchUserHistory(user.id);
      return {
        donation: serializeHistoryItem(failedRow),
        paymentStatus: "FAILED",
        distributionStatus: null,
        updatedSources: sources,
        history,
        summary: summarizeHistory(history),
      };
    }

    const settledRow = await prisma.$transaction(
      async (tx) => {
        const fresh = await tx.treeDonation.findUnique({
          where: { id: existing.id },
          include: { program: { include: { partner: true } } },
        });
        if (!fresh || fresh.status_pembayaran !== "PENDING") {
          return fresh;
        }

        await debitFundingSourceInTx(
          tx,
          user.id,
          selectedSource.id,
          selectedSource.name,
          fresh.nominal_donasi,
          now
        );

        const equivalentTrees = Math.max(
          0,
          Math.floor(
            fresh.nominal_donasi /
              Math.max(1, fresh.program.nilai_ekuivalen_per_pohon)
          )
        );
        await tx.treeDonationProgram.update({
          where: { id: fresh.programId },
          data: {
            total_dana_terkumpul: { increment: fresh.nominal_donasi },
            total_pohon_terdanai: { increment: equivalentTrees },
          },
        });

        const updated = await tx.treeDonation.update({
          where: { id: fresh.id },
          data: {
            status_pembayaran: "SUCCESS",
            status_penyaluran: "WAITING_DISTRIBUTION",
            jumlah_pengecekan_pending: { increment: 1 },
            waktu_selesai: now,
          },
          include: {
            program: { include: { partner: true } },
          },
        });

        const title = `Donasi Pohon · ${fresh.program.nama_program}`;
        await tx.dashboardRecentActivity.create({
          data: {
            userId: user.id,
            jenis_transaksi: "DONASI",
            metode_atau_tujuan: title,
            nominal: fresh.nominal_donasi,
            arah_arus_dana: "OUT",
            transaction_id: fresh.kode_referensi_donasi,
          },
        });

        await syncExpenseToActiveBudgetsInTx(tx, {
          userId: user.id,
          transactionRef: fresh.kode_referensi_donasi,
          title,
          categoryName: "Sosial & Keluarga",
          amount: fresh.nominal_donasi,
          occurredAt: now,
          autoCategorized: true,
        });

        return updated;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await syncUserAggregatedBalance(user.id);
    const { sources: updatedSources } = await mapFundingSources(user.id);
    const history = await fetchUserHistory(user.id);

    const finalRow = settledRow || existing;
    return {
      donation: serializeHistoryItem(finalRow),
      paymentStatus: finalRow.status_pembayaran as DonasiPaymentStatus,
      distributionStatus:
        (finalRow.status_penyaluran as DonasiDistributionStatus) ?? null,
      updatedSources,
      history,
      summary: summarizeHistory(history),
    };
  }

  /**
   * Helper opsional untuk fitur Micro-Donation Opt-In pada halaman checkout transaksi lain
   * (Rp100 / Rp200 / Rp300, hanya jika optInConfirmed === true).
   */
  static async recordCheckoutDonationInTx(
    tx: Prisma.TransactionClient,
    userId: string,
    rawInput: unknown,
    now: Date = new Date()
  ) {
    const validated = checkoutMicroDonationSchema.parse(rawInput);

    const program = validated.programId
      ? await tx.treeDonationProgram.findFirst({
          where: {
            OR: [{ id: validated.programId }, { slug: validated.programId }],
            status_aktif: true,
          },
        })
      : await tx.treeDonationProgram.findFirst({
          where: { status_aktif: true },
          orderBy: { urutan_tampil: "asc" },
        });

    if (!program) {
      throw new Error("Program default Donasi Pohon tidak ditemukan.");
    }

    await debitFundingSourceInTx(
      tx,
      userId,
      validated.sourceId,
      validated.sourceName,
      validated.amount,
      now
    );

    const refCode = generateDonationReference();
    const created = await tx.treeDonation.create({
      data: {
        userId,
        programId: program.id,
        kode_referensi_donasi: refCode,
        jenis_donasi: "CHECKOUT_DONATION",
        referensi_transaksi_utama_id: validated.mainTransactionRef,
        source_id: validated.sourceId,
        source_name: validated.sourceName,
        nominal_donasi: validated.amount,
        biaya_admin: 0,
        persetujuan_opt_in_manual: true,
        terverifikasi_pin: true,
        status_pembayaran: "SUCCESS",
        status_penyaluran: "WAITING_DISTRIBUTION",
        status_rekonsiliasi_refund: "NOT_REQUIRED",
        waktu_donasi: now,
        waktu_selesai: now,
      },
    });

    await tx.treeDonationProgram.update({
      where: { id: program.id },
      data: {
        total_dana_terkumpul: { increment: validated.amount },
      },
    });

    await syncExpenseToActiveBudgetsInTx(tx, {
      userId,
      transactionRef: refCode,
      title: `Micro-Donasi Pohon (${program.nama_program})`,
      categoryName: "Sosial & Keluarga",
      amount: validated.amount,
      occurredAt: now,
      autoCategorized: true,
    });

    return created;
  }
}
