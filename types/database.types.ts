export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          address: string | null;
          city: string | null;
          province: string | null;
          postal_code: string | null;
          phone: string | null;
          email: string | null;
          logo_url: string | null;
          cover_url: string | null;
          latitude: number | null;
          longitude: number | null;
          stripe_account_id: string | null;
          plan: "listed" | "starter" | "professional" | "enterprise";
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          address?: string | null;
          city?: string | null;
          province?: string | null;
          postal_code?: string | null;
          phone?: string | null;
          email?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          stripe_account_id?: string | null;
          plan?: "listed" | "starter" | "professional" | "enterprise";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          address?: string | null;
          city?: string | null;
          province?: string | null;
          postal_code?: string | null;
          phone?: string | null;
          email?: string | null;
          logo_url?: string | null;
          cover_url?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          stripe_account_id?: string | null;
          plan?: "listed" | "starter" | "professional" | "enterprise";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
