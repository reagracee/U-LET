import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { SplitBillService } from "@/modules/split bill/services/split-bill.service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const bill = await SplitBillService.getSplitBillById(id, userId);
    return NextResponse.json({ success: true, data: bill });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat detail Split Bill." },
      { status: 404 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = body?.action;

    if (action === "pay") {
      const result = await SplitBillService.paySplitBillMember(id, {
        userId: body.userId,
        sourceId: body.sourceId,
        pin: body.pin,
        simulateFailure: Boolean(body.simulateFailure),
      });
      return NextResponse.json({ success: true, data: result });
    }

    if (action === "cancel") {
      const bill = await SplitBillService.cancelSplitBill(id, {
        userId: body.userId,
      });
      return NextResponse.json({ success: true, data: bill });
    }

    return NextResponse.json(
      { success: false, error: "Aksi Split Bill tidak dikenali." },
      { status: 400 }
    );
  } catch (error: any) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Input pembayaran tidak valid.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses aksi Split Bill." },
      { status: 400 }
    );
  }
}
