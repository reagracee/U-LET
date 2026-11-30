import { NextRequest, NextResponse } from "next/server";
import { QrisService } from "@/modules/qris/services/qris.service";
import { executeQrisPaymentSchema } from "@/modules/qris/schemas/qris.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const [fundingSources, promos] = await Promise.all([
      QrisService.getUserFundingSources(userId),
      QrisService.getActiveQrisPromos(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        fundingSources,
        promos,
      },
    });
  } catch (error: any) {
    console.error("QRIS GET Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memuat data sumber dana & promo QRIS.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed = executeQrisPaymentSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Data transaksi QRIS tidak valid.";
      return NextResponse.json(
        {
          success: false,
          error: firstError,
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const result = await QrisService.executePayment(userId, parsed.data);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("QRIS POST Error:", error);
    const status = error.message?.includes("PIN") ? 401 : 400;
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memproses pembayaran QRIS.",
      },
      { status }
    );
  }
}
