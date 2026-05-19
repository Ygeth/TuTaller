// lib/billing/plan-guard.ts
// Plan verification utilities for enforcing subscription limits

import { createClient } from "@/lib/supabase/server";

export interface PlanLimits {
  maxAppointmentsPerMonth: number | null;
  maxCatalogItems: number | null;
  maxSubscriptions: number | null;
}

export interface PlanCheckResult {
  allowed: boolean;
  reason?: string;
  current: number;
  limit: number | null;
}

/**
 * Check if a tenant can create a catalog item based on their plan limits
 */
export async function canCreateCatalogItem(tenantId: string): Promise<PlanCheckResult> {
  const supabase = await createClient();

  // Get tenant's current plan and limits
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("plan, platform_subscription_id")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) {
    return { allowed: false, reason: "Tenant not found", current: 0, limit: 0 };
  }

  // Listed plans cannot create catalog items
  if (tenant.plan === "listed") {
    return { allowed: false, reason: "Listed plans cannot create catalog items", current: 0, limit: 0 };
  }

  // Get plan limits
  const { data: subscription } = await supabase
    .from("tenant_subscriptions")
    .select(`
      platform_plans (
        limits
      )
    `)
    .eq("tenant_id", tenantId)
    .single();

  const platformPlans = subscription?.platform_plans as Array<{ limits: PlanLimits }> | null;
  const limits = platformPlans?.[0]?.limits;
  const maxCatalogItems = limits?.maxCatalogItems ?? 50; // Default fallback

  // If unlimited, allow
  if (maxCatalogItems === null) {
    return { allowed: true, current: 0, limit: null };
  }

  // Count current catalog items
  const { count } = await supabase
    .from("catalog_items")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId);

  const current = count || 0;

  if (current >= maxCatalogItems) {
    return {
      allowed: false,
      reason: `Catalog item limit reached (${current}/${maxCatalogItems})`,
      current,
      limit: maxCatalogItems,
    };
  }

  return { allowed: true, current, limit: maxCatalogItems };
}

/**
 * Check if a tenant can accept a booking based on their plan limits
 */
export async function canAcceptBooking(tenantId: string): Promise<PlanCheckResult> {
  const supabase = await createClient();

  // Get tenant's current plan and limits
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("plan")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) {
    return { allowed: false, reason: "Tenant not found", current: 0, limit: 0 };
  }

  // Listed plans cannot accept bookings
  if (tenant.plan === "listed") {
    return { allowed: false, reason: "Listed plans cannot accept bookings", current: 0, limit: 0 };
  }

  // Get plan limits
  const { data: subscription } = await supabase
    .from("tenant_subscriptions")
    .select(`
      platform_plans (
        limits
      )
    `)
    .eq("tenant_id", tenantId)
    .single();

  const platformPlans = subscription?.platform_plans as Array<{ limits: PlanLimits }> | null;
  const limits = platformPlans?.[0]?.limits;
  const maxAppointments = limits?.maxAppointmentsPerMonth ?? 100; // Default fallback

  // If unlimited, allow
  if (maxAppointments === null) {
    return { allowed: true, current: 0, limit: null };
  }

  // Count appointments this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const { count } = await supabase
    .from("appointments")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .gte("created_at", startOfMonth.toISOString());

  const current = count || 0;

  if (current >= maxAppointments) {
    return {
      allowed: false,
      reason: `Monthly booking limit reached (${current}/${maxAppointments})`,
      current,
      limit: maxAppointments,
    };
  }

  return { allowed: true, current, limit: maxAppointments };
}

/**
 * Check if a tenant can have user subscriptions based on their plan limits
 */
export async function canHaveUserSubscription(tenantId: string): Promise<PlanCheckResult> {
  const supabase = await createClient();

  // Get tenant's current plan and limits
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("plan")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) {
    return { allowed: false, reason: "Tenant not found", current: 0, limit: 0 };
  }

  // Only Professional and Enterprise plans can have user subscriptions
  if (tenant.plan === "listed" || tenant.plan === "starter") {
    return {
      allowed: false,
      reason: "User subscriptions require Professional or Enterprise plan",
      current: 0,
      limit: 0,
    };
  }

  // Get plan limits
  const { data: subscription } = await supabase
    .from("tenant_subscriptions")
    .select(`
      platform_plans (
        limits
      )
    `)
    .eq("tenant_id", tenantId)
    .single();

  const platformPlans = subscription?.platform_plans as Array<{ limits: PlanLimits }> | null;
  const limits = platformPlans?.[0]?.limits;
  const maxSubscriptions = limits?.maxSubscriptions ?? 0; // Default fallback

  // If unlimited, allow
  if (maxSubscriptions === null) {
    return { allowed: true, current: 0, limit: null };
  }

  // Count active user subscriptions
  const { count } = await supabase
    .from("user_subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "active");

  const current = count || 0;

  if (current >= maxSubscriptions) {
    return {
      allowed: false,
      reason: `User subscription limit reached (${current}/${maxSubscriptions})`,
      current,
      limit: maxSubscriptions,
    };
  }

  return { allowed: true, current, limit: maxSubscriptions };
}

/**
 * Get tenant's plan information
 */
export async function getTenantPlanInfo(tenantId: string) {
  const supabase = await createClient();

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("plan, platform_subscription_id")
    .eq("id", tenantId)
    .single();

  if (tenantError || !tenant) {
    return null;
  }

  const { data: subscription } = await supabase
    .from("tenant_subscriptions")
    .select(`
      *,
      platform_plans (*)
    `)
    .eq("tenant_id", tenantId)
    .eq("status", "active")
    .single();

  return {
    plan: tenant.plan,
    hasActiveSubscription: !!subscription,
    subscription: subscription,
    limits: subscription?.platform_plans?.limits as PlanLimits | null,
  };
}
