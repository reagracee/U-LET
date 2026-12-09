import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { NewsService } from "@/modules/news & insight/services/news.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const articleId = searchParams.get("articleId");
    if (articleId) {
      const article = await NewsService.getArticleById(articleId);
      if (!article) {
        return NextResponse.json(
          { success: false, error: "Artikel tidak ditemukan." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, article });
    }

    const q = searchParams.get("q") || undefined;
    const userId = searchParams.get("userId") || undefined;
    const data = await NewsService.getArticlesData(q, userId);
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/news error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Gagal memuat berita dan artikel U-LET.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "open_article") {
      const result = await NewsService.logArticleOpen({
        userId: body.userId,
        articleId: body.articleId,
        sumberAkses: body.sumberAkses,
      });
      return NextResponse.json({ success: true, ...result });
    }

    if (action === "close_article") {
      const result = await NewsService.logArticleClose({
        userId: body.userId,
        readLogId: body.readLogId,
      });
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json(
      { success: false, error: "Aksi News & Insight tidak dikenali." },
      { status: 400 }
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Parameter tidak valid.",
        },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Gagal mencatat aktivitas pembacaan artikel.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
