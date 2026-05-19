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
      catalog_items: {
        Row: {
          id: string;
          tenant_id: string;
          title: string;
          description: string | null;
          price: number;
          category: "service" | "extra" | "material" | "package";
          duration: number | null;
          image_url: string | null;
          slug: string;
          sort_order: number;
          is_active: boolean;
          meta_description: string | null;
          keywords: string[] | null;
          included_items: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          title: string;
          description?: string | null;
          price: number;
          category: "service" | "extra" | "material" | "package";
          duration?: number | null;
          image_url?: string | null;
          slug: string;
          sort_order?: number;
          is_active?: boolean;
          meta_description?: string | null;
          keywords?: string[] | null;
          included_items?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          title?: string;
          description?: string | null;
          price?: number;
          category?: "service" | "extra" | "material" | "package";
          duration?: number | null;
          image_url?: string | null;
          slug?: string;
          sort_order?: number;
          is_active?: boolean;
          meta_description?: string | null;
          keywords?: string[] | null;
          included_items?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string | null;
          booking_type: "registered" | "guest";
          status: "pending" | "confirmed" | "completed" | "cancelled";
          date_time: string;
          slot: string;
          car_id: string | null;
          car_info: string | null;
          guest_name: string | null;
          guest_email: string | null;
          guest_phone: string | null;
          cart_total: number | null;
          paid: boolean;
          payment_method: "cash" | "online" | null;
          payment_intent_id: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          user_id?: string | null;
          booking_type: "registered" | "guest";
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          date_time: string;
          slot: string;
          car_id?: string | null;
          car_info?: string | null;
          guest_name?: string | null;
          guest_email?: string | null;
          guest_phone?: string | null;
          cart_total?: number | null;
          paid?: boolean;
          payment_method?: "cash" | "online" | null;
          payment_intent_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          user_id?: string | null;
          booking_type?: "registered" | "guest";
          status?: "pending" | "confirmed" | "completed" | "cancelled";
          date_time?: string;
          slot?: string;
          car_id?: string | null;
          car_info?: string | null;
          guest_name?: string | null;
          guest_email?: string | null;
          guest_phone?: string | null;
          cart_total?: number | null;
          paid?: boolean;
          payment_method?: "cash" | "online" | null;
          payment_intent_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      appointment_items: {
        Row: {
          id: string;
          appointment_id: string;
          catalog_item_id: string | null;
          title: string;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          appointment_id: string;
          catalog_item_id?: string | null;
          title: string;
          quantity?: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          appointment_id?: string;
          catalog_item_id?: string | null;
          title?: string;
          quantity?: number;
          unit_price?: number;
        };
      };
      cars: {
        Row: {
          id: string;
          user_id: string;
          license_plate: string;
          brand: string | null;
          model: string | null;
          color: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          license_plate: string;
          brand?: string | null;
          model?: string | null;
          color?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          license_plate?: string;
          brand?: string | null;
          model?: string | null;
          color?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
