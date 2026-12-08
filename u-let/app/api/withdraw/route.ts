import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { withdrawPostActionSchema } from "@/modules/withdraw/schemas/withdraw.schema";
import { WithdrawService } from "@/modules/withdraw/services/withdraw.service";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const userId = request.nextUrl.searchParams.get("userId") || undefined;
    const data = await WithdrawService.getBootstrapData(userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/withdraw error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat data layanan Withdraw.",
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

    const parsed = withdrawPostActionSchema.parse(body);

    if (parsed.action === "create") {
      const data = await WithdrawService.createWithdraw(parsed, userId);
      return NextResponse.json({ success: true, data });
    }

    if (parsed.action === "confirm-disbursement") {
      const data = await WithdrawService.confirmDisbursement(parsed, userId);
      return NextResponse.json({ success: true, data });
    }

    if (parsed.action === "resolve-expired") {
      const data = await WithdrawService.resolveExpired(parsed, userId);
      return NextResponse.json({ success: true, data });
    }

    const data = await WithdrawService.cancelWithdraw(parsed, userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Data withdraw tidak valid.",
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
            : "Gagal memproses transaksi Withdraw.",
      },
      { status: 400 }
    );
  }
}
