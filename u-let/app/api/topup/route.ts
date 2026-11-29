import { NextRequest, NextResponse } from "next/server";
import { TopupService } from "@/modules/top up/services/topup.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-demo-id";

    const data = await TopupService.getTopupInfo(userId);
    return NextResponse.json({ success: true, ...data });
  } catch (err: any) {
    console.error("GET /api/topup error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengambil data top up." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await TopupService.executeTopup(body);

    return NextResponse.json({
      success: true,
      message: result.receipt.success
        ? "Top Up saldo U-LET berhasil dilakukan."
        : "Simulasi transaksi gagal dan saldo dipulihkan.",
      ...result,
    });
  } catch (err: any) {
    console.error("POST /api/topup error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memproses transaksi top up." },
      { status: 400 }
    );
  }
}
