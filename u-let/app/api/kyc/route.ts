import { NextRequest, NextResponse } from "next/server";
import { KycService } from "@/modules/verifikasi KTP/services/kyc.service";
import {
  submitKtpSchema,
  submitLivenessSchema,
  deferKycSchema,
} from "@/modules/verifikasi KTP/schemas/kyc.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await KycService.getKycStatus(userId);
    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (error: any) {
    console.error("KYC GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat status verifikasi identitas." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    switch (action) {
      // AC-01: Deferred e-KYC (Tunda Verifikasi)
      case "defer": {
        const parsed = deferKycSchema.safeParse({
          userId: body.userId || "demo-user-id",
          reason: body.reason,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Input tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await KycService.deferKyc(parsed.data.userId);
        return NextResponse.json(result);
      }

      // AC-02: Submit Foto KTP & Hasil OCR
      case "submit-ktp": {
        const parsed = submitKtpSchema.safeParse({
          userId: body.userId || "demo-user-id",
          urlFotoKtp: body.urlFotoKtp,
          ocrData: body.ocrData,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Data KTP / OCR tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await KycService.submitKtp(parsed.data.userId, parsed.data);
        return NextResponse.json(result);
      }

      // AC-03 & AC-04: Liveness Check Biometrik Wajah & Upgrade Status ke VERIFIED
      case "submit-liveness": {
        const parsed = submitLivenessSchema.safeParse({
          userId: body.userId || "demo-user-id",
          tokenLiveness: body.tokenLiveness,
          livenessScore: body.livenessScore,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Verifikasi wajah tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await KycService.submitLivenessAndVerify(parsed.data.userId, parsed.data);
        return NextResponse.json(result);
      }

      default:
        return NextResponse.json(
          { success: false, error: `Action '${action}' tidak dikenali` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("KYC POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses verifikasi e-KYC" },
      { status: 500 }
    );
  }
}
