// lib/admin/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { uploadTenantAsset } from "@/lib/storage/upload";

export async function getTenantConfig() {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get tenant_id from user's admin membership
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

  // Get tenant configuration
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", tenant_id)
    .single();

  if (error) {
    console.error("Error fetching tenant config:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function updateTenantConfig(formData: {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  phone?: string;
  email?: string;
  notification_emails?: string[];
}) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get tenant_id from user's admin membership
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

  // Update tenant configuration
  // Try to update with all fields first
  let updateData = { ...formData, updated_at: new Date().toISOString() };
  
  let { data, error } = await supabase
    .from("tenants")
    .update(updateData)
    .eq("id", tenant_id)
    .select()
    .single();

  // If error mentions notification_emails column, retry without it
  if (error && error.message?.includes('notification_emails')) {
    console.log("notification_emails column not found, retrying without it");
    const { notification_emails, ...dataWithoutNotificationEmails } = updateData;
    updateData = dataWithoutNotificationEmails;
    
    const result = await supabase
      .from("tenants")
      .update(updateData)
      .eq("id", tenant_id)
      .select()
      .single();
    
    data = result.data;
    error = result.error;
  }

  if (error) {
    console.error("Error updating tenant config:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/configuracion");
  return data;
}

export async function uploadTenantLogo(file: File) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get tenant_id from user's admin membership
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

  // Upload new logo
  const { publicUrl } = await uploadTenantAsset(tenant_id, file, "logo");

  // Update tenant with new logo URL
  const { data, error } = await supabase
    .from("tenants")
    .update({
      logo_url: publicUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", tenant_id)
    .select()
    .single();

  if (error) {
    console.error("Error updating logo:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/configuracion");
  return data;
}

export async function uploadTenantCover(file: File) {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get tenant_id from user's admin membership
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

  // Upload new cover
  const { publicUrl } = await uploadTenantAsset(tenant_id, file, "cover");

  // Update tenant with new cover URL
  const { data, error } = await supabase
    .from("tenants")
    .update({
      cover_url: publicUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", tenant_id)
    .select()
    .single();

  if (error) {
    console.error("Error updating cover:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/configuracion");
  return data;
}

export async function getStripeAccountStatus() {
  const supabase = await createClient();
  
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // Get tenant_id from user's admin membership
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

  // Get tenant with stripe account
  const { data, error } = await supabase
    .from("tenants")
    .select("stripe_account_id")
    .eq("id", tenant_id)
    .single();

  if (error) {
    console.error("Error fetching stripe account:", error);
    return { hasAccount: false, accountId: null };
  }

  return {
    hasAccount: !!data.stripe_account_id,
    accountId: data.stripe_account_id,
  };
}
