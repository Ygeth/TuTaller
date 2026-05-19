import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("[OAuth Callback] Error:", error.message);
      return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
    }

    if (user) {
      // Check if user is workshop owner
      const userType = user.user_metadata?.user_type;
      console.log("[OAuth Callback] User type:", userType);

      if (userType === "workshop") {
        // Check if they have a tenant
        const { data: tenantMember } = await supabase
          .from("tenant_members")
          .select("tenant_id")
          .eq("user_id", user.id)
          .single();

        if (!tenantMember) {
          // Workshop owner without tenant -> go to onboarding
          console.log("[OAuth Callback] Redirecting to onboarding");
          return NextResponse.redirect(`${origin}/admin/onboarding`);
        } else {
          // Workshop owner with tenant -> go to admin
          console.log("[OAuth Callback] Redirecting to admin");
          return NextResponse.redirect(`${origin}/admin`);
        }
      }
    }
  }

  // Default: redirect to home
  console.log("[OAuth Callback] Redirecting to home");
  return NextResponse.redirect(`${origin}/`);
}
