import { NextRequest, NextResponse } from "next/server";
import { BudgetService } from "@/modules/smart budgeting/services/budget.service";
import {
  queryBudgetSchema,
  saveBudgetSchema,
} from "@/modules/smart budgeting/schemas/budget.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const queryRaw = {
      periode: searchParams.get("periode") || "MONTHLY",
      year: searchParams.get("year") || 2026,
      month: searchParams.get("month") || 11,
      weekNumber: searchParams.get("weekNumber") || undefined,
    };

    const parsed = queryBudgetSchema.parse(queryRaw);
    const data = await BudgetService.getSmartBudgetData(userId, parsed);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Budget GET Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal memuat data anggaran.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed = saveBudgetSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Data anggaran tidak valid.";
      return NextResponse.json(
        {
          success: false,
          error: firstError,
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || undefined;

    const data = await BudgetService.saveBudget(userId, parsed.data);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Budget POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Gagal menyimpan alokasi anggaran.",
      },
      { status: 400 }
    );
  }
}
