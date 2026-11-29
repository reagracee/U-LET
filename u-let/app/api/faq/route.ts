import { NextRequest, NextResponse } from "next/server";
import { FaqService } from "@/modules/FAQ/services/faq.service";
import {
  FaqQuerySchema,
  FaqInquirySchema,
  FaqAuthVerifySchema,
} from "@/modules/FAQ/schemas/faq.schema";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || searchParams.get("q") || "";
    const category = searchParams.get("category") || "all";
    const feature = searchParams.get("feature") || "";
    const slug = searchParams.get("slug") || "";

    const parseResult = FaqQuerySchema.safeParse({
      search,
      category,
      feature,
      slug,
    });

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parameter pencarian tidak valid",
          details: parseResult.error.format(),
        },
        { status: 400 }
      );
    }

    const validatedQuery = parseResult.data;

    // Jika mencari detail pertanyaan berdasarkan slug
    if (validatedQuery.slug) {
      const question = await FaqService.getQuestionBySlug(validatedQuery.slug);
      if (!question) {
        return NextResponse.json(
          {
            success: false,
            error: "Pertanyaan tidak ditemukan",
          },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        data: question,
      });
    }

    // Ambil categories, features, dan pertanyaan terfilter
    const [categories, features, questions] = await Promise.all([
      FaqService.getCategories(),
      FaqService.getFeatures(validatedQuery.category),
      FaqService.getQuestions(validatedQuery),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        categories,
        features,
        questions,
        total: questions.length,
      },
    });
  } catch (error) {
    console.error("[API_FAQ_GET] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Gagal memuat data FAQ",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action || "inquiry";

    if (action === "verify-pin") {
      const parseResult = FaqAuthVerifySchema.safeParse(body);
      if (!parseResult.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Data autentikasi tidak valid",
            details: parseResult.error.format(),
          },
          { status: 400 }
        );
      }

      const isValid = await FaqService.verifyUserPin(
        parseResult.data.userId,
        parseResult.data.pin
      );

      if (!isValid) {
        return NextResponse.json(
          {
            success: false,
            error: "PIN keamanan tidak sesuai",
          },
          { status: 401 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Otorisasi berhasil",
      });
    }

    // Default: Kirim pertanyaan atau tiket bantuan
    const parseResult = FaqInquirySchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Formulir pertanyaan tidak valid",
          details: parseResult.error.format(),
        },
        { status: 400 }
      );
    }

    const result = await FaqService.submitInquiry(parseResult.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[API_FAQ_POST] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Gagal memproses permintaan FAQ",
      },
      { status: 500 }
    );
  }
}
