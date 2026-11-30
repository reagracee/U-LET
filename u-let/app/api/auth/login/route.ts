import { NextResponse } from "next/server";
import {
  Step1IdentifierSchema,
  Step2OtpSchema,
  Step3PinSchema,
  ResendOtpSchema,
} from "@/modules/login/schemas/login.schema";
import { LoginService } from "@/modules/login/services/login.service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    switch (action) {
      case "check-identifier": {
        const parsed = Step1IdentifierSchema.safeParse({
          identifier: body.identifier,
          otpChannel: body.otpChannel,
          deviceId: body.deviceId,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Input tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await LoginService.checkIdentifier(parsed.data);
        return NextResponse.json({
          success: true,
          data: result,
        });
      }

      case "verify-otp": {
        const parsed = Step2OtpSchema.safeParse({
          userId: body.userId,
          otpCode: body.otpCode,
          deviceId: body.deviceId,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Kode OTP tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await LoginService.verifyOtp(parsed.data);
        return NextResponse.json({
          success: true,
          data: result,
        });
      }

      case "verify-pin": {
        const parsed = Step3PinSchema.safeParse({
          userId: body.userId,
          pin: body.pin,
          deviceId: body.deviceId,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "PIN tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await LoginService.verifyPin(parsed.data);

        // Set session token in HTTP-only cookie
        const response = NextResponse.json({
          success: true,
          data: result,
        });

        response.cookies.set("u_let_session", result.sessionToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7, // 7 hari
        });

        return response;
      }

      case "resend-otp": {
        const parsed = ResendOtpSchema.safeParse({
          userId: body.userId,
          otpChannel: body.otpChannel,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Permintaan tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await LoginService.resendOtp(parsed.data);
        return NextResponse.json({
          success: true,
          data: result,
        });
      }

      case "emergency-login": {
        const { userId, deviceId } = body;
        if (!userId) {
          return NextResponse.json({ success: false, error: "UserId diperlukan." }, { status: 400 });
        }
        const result = await LoginService.emergencyLogin({ userId, deviceId });
        const response = NextResponse.json({ success: true, data: result });
        response.cookies.set("u_let_session", result.sessionToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
        return response;
      }

      case "reset-pin": {
        const { userId, newPin, deviceId } = body;
        if (!userId || !newPin) {
          return NextResponse.json({ success: false, error: "Data reset PIN tidak lengkap." }, { status: 400 });
        }
        const result = await LoginService.resetPinAndLogin({ userId, newPin, deviceId });
        const response = NextResponse.json({ success: true, data: result });
        response.cookies.set("u_let_session", result.sessionToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
        return response;
      }

      default:
        return NextResponse.json(
          { success: false, error: "Aksi tidak dikenali." },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Terjadi kesalahan internal pada server.",
      },
      { status: 400 }
    );
  }
}
