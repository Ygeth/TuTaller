// lib/subscriptions/utils.ts
// Utilities for checking and applying subscription benefits

import { createClient } from "@/lib/supabase/server";

export interface SubscriptionBenefit {
  hasActiveSubscription: boolean;
  includedServices: string[];
  subscriptionType?: {
    name: string;
    description: string;
  };
}

/**
 * Check if a user has an active subscription for a specific tenant
 * and return the included services
 */
export async function getUserSubscriptionForTenant(
  userId: string,
  tenantId: string
): Promise<SubscriptionBenefit> {
  const supabase = await createClient();

  const { data: subscription, error } = await supabase
    .from("user_subscriptions")
    .select(`
      *,
      subscription_types (
        name,
        description,
        included_services
      )
    `)
    .eq("user_id", userId)
    .eq("tenant_id", tenantId)
    .eq("status", "active")
    .single();

  if (error || !subscription) {
    return {
      hasActiveSubscription: false,
      includedServices: [],
    };
  }

  const subscriptionType = subscription.subscription_types as any;

  return {
    hasActiveSubscription: true,
    includedServices: subscriptionType?.included_services || [],
    subscriptionType: {
      name: subscriptionType?.name,
      description: subscriptionType?.description,
    },
  };
}

/**
 * Check if a specific service is included in the user's subscription
 */
export async function isServiceIncludedInSubscription(
  userId: string,
  tenantId: string,
  serviceName: string
): Promise<boolean> {
  const subscription = await getUserSubscriptionForTenant(userId, tenantId);
  
  if (!subscription.hasActiveSubscription) {
    return false;
  }

  return subscription.includedServices.some((included) =>
    included.toLowerCase().includes(serviceName.toLowerCase())
  );
}

/**
 * Get discount for a service based on subscription
 */
export async function getSubscriptionDiscount(
  userId: string,
  tenantId: string
): Promise<number> {
  const subscription = await getUserSubscriptionForTenant(userId, tenantId);
  
  if (!subscription.hasActiveSubscription) {
    return 0;
  }

  // Default discount for subscribers (can be customized per subscription type)
  return 0.1; // 10% discount
}
