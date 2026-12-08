import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { pengaturanPostActionSchema } from "@/modules/pengaturan/schemas/pengaturan.schema";
import { PengaturanService } from "@/modules/pengaturan/services/pengaturan.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const userId = request.nextUrl.searchParams.get("userId") || undefined;
    const data = await PengaturanService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/pengaturan error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat halaman Pengaturan.",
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

    if (body?.action === "change-pin") {
      // Gunakan validasi berjenjang agar seluruh percobaan perubahan PIN tercatat ke audit log
      const result = await PengaturanService.changePin(body, userId);
      return NextResponse.json({
        success: true,
        data: result,
        message: "PIN Keamanan berhasil diperbarui.",
      });
    }

    const parsed = pengaturanPostActionSchema.parse(body);

    if (parsed.action === "toggle-preference") {
      const preferences = await PengaturanService.togglePreference(
        parsed,
        userId
      );
      return NextResponse.json({ success: true, data: { preferences } });
    }

    const priorityOrder = await PengaturanService.updatePriorityOrder(
      parsed,
      userId
    );
    return NextResponse.json({ success: true, data: { priorityOrder } });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data pengaturan tidak valid.",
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
            : "Gagal menyimpan perubahan pengaturan.",
      },
      { status: 400 }
    );
  }
}
