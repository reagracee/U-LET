import { NextResponse } from "next/server";
import {
  Step1DataDiriSchema,
  Step2OtpSchema,
  Step3PinSchema,
} from "@/modules/registrasi/schemas/registrasi.schema";
import { RegistrasiService } from "@/modules/registrasi/services/registrasi.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    switch (action) {
      case "start-registration": {
        const parsed = Step1DataDiriSchema.safeParse({
          nama: body.nama,
          nomorHp: body.nomorHp,
          email: body.email,
          kanalPengiriman: body.kanalPengiriman,
          password: body.password,
          persetujuan: true,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Data tidak valid";
          return NextResponse.json({ error: firstErr }, { status: 400 });
        }

        const result = await RegistrasiService.startRegistration({
          nama: parsed.data.nama,
          nomorHp: parsed.data.nomorHp,
          email: parsed.data.email,
          kanalPengiriman: parsed.data.kanalPengiriman,
          password: parsed.data.password,
        });

        return NextResponse.json({
          success: true,
          ...result,
        });
      }

      case "verify-otp": {
        const { userId, otpCode } = body;
        if (!userId || !otpCode) {
          return NextResponse.json(
            { error: "ID pengguna dan kode OTP wajib disertakan" },
            { status: 400 }
          );
        }

        const parsedOtp = Step2OtpSchema.safeParse({ otpCode });
        if (!parsedOtp.success) {
          return NextResponse.json(
            { error: parsedOtp.error.issues[0]?.message || "Kode OTP tidak valid" },
            { status: 400 }
          );
        }

        const result = await RegistrasiService.verifyOtp(userId, otpCode);
        return NextResponse.json({
          ...result,
        });
      }

      case "resend-otp": {
        const { userId, kanalPengiriman } = body;
        if (!userId) {
          return NextResponse.json({ error: "ID pengguna tidak ditemukan" }, { status: 400 });
        }

        const result = await RegistrasiService.resendOtp(userId, kanalPengiriman);
        return NextResponse.json({
          success: true,
          ...result,
        });
      }

      case "set-pin": {
        const { userId, pin, password } = body;
        if (!userId || !pin) {
          return NextResponse.json(
            { error: "ID pengguna dan PIN wajib disertakan" },
            { status: 400 }
          );
        }

        const parsedPin = Step3PinSchema.safeParse({ pin, confirmPin: pin });
        if (!parsedPin.success) {
          return NextResponse.json(
            { error: parsedPin.error.issues[0]?.message || "PIN tidak valid" },
            { status: 400 }
          );
        }

        const user = await RegistrasiService.setPinAndPassword(userId, pin, password);
        return NextResponse.json({
          success: true,
          user,
        });
      }

      case "update-kyc": {
        const { userId, choice } = body;
        if (!userId) {
          return NextResponse.json({ error: "ID pengguna tidak ditemukan" }, { status: 400 });
        }

        const user = await RegistrasiService.updateKyc(userId, choice || "later");
        return NextResponse.json({
          success: true,
          user,
        });
      }

      default:
        return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
