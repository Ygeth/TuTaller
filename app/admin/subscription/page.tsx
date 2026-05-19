// app/admin/subscription/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { CreditCard, Check, AlertCircle, ArrowRight, ExternalLink, Zap, Shield, Crown } from "lucide-react";
import { getTenantSubscription } from "@/lib/billing/actions";
import { createPlatformSubscriptionCheckout } from "@/lib/billing/actions";
import { createBillingPortalSession } from "@/lib/billing/actions";
import { getPlatformPlans } from "@/lib/billing/actions";

export default function SubscriptionPage() {
  const { tenantId } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!tenantId) return;
    
    const [subData, plansData] = await Promise.all([
      getTenantSubscription(tenantId),
      getPlatformPlans(),
    ]);
    
    setSubscription(subData);
    setPlans(plansData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [tenantId]);

  const handleSubscribe = async (planId: string) => {
    if (!tenantId) return;
    await createPlatformSubscriptionCheckout(tenantId, planId, billingInterval);
  };

  const handleBillingPortal = async () => {
    if (!tenantId) return;
    await createBillingPortalSession(tenantId);
  };

  const getPlanIcon = (planName: string) => {
    switch (planName?.toLowerCase()) {
      case "starter":
        return <Zap className="h-6 w-6" />;
      case "professional":
        return <Shield className="h-6 w-6" />;
      case "enterprise":
        return <Crown className="h-6 w-6" />;
      default:
        return <CreditCard className="h-6 w-6" />;
    }
  };

  const getPlanColor = (planName: string) => {
    switch (planName?.toLowerCase()) {
      case "starter":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300";
      case "professional":
        return "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300";
      case "enterprise":
        return "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300";
      default:
        return "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <CreditCard className="h-8 w-8 text-orange-500" />
          <span className="font-body text-neutral-600 dark:text-neutral-400">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
          Suscripción
        </h1>
        <p className="font-body text-neutral-600 dark:text-neutral-400">
          Gestiona tu plan de suscripción a TuTaller
        </p>
      </div>

      {/* Current Plan */}
      {subscription ? (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/20 dark:to-neutral-900 border border-orange-200 dark:border-orange-800">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${getPlanColor(subscription.platform_plans?.name)}`}>
                {getPlanIcon(subscription.platform_plans?.name)}
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
                  Plan {subscription.platform_plans?.name}
                </h2>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {subscription.platform_plans?.description}
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <span className="font-body text-neutral-600 dark:text-neutral-400">
                    <span className="font-semibold">Estado:</span>{" "}
                    <span className={subscription.status === "active" ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"}>
                      {subscription.status === "active" ? "Activo" : subscription.status}
                    </span>
                  </span>
                  <span className="font-body text-neutral-600 dark:text-neutral-400">
                    <span className="font-semibold">Facturación:</span>{" "}
                    {subscription.billing_interval === "month" ? "Mensual" : "Anual"}
                  </span>
                </div>
                <div className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
                  <span className="font-semibold">Próximo cobro:</span>{" "}
                  {new Date(subscription.current_period_end).toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
            <button
              onClick={handleBillingPortal}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Portal de Facturación
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-neutral-200 dark:bg-neutral-800">
              <CreditCard className="h-6 w-6 text-neutral-600 dark:text-neutral-400" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
                Sin suscripción activa
              </h2>
              <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Selecciona un plan para comenzar a usar todas las funcionalidades de TuTaller
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
            Planes Disponibles
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBillingInterval("month")}
              className={`px-4 py-2 rounded-lg font-body text-sm font-semibold transition-colors ${
                billingInterval === "month"
                  ? "bg-orange-500 text-white"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
              }`}
            >
              Mensual
            </button>
            <button
              onClick={() => setBillingInterval("year")}
              className={`px-4 py-2 rounded-lg font-body text-sm font-semibold transition-colors ${
                billingInterval === "year"
                  ? "bg-orange-500 text-white"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
              }`}
            >
              Anual (2 meses gratis)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentPlan = subscription?.platform_plans?.id === plan.id;
            const price = billingInterval === "month" ? plan.monthly_price : plan.annual_price;

            return (
              <div
                key={plan.id}
                className={`p-6 rounded-2xl border-2 transition-all ${
                  isCurrentPlan
                    ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                    : selectedPlan === plan.id
                    ? "border-orange-500 ring-2 ring-orange-500/20"
                    : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                }`}
              >
                {isCurrentPlan && (
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-3">
                    <Check className="h-4 w-4" />
                    <span className="font-body text-sm font-semibold">Plan actual</span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${getPlanColor(plan.name)}`}>
                    {getPlanIcon(plan.name)}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                      {plan.name}
                    </h4>
                    <p className="font-display font-bold text-2xl text-orange-500">
                      €{price}
                      <span className="font-body text-sm font-normal text-neutral-600 dark:text-neutral-400">
                        /{billingInterval === "month" ? "mes" : "año"}
                      </span>
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 mb-4">
                  {plan.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="font-body text-neutral-600 dark:text-neutral-400">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                {!isCurrentPlan && (
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors"
                  >
                    Suscribirse
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-display font-semibold text-sm text-blue-900 dark:text-blue-300">
              Información importante
            </h4>
            <p className="font-body text-sm text-blue-700 dark:text-blue-400 mt-1">
              Todos los planes incluyen 14 días de prueba gratuita. Puedes cancelar tu suscripción en cualquier momento desde el portal de facturación de Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
