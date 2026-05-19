"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Get subscription types for a tenant
export async function getSubscriptionTypes(tenantId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subscription_types")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("price", { ascending: true });

  if (error) throw error;
  return data;
}

// Create a new subscription type
export async function createSubscriptionType(data: {
  tenantId: string;
  name: string;
  description: string;
  price: number;
  billingInterval: "month" | "year";
  includedServices: string[];
  features: string[];
  isActive: boolean;
}) {
  const supabase = await createClient();

  const { data: subscriptionType, error } = await supabase
    .from("subscription_types")
    .insert({
      tenant_id: data.tenantId,
      name: data.name,
      description: data.description,
      price: data.price,
      billing_interval: data.billingInterval,
      included_services: data.includedServices,
      features: data.features,
      is_active: data.isActive,
    })
    .select()
    .single();

  if (error) throw error;

  revalidatePath("/admin/suscripciones");
  return subscriptionType;
}

// Update a subscription type
export async function updateSubscriptionType(id: string, data: {
  name?: string;
  description?: string;
  price?: number;
  billingInterval?: "month" | "year";
  includedServices?: string[];
  features?: string[];
  isActive?: boolean;
}) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("subscription_types")
    .update({
      ...(data.name && { name: data.name }),
      ...(data.description && { description: data.description }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.billingInterval && { billing_interval: data.billingInterval }),
      ...(data.includedServices && { included_services: data.includedServices }),
      ...(data.features && { features: data.features }),
      ...(data.isActive !== undefined && { is_active: data.isActive }),
    })
    .eq("id", id);

  if (error) throw error;

  revalidatePath("/admin/suscripciones");
  return { success: true };
}

// Delete a subscription type
export async function deleteSubscriptionType(id: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("subscription_types")
    .delete()
    .eq("id", id);

  if (error) throw error;

  revalidatePath("/admin/suscripciones");
  return { success: true };
}

// Create Stripe Price for a subscription type
export async function createStripePriceForSubscription(subscriptionTypeId: string) {
  const supabase = await createClient();

  const { data: subscriptionType, error } = await supabase
    .from("subscription_types")
    .select("*, tenants(stripe_account_id)")
    .eq("id", subscriptionTypeId)
    .single();

  if (error || !subscriptionType) {
    throw new Error("Subscription type not found");
  }

  const stripeAccountId = (subscriptionType.tenants as any).stripe_account_id;
  if (!stripeAccountId) {
    throw new Error("Stripe account not connected");
  }

  // Create price on the connected account
  // This would require using Stripe's connected account API
  // For now, we'll store that this needs to be done
  // In production, you would use stripe.prices.create with stripeAccount parameter

  await supabase
    .from("subscription_types")
    .update({ stripe_price_id: "pending" })
    .eq("id", subscriptionTypeId);

  revalidatePath("/admin/suscripciones");
  return { success: true };
}

// Create Stripe Checkout session for customer subscription
export async function createCustomerSubscriptionCheckout(
  subscriptionTypeId: string,
  userId: string,
  tenantId: string
) {
  const supabase = await createClient();

  // Get subscription type and tenant details
  const { data: subscriptionType, error: subError } = await supabase
    .from("subscription_types")
    .select("*, tenants(stripe_account_id, name)")
    .eq("id", subscriptionTypeId)
    .single();

  if (subError || !subscriptionType) {
    throw new Error("Subscription type not found");
  }

  const stripeAccountId = (subscriptionType.tenants as any).stripe_account_id;
  if (!stripeAccountId) {
    throw new Error("Stripe account not connected");
  }

  // Get user details
  const { data: userData } = await supabase.auth.admin.getUserById(userId);

  if (!userData?.user) {
    throw new Error("User not found");
  }

  // Get or create Stripe customer on the connected account
  // This would require Stripe Connected Account API
  // For now, we'll redirect to a placeholder

  // Create checkout session on the connected account
  // In production: stripe.checkout.sessions.create with stripeAccount parameter

  const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/t/${(subscriptionType.tenants as any).slug}/suscripciones?success=true`;
  const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/t/${(subscriptionType.tenants as any).slug}/suscripciones?canceled=true`;

  // Placeholder redirect - in production this would be the actual Stripe Checkout URL
  return { 
    url: successUrl,
    // In production: return { url: session.url }
  };
}
