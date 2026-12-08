import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import {
  riwayatFilterSchema,
  riwayatPostActionSchema,
} from "@/modules/riwayat transaksi/schemas/riwayat.schema";
import { RiwayatTransaksiService } from "@/modules/riwayat transaksi/services/riwayat.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const sp = request.nextUrl.searchParams;
    const userId = sp.get("userId") || undefined;

    const rawMode = sp.get("mode") || undefined;
    const rawDate = sp.get("date") || undefined;
    const rawMonth = sp.get("month");
    const rawYear = sp.get("year");
    const rawFrom = sp.get("fromDate") || undefined;
    const rawTo = sp.get("toDate") || undefined;
    const rawCategory = sp.get("category") ?? undefined;

    const validatedFilter = riwayatFilterSchema.parse({
      mode:
        rawMode === "date" ||
        rawMode === "month" ||
        rawMode === "year" ||
        rawMode === "range"
          ? rawMode
          : undefined,
      date: rawDate,
      month: rawMonth ? Number(rawMonth) : undefined,
      year: rawYear ? Number(rawYear) : undefined,
      fromDate: rawFrom,
      toDate: rawTo,
      category: rawCategory,
    });

    const data = await RiwayatTransaksiService.getBootstrapData(
      userId,
      validatedFilter
    );
    return NextResponse.json({ success: true, data });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Parameter filter tidak valid.",
        },
        { status: 400 }
      );
    }

    console.error("GET /api/riwayat-transaksi error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat Riwayat Transaksi.",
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

    const parsed = riwayatPostActionSchema.parse(body);

    if (parsed.action === "verify-pin") {
      await RiwayatTransaksiService.verifyAuditPin(parsed.pin, userId);
      return NextResponse.json({ success: true });
    }

    await RiwayatTransaksiService.logExport(parsed, userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Permintaan ekspor tidak valid.",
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
            : "Gagal memproses aksi Riwayat Transaksi.",
      },
      { status: 400 }
    );
  }
}
