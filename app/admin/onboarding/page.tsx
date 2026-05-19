// app/admin/onboarding/page.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { ChevronRight, Check, Upload, Clock, Wrench, MapPin, Phone, Mail, Building2 } from "lucide-react";
import { createTenant } from "@/lib/onboarding/actions";
import { linkUserToTenant } from "@/lib/onboarding/actions";
import { initiateStripeConnectOnboarding } from "@/lib/onboarding/actions";
import { useRouter, useSearchParams } from "next/navigation";

type Step = "basic" | "location" | "services" | "hours" | "connect" | "subscription" | "complete";

export default function OnboardingPage() {
  const { user, tenantId, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState<Step>("basic");
  const [loading, setLoading] = useState(false);
  const [createdTenantId, setCreatedTenantId] = useState<string | null>(null);
  // Start as true to prevent redirects during initial load
  const isOnboardingInProgress = useRef(true);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postal_code: "",
    description: "",
    firstService: "",
    firstServicePrice: "",
    firstServiceDuration: "60",
  });

  // If user already has a tenant from a previous session, redirect to admin
  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) return;
    
    // If user has a tenant and we haven't created one in this session,
    // they shouldn't be here - redirect to admin
    if (tenantId && !createdTenantId) {
      console.log("[Onboarding] User already has tenant, redirecting to admin");
      router.push("/admin");
    } else if (!tenantId && !createdTenantId) {
      // User doesn't have a tenant yet, they're legitimately onboarding
      // Keep the flag as true to prevent any future redirects
      isOnboardingInProgress.current = true;
    }
  }, [tenantId, createdTenantId, authLoading, router]);

  // Check URL params for Stripe Connect return
  useEffect(() => {
    const step = searchParams.get("step");
    const success = searchParams.get("success");

    if (step === "connect") {
      if (success === "true") {
        setCurrentStep("subscription");
      } else {
        setCurrentStep("connect");
      }
    }
  }, [searchParams]);

  const handleNext = async () => {
    setLoading(true);
    // Mark onboarding as in progress once user starts
    isOnboardingInProgress.current = true;

    try {
      if (currentStep === "basic") {
        setCurrentStep("location");
      } else if (currentStep === "location") {
        setCurrentStep("services");
      } else if (currentStep === "services") {
        setCurrentStep("hours");
      } else if (currentStep === "hours") {
        // Create tenant
        const tenant = await createTenant(formData);
        await linkUserToTenant(user!.id, tenant.id);
        setCreatedTenantId(tenant.id);
        setCurrentStep("connect");
      } else if (currentStep === "connect") {
        const effectiveTenantId = createdTenantId || tenantId;
        if (!effectiveTenantId) {
          throw new Error("No tenant ID available");
        }
        const { url } = await initiateStripeConnectOnboarding(effectiveTenantId);
        window.location.href = url;
      } else if (currentStep === "subscription") {
        router.push("/admin/subscription");
      } else if (currentStep === "complete") {
        router.push("/admin");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: "basic", title: "Datos básicos", icon: Building2 },
    { id: "location", title: "Ubicación", icon: MapPin },
    { id: "services", title: "Primer servicio", icon: Wrench },
    { id: "hours", title: "Horarios", icon: Clock },
    { id: "connect", title: "Stripe Connect", icon: Upload },
    { id: "subscription", title: "Suscripción", icon: Check },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-neutral-900 dark:to-neutral-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Progress */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;

              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? "bg-green-500 text-white"
                          : isCurrent
                          ? "bg-orange-500 text-white"
                          : "bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium ${
                        isCurrent
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-neutral-600 dark:text-neutral-400"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        index < currentStepIndex
                          ? "bg-green-500"
                          : "bg-neutral-200 dark:bg-neutral-700"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-8 shadow-lg">
          {currentStep === "basic" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Datos básicos del taller
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Introduce el nombre de tu taller y una breve descripción
                </p>
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Nombre del taller *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Taller López"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Email de contacto *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="taller@ejemplo.com"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+34 600 000 000"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Descripción del taller
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe brevemente tu taller y los servicios que ofreces..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>
            </div>
          )}

          {currentStep === "location" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Ubicación del taller
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Introduce la dirección completa para que tus clientes puedan encontrarte
                </p>
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Dirección *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Calle Principal 123"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Madrid"
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Provincia *
                  </label>
                  <input
                    type="text"
                    value={formData.province}
                    onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                    placeholder="Madrid"
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  />
                </div>
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Código postal *
                </label>
                <input
                  type="text"
                  value={formData.postal_code}
                  onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                  placeholder="28001"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>
            </div>
          )}

          {currentStep === "services" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Primer servicio
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Añade tu primer servicio para empezar a recibir reservas
                </p>
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Nombre del servicio *
                </label>
                <input
                  type="text"
                  value={formData.firstService}
                  onChange={(e) => setFormData({ ...formData, firstService: e.target.value })}
                  placeholder="Ej: Cambio de aceite"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Precio (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.firstServicePrice}
                    onChange={(e) => setFormData({ ...formData, firstServicePrice: e.target.value })}
                    placeholder="50.00"
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Duración (minutos)
                  </label>
                  <select
                    value={formData.firstServiceDuration}
                    onChange={(e) => setFormData({ ...formData, firstServiceDuration: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  >
                    <option value="30">30 minutos</option>
                    <option value="60">1 hora</option>
                    <option value="90">1.5 horas</option>
                    <option value="120">2 horas</option>
                    <option value="180">3 horas</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {currentStep === "hours" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Horarios
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Define tus horarios de trabajo. Podrás personalizarlos más tarde.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-neutral-50 dark:bg-neutral-800">
                <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
                  Por defecto, configuraremos tu taller con horarios de lunes a viernes de 9:00 a 18:00. 
                  Podrás personalizar estos horarios después del onboarding.
                </p>
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <Check className="h-4 w-4" />
                  <span className="font-body text-sm">Horarios configurados automáticamente</span>
                </div>
              </div>
            </div>
          )}

          {currentStep === "connect" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Conecta tu cuenta de Stripe
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Necesitamos conectar tu cuenta de Stripe para procesar los pagos de tus clientes
                </p>
              </div>

              <div className="p-6 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  <Upload className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-display font-semibold text-blue-900 dark:text-blue-300 mb-1">
                      ¿Qué es Stripe Connect?
                    </h4>
                    <p className="font-body text-sm text-blue-700 dark:text-blue-400">
                      Stripe Connect es la forma segura de recibir pagos online. Solo necesitas unos minutos para configurar tu cuenta.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="font-body text-neutral-600 dark:text-neutral-400">Pagos seguros y cifrados</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="font-body text-neutral-600 dark:text-neutral-400">Transferencias automáticas a tu cuenta</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="font-body text-neutral-600 dark:text-neutral-400">Gestión de reembolsos y devoluciones</span>
                </div>
              </div>
            </div>
          )}

          {currentStep === "subscription" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  Elige tu plan
                </h2>
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Selecciona el plan que mejor se adapte a las necesidades de tu taller
                </p>
              </div>

              <div className="p-6 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                <p className="font-body text-sm text-orange-700 dark:text-orange-400">
                  ¡Felicidades! Tu taller está casi listo. Ahora selecciona un plan para empezar a recibir reservas.
                </p>
              </div>

              <button
                onClick={() => router.push("/admin/subscription")}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-lg transition-colors"
              >
                Ver Planes y Suscribirse
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-700">
            <button
              onClick={() => {
                const stepIndex = steps.findIndex((s) => s.id === currentStep);
                if (stepIndex > 0) {
                  setCurrentStep(steps[stepIndex - 1].id as Step);
                }
              }}
              disabled={currentStepIndex === 0}
              className="px-6 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Atrás
            </button>

            <button
              onClick={handleNext}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Procesando..." : currentStep === "complete" ? "Ir al Dashboard" : "Continuar"}
              {currentStep !== "complete" && <ChevronRight className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
