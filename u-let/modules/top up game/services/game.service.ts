import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensureGameCatalogSeeded } from "@/db/seed-game";
import {
  isDemoAccount,
  maskAccountNumber,
  normalizeToPlus62,
} from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
  refundFundingSourceInTx,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import {
  CheckPendingGameInput,
  ExecuteGamePurchaseInput,
  checkPendingGameSchema,
  executeGamePurchaseSchema,
} from "../schemas/game.schema";
import {
  GameAccountDetailEntry,
  GameAccountInputType,
  GameBootstrapUser,
  GameCatalogItem,
  GameCode,
  GameFundingSource,
  GamePromoBannerItem,
  GameRefundStatus,
  GameTransactionReceipt,
  GameTransactionStatus,
} from "../types";

function generateGameRef(): string {
  return (
    "GAME-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 5).toUpperCase()
  );
}

function generateBillerRef(): string {
  return (
    "GV" +
    Date.now().toString().slice(-8) +
    Math.floor(1000 + Math.random() * 9000)
  );
}

function refundMessageFor(
  status: GameTransactionStatus,
  refundStatus: GameRefundStatus
): string {
  if (status === "SUCCESS") {
    return "Produk top up berhasil dikirim ke akun game tujuan.";
  }
  if (status === "PENDING") {
    return "Menunggu konfirmasi dari penyedia game. Perbarui status untuk memeriksa hasil transaksi.";
  }
  if (refundStatus === "REFUNDED") {
    return "Dana telah dikembalikan ke sumber dana.";
  }
  return "Saldo tidak terpotong.";
}

function parseAccountDetailsJson(raw: string): GameAccountDetailEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

type GameTxWithRelations = Prisma.GameTopupTransactionGetPayload<{
  include: { game: true; product: true };
}>;

function serializeTransaction(tx: GameTxWithRelations): GameTransactionReceipt {
  const status = tx.status_transaksi as GameTransactionStatus;
  const refundStatus = tx.status_rekonsiliasi_refund as GameRefundStatus;

  return {
    id: tx.id,
    referenceNumber: tx.kode_referensi_transaksi,
    gameCode: tx.game.kode_game as GameCode,
    gameName: tx.game.nama_game,
    gameGenre: tx.game.genre,
    category: "Gaya Hidup & Hiburan",
    accountDetails: parseAccountDetailsJson(tx.game_account_details_json),
    primaryAccountId: tx.game_user_id,
    zoneId: tx.game_zone_id || null,
    productName: tx.nama_produk_dibeli,
    productDetail: tx.rincian_produk_dibeli,
    hargaProduk: Math.round(tx.harga_produk),
    biayaAdmin: Math.round(tx.biaya_admin),
    totalPayment: Math.round(tx.total_pembayaran),
    sourceId: tx.source_id,
    sourceName: tx.source_name,
    status,
    refundStatus,
    refundMessage: refundMessageFor(status, refundStatus),
    billerReference: tx.referensi_biller || null,
    pendingChecks: tx.jumlah_pengecekan_pending || 0,
    transactionAt: new Date(tx.waktu_transaksi).toISOString(),
    completedAt: tx.waktu_selesai
      ? new Date(tx.waktu_selesai).toISOString()
      : null,
  };
}

