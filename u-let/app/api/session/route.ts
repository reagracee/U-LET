import { NextRequest, NextResponse } from "next/server";
import { recordAppSession } from "@/modules/landing page/services/landing.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const userAgent = req.headers.get("user-agent") || undefined;
    const ipAddress = req.headers.get("x-forwarded-for") || undefined;

    const session = await recordAppSession({
      sessionId: body.sessionId,
      pilihan_aksi: body.pilihan_aksi,
      userAgent: body.userAgent || userAgent,
      ipAddress,
    });

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Gagal memproses sesi";
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
