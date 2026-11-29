import { NextRequest, NextResponse } from "next/server";
import {
  TogglePrivacyModeSchema,
  SyncBalanceSchema,
  ConnectEwalletSchema,
  QuickTransactionSchema,
} from "@/modules/dashboard/schemas/dashboard.schema";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await DashboardService.getDashboardData(userId);
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Dashboard GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memuat data dashboard." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    switch (action) {
      case "toggle-privacy": {
        const parsed = TogglePrivacyModeSchema.safeParse({
          userId: body.userId,
          enabled: body.enabled,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Input tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await DashboardService.togglePrivacyMode(
          parsed.data.userId,
          parsed.data.enabled
        );
        return NextResponse.json(result);
      }

      case "sync-balance": {
        const parsed = SyncBalanceSchema.safeParse({
          userId: body.userId,
        });

        if (!parsed.success) {
          return NextResponse.json({ success: false, error: "ID Pengguna tidak valid." }, { status: 400 });
        }

        const result = await DashboardService.syncBalance(parsed.data.userId);
        return NextResponse.json(result);
      }

      case "connect-ewallet": {
        const parsed = ConnectEwalletSchema.safeParse({
          userId: body.userId,
          namaProvider: body.namaProvider,
          nomorAkunEwallet: body.nomorAkunEwallet,
          saldoAwal: body.saldoAwal,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Data e-wallet tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await DashboardService.connectEwallet(parsed.data);
        return NextResponse.json(result);
      }

      case "quick-transaction": {
        const parsed = QuickTransactionSchema.safeParse({
          userId: body.userId,
          jenisTransaksi: body.jenisTransaksi,
          metodeAtauTujuan: body.metodeAtauTujuan,
          nominal: body.nominal,
          arahArusDana: body.arahArusDana,
          pin: body.pin,
        });

        if (!parsed.success) {
          const firstErr = parsed.error.issues[0]?.message || "Data transaksi tidak valid";
          return NextResponse.json({ success: false, error: firstErr }, { status: 400 });
        }

        const result = await DashboardService.executeQuickTransaction(parsed.data);
        return NextResponse.json(result);
      }

      case "toggle-kyc": {
        if (!body.userId) {
          return NextResponse.json({ success: false, error: "ID Pengguna wajib diisi." }, { status: 400 });
        }
        const result = await DashboardService.toggleKyc(body.userId);
        return NextResponse.json(result);
      }

      default:
        return NextResponse.json(
          { success: false, error: "Aksi tidak dikenali." },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("Dashboard POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Terjadi kesalahan internal server." },
      { status: 400 }
    );
  }
}
