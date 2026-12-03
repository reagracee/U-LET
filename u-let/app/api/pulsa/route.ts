import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { PulsaService } from "@/modules/top up pulsa/services/pulsa.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await PulsaService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("GET /api/pulsa error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat layanan Isi Ulang Pulsa." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "purchase") {
      const receipt = await PulsaService.executePurchase({
        userId: body.userId,
        targetPhone: body.targetPhone,
        operatorCode: body.operatorCode,
        productId: body.productId,
        sourceId: body.sourceId,
        pin: body.pin,
        simulatePending: Boolean(body.simulatePending),
        simulateFailed: Boolean(body.simulateFailed),
        simulateDebitedFailure: Boolean(body.simulateDebitedFailure),
      });
      return NextResponse.json({ success: true, receipt });
    }

    if (action === "refresh_status") {
      const receipt = await PulsaService.refreshPendingStatus({
        userId: body.userId,
        transactionId: body.transactionId,
      });
      return NextResponse.json({ success: true, receipt });
    }

    return NextResponse.json(
      { success: false, error: "Aksi Isi Ulang Pulsa tidak dikenali." },
      { status: 400 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data pembelian pulsa tidak valid.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses transaksi pulsa." },
      { status: 400 }
    );
  }
}
