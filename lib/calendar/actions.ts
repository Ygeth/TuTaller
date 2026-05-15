// lib/calendar/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { CalendarConfig, WorkingHours } from "@/types/calendar";

export async function getCalendarConfigForAdmin() {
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

  // Get calendar config
  const { data, error } = await supabase
    .from("calendar_config")
    .select("*")
    .eq("tenant_id", tenant_id)
    .single();

  if (error) {
    // If no config exists, return default config
    if (error.code === "PGRST116") {
      return {
        id: "",
        tenant_id,
        slot_capacity: 2,
        working_hours: {
          mon: { start: "09:00", end: "18:00" },
          tue: { start: "09:00", end: "18:00" },
          wed: { start: "09:00", end: "18:00" },
          thu: { start: "09:00", end: "18:00" },
          fri: { start: "09:00", end: "18:00" },
          sat: { start: "09:00", end: "14:00" },
          sun: { start: "00:00", end: "00:00" },
        },
        slot_duration: 60,
        blocked_dates: [],
      } as CalendarConfig;
    }
    throw new Error(error.message);
  }

  return data as CalendarConfig;
}

export async function updateCalendarConfig(formData: {
  slot_capacity: number;
  working_hours: WorkingHours;
  slot_duration: number;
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

  // Check if config exists
  const { data: existingConfig } = await supabase
    .from("calendar_config")
    .select("id")
    .eq("tenant_id", tenant_id)
    .single();

  if (existingConfig) {
    // Update existing config
    const { error } = await supabase
      .from("calendar_config")
      .update({
        slot_capacity: formData.slot_capacity,
        working_hours: formData.working_hours,
        slot_duration: formData.slot_duration,
      })
      .eq("tenant_id", tenant_id);

    if (error) throw new Error(error.message);
  } else {
    // Create new config
    const { error } = await supabase
      .from("calendar_config")
      .insert({
        tenant_id,
        slot_capacity: formData.slot_capacity,
        working_hours: formData.working_hours,
        slot_duration: formData.slot_duration,
        blocked_dates: [],
      });

    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/calendario");
  return { success: true };
}

export async function blockDate(date: string) {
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

  // Get current config
  const { data: config } = await supabase
    .from("calendar_config")
    .select("blocked_dates")
    .eq("tenant_id", tenant_id)
    .single();

  if (!config) throw new Error("Configuración no encontrada");

  // Add date to blocked_dates if not already blocked
  const blockedDates = config.blocked_dates || [];
  if (!blockedDates.includes(date)) {
    const { error } = await supabase
      .from("calendar_config")
      .update({
        blocked_dates: [...blockedDates, date],
      })
      .eq("tenant_id", tenant_id);

    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/calendario");
  return { success: true };
}

export async function unblockDate(date: string) {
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

  // Get current config
  const { data: config } = await supabase
    .from("calendar_config")
    .select("blocked_dates")
    .eq("tenant_id", tenant_id)
    .single();

  if (!config) throw new Error("Configuración no encontrada");

  // Remove date from blocked_dates
  const blockedDates = (config.blocked_dates || []).filter((d: string) => d !== date);
  
  const { error } = await supabase
    .from("calendar_config")
    .update({
      blocked_dates: blockedDates,
    })
    .eq("tenant_id", tenant_id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/calendario");
  return { success: true };
}
