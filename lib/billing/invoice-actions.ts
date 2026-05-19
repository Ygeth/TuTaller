// lib/billing/invoice-actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface Invoice {
  id: string;
  tenant_id: string;
  appointment_id: string | null;
  invoice_number: string;
  issue_date: string;
  client_name: string;
  client_email: string | null;
  client_address: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: "draft" | "issued" | "cancelled";
  created_at: string;
  updated_at: string;
}

export interface InvoiceWithAppointment extends Invoice {
  appointments?: {
    date_time: string;
    slot: string;
    car_info: string | null;
    appointment_items: Array<{
      title: string;
      quantity: number;
      unit_price: number;
    }>;
  } | null;
}

async function getTenantId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  return memberData.tenant_id as string;
}

export async function createInvoiceFromAppointment(appointmentId: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  // Fetch the appointment + items
  const { data: apt, error: aptError } = await supabase
    .from("appointments")
    .select(
      `
      *,
      appointment_items (*),
      profiles!appointments_user_id_fkey (display_name, email)
    `
    )
    .eq("id", appointmentId)
    .eq("tenant_id", tenant_id)
    .single();

  if (aptError || !apt) throw new Error("Cita no encontrada");
  if (apt.status !== "completed") throw new Error("Solo se pueden facturar citas completadas");

  // Check if invoice already exists for this appointment
  const { data: existing } = await supabase
    .from("invoices")
    .select("id")
    .eq("appointment_id", appointmentId)
    .eq("tenant_id", tenant_id)
    .neq("status", "cancelled")
    .maybeSingle();

  if (existing) throw new Error("Ya existe una factura para esta cita");

  // Generate invoice number via DB function (race-condition safe)
  const { data: numData, error: numError } = await supabase.rpc(
    "generate_invoice_number",
    { p_tenant_id: tenant_id }
  );
  if (numError) throw new Error("Error generando número de factura: " + numError.message);

  const invoice_number = numData as string;

  // Resolve client name/email
  const client_name =
    apt.booking_type === "registered" && (apt as any).profiles
      ? ((apt as any).profiles.display_name ?? (apt as any).profiles.email)
      : (apt.guest_name ?? "Cliente");
  const client_email =
    apt.booking_type === "registered" && (apt as any).profiles
      ? (apt as any).profiles.email
      : apt.guest_email;

  // Calculate totals
  const subtotal = apt.cart_total ?? 0;
  const tax_rate = 21.0;
  const tax_amount = parseFloat(((subtotal * tax_rate) / 100).toFixed(2));
  const total = parseFloat((subtotal + tax_amount).toFixed(2));

  const { data: invoice, error: invError } = await supabase
    .from("invoices")
    .insert({
      tenant_id,
      appointment_id: appointmentId,
      invoice_number,
      issue_date: new Date().toISOString().split("T")[0],
      client_name,
      client_email: client_email ?? null,
      client_address: null,
      subtotal,
      tax_rate,
      tax_amount,
      total,
      status: "draft",
    })
    .select()
    .single();

  if (invError) throw new Error(invError.message);

  revalidatePath("/admin/facturas");
  revalidatePath(`/admin/citas/${appointmentId}`);

  return invoice as Invoice;
}

