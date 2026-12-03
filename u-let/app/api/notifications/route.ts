import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { NotificationCenterService } from "@/lib/notifications.service";

export async function GET(request: NextRequest) {
  try {
    await connection();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || undefined;
    const data = await NotificationCenterService.getNotificationsForUser(userId);
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/notifications error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat pusat notifikasi.",
      },
      { status: 500 }
    );
  }
}
