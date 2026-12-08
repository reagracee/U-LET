import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { PusatBantuanService } from "@/modules/pusat bantuan/services/pusat-bantuan.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const userId = request.nextUrl.searchParams.get("userId") || undefined;
    const data = await PusatBantuanService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/pusat-bantuan error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat halaman Pusat Bantuan.",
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

    if (body?.action === "verify-pin") {
      await PusatBantuanService.verifySupportPin(body, userId);
      return NextResponse.json({ success: true });
    }

    const ticket = await PusatBantuanService.submitTicket(body, userId);
    return NextResponse.json({
      success: true,
      data: ticket,
      message: "Laporan kendala berhasil dikirimkan.",
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data laporan tidak valid.",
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
            : "Gagal mengirimkan laporan kendala.",
      },
      { status: 400 }
    );
  }
}
