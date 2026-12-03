import { NextRequest, NextResponse, connection } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { SplitBillService } from "@/modules/split bill/services/split-bill.service";
import { contactSearchQuerySchema } from "@/modules/split bill/schemas/split-bill.schema";

export async function GET(request: NextRequest) {
  try {
    await connection();
    const { searchParams } = new URL(request.url);
    const parsed = contactSearchQuerySchema.parse({
      userId: searchParams.get("userId") || undefined,
      q: searchParams.get("q") || "",
    });
    const contacts = await SplitBillService.searchContacts(parsed.userId, parsed.q);
    return NextResponse.json({ success: true, contacts });
  } catch (error: unknown) {
    unstable_rethrow(error);
    console.error("GET /api/split-bill/contacts error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal mencari pengguna U-LET.",
      },
      { status: 400 }
    );
  }
}
