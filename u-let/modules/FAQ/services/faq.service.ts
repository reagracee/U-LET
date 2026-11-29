import prisma from "@/db/client";
import bcrypt from "bcryptjs";
import {
  FAQ_CATEGORIES_DATA,
  FAQ_FEATURES_DATA,
  FAQ_QUESTIONS_DATA,
} from "../constants/faq-seed-data";
import {
  FaqCategoryItem,
  FaqFeatureItem,
  FaqQuestionItem,
  FaqOverviewData,
} from "../types";
import { FaqQueryInput, FaqInquiryInput } from "../schemas/faq.schema";

export class FaqService {
  /**
   * Memastikan data FAQ terisi di database (self-healing jika database kosong).
   */
  static async ensureSeeded(): Promise<void> {
    try {
      const categoryCount = await prisma.faqCategory.count();
      if (categoryCount > 0) return;

      console.log("[FaqService] Database FAQ kosong, melakukan seeding otomatis...");

      for (const cat of FAQ_CATEGORIES_DATA) {
        await prisma.faqCategory.upsert({
          where: { id: cat.id },
          update: {
            category_name: cat.category_name,
            slug: cat.slug,
            description: cat.description,
            has_feature_menu: cat.has_feature_menu,
            display_order: cat.display_order,
            is_active: cat.is_active,
          },
          create: {
            id: cat.id,
            category_name: cat.category_name,
            slug: cat.slug,
            description: cat.description,
            has_feature_menu: cat.has_feature_menu,
            display_order: cat.display_order,
            is_active: cat.is_active,
          },
        });
      }

      for (const feat of FAQ_FEATURES_DATA) {
        await prisma.faqFeature.upsert({
          where: { id: feat.id },
          update: {
            categoryId: feat.category_id,
            feature_name: feat.feature_name,
            slug: feat.slug,
            description: feat.description,
            display_order: feat.display_order,
            is_active: feat.is_active,
          },
          create: {
            id: feat.id,
            categoryId: feat.category_id,
            feature_name: feat.feature_name,
            slug: feat.slug,
            description: feat.description,
            display_order: feat.display_order,
            is_active: feat.is_active,
          },
        });
      }

      for (const q of FAQ_QUESTIONS_DATA) {
        await prisma.faqQuestion.upsert({
          where: { id: q.id },
          update: {
            categoryId: q.category_id,
            featureId: q.feature_id,
            question_text: q.question_text,
            slug: q.slug,
            keywords: q.keywords,
            display_order: q.display_order,
            is_published: q.is_published,
          },
          create: {
            id: q.id,
            categoryId: q.category_id,
            featureId: q.feature_id,
            question_text: q.question_text,
            slug: q.slug,
            keywords: q.keywords,
            display_order: q.display_order,
            is_published: q.is_published,
          },
        });

        await prisma.faqAnswer.upsert({
          where: { questionId: q.id },
          update: {
            answer_content: q.answer_content,
            content_format: "markdown",
          },
          create: {
            id: q.id,
            questionId: q.id,
            answer_content: q.answer_content,
            content_format: "markdown",
          },
        });
      }
      console.log("[FaqService] Seeding otomatis selesai.");
    } catch (err) {
      console.error("[FaqService] Error saat memastikan seed:", err);
    }
  }

