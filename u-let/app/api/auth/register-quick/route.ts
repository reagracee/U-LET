import { NextRequest, NextResponse } from "next/server";
import { processAuthFromLanding } from "@/modules/landing page/services/landing.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userAgent = req.headers.get("user-agent") || undefined;
    const ipAddress = req.headers.get("x-forwarded-for") || undefined;

    const result = await processAuthFromLanding(body, {
      userAgent,
      ipAddress,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Gagal memproses autentikasi";
    return NextResponse.json(
      {
        success: false,
        error: msg,
      },
      { status: 400 }
    );
  }
}
