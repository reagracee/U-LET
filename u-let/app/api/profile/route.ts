import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/modules/profil & pengaturan akun/services/profile.service";
import {
  updateProfileSchema,
  changePinSchema,
  verifyEmailSchema,
  deleteAccountSchema,
  languageSchema,
  ratingSchema,
} from "@/modules/profil & pengaturan akun/schemas/profile.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await ProfileService.getProfileData(userId);
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Profile GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat profil pengguna" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    switch (action) {
      // AC-03 & AC-04: Update Profile Data
      case "update-profile": {
        const parsed = updateProfileSchema.safeParse({
          namaLengkap: body.namaLengkap,
          nomorHp: body.nomorHp,
          email: body.email,
          urlFotoProfil: body.urlFotoProfil,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Data profil tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const updated = await ProfileService.updateProfile(body.userId, parsed.data);
        return NextResponse.json({ success: true, data: updated });
      }

      // Verifikasi Email: Kirim OTP
      case "send-email-otp": {
        if (!body.email) {
          return NextResponse.json({ success: false, error: "Email wajib disertakan" }, { status: 400 });
        }
        const result = await ProfileService.sendEmailOtp(body.userId, body.email);
        return NextResponse.json(result);
      }

      // Verifikasi Email: Verifikasi OTP
      case "verify-email-otp": {
        const parsed = verifyEmailSchema.safeParse({
          email: body.email,
          kodeOtp: body.kodeOtp,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Kode OTP tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await ProfileService.verifyEmailOtp(body.userId, parsed.data.email, parsed.data.kodeOtp);
        return NextResponse.json(result);
      }

      // AC-05 & BR-02: Ubah 6-Digit PIN Keamanan
      case "change-pin": {
        const parsed = changePinSchema.safeParse({
          pinLama: body.pinLama,
          pinBaru: body.pinBaru,
          konfirmasiPinBaru: body.konfirmasiPinBaru,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Konfigurasi PIN tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await ProfileService.changePin(body.userId, parsed.data);
        return NextResponse.json(result);
      }

      // AC-06: Ubah Preferensi Bahasa
      case "change-language": {
        const parsed = languageSchema.safeParse({
          language: body.language,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Bahasa tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await ProfileService.changeLanguage(body.userId, parsed.data.language);
        return NextResponse.json(result);
      }

      // AC-05 & BR-03: Hapus Akun Permanen
      case "delete-account": {
        const parsed = deleteAccountSchema.safeParse({
          pin: body.pin,
          konfirmasi: true,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Konfirmasi penghapusan tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await ProfileService.deleteAccount(body.userId, parsed.data.pin);
        return NextResponse.json(result);
      }

      // AC-07 & BR-04: Logout Sesi
      case "logout": {
        const result = await ProfileService.logout(body.userId);
        return NextResponse.json(result);
      }

      // Rating U-LET
      case "submit-rating": {
        const parsed = ratingSchema.safeParse({
          rating: body.rating,
          kategori: body.kategori,
          catatan: body.catatan,
        });

        if (!parsed.success) {
          return NextResponse.json({ success: false, error: "Rating tidak valid" }, { status: 400 });
        }

        return NextResponse.json({ success: true, message: "Terima kasih atas penilaian Anda!" });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Action '${action}' tidak dikenali` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("Profile POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses permintaan profil" },
      { status: 500 }
    );
  }
}
