import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import { ensureNewsCatalogSeeded } from "@/db/seed-news";
import {
  CloseArticleLogInput,
  OpenArticleLogInput,
  closeArticleLogSchema,
  getNewsQuerySchema,
  openArticleLogSchema,
} from "../schemas/news.schema";
import {
  NewsArticleItem,
  NewsBootstrapData,
  NewsSectionType,
} from "../types";

type ArticleWithRelations = Prisma.FinancialArticleGetPayload<{
  include: {
    author: true;
    paragraphs: true;
  };
}>;

function serializeArticle(a: ArticleWithRelations): NewsArticleItem {
  const orderedParagraphs = [...a.paragraphs]
    .sort((x, y) => x.urutan_paragraf - y.urutan_paragraf)
    .map((p) => p.isi_paragraf);

  return {
    id: a.id,
    kodeArtikel: a.kode_artikel,
    sectionType: a.penempatan_bagian as NewsSectionType,
    categoryKey: a.label_kategori,
    categoryLabel: a.nama_kategori_tampil,
    contentType: a.jenis_konten,
    readTimeMinutes: a.estimasi_waktu_baca_menit,
    readTimeLabel: `${a.estimasi_waktu_baca_menit} menit baca`,
    title: a.judul_artikel,
    summary: a.ringkasan_singkat,
    fullBody: a.isi_artikel_lengkap,
    paragraphs:
      orderedParagraphs.length > 0
        ? orderedParagraphs
        : a.isi_artikel_lengkap.split("\n\n").filter(Boolean),
    imageUrl: a.url_gambar_sampul,
    imageAlt: a.alt_gambar,
    imageCredit: a.kredit_gambar,
    showInDashboard: a.tampil_di_dashboard,
    sortOrder: a.urutan_tampil,
    authorName: a.author?.nama_penulis || a.nama_penulis_cms,
    authorInitials:
      a.author?.inisial ||
      a.nama_penulis_cms
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    authorOrg: a.author?.label_organisasi || "Tim Editorial U-LET",
    publishedAt: new Date(a.waktu_publikasi).toISOString(),
  };
}

export class NewsService {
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

  static async getArticlesData(
    query?: string,
    userId?: string
  ): Promise<NewsBootstrapData> {
    await ensureNewsCatalogSeeded();
    const parsedQuery = getNewsQuerySchema.parse({ q: query });
    const search = parsedQuery.q?.toLowerCase() || "";

    const raw = await prisma.financialArticle.findMany({
      where: { status_publikasi: "PUBLISHED" },
      include: {
        author: true,
        paragraphs: { orderBy: { urutan_paragraf: "asc" } },
      },
      orderBy: [{ urutan_tampil: "asc" }, { waktu_publikasi: "desc" }],
    });

    const serialized = raw.map(serializeArticle);

    const filtered = search
      ? serialized.filter((item) => {
          const haystack = [
            item.title,
            item.summary,
            item.categoryLabel,
            item.contentType,
            item.fullBody,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(search);
        })
      : serialized;

    // Personalisasi urutan preview Dashboard berdasarkan aktivitas & status akun login
    let personalizedPool = serialized.filter((i) => i.showInDashboard);
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          status_kyc: true,
        },
      });

      if (targetUser) {
        const [
          connectedWalletsCount,
          activeBudgetsCount,
          activeSubsCount,
          readLogs,
        ] = await Promise.all([
          prisma.userEwalletConnection.count({
            where: { userId: targetUser.id, status_koneksi: "CONNECTED" },
          }),
          prisma.userBudget.count({
            where: { userId: targetUser.id, status_aktif: true },
          }),
          prisma.userSubscription.count({
            where: { userId: targetUser.id, status_langganan: "ACTIVE" },
          }),
          prisma.userArticleReadLog.findMany({
            where: { userId: targetUser.id },
            select: { articleId: true },
          }),
        ]);
        const readSet = new Set(readLogs.map((l) => l.articleId));

        // Pilih dari seluruh artikel PUBLISHED, utamakan yang relevan ke status akun & belum dibaca
        const candidates = [...serialized].sort((a, b) => {
          const scoreArticle = (art: NewsArticleItem) => {
            let score = art.showInDashboard ? 10 : 0;
            if (!readSet.has(art.id)) score += 6;
            if (activeBudgetsCount === 0 && art.categoryKey === "SMART_HABIT") {
              score += 5;
            }
            if (activeSubsCount > 0 && art.kodeArtikel.includes("feat-3")) {
              score += 5;
            }
            if (connectedWalletsCount > 1 && art.categoryKey === "FINANCIAL_INSIGHT") {
              score += 4;
            }
            if (!targetUser.status_kyc && art.categoryKey === "SECURITY_NOTES") {
              score += 4;
            }
            return score;
          };
          return scoreArticle(b) - scoreArticle(a) || a.sortOrder - b.sortOrder;
        });

        personalizedPool = candidates.slice(0, 3);
      }
    }

    return {
      trending: serialized.filter((i) => i.sectionType === "TRENDING_NOW"),
      featured: serialized.filter((i) => i.sectionType === "FEATURED_ARTICLE"),
      dashboardPreview: personalizedPool,
      allArticles: filtered,
    };
  }

  static async getArticleById(articleId: string): Promise<NewsArticleItem | null> {
    await ensureNewsCatalogSeeded();
    const record = await prisma.financialArticle.findFirst({
      where: {
        status_publikasi: "PUBLISHED",
        OR: [{ id: articleId }, { kode_artikel: articleId }],
      },
      include: {
        author: true,
        paragraphs: { orderBy: { urutan_paragraf: "asc" } },
      },
    });
    return record ? serializeArticle(record) : null;
  }

  static async logArticleOpen(input: OpenArticleLogInput) {
    const validated = openArticleLogSchema.parse(input);
    const user = await this.resolveUser(validated.userId);
    const article = await prisma.financialArticle.findFirst({
      where: {
        OR: [{ id: validated.articleId }, { kode_artikel: validated.articleId }],
      },
      select: { id: true },
    });

    if (!article) {
      throw new Error("Artikel tidak ditemukan.");
    }

    const log = await prisma.userArticleReadLog.create({
      data: {
        userId: user.id,
        articleId: article.id,
        sumber_akses: validated.sumberAkses,
        waktu_dibuka: new Date(),
      },
    });

    return { readLogId: log.id };
  }

  static async logArticleClose(input: CloseArticleLogInput) {
    const validated = closeArticleLogSchema.parse(input);
    const user = await this.resolveUser(validated.userId);

    await prisma.userArticleReadLog.updateMany({
      where: {
        id: validated.readLogId,
        userId: user.id,
        waktu_ditutup: null,
      },
      data: {
        waktu_ditutup: new Date(),
      },
    });

    return { closed: true };
  }
}
