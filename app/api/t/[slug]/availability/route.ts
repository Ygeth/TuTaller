// app/api/t/[slug]/availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getTenantBySlug } from "@/lib/catalog/actions";
import { getAvailabilityForDate } from "@/lib/calendar/availability";
import { isValid } from "date-fns";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get("date");

    // Validate date parameter
    if (!date) {
      return NextResponse.json(
        { error: "Date parameter is required" },
        { status: 400 }
      );
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 }
      );
    }

    // Get tenant by slug
    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      return NextResponse.json(
        { error: "Tenant not found" },
        { status: 404 }
      );
    }

    // Check if tenant is active
    if (!tenant.is_active) {
      return NextResponse.json(
        { error: "Tenant is not active" },
        { status: 403 }
      );
    }

    // Get availability for the date
    const availability = await getAvailabilityForDate(tenant.id, date);

    return NextResponse.json(availability);
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}
