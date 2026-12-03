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

    const jakartaNow = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const defaultYear = Number(
      jakartaNow.find((p) => p.type === "year")?.value || 2026
    );
    const defaultMonth = Number(
      jakartaNow.find((p) => p.type === "month")?.value || 12
    );

    const queryRaw = {
      periode: searchParams.get("periode") || "MONTHLY",
      year: searchParams.get("year") || defaultYear,
      month: searchParams.get("month") || defaultMonth,
      weekNumber: searchParams.get("weekNumber") || undefined,
      autoLatest: searchParams.get("autoLatest") === "1" ? true : undefined,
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
    const userId = parsed.data.userId || searchParams.get("userId") || undefined;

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
