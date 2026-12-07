import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { GameService } from "@/modules/top up game/services/game.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await GameService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/game error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal memuat layanan Top Up Game.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "purchase") {
      const receipt = await GameService.executePurchase({
        userId: body.userId,
        gameCode: body.gameCode,
        productId: body.productId,
        sourceId: body.sourceId,
        accountDetails: body.accountDetails || {},
        pin: body.pin,
        simulatePending: Boolean(body.simulatePending),
        simulateFailed: Boolean(body.simulateFailed),
        simulateDebitedFailure: Boolean(body.simulateDebitedFailure),
      });
      return NextResponse.json({ success: true, receipt });
    }

    if (action === "refresh_status") {
      const receipt = await GameService.refreshPendingStatus({
        userId: body.userId,
        transactionId: body.transactionId,
      });
      return NextResponse.json({ success: true, receipt });
    }

    return NextResponse.json(
      { success: false, error: "Aksi Top Up Game tidak dikenali." },
      { status: 400 }
    );
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Data pembelian top up game tidak valid.",
        },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Gagal memproses transaksi top up game.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
