"use client";

import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "superadmin" | "customer";
}

interface TenantMember {
  tenant_id: string;
  role: "admin" | "staff";
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tenantMember, setTenantMember] = useState<TenantMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        setProfile(profileData);

        const { data: memberData } = await supabase
          .from("tenant_members")
          .select("tenant_id, role")
          .eq("user_id", user.id)
          .maybeSingle();

        setTenantMember(memberData);
      }

      setLoading(false);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log("[useAuth] Auth state changed:", _event, session?.user?.email);
      setUser(session?.user ?? null);
      if (!session?.user) {
        setProfile(null);
        setTenantMember(null);
        setLoading(false);
      } else {
        getUser();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    profile,
    tenantMember,
    loading,
    isAuthenticated: !!user,
    isSuperAdmin: profile?.role === "superadmin",
    isTenantAdmin: tenantMember?.role === "admin",
    isWorkshopOwner: user?.user_metadata?.user_type === "workshop",
    tenantId: tenantMember?.tenant_id,
  };
}
