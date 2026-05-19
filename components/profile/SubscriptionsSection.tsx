// components/profile/SubscriptionsSection.tsx
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { CreditCard, Calendar, ChevronRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Subscription {
  id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_slug: string;
  subscription_type_name: string;
  subscription_type_description: string | null;
  price: number;
  status: "active" | "cancelled" | "past_due";
  current_period_start: string;
  current_period_end: string;
}

export function SubscriptionsSection() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      const supabase = createClient();
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("user_subscriptions")
        .select(`
          id,
          tenant_id,
          status,
          current_period_start,
          current_period_end,
          tenants (
            name,
            slug
          ),
          subscription_types (
            name,
            description,
            price
          )
        `)
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        const formattedData = data?.map((sub: any) => ({
          id: sub.id,
          tenant_id: sub.tenant_id,
          tenant_name: sub.tenants?.name || "Taller",
          tenant_slug: sub.tenants?.slug || "",
          subscription_type_name: sub.subscription_types?.name || "Suscripción",
          subscription_type_description: sub.subscription_types?.description,
          price: sub.subscription_types?.price || 0,
          status: sub.status,
          current_period_start: sub.current_period_start,
          current_period_end: sub.current_period_end,
        })) || [];
        setSubscriptions(formattedData);
      }

      setLoading(false);
    };

    fetchSubscriptions();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Suscripciones Activas</h2>
        <div className="text-center py-8 text-gray-500">Cargando suscripciones...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Suscripciones Activas</h2>
        <div className="text-center py-8 text-red-500">Error al cargar suscripciones: {error}</div>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Suscripciones Activas</h2>
            <p className="text-sm text-gray-500">Tus suscripciones en todos los talleres</p>
          </div>
        </div>
        <div className="text-center py-12">
          <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No tienes suscripciones activas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-slate-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Suscripciones Activas</h2>
          <p className="text-sm text-gray-500">Tus suscripciones en todos los talleres</p>
        </div>
      </div>

      <div className="space-y-4">
        {subscriptions.map((sub) => (
          <div
            key={sub.id}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors bg-gradient-to-r from-green-50 to-transparent"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-gray-900">{sub.subscription_type_name}</span>
                <span className="text-sm text-gray-500">• {sub.tenant_name}</span>
              </div>
              {sub.subscription_type_description && (
                <p className="text-sm text-gray-600 mb-2">{sub.subscription_type_description}</p>
              )}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {formatDate(sub.current_period_start)} - {formatDate(sub.current_period_end)}
                  </span>
                </div>
                <span className="font-medium text-gray-900">{sub.price.toFixed(2)}€/mes</span>
              </div>
            </div>
            {sub.tenant_slug && (
              <Button
                variant="ghost"
                size="icon"
                className="flex-shrink-0"
                onClick={() => window.open(`/t/${sub.tenant_slug}`, "_blank")}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
