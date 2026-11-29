import { NextRequest, NextResponse } from "next/server";
import { AkunTertautService } from "@/modules/akun tertaut/services/akun-tertaut.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await AkunTertautService.getAccounts(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("GET /api/ewallet error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mengambil data akun tertaut" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case "verify-number": {
        const result = AkunTertautService.verifyIdentifier({
          providerId: body.providerId,
          kind: body.kind,
          identifier: body.identifier,
        });
        return NextResponse.json(result);
      }

      case "connect": {
        const result = await AkunTertautService.connectAccount({
          userId: body.userId,
          providerId: body.providerId,
          identifier: body.identifier,
          consentGiven: body.consentGiven,
          simulatedBalance: body.simulatedBalance,
        });
        return NextResponse.json(result);
      }

      case "disconnect": {
        const result = await AkunTertautService.disconnectAccount({
          userId: body.userId,
          accountId: body.accountId,
        });
        return NextResponse.json(result);
      }

      case "toggle-privacy": {
        const result = await AkunTertautService.togglePrivacy(body.userId, body.enabled);
        return NextResponse.json(result);
      }

      default:
        return NextResponse.json(
          { success: false, error: "Aksi tidak dikenali" },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("POST /api/ewallet error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses permintaan" },
      { status: 400 }
    );
  }
}
