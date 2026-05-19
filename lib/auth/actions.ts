"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const userType = formData.get("userType") as string;
  console.log("[signUp] User type from form:", userType);

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    options: {
      data: {
        display_name: formData.get("name") as string,
        user_type: userType || "customer",
      },
    },
  };

  console.log("[signUp] Signup data:", data);

  const { data: authData, error } = await supabase.auth.signUp(data);

  if (error) {
    console.log("[signUp] Error:", error.message);
    
    // If it's a rate limit error but user was created, proceed
    if (error.message.includes("rate limit") && authData?.user) {
      console.log("[signUp] Rate limit but user created, proceeding...");
      // Continue with success
    } else if (error.message.includes("already registered")) {
      // User already exists, suggest login
      return { error: "Este email ya está registrado. Por favor inicia sesión." };
    } else {
      return { error: error.message };
    }
  }

  console.log("[signUp] Success, user metadata:", authData?.user?.user_metadata);

  // Revalidate to update navigation state
  revalidatePath("/", "layout");

  // Return redirect URL for client-side navigation
  if (userType === "workshop") {
    console.log("[signUp] Should redirect to onboarding");
    return { success: true, redirectTo: "/admin/onboarding" };
  } else {
    console.log("[signUp] Should redirect to home");
    return { success: true, redirectTo: "/" };
  }
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { data: authData, error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: error.message };
  }

  // Check if user is workshop owner
  const userType = authData.user?.user_metadata?.user_type;
  console.log("[signIn] User type:", userType);
  console.log("[signIn] User metadata:", authData.user?.user_metadata);
  
  // Revalidate to update navigation state
  revalidatePath("/", "layout");

  if (userType === "workshop") {
    // Check if they have a tenant
    const { data: tenantMember, error: tenantError } = await supabase
      .from("tenant_members")
      .select("tenant_id")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    console.log("[signIn] Tenant member:", tenantMember);
    console.log("[signIn] Tenant error:", tenantError);

    if (!tenantMember) {
      // Workshop owner without tenant -> go to onboarding
      console.log("[signIn] Should redirect to onboarding");
      return { success: true, redirectTo: "/admin/onboarding" };
    } else {
      // Workshop owner with tenant -> go to admin
      console.log("[signIn] Should redirect to admin");
      return { success: true, redirectTo: "/admin" };
    }
  }

  console.log("[signIn] Should redirect to home");
  return { success: true, redirectTo: "/" };
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    console.log("[signOut] Error:", error.message);
    return { error: error.message };
  }
  
  // Revalidate to update navigation state
  revalidatePath("/", "layout");
  
  console.log("[signOut] Success");
  return { success: true, redirectTo: "/login" };
}

export async function signInWithGoogle() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }
}
