import { NextRequest, NextResponse } from "next/server";
import { SubscriptionService } from "@/modules/subscription reminder/services/subscription.service";
import {
  subscriptionActionSchema,
  updateSubscriptionSchema,
} from "@/modules/subscription reminder/schemas/subscription.schema";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateSubscriptionSchema.safeParse(body);

    if (!parsed.success) {
      const firstErr =
        parsed.error.issues[0]?.message || "Data pembaruan tidak valid.";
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

    const updated = await SubscriptionService.updateSubscription(
      id,
      userId,
      parsed.data
    );

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    console.error("Subscription PUT Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memperbarui data langganan.",
      },
      { status: 400 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = subscriptionActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Aksi langganan tidak valid." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const userId = parsed.data.userId || searchParams.get("userId") || undefined;

    const updated = await SubscriptionService.handleAction(
      id,
      userId,
      parsed.data.action
    );

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    console.error("Subscription PATCH Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memperbarui status langganan.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const result = await SubscriptionService.deleteSubscription(id, userId);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Subscription DELETE Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal menghapus langganan.",
      },
      { status: 400 }
    );
  }
}
