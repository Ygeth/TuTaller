"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

// Create a new tenant for a workshop
export async function createTenant(data: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  description?: string;
}) {
  const supabase = await createClient();

  // Generate slug from name
  const slug = data.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Check if slug already exists
  const { data: existing } = await supabase
    .from("tenants")
    .select("id")
    .eq("slug", slug)
    .single();

  if (existing) {
    throw new Error("Ya existe un taller con ese nombre");
  }

  // Create tenant
  const { data: tenant, error } = await supabase
    .from("tenants")
    .insert({
      name: data.name,
      slug,
      email: data.email,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      province: data.province || null,
      postal_code: data.postal_code || null,
      description: data.description || null,
      plan: "listed", // Start with listed plan until they subscribe
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;

  return tenant;
}

// Link user to tenant as admin
export async function linkUserToTenant(userId: string, tenantId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("tenant_members").insert({
    user_id: userId,
    tenant_id: tenantId,
    role: "admin",
  });

  if (error) throw error;

  revalidatePath("/admin");
  return { success: true };
}

// Initiate Stripe Connect onboarding for a tenant
export async function initiateStripeConnectOnboarding(tenantId: string) {
  const supabase = await createClient();

  // Get tenant details
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("email, name, stripe_account_id, slug")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) {
    throw new Error("Tenant not found");
  }

  // Create or get Stripe Connect account
  let accountId = (tenant as any).stripe_account_id;

  if (!accountId) {
    // Create new Express account
    const account = await stripe.accounts.create({
      type: "express",
      country: "ES",
      email: tenant.email,
      business_type: "individual",
      business_profile: {
        url: `https://tutaller.es/t/${(tenant as any).slug}`,
        mcc: "5044", // Motor vehicle repair shops
      },
      capabilities: {
        transfers: { requested: true },
        card_payments: { requested: true },
      },
      metadata: {
        tenant_id: tenantId,
      },
    });

    accountId = account.id;

    // Update tenant with Stripe account ID
    await supabase
      .from("tenants")
      .update({ stripe_account_id: accountId })
      .eq("id", tenantId);
  }

  // Create account link for onboarding
  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/onboarding?step=connect&return=true`,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/onboarding?step=connect&success=true`,
    type: "account_onboarding",
  });

  return { url: accountLink.url };
}

// Complete workshop registration with plan selection
export async function completeWorkshopRegistration(tenantId: string, planId: string) {
  const supabase = await createClient();

  // Update tenant plan
  const { error } = await supabase
    .from("tenants")
    .update({ plan: "starter" }) // Will be updated by webhook after subscription
    .eq("id", tenantId);

  if (error) throw error;

  revalidatePath("/admin");
  return { success: true };
}
