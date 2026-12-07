import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { PlnService } from "@/modules/top up PLN/services/pln.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await PlnService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/pln error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal memuat layanan Top Up PLN.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "inquiry") {
      const inquiry = await PlnService.performInquiry({
        userId: body.userId,
        serviceType: body.serviceType,
        identifier: body.identifier,
      });
      return NextResponse.json({ success: true, inquiry });
    }

    if (action === "purchase") {
      const receipt = await PlnService.executePurchase({
        userId: body.userId,
        serviceType: body.serviceType,
        inquiryId: body.inquiryId,
        tokenProductId: body.tokenProductId,
        sourceId: body.sourceId,
        pin: body.pin,
        simulatePending: Boolean(body.simulatePending),
        simulateFailed: Boolean(body.simulateFailed),
        simulateDebitedFailure: Boolean(body.simulateDebitedFailure),
      });
      return NextResponse.json({ success: true, receipt });
    }

    if (action === "refresh_status") {
      const receipt = await PlnService.refreshPendingStatus({
        userId: body.userId,
        transactionId: body.transactionId,
      });
      return NextResponse.json({ success: true, receipt });
    }

    return NextResponse.json(
      { success: false, error: "Aksi Top Up PLN tidak dikenali." },
      { status: 400 }
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data Top Up PLN tidak valid.",
        },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Gagal memproses transaksi Top Up PLN.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
