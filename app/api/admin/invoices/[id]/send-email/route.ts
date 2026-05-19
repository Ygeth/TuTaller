// app/api/admin/invoices/[id]/send-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendInvoiceEmail } from "@/lib/billing/invoice-actions";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const baseUrl = body.baseUrl ?? request.nextUrl.origin;

    await sendInvoiceEmail(id, baseUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error sending invoice email:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error enviando email" },
      { status: 500 }
    );
  }
}
