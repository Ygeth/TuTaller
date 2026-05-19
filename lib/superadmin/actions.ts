"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Get global KPIs for dashboard
export async function getGlobalKPIs(timeframe: string = "30") {
  const supabase = await createClient();
  
  // Calculate date range based on timeframe
  const now = new Date();
  const daysAgo = parseInt(timeframe);
  const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  
  // Get active tenants (with active subscription)
  const { data: activeTenants } = await supabase
    .from("tenants")
    .select("id, plan, created_at")
    .in("plan", ["starter", "professional", "enterprise"])
    .eq("is_active", true);

  // Get total reservations in timeframe
  const { data: reservations } = await supabase
    .from("appointments")
    .select("id, tenant_id, cart_total, created_at")
    .gte("created_at", startDate.toISOString());

  // Get user subscriptions for MRR calculation
  const { data: userSubs } = await supabase
    .from("user_subscriptions")
    .select("tenant_id, subscription_type_id, status")
    .eq("status", "active");

  // Get subscription types for pricing
  const { data: subTypes } = await supabase
    .from("subscription_types")
    .select("id, price");

  // Calculate MRR from tenant subscriptions
  let tenantMRR = 0;
  // TODO: Add platform subscription MRR when implemented

  // Calculate MRR from user subscriptions
  let userMRR = 0;
  if (userSubs && subTypes) {
    userSubs.forEach((sub) => {
      const type = subTypes.find((t) => t.id === sub.subscription_type_id);
      if (type) {
        userMRR += type.price;
      }
    });
  }

  const totalMRR = tenantMRR + userMRR;

  // Find active tenants with no bookings
  const activeTenantIds = activeTenants?.map((t) => t.id) || [];
  const { data: tenantsWithBookings } = await supabase
    .from("appointments")
    .select("tenant_id")
    .in("tenant_id", activeTenantIds);
  
  const tenantsWithBookingsSet = new Set(tenantsWithBookings?.map((a) => a.tenant_id) || []);
  const activeTenantsNoBookings = activeTenantIds.filter((id) => !tenantsWithBookingsSet.has(id)).length;

  return {
    activeTenants: activeTenants?.length || 0,
    totalReservations: reservations?.length || 0,
    mrr: totalMRR,
    churnRate: 0, // TODO: Calculate based on cancelled subscriptions
    activeTenantsNoBookings,
  };
}

// Get tenants with filters
export async function getTenants(filters: {
  plan?: string;
  status?: boolean;
  search?: string;
}) {
  const supabase = await createClient();
  
  let query = supabase
    .from("tenants")
    .select("*")
    .order("created_at", { ascending: false });

  if (filters.plan) {
    query = query.eq("plan", filters.plan);
  }

  if (filters.status !== undefined) {
    query = query.eq("is_active", filters.status);
  }

  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,slug.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

// Update tenant
export async function updateTenant(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();
  
  const data = {
    name: formData.get("name") as string,
    slug: formData.get("slug") as string,
    email: formData.get("email") as string || null,
    phone: formData.get("phone") as string || null,
    address: formData.get("address") as string || null,
    city: formData.get("city") as string || null,
    province: formData.get("province") as string || null,
    postal_code: formData.get("postal_code") as string || null,
    description: formData.get("description") as string || null,
    plan: formData.get("plan") as string,
    is_active: formData.get("is_active") === "on",
    stripe_account_id: formData.get("stripe_account_id") as string || null,
  };
  
  const { error } = await supabase
    .from("tenants")
    .update(data)
    .eq("id", id);

  if (error) throw error;
  
  revalidatePath("/superadmin/talleres");
}

// Toggle tenant active status
export async function toggleTenantActive(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createClient();
  
  const { data: tenant } = await supabase
    .from("tenants")
    .select("is_active")
    .eq("id", id)
    .single();

  if (!tenant) throw new Error("Tenant not found");

  const { error } = await supabase
    .from("tenants")
    .update({ is_active: !tenant.is_active })
    .eq("id", id);

  if (error) throw error;
  
  revalidatePath("/superadmin/talleres");
}

// Import listed workshops from CSV
export async function importListedWorkshops(workshops: Array<{
  name: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  phone: string;
  email: string;
  description: string;
}>) {
  const supabase = await createClient();
  
  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[],
  };

  for (const workshop of workshops) {
    try {
      // Generate slug from name
      const slug = workshop.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const { error } = await supabase.from("tenants").insert({
        name: workshop.name,
        slug,
        address: workshop.address,
        city: workshop.city,
        province: workshop.province,
        postal_code: workshop.postal_code,
        phone: workshop.phone,
        email: workshop.email,
        description: workshop.description,
        plan: "listed",
        contact_status: "new",
        is_active: true,
      });

      if (error) throw error;
      results.success++;
    } catch (err) {
      results.failed++;
      results.errors.push(`${workshop.name}: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
  }

  revalidatePath("/superadmin/listados");
  return results;
}

// Update contact status for listed workshop
export async function updateContactStatus(
  id: string,
  status: string,
  notes: string
) {
  const supabase = await createClient();
  
  const { data: tenant } = await supabase
    .from("tenants")
    .select("contact_history")
    .eq("id", id)
    .single();

  if (!tenant) throw new Error("Tenant not found");

  const history = tenant.contact_history || [];
  history.push({
    status,
    notes,
    date: new Date().toISOString(),
  });

  const { error } = await supabase
    .from("tenants")
    .update({
      contact_status: status,
      last_contact_date: new Date().toISOString().split("T")[0],
      contact_notes: notes,
      contact_history: history,
    })
    .eq("id", id);

  if (error) throw error;
  
  revalidatePath("/superadmin/listados");
  return { success: true };
}

// Get users with search
export async function getUsers(search?: string) {
  const supabase = await createClient();
  
  let query = supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(`email.ilike.%${search}%,display_name.ilike.%${search}%`);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}

// Update user role
export async function updateUserRole(id: string, role: "superadmin" | "customer") {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", id);

  if (error) throw error;
  
  revalidatePath("/superadmin/usuarios");
  return { success: true };
}

// Get tenant metrics
export async function getTenantMetrics(tenantId: string, timeframe: string = "30") {
  const supabase = await createClient();
  
  const daysAgo = parseInt(timeframe);
  const startDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  // Get booking count
  const { data: bookings } = await supabase
    .from("appointments")
    .select("id, cart_total, status, created_at")
    .eq("tenant_id", tenantId)
    .gte("created_at", startDate.toISOString());

  // Get revenue
  const revenue = bookings?.reduce((sum, b) => sum + (b.cart_total || 0), 0) || 0;

  // Get subscription count
  const { count: subscriptionCount } = await supabase
    .from("user_subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "active");

  // Get tenant details for Stripe status
  const { data: tenant } = await supabase
    .from("tenants")
    .select("stripe_account_id")
    .eq("id", tenantId)
    .single();

  let stripeStatus = null;
  if (tenant?.stripe_account_id) {
    // TODO: Fetch Stripe account status via Stripe API
    stripeStatus = {
      accountId: tenant.stripe_account_id,
      verificationStatus: "unknown", // TODO: Fetch from Stripe
      payoutsEnabled: false, // TODO: Fetch from Stripe
      accountType: "Express",
    };
  }

  return {
    bookingCount: bookings?.length || 0,
    revenue,
    subscriptionCount: subscriptionCount || 0,
    stripeStatus,
  };
}
