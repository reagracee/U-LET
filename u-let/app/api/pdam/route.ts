import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { PdamService } from "@/modules/top up PDAM/services/pdam.service";

export async function GET(request: NextRequest) {
  try {
    await connection();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await PdamService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/pdam error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat layanan PDAM.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "inquiry") {
      const inquiry = await PdamService.inquireCustomerBill({
        userId: body.userId,
        pdamCompanyId: body.pdamCompanyId,
        customerId: body.customerId,
      });
      return NextResponse.json({ success: true, data: inquiry });
    }

    if (action === "execute") {
      const receipt = await PdamService.executePurchase({
        userId: body.userId,
        inquiryId: body.inquiryId,
        sourceId: body.sourceId,
        pin: body.pin,
        simulatePending: Boolean(body.simulatePending),
        simulateFailed: Boolean(body.simulateFailed),
        simulateDebitedFailure: Boolean(body.simulateDebitedFailure),
      });
      return NextResponse.json({ success: true, data: receipt });
    }

    if (action === "check-pending") {
      const receipt = await PdamService.refreshPendingStatus({
        userId: body.userId,
        transactionId: body.transactionId,
      });
      return NextResponse.json({ success: true, data: receipt });
    }

    return NextResponse.json(
      { success: false, error: "Aksi PDAM tidak dikenali." },
      { status: 400 }
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Input pembayaran PDAM tidak valid.",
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
            : "Gagal memproses pembayaran PDAM.",
      },
      { status: 400 }
    );
  }
}