export async function getInvoices(filters?: {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  let query = supabase
    .from("invoices")
    .select(
      `
      *,
      appointments (date_time, slot, car_info)
    `
    )
    .eq("tenant_id", tenant_id)
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }
  if (filters?.dateFrom) {
    query = query.gte("issue_date", filters.dateFrom);
  }
  if (filters?.dateTo) {
    query = query.lte("issue_date", filters.dateTo);
  }
  if (filters?.search) {
    query = query.or(
      `client_name.ilike.%${filters.search}%,client_email.ilike.%${filters.search}%,invoice_number.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return data as InvoiceWithAppointment[];
}

export async function getInvoiceById(id: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  const { data, error } = await supabase
    .from("invoices")
    .select(
      `
      *,
      appointments (
        date_time, slot, car_info,
        appointment_items (title, quantity, unit_price)
      )
    `
    )
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (error) throw new Error(error.message);

  return data as InvoiceWithAppointment;
}

export async function updateInvoice(
  id: string,
  updates: {
    client_name?: string;
    client_email?: string | null;
    client_address?: string | null;
    tax_rate?: number;
    issue_date?: string;
  }
) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  // Verify status is draft
  const { data: current, error: fetchError } = await supabase
    .from("invoices")
    .select("status, subtotal")
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (fetchError || !current) throw new Error("Factura no encontrada");
  if (current.status !== "draft") throw new Error("Solo se pueden editar facturas en borrador");

  // Recalculate tax if tax_rate changed
  let extra: Record<string, number> = {};
  if (updates.tax_rate !== undefined) {
    const tax_amount = parseFloat(
      ((current.subtotal * updates.tax_rate) / 100).toFixed(2)
    );
    const total = parseFloat((current.subtotal + tax_amount).toFixed(2));
    extra = { tax_amount, total };
  }

  const { data, error } = await supabase
    .from("invoices")
    .update({ ...updates, ...extra })
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/admin/facturas");
  revalidatePath(`/admin/facturas/${id}`);

  return data as Invoice;
}

export async function issueInvoice(id: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  const { data: current } = await supabase
    .from("invoices")
    .select("status")
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (!current || current.status !== "draft") {
    throw new Error("Solo se pueden emitir facturas en borrador");
  }

  const { data, error } = await supabase
    .from("invoices")
    .update({ status: "issued" })
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/admin/facturas");
  revalidatePath(`/admin/facturas/${id}`);

  return data as Invoice;
}

export async function cancelInvoice(id: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  const { data: current } = await supabase
    .from("invoices")
    .select("status")
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (!current) throw new Error("Factura no encontrada");
  if (current.status === "cancelled") throw new Error("La factura ya está anulada");

  const { data, error } = await supabase
    .from("invoices")
    .update({ status: "cancelled" })
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/admin/facturas");
  revalidatePath(`/admin/facturas/${id}`);

  return data as Invoice;
}

export async function sendInvoiceEmail(id: string, baseUrl: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  // Fetch invoice + appointment items
  const { data: invoice, error: invError } = await supabase
    .from("invoices")
    .select(
      `
      *,
      appointments (
        appointment_items (title, quantity, unit_price)
      )
    `
    )
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (invError || !invoice) throw new Error("Factura no encontrada");
  if (!invoice.client_email) throw new Error("La factura no tiene email de cliente");

  // Fetch tenant info
  const { data: tenant } = await supabase
    .from("tenants")
    .select("name, slug, address, city, province, phone, email, logo_url")
    .eq("id", tenant_id)
    .single();

  if (!tenant) throw new Error("Taller no encontrado");

  const items: Array<{ title: string; quantity: number; unit_price: number }> =
    (invoice as any).appointments?.appointment_items ?? [];

  const pdfUrl = `${baseUrl}/api/admin/invoices/${id}/pdf`;

  const { sendInvoiceEmail: sendEmail } = await import("@/lib/email/invoice");

  await sendEmail({
    tenant: {
      name: tenant.name,
      slug: tenant.slug,
      logo_url: tenant.logo_url,
      email: tenant.email,
      phone: tenant.phone,
      address: tenant.address,
      city: tenant.city,
      province: tenant.province,
    },
    invoice: {
      id,
      invoice_number: invoice.invoice_number,
      issue_date: invoice.issue_date,
      client_name: invoice.client_name,
      client_email: invoice.client_email,
      subtotal: invoice.subtotal,
      tax_rate: invoice.tax_rate,
      tax_amount: invoice.tax_amount,
      total: invoice.total,
      status: invoice.status,
    },
    items,
    pdfUrl,
  });

  return { success: true };
}

export async function getInvoiceForAppointment(appointmentId: string) {
  const supabase = await createClient();
  const tenant_id = await getTenantId(supabase);

  const { data, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, status")
    .eq("appointment_id", appointmentId)
    .eq("tenant_id", tenant_id)
    .neq("status", "cancelled")
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data as { id: string; invoice_number: string; status: string } | null;
}
