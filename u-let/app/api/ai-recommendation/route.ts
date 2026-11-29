import { NextRequest, NextResponse } from "next/server";
import { AiRecommendationService } from "@/modules/ai recommendation/services/ai-recommendation.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const amountStr = searchParams.get("amount") || "50000";
    const transactionType = (searchParams.get("transactionType") || "QRIS") as
      | "QRIS"
      | "TRANSFER"
      | "TOP_UP";

    const amount = parseFloat(amountStr) || 50000;

    const analysis = await AiRecommendationService.analyzeRecommendation({
      userId,
      amount,
      transactionType,
    });

    return NextResponse.json({
      success: true,
      data: analysis,
    });
  } catch (error: any) {
    console.error("GET /api/ai-recommendation error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses rekomendasi AI" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case "analyze": {
        const result = await AiRecommendationService.analyzeRecommendation({
          userId: body.userId,
          amount: parseFloat(body.amount) || 50000,
          transactionType: body.transactionType || "QRIS",
          merchantInfo: body.merchantInfo,
        });
        return NextResponse.json({ success: true, data: result });
      }

      case "promos": {
        const promos = await AiRecommendationService.getApplicablePromos(
          body.transactionType || "QRIS"
        );
        return NextResponse.json({ success: true, data: promos });
      }

      case "execute":
      case "execute-payment": {
        const receipt = await AiRecommendationService.executePayment({
          userId: body.userId,
          sessionId: body.sessionId,
          pin: body.pin,
          mode: body.mode || "smart",
          bill: parseFloat(body.bill) || 0,
          discount: parseFloat(body.discount) || 0,
          category: body.category,
          allocations: body.allocations || [],
          merchantInfo: body.merchantInfo,
          simulateFailure: !!body.simulateFailure,
        });
        return NextResponse.json({ success: true, data: receipt });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Aksi '${action}' tidak dikenali.` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("POST /api/ai-recommendation error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses transaksi" },
      { status: 400 }
    );
  }
}