  /**
   * Mengambil semua kategori FAQ beserta jumlah pertanyaannya.
   */
  static async getCategories(): Promise<FaqCategoryItem[]> {
    await this.ensureSeeded();

    const categories = await prisma.faqCategory.findMany({
      where: { is_active: true },
      orderBy: { display_order: "asc" },
      include: {
        _count: {
          select: {
            questions: {
              where: { is_published: true },
            },
          },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      category_name: cat.category_name,
      slug: cat.slug,
      description: cat.description,
      has_feature_menu: cat.has_feature_menu,
      display_order: cat.display_order,
      is_active: cat.is_active,
      question_count: cat._count.questions,
    }));
  }

  /**
   * Mengambil daftar fitur FAQ berdasarkan kategori (slug atau ID).
   */
  static async getFeatures(categorySlugOrId?: string): Promise<FaqFeatureItem[]> {
    await this.ensureSeeded();

    let whereClause: any = { is_active: true };

    if (categorySlugOrId && categorySlugOrId !== "all") {
      const isNum = !isNaN(Number(categorySlugOrId));
      if (isNum) {
        whereClause.categoryId = Number(categorySlugOrId);
      } else {
        const cat = await prisma.faqCategory.findUnique({
          where: { slug: categorySlugOrId },
        });
        if (cat) {
          whereClause.categoryId = cat.id;
        }
      }
    }

    const features = await prisma.faqFeature.findMany({
      where: whereClause,
      orderBy: { display_order: "asc" },
      include: {
        _count: {
          select: {
            questions: {
              where: { is_published: true },
            },
          },
        },
      },
    });

    return features.map((feat) => ({
      id: feat.id,
      categoryId: feat.categoryId,
      feature_name: feat.feature_name,
      slug: feat.slug,
      description: feat.description,
      display_order: feat.display_order,
      is_active: feat.is_active,
      question_count: feat._count.questions,
    }));
  }

  /**
   * Mengambil pertanyaan FAQ dengan opsi filter pencarian, kategori, dan fitur.
   */
  static async getQuestions(options: FaqQueryInput): Promise<FaqQuestionItem[]> {
    await this.ensureSeeded();

    const { search, category, feature } = options;

    const where: any = {
      is_published: true,
      category: { is_active: true },
    };

    // Filter Kategori
    if (category && category !== "all") {
      const isNum = !isNaN(Number(category));
      if (isNum) {
        where.categoryId = Number(category);
      } else {
        where.category = {
          ...where.category,
          slug: category,
        };
      }
    }

    // Filter Fitur
    if (feature && feature !== "all") {
      const isNum = !isNaN(Number(feature));
      if (isNum) {
        where.featureId = Number(feature);
      } else {
        where.feature = {
          slug: feature,
        };
      }
    }

    // Filter Pencarian (pertanyaan, kata kunci, isi jawaban)
    if (search && search.trim() !== "") {
      const query = search.trim();
      where.OR = [
        { question_text: { contains: query } },
        { keywords: { contains: query } },
        {
          answer: {
            answer_content: { contains: query },
          },
        },
      ];
    }

    const questions = await prisma.faqQuestion.findMany({
      where,
      orderBy: [
        { category: { display_order: "asc" } },
        { display_order: "asc" },
      ],
      include: {
        category: {
          select: {
            id: true,
            category_name: true,
            slug: true,
          },
        },
        feature: {
          select: {
            id: true,
            feature_name: true,
            slug: true,
          },
        },
        answer: {
          select: {
            id: true,
            answer_content: true,
            content_format: true,
          },
        },
      },
    });

    return questions;
  }

  /**
   * Mengambil data lengkap FAQ untuk tampilan awal halaman Help Center.
   */
  static async getOverview(): Promise<FaqOverviewData> {
    await this.ensureSeeded();

    const [categories, features, questions] = await Promise.all([
      this.getCategories(),
      this.getFeatures(),
      this.getQuestions({ search: "", category: "all", feature: "", slug: "" }),
    ]);

    return {
      categories,
      features,
      questions,
      totalQuestions: questions.length,
    };
  }

  /**
   * Mengambil detail satu pertanyaan berdasarkan slug.
   */
  static async getQuestionBySlug(slug: string): Promise<FaqQuestionItem | null> {
    await this.ensureSeeded();

    const question = await prisma.faqQuestion.findUnique({
      where: { slug },
      include: {
        category: {
          select: {
            id: true,
            category_name: true,
            slug: true,
          },
        },
        feature: {
          select: {
            id: true,
            feature_name: true,
            slug: true,
          },
        },
        answer: {
          select: {
            id: true,
            answer_content: true,
            content_format: true,
          },
        },
      },
    });

    return question;
  }

  /**
   * Verifikasi PIN pengguna menggunakan bcrypt jika diperlukan autentikasi khusus.
   */
  static async verifyUserPin(userId: string, pin: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.pin_hash) {
      return false;
    }

    return await bcrypt.compare(pin, user.pin_hash);
  }

  /**
   * Menerima pertanyaan atau pesan bantuan dari pengguna.
   */
  static async submitInquiry(input: FaqInquiryInput) {
    return {
      success: true,
      message: "Pertanyaan kamu telah diterima. Tim dukungan U-LET akan segera menghubungi.",
      data: {
        nama: input.nama,
        email: input.email,
        kategori: input.kategori,
        pertanyaan: input.pertanyaan,
        waktu: new Date().toISOString(),
      },
    };
  }
}
export default FaqService;
