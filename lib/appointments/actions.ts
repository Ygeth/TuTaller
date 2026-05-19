// lib/appointments/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface Appointment {
  id: string;
  tenant_id: string;
  user_id: string | null;
  booking_type: "registered" | "guest";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  date_time: string;
  slot: string;
  car_id: string | null;
  car_info: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cart_total: number | null;
  paid: boolean;
  payment_method: "cash" | "online" | null;
  payment_intent_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentItem {
  id: string;
  appointment_id: string;
  catalog_item_id: string | null;
  title: string;
  quantity: number;
  unit_price: number;
}

export interface AppointmentWithItems extends Appointment {
  items: AppointmentItem[];
  appointment_items?: AppointmentItem[];
}

export async function getAppointments(filters?: {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}) {
  const supabase = await createClient();

  // Get the current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get the tenant_id for the admin
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // Build query
  let query = supabase
    .from("appointments")
    .select(`
      *,
      appointment_items (*)
    `)
    .eq("tenant_id", tenant_id)
    .order("date_time", { ascending: true });

  // Apply filters
  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.dateFrom) {
    query = query.gte("date_time", filters.dateFrom);
  }

  if (filters?.dateTo) {
    query = query.lte("date_time", filters.dateTo);
  }

  if (filters?.search) {
    query = query.or(`guest_name.ilike.%${filters.search}%,guest_email.ilike.%${filters.search}%,guest_phone.ilike.%${filters.search}%,car_info.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  // Map appointment_items to items and ensure it's always an array
  return (data as any[]).map((apt) => ({
    ...apt,
    items: apt.appointment_items || [],
  })) as AppointmentWithItems[];
}

export async function getAppointmentById(id: string) {
  const supabase = await createClient();

  // Get the current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get the tenant_id for the admin
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // Get appointment with items
  const { data, error } = await supabase
    .from("appointments")
    .select(`
      *,
      appointment_items (*),
      profiles!appointments_user_id_fkey (display_name, email, phone)
    `)
    .eq("id", id)
    .eq("tenant_id", tenant_id)
    .single();

  if (error) throw new Error(error.message);

  // Map appointment_items to items and ensure it's always an array
  const mappedData = {
    ...data,
    items: (data as any).appointment_items || [],
  };

  return mappedData as AppointmentWithItems & { profiles?: { display_name: string | null; email: string; phone: string | null } };
}

export async function updateAppointmentStatus(id: string, status: "pending" | "confirmed" | "completed" | "cancelled") {
  const supabase = await createClient();

  // Get the current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get the tenant_id for the admin
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // Update appointment status
  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .eq("tenant_id", tenant_id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/citas");
  return { success: true };
}

export async function createManualAppointment(data: {
  booking_type: "registered" | "guest";
  user_id?: string;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  date_time: string;
  slot: string;
  car_id?: string | null;
  car_info?: string;
  items: Array<{
    catalog_item_id: string;
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  notes?: string;
  payment_method?: "cash" | "online";
}) {
  const supabase = await createClient();

  // Get the current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get the tenant_id for the admin
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // Calculate cart total
  const cart_total = data.items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );

  // Create appointment
  const { data: appointment, error: appointmentError } = await supabase
    .from("appointments")
    .insert({
      tenant_id,
      user_id: data.user_id || null,
      booking_type: data.booking_type,
      status: "confirmed",
      date_time: data.date_time,
      slot: data.slot,
      car_id: data.car_id || null,
      car_info: data.car_info || null,
      guest_name: data.guest_name || null,
      guest_email: data.guest_email || null,
      guest_phone: data.guest_phone || null,
      cart_total,
      paid: data.payment_method === "online" ? false : true,
      payment_method: data.payment_method || "cash",
      notes: data.notes || null,
    })
    .select()
    .single();

  if (appointmentError) throw new Error(appointmentError.message);

  // Create appointment items
  const { error: itemsError } = await supabase
    .from("appointment_items")
    .insert(
      data.items.map((item) => ({
        appointment_id: appointment.id,
        catalog_item_id: item.catalog_item_id,
        title: item.title,
        quantity: item.quantity,
        unit_price: item.unit_price,
      }))
    );

  if (itemsError) throw new Error(itemsError.message);

  revalidatePath("/admin/citas");
  return { success: true, appointmentId: appointment.id };
}

export async function searchUsers(query: string) {
  const supabase = await createClient();

  // Get the current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get the tenant_id for the admin
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // Search users by email, display_name, or phone
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, email, phone")
    .or(`email.ilike.%${query}%,display_name.ilike.%${query}%,phone.ilike.%${query}%`)
    .eq("role", "customer")
    .limit(10);

  if (error) throw new Error(error.message);

  return data || [];
}
