import { prisma } from "./client";
import {
  FAQ_CATEGORIES_DATA,
  FAQ_FEATURES_DATA,
  FAQ_QUESTIONS_DATA,
} from "../modules/FAQ/constants/faq-seed-data";

export async function seedFaqData() {
  console.log("Memulai seeding data FAQ...");

  // 1. Seed Categories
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
  console.log(`✓ ${FAQ_CATEGORIES_DATA.length} kategori FAQ tersimpan.`);

  // 2. Seed Features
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
  console.log(`✓ ${FAQ_FEATURES_DATA.length} fitur FAQ tersimpan.`);

  // 3. Seed Questions and Answers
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
  console.log(`✓ ${FAQ_QUESTIONS_DATA.length} pertanyaan dan jawaban FAQ tersimpan.`);

  console.log("Seeding FAQ selesai dengan sukses!");
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedFaqData()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error("Gagal melakukan seed FAQ:", e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
