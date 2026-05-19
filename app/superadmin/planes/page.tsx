// app/superadmin/planes/page.tsx
"use client";
import { useState, useEffect } from "react";
import { CreditCard, Edit, Check, X } from "lucide-react";
import { getPlatformPlans } from "@/lib/billing/actions";

interface PlatformPlan {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  features: string[];
  limits: {
    maxAppointmentsPerMonth: number | null;
    maxCatalogItems: number | null;
    maxSubscriptions: number | null;
  };
  is_active: boolean;
}

export default function PlanesPage() {
  const [plans, setPlans] = useState<PlatformPlan[]>([]);
  const [editingPlan, setEditingPlan] = useState<PlatformPlan | null>(null);

  const loadPlans = async () => {
    const data = await getPlatformPlans();
    setPlans(data as PlatformPlan[]);
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleToggleActive = async (planId: string, isActive: boolean) => {
    // TODO: Implement toggle active
    console.log("Toggle active:", planId, isActive);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Planes de Plataforma
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Gestiona los precios y límites de los planes SaaS
          </p>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`p-6 rounded-2xl border-2 transition-all ${
              editingPlan?.id === plan.id
                ? "border-orange-500 ring-2 ring-orange-500/20"
                : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  {plan.description}
                </p>
              </div>
              <button
                onClick={() => setEditingPlan(editingPlan?.id === plan.id ? null : plan)}
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
              >
                {editingPlan?.id === plan.id ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Edit className="h-4 w-4" />
                )}
              </button>
            </div>

            {editingPlan?.id === plan.id ? (
              // Edit Mode
              <div className="space-y-4">
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Precio Mensual (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={plan.monthly_price}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Precio Anual (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={plan.annual_price}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Límite de Reservas/mes
                  </label>
                  <input
                    type="number"
                    defaultValue={plan.limits.maxAppointmentsPerMonth ?? ""}
                    placeholder="Ilimitado = vacío"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Límite de Servicios
                  </label>
                  <input
                    type="number"
                    defaultValue={plan.limits.maxCatalogItems ?? ""}
                    placeholder="Ilimitado = vacío"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Límite de Suscripciones
                  </label>
                  <input
                    type="number"
                    defaultValue={plan.limits.maxSubscriptions ?? ""}
                    placeholder="Ilimitado = vacío"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors">
                    Guardar
                  </button>
                  <button
                    onClick={() => setEditingPlan(null)}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              // View Mode
              <div className="space-y-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
                    €{plan.monthly_price}
                  </span>
                  <span className="font-body text-neutral-600 dark:text-neutral-400">/mes</span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-2xl text-neutral-700 dark:text-neutral-300">
                    €{plan.annual_price}
                  </span>
                  <span className="font-body text-neutral-500 dark:text-neutral-400">/año</span>
                </div>

                <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-2">
                  <p className="font-body text-sm font-semibold text-neutral-900 dark:text-white">
                    Límites:
                  </p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="font-body text-neutral-600 dark:text-neutral-400">Reservas/mes:</span>
                      <span className="font-body font-medium text-neutral-900 dark:text-white">
                        {plan.limits.maxAppointmentsPerMonth ?? "Ilimitado"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-neutral-600 dark:text-neutral-400">Servicios:</span>
                      <span className="font-body font-medium text-neutral-900 dark:text-white">
                        {plan.limits.maxCatalogItems ?? "Ilimitado"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-neutral-600 dark:text-neutral-400">Suscripciones:</span>
                      <span className="font-body font-medium text-neutral-900 dark:text-white">
                        {plan.limits.maxSubscriptions ?? "Ilimitado"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
                  <p className="font-body text-sm font-semibold text-neutral-900 dark:text-white mb-2">
                    Características:
                  </p>
                  <ul className="space-y-1">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="font-body text-neutral-600 dark:text-neutral-400">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-200 dark:border-neutral-800 pt-4">
                  <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                    Estado:
                  </span>
                  <button
                    onClick={() => handleToggleActive(plan.id, plan.is_active)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      plan.is_active
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                    }`}
                  >
                    {plan.is_active ? "Activo" : "Inactivo"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
