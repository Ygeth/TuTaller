// app/api/t/[slug]/appointments/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getTenantBySlug } from "@/lib/catalog/actions";
import { createClient } from "@/lib/supabase/server";
import { CreateAppointmentRequest } from "@/types/booking";
import { sendBookingConfirmationEmail } from "@/lib/email/booking-confirmation";
import { sendNewBookingNotificationEmail } from "@/lib/email/new-booking-notification";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body: CreateAppointmentRequest = await request.json();

    // Validate required fields
    if (!body.tenant_id || !body.date_time || !body.slot || !body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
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

    // Verify tenant ID matches
    if (tenant.id !== body.tenant_id) {
      return NextResponse.json(
        { error: "Tenant ID mismatch" },
        { status: 400 }
      );
    }

    // Check if tenant is active
    if (!tenant.is_active) {
      return NextResponse.json(
        { error: "Tenant is not active" },
        { status: 403 }
      );
    }

    const supabase = await createClient();

    // Check availability for the selected slot
    const date = new Date(body.date_time);
    const dateStr = date.toISOString().split('T')[0];
    
    const { data: existingAppointments, error: checkError } = await supabase
      .from("appointments")
      .select("id")
      .eq("tenant_id", tenant.id)
      .eq("date_time", body.date_time)
      .eq("slot", body.slot)
      .in("status", ["pending", "confirmed"]);

    if (checkError) {
      console.error("Error checking availability:", checkError);
      return NextResponse.json(
        { error: "Failed to check availability" },
        { status: 500 }
      );
    }

    // Get calendar config to check capacity
    const { data: calendarConfig, error: configError } = await supabase
      .from("calendar_config")
      .select("slot_capacity")
      .eq("tenant_id", tenant.id)
      .single();

    if (configError) {
      console.error("Error fetching calendar config:", configError);
      // Use default capacity of 2 if config not found
    }

    const capacity = calendarConfig?.slot_capacity || 2;
    const occupied = existingAppointments?.length || 0;

    if (occupied >= capacity) {
      return NextResponse.json(
        { error: "Slot is no longer available" },
        { status: 409 }
      );
    }

    // Create appointment
    const { data: appointment, error: appointmentError } = await supabase
      .from("appointments")
      .insert({
        tenant_id: tenant.id,
        user_id: body.user_id,
        booking_type: body.booking_type,
        date_time: body.date_time,
        slot: body.slot,
        car_id: body.car_id || null,
        guest_name: body.guest_name,
        guest_email: body.guest_email,
        guest_phone: body.guest_phone,
        car_info: body.car_info,
        cart_total: body.cart_total,
        payment_method: body.payment_method,
        paid: false, // Will be updated when payment is confirmed
        notes: body.notes,
        status: "pending",
      })
      .select()
      .single();

    if (appointmentError) {
      console.error("Error creating appointment:", appointmentError);
      return NextResponse.json(
        { error: "Failed to create appointment" },
        { status: 500 }
      );
    }

    // Create appointment items
    const itemsToInsert = body.items.map((item) => ({
      appointment_id: appointment.id,
      catalog_item_id: item.catalog_item_id,
      title: item.title,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }));

    const { error: itemsError } = await supabase
      .from("appointment_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("Error creating appointment items:", itemsError);
      // Rollback appointment creation
      await supabase.from("appointments").delete().eq("id", appointment.id);
      return NextResponse.json(
        { error: "Failed to create appointment items" },
        { status: 500 }
      );
    }

    // Fetch appointment items for email
    const { data: appointmentItems } = await supabase
      .from("appointment_items")
      .select("*")
      .eq("appointment_id", appointment.id);

    // Prepare email data
    const emailData = {
      id: appointment.id,
      date_time: appointment.date_time,
      slot: appointment.slot,
      car_info: appointment.car_info,
      guest_name: appointment.guest_name,
      guest_email: appointment.guest_email,
      guest_phone: appointment.guest_phone,
      cart_total: appointment.cart_total,
      payment_method: appointment.payment_method,
      notes: appointment.notes,
      items: appointmentItems?.map((item: any) => ({
        title: item.title,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })) || [],
    };

    // Prepare tenant data for emails
    const tenantEmailData = {
      name: tenant.name,
      slug: tenant.slug,
      logo_url: tenant.logo_url,
      email: tenant.email,
      phone: tenant.phone,
      address: tenant.address,
      city: tenant.city,
      province: tenant.province,
    };

    // Send confirmation email to customer
    const customerEmail = body.guest_email || (await supabase.from("profiles").select("email").eq("id", body.user_id).single())?.data?.email;
    const customerName = body.guest_name || (await supabase.from("profiles").select("display_name").eq("id", body.user_id).single())?.data?.display_name || "Cliente";

    if (customerEmail) {
      sendBookingConfirmationEmail(tenantEmailData, emailData, customerEmail, customerName).catch((err) => {
        console.error("Failed to send booking confirmation email:", err);
      });
    }

    // Send notification email to admin
    const notificationEmails = tenant.notification_emails || [];
    if (notificationEmails.length > 0) {
      sendNewBookingNotificationEmail(
        tenantEmailData,
        emailData,
        customerEmail || "No email",
        customerName,
        notificationEmails
      ).catch((err) => {
        console.error("Failed to send new booking notification email:", err);
      });
    }

    return NextResponse.json({
      success: true,
      appointmentId: appointment.id,
    });
  } catch (error) {
    console.error("Error in appointments API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
