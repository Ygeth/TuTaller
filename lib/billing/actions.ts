"use server";

import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";
import { redirect } from "next/navigation";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

// Get active platform plans
export async function getPlatformPlans() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("platform_plans")
    .select("*")
    .eq("is_active", true)
    .order("monthly_price", { ascending: true });

  if (error) throw error;
  return data || [];
}

// Create Stripe checkout session for platform subscription
export async function createPlatformSubscriptionCheckout(
  tenantId: string,
  planId: string,
  billingInterval: "month" | "year" = "month"
) {
  const supabase = await createClient();

  // Get plan details
  const { data: plan, error: planError } = await supabase
    .from("platform_plans")
    .select("*")
    .eq("id", planId)
    .single();

  if (planError || !plan) throw new Error("Plan not found");

  // Get tenant details
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("email, name")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) throw new Error("Tenant not found");

  // Check if tenant already has an active subscription
  const { data: existingSubscription } = await supabase
    .from("tenant_subscriptions")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("status", "active")
    .single();

  if (existingSubscription) {
    throw new Error("Tenant already has an active subscription");
  }

  // Get or create Stripe customer
  let customerId = tenant.email;

  // Check if customer already exists in Stripe
  const existingCustomers = await stripe.customers.list({
    email: tenant.email,
    limit: 1,
  });

  if (existingCustomers.data.length > 0) {
    customerId = existingCustomers.data[0].id;
  } else {
    // Create new customer
    const customer = await stripe.customers.create({
      email: tenant.email,
      name: tenant.name,
      metadata: {
        tenant_id: tenantId,
      },
    });
    customerId = customer.id;
  }

  // Get price ID based on billing interval
  const priceId = billingInterval === "month" ? plan.monthly_price_id : plan.annual_price_id;

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/subscription?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/subscription?canceled=true`,
    metadata: {
      tenant_id: tenantId,
      plan_id: planId,
      billing_interval: billingInterval,
      type: "platform",
    },
  });

  redirect(session.url!);
}

// Create Stripe billing portal session
export async function createBillingPortalSession(tenantId: string) {
  const supabase = await createClient();

  // Get tenant subscription
  const { data: subscription, error } = await supabase
    .from("tenant_subscriptions")
    .select("stripe_customer_id")
    .eq("tenant_id", tenantId)
    .single();

  if (error || !subscription) {
    throw new Error("No active subscription found");
  }

  // Create billing portal session
  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripe_customer_id,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/subscription`,
  });

  redirect(session.url);
}

// Get tenant subscription details
export async function getTenantSubscription(tenantId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tenant_subscriptions")
    .select(`
      *,
      platform_plans (*)
    `)
    .eq("tenant_id", tenantId)
    .single();

  if (error && error.code !== "PGRST116") throw error; // PGRST116 = not found
  return data;
}
