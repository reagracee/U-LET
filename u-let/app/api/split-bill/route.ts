import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { SplitBillService } from "@/modules/split bill/services/split-bill.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await SplitBillService.getSplitBills(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("GET /api/split-bill error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat data Split Bill." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const created = await SplitBillService.createSplitBill(body);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data Split Bill tidak valid.",
        },
        { status: 400 }
      );
    }
    console.error("POST /api/split-bill error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal membuat Split Bill." },
      { status: 400 }
    );
  }
}
