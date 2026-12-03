import { NextRequest, NextResponse } from "next/server";
import {
  TransferService,
  SUPPORTED_BANKS,
  SUPPORTED_EWALLETS,
} from "@/modules/transfer/services/transfer.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;

    const sources = await TransferService.getFundingSources(userId);
    const user = await TransferService.resolveUser(userId);

    return NextResponse.json({
      success: true,
      banks: SUPPORTED_BANKS,
      ewallets: SUPPORTED_EWALLETS,
      sources,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        nomorHp: user.nomor_hp,
        statusKyc: user.status_kyc,
      },
      data: {
        sources,
        banks: SUPPORTED_BANKS,
        ewallets: SUPPORTED_EWALLETS,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          nomorHp: user.nomor_hp,
          statusKyc: user.status_kyc,
        },
      },
    });
  } catch (error: any) {
    console.error("GET /api/transfer error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat data transfer" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case "inquire": {
        const result = await TransferService.inquireRecipient(
          body.destinationType,
          body.provider,
          body.targetNumber,
          body.userId
        );
        return NextResponse.json({ success: true, data: result });
      }

      case "execute": {
        const receipt = await TransferService.executeTransfer({
          userId: body.userId,
          destinationType: body.destinationType,
          provider: body.provider,
          targetNumber: body.targetNumber,
          recipientName: body.recipientName,
          amount: body.amount,
          category: body.category,
          notes: body.notes,
          paymentMethod: body.paymentMethod,
          allocations: body.allocations,
          pin: body.pin,
          simulateFailure: body.simulateFailure,
        });
        return NextResponse.json({ success: true, data: receipt, receipt });
      }

      default:
        return NextResponse.json(
          { success: false, error: "Aksi tidak dikenali" },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("POST /api/transfer error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses transfer" },
      { status: 400 }
    );
  }
}
