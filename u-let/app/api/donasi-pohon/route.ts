import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { donasiPostActionSchema } from "@/modules/donasi pohon/schemas/donasi.schema";
import { DonasiService } from "@/modules/donasi pohon/services/donasi.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const userId = request.nextUrl.searchParams.get("userId") || undefined;
    const data = await DonasiService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/donasi-pohon error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat data Donasi Pohon.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const userId =
      typeof body?.userId === "string" && body.userId.trim()
        ? body.userId.trim()
        : undefined;

    const parsed = donasiPostActionSchema.parse(body);

    if (parsed.action === "execute") {
      const result = await DonasiService.executeDonation(parsed, userId);
      return NextResponse.json({ success: true, data: result });
    }

    const result = await DonasiService.refreshPendingStatus(parsed, userId);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Data donasi tidak valid.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memproses transaksi Donasi Pohon.",
      },
      { status: 400 }
    );
  }
}
