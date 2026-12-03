import { NextRequest, NextResponse } from "next/server";
import { SubscriptionService } from "@/modules/subscription reminder/services/subscription.service";
import { subscriptionPayloadSchema } from "@/modules/subscription reminder/schemas/subscription.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await SubscriptionService.getDashboardPayload(userId);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Subscription GET Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memuat data langganan.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = subscriptionPayloadSchema.safeParse(body);

    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message || "Data langganan tidak valid.";
      return NextResponse.json(
        {
          success: false,
          error: firstErr,
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const userId = parsed.data.userId || searchParams.get("userId") || undefined;

    const created = await SubscriptionService.createSubscription(
      userId,
      parsed.data
    );

    return NextResponse.json({
      success: true,
      data: created,
    });
  } catch (error: any) {
    console.error("Subscription POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal menambahkan langganan baru.",
      },
      { status: 400 }
    );
  }
}