export class GameService {
  /**
   * Resolve user aktif dari userId atau fallback ke demo account
   */
  static async resolveUser(userId?: string) {
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) return user;
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
      },
    });

    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { waktu_daftar: "desc" } });
    }

    if (!user) {
      const defaultPinHash = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Demo User",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: defaultPinHash,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Ambil daftar sumber dana tunggal (U-LET + E-Wallet terhubung) sesuai AC-12 & WF 17 Step 3
   */
  static async getFundingSources(userId: string): Promise<GameFundingSource[]> {
    const user = await this.resolveUser(userId);
    const { internalWallet, connections } = await getUnifiedFundingSources(user.id);

    return [
      {
        id: "ulet",
        name: "U-LET",
        account: maskAccountNumber(user.nomor_hp || "+6281291998087"),
        balance: Math.round(internalWallet.saldo_aktif),
        logoCode: "ULET",
        connected: true,
      },
      ...connections.map((conn) => ({
        id: conn.id,
        name: conn.name,
        account: conn.account,
        balance: conn.balance,
        logoCode: conn.logoCode,
        connected: true,
      })),
    ];
  }

  /**
   * Ambil bootstrap data Top Up Game dari PostgreSQL
   */
  static async getBootstrapData(userId?: string): Promise<{
    user: GameBootstrapUser;
    games: GameCatalogItem[];
    banners: GamePromoBannerItem[];
    sources: GameFundingSource[];
  }> {
    await ensureGameCatalogSeeded();
    const user = await this.resolveUser(userId);
    const now = new Date();

    const [gamesRaw, bannersRaw, sources] = await Promise.all([
      prisma.gameCatalog.findMany({
        where: { status_aktif: true },
        include: {
          accountFields: {
            orderBy: { sort_order: "asc" },
            include: {
              options: { orderBy: { sort_order: "asc" } },
            },
          },
          products: {
            where: { status_tersedia: true },
            orderBy: { sort_order: "asc" },
          },
        },
        orderBy: { sort_order: "asc" },
      }),
      prisma.gamePromoBanner.findMany({
        where: {
          status_aktif: true,
          waktu_mulai_tayang: { lte: now },
          waktu_selesai_tayang: { gte: now },
        },
      }),
      this.getFundingSources(user.id),
    ]);

    const games: GameCatalogItem[] = gamesRaw.map((g) => ({
      id: g.id,
      code: g.kode_game as GameCode,
      name: g.nama_game,
      genre: g.genre,
      badgeLabel: g.label_badge,
      monogram: g.monogram,
      accentColor: g.accent_color,
      logoUrl: g.url_logo_poster,
      requiresZoneId: g.memerlukan_zone_id,
      accountHint: g.petunjuk_format_akun,
      accountFields: g.accountFields.map((f) => ({
        id: f.id,
        key: f.field_key,
        label: f.label,
        inputType: f.input_type as GameAccountInputType,
        placeholder: f.placeholder,
        helperText: f.helper_text,
        minLength: f.min_length,
        maxLength: f.max_length,
        validationPattern: f.validation_pattern,
        fullWidth: f.full_width,
        options: f.options.map((o) => ({
          id: o.id,
          value: o.value,
          label: o.label,
        })),
      })),
      products: g.products.map((p) => ({
        id: p.id,
        gameId: p.gameId,
        sku: p.kode_produk_biller,
        name: p.nama_produk,
        detail: p.rincian_produk,
        badgeLabel: p.badge_label,
        virtualCurrencyAmount: p.jumlah_mata_uang_virtual,
        hargaJual: Math.round(p.harga_jual),
        biayaAdmin: Math.round(p.biaya_admin),
        hargaAkhir: Math.round(p.harga_jual + p.biaya_admin),
        available: p.status_tersedia,
      })),
    }));

    const banners: GamePromoBannerItem[] = bannersRaw.map((b) => ({
      id: b.id,
      gameId: b.gameId,
      title: b.judul_banner,
      subtitle: b.subjudul_banner,
      tag: b.label_tag,
      imageUrl: b.url_gambar_banner,
    }));

    return {
      user: {
        id: user.id,
        name: user.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(user.nomor_hp || "+6281291998087"),
        isDemo: isDemoAccount(user),
      },
      games,
      banners,
      sources,
    };
  }

  /**
   * Helper catat mutasi dashboard & Smart Budgeting (kategori: Gaya Hidup & Hiburan)
   */
  private static async recordGameSuccessLedgersInTx(
    tx: Prisma.TransactionClient,
    userId: string,
    gameName: string,
    productName: string,
    totalPayment: number,
    reference: string,
    paidAt: Date
  ) {
    await tx.dashboardRecentActivity.create({
      data: {
        userId,
        jenis_transaksi: "PPOB",
        metode_atau_tujuan: `Top Up ${gameName} · ${productName}`,
        nominal: totalPayment,
        arah_arus_dana: "OUT",
        transaction_id: reference,
      },
    });

    await syncExpenseToActiveBudgetsInTx(tx, {
      userId,
      transactionRef: reference,
      title: `Top Up ${gameName} (${productName})`,
      categoryName: "Gaya Hidup & Hiburan",
      amount: totalPayment,
      occurredAt: paidAt,
      autoCategorized: true,
    });
  }

  /**
   * Eksekusi Top Up Game dengan Zod + bcrypt PIN verification + state SUCCESS / PENDING / FAILED(+Refund)
   */
  static async executePurchase(
    input: ExecuteGamePurchaseInput
  ): Promise<GameTransactionReceipt> {
    await ensureGameCatalogSeeded();
    const validated = executeGamePurchaseSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const isDemo = isDemoAccount(user);

    // 1. Verifikasi PIN dengan bcrypt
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

    // 2. Ambil produk & game dari PostgreSQL
    const product = await prisma.gameTopupProduct.findUnique({
      where: { id: validated.productId },
      include: {
        game: {
          include: {
            accountFields: {
              orderBy: { sort_order: "asc" },
              include: { options: { orderBy: { sort_order: "asc" } } },
            },
          },
        },
      },
    });

    if (
      !product ||
      !product.status_tersedia ||
      !product.game.status_aktif ||
      product.game.kode_game !== validated.gameCode
    ) {
      throw new Error("Produk top up game yang dipilih tidak tersedia.");
    }

    // 3. Validasi opsi SELECT terhadap opsi di DB & bangun snapshot detail akun sesuai urutan form
    const accountDetailsSnapshot: GameAccountDetailEntry[] = [];
    for (const field of product.game.accountFields) {
      const val = (validated.accountDetails[field.field_key] ?? "").trim();
      if (field.input_type === "SELECT" && field.options.length > 0) {
        const validOpt = field.options.some((o) => o.value === val);
        if (!validOpt) {
          throw new Error(`Opsi ${field.label} untuk ${product.game.nama_game} tidak valid.`);
        }
      }
      accountDetailsSnapshot.push({
        key: field.field_key,
        label: field.label,
        value: val,
      });
    }

    const primaryAccountId = accountDetailsSnapshot[0]?.value || "-";
    const zoneEntry = accountDetailsSnapshot.find(
      (entry) => entry.key === "zoneId" || entry.key === "server" || entry.key === "region"
    );
    const serializedDetails = JSON.stringify(accountDetailsSnapshot);

    const totalPayment = Math.round(product.harga_jual + product.biaya_admin);

    // 4. Cek ketersediaan & saldo satu sumber dana terpilih (BR: Single Funding Source)
    const sources = await this.getFundingSources(user.id);
    const selectedSource = sources.find((s) => s.id === validated.sourceId);
    if (!selectedSource || selectedSource.balance < totalPayment) {
      throw new Error("Saldo sumber dana tidak mencukupi untuk transaksi ini.");
    }

    const reference = generateGameRef();
    const now = new Date();

    // 5A. Simulasi Transaksi Gagal (dengan atau tanpa saldo sempat terdebit + auto refund)
    if (validated.simulateFailed) {
      const failedTx = await prisma.$transaction(
        async (tx) => {
          if (validated.simulateDebitedFailure) {
            await debitFundingSourceInTx(
              tx,
              user.id,
              selectedSource.id,
              selectedSource.name,
              totalPayment,
              now
            );
            await refundFundingSourceInTx(
              tx,
              user.id,
              selectedSource.id,
              selectedSource.name,
              totalPayment,
              now
            );
          }

          return tx.gameTopupTransaction.create({
            data: {
              userId: user.id,
              gameId: product.gameId,
              productId: product.id,
              kode_referensi_transaksi: reference,
              source_id: selectedSource.id,
              source_name: selectedSource.name,
              game_user_id: primaryAccountId,
              game_zone_id: zoneEntry?.value || null,
              game_account_details_json: serializedDetails,
              nama_produk_dibeli: product.nama_produk,
              rincian_produk_dibeli: product.rincian_produk,
              harga_produk: product.harga_jual,
              biaya_admin: product.biaya_admin,
              total_pembayaran: totalPayment,
              terverifikasi_pin: true,
              status_transaksi: "FAILED",
              status_rekonsiliasi_refund: validated.simulateDebitedFailure
                ? "REFUNDED"
                : "NOT_REQUIRED",
              jumlah_pengecekan_pending: 0,
              waktu_transaksi: now,
              waktu_selesai: now,
            },
            include: { game: true, product: true },
          });
        },
        { maxWait: 10000, timeout: 30000 }
      );

      return serializeTransaction(failedTx);
    }

    // 5B. Simulasi Transaksi Pending (tidak double-process; debit hanya saat konfirmasi berhasil)
    if (validated.simulatePending) {
      const pendingTx = await prisma.gameTopupTransaction.create({
        data: {
          userId: user.id,
          gameId: product.gameId,
          productId: product.id,
          kode_referensi_transaksi: reference,
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          game_user_id: primaryAccountId,
          game_zone_id: zoneEntry?.value || null,
          game_account_details_json: serializedDetails,
          nama_produk_dibeli: product.nama_produk,
          rincian_produk_dibeli: product.rincian_produk,
          harga_produk: product.harga_jual,
          biaya_admin: product.biaya_admin,
          total_pembayaran: totalPayment,
          terverifikasi_pin: true,
          status_transaksi: "PENDING",
          status_rekonsiliasi_refund: "NOT_REQUIRED",
          jumlah_pengecekan_pending: 0,
          waktu_transaksi: now,
        },
        include: { game: true, product: true },
      });

      return serializeTransaction(pendingTx);
    }

    // 5C. Transaksi Normal (SUCCESS)
    const successTx = await prisma.$transaction(
      async (tx) => {
        await debitFundingSourceInTx(
          tx,
          user.id,
          selectedSource.id,
          selectedSource.name,
          totalPayment,
          now
        );

        const created = await tx.gameTopupTransaction.create({
          data: {
            userId: user.id,
            gameId: product.gameId,
            productId: product.id,
            kode_referensi_transaksi: reference,
            source_id: selectedSource.id,
            source_name: selectedSource.name,
            game_user_id: primaryAccountId,
            game_zone_id: zoneEntry?.value || null,
            game_account_details_json: serializedDetails,
            nama_produk_dibeli: product.nama_produk,
            rincian_produk_dibeli: product.rincian_produk,
            harga_produk: product.harga_jual,
            biaya_admin: product.biaya_admin,
            total_pembayaran: totalPayment,
            terverifikasi_pin: true,
            status_transaksi: "SUCCESS",
            status_rekonsiliasi_refund: "NOT_REQUIRED",
            referensi_biller: generateBillerRef(),
            jumlah_pengecekan_pending: 0,
            waktu_transaksi: now,
            waktu_selesai: now,
          },
          include: { game: true, product: true },
        });

        await this.recordGameSuccessLedgersInTx(
          tx,
          user.id,
          product.game.nama_game,
          product.nama_produk,
          totalPayment,
          reference,
          now
        );

        return created;
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(successTx);
  }

  /**
   * Periksa & selesaikan transaksi PENDING tanpa double processing / duplikasi referensi
   */
  static async refreshPendingStatus(
    input: CheckPendingGameInput
  ): Promise<GameTransactionReceipt> {
    const validated = checkPendingGameSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    const existing = await prisma.gameTopupTransaction.findUnique({
      where: { id: validated.transactionId },
      include: { game: true, product: true },
    });

    if (!existing || existing.userId !== user.id) {
      throw new Error("Transaksi top up game tidak ditemukan.");
    }

    if (existing.status_transaksi !== "PENDING") {
      return serializeTransaction(existing);
    }

    const sources = await this.getFundingSources(user.id);
    const source = sources.find((s) => s.id === existing.source_id);
    const totalPayment = Math.round(existing.total_pembayaran);
    const now = new Date();

    const completed = await prisma.$transaction(
      async (tx) => {
        const locked = await tx.gameTopupTransaction.updateMany({
          where: { id: existing.id, status_transaksi: "PENDING" },
          data: {
            status_transaksi: "SUCCESS",
            referensi_biller: generateBillerRef(),
            jumlah_pengecekan_pending: { increment: 1 },
            waktu_selesai: now,
          },
        });

        if (locked.count === 1) {
          if (!source || source.balance < totalPayment) {
            throw new Error("Saldo sumber dana tidak lagi mencukupi.");
          }
          await debitFundingSourceInTx(
            tx,
            user.id,
            source.id,
            source.name,
            totalPayment,
            now
          );
          await this.recordGameSuccessLedgersInTx(
            tx,
            user.id,
            existing.game.nama_game,
            existing.nama_produk_dibeli,
            totalPayment,
            existing.kode_referensi_transaksi,
            now
          );
        }

        return tx.gameTopupTransaction.findUniqueOrThrow({
          where: { id: existing.id },
          include: { game: true, product: true },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    await DashboardService.syncBalance(user.id);
    return serializeTransaction(completed);
  }
}
