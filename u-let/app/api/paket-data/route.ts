import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { DataPackageService } from "@/modules/top up paket data/services/paket-data.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await DataPackageService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("GET /api/paket-data error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memuat layanan Isi Ulang Paket Data.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "purchase") {
      const receipt = await DataPackageService.executePurchase({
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
      const receipt = await DataPackageService.refreshPendingStatus({
        userId: body.userId,
        transactionId: body.transactionId,
      });
      return NextResponse.json({ success: true, receipt });
    }

    return NextResponse.json(
      { success: false, error: "Aksi Isi Ulang Paket Data tidak dikenali." },
      { status: 400 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error:
            error.issues[0]?.message || "Data pembelian paket data tidak valid.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memproses transaksi paket data.",
      },
      { status: 400 }
    );
  }
}
