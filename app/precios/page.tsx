// app/precios/page.tsx
import { Check, Star, ArrowRight, Zap, Shield, HeadphonesIcon, Globe } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "Listed",
    price: "0 €",
    period: "mes",
    description: "Visibilidad básica en el buscador",
    popular: false,
    features: [
      "Ficha en el buscador",
      "Información básica (nombre, dirección, descripción)",
      "Sin límites de visualización",
      "CTA de captación de clientes",
    ],
    cta: "Comenzar Gratis",
    ctaLink: "/registro?type=workshop",
    limits: "Sin límites",
  },
  {
    name: "Starter",
    price: "29 €",
    period: "mes",
    annualPrice: "290 €",
    description: "Para talleres que empiezan a digitalizar",
    popular: true,
    features: [
      "Todo lo de Listed",
      "Perfil completo del taller",
      "Catálogo de servicios (máx. 50)",
      "Sistema de reservas online",
      "Calendario de disponibilidad",
      "Notificaciones por email",
      "Hasta 100 reservas/mes",
    ],
    cta: "Empezar Prueba Gratis",
    ctaLink: "/registro?type=workshop&plan=starter",
    limits: "100 reservas/mes, 50 servicios",
  },
  {
    name: "Professional",
    price: "79 €",
    period: "mes",
    annualPrice: "790 €",
    description: "Para talleres en crecimiento",
    popular: false,
    features: [
      "Todo lo de Starter",
      "Suscripciones de clientes",
      "Facturación automática",
      "Analytics básico",
      "Hasta 500 reservas/mes",
      "Hasta 200 servicios",
      "Hasta 100 suscripciones activas",
    ],
    cta: "Empezar Prueba Gratis",
    ctaLink: "/registro?type=workshop&plan=professional",
    limits: "500 reservas/mes, 200 servicios, 100 suscripciones",
  },
  {
    name: "Enterprise",
    price: "199 €",
    period: "mes",
    annualPrice: "1.990 €",
    description: "Para talleres establecidos con alto volumen",
    popular: false,
    features: [
      "Todo lo de Professional",
      "Reservas ilimitadas",
      "Servicios ilimitados",
      "Suscripciones ilimitadas",
      "Dominio custom",
      "API access",
      "Soporte prioritario",
      "Analytics avanzado",
    ],
    cta: "Contactar Ventas",
    ctaLink: "/contacto",
    limits: "Ilimitado",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-neutral-900 dark:to-neutral-950">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-neutral-900 dark:text-white mb-4">
            Precios para Talleres
          </h1>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400 mb-8">
            Elige el plan que mejor se adapte a tu taller. Todos incluyen un periodo de prueba gratuito de 14 días.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
            <Check className="h-4 w-4 text-green-500" />
            <span>Sin tarjeta de crédito requerida</span>
            <span className="text-neutral-300">•</span>
            <Check className="h-4 w-4 text-green-500" />
            <span>Cancela cuando quieras</span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 border-2 transition-all ${
                plan.popular
                  ? "border-orange-500 bg-white dark:bg-neutral-900 shadow-xl scale-105"
                  : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-orange-300 dark:hover:border-orange-700"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-500 text-white font-body text-xs font-semibold">
                    <Star className="h-3 w-3" />
                    Más Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="font-display font-bold text-xl text-neutral-900 dark:text-white mb-2">
                  {plan.name}
                </h3>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-4">
                  {plan.description}
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-display font-bold text-4xl text-neutral-900 dark:text-white">
                    {plan.price}
                  </span>
                  <span className="font-body text-neutral-600 dark:text-neutral-400">
                    /{plan.period}
                  </span>
                </div>
                {plan.annualPrice && (
                  <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    o {plan.annualPrice}/año (2 meses gratis)
                  </p>
                )}
              </div>

              <div className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="font-body text-sm text-neutral-700 dark:text-neutral-300">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 mb-6">
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold">Límites:</span> {plan.limits}
                </p>
              </div>

              <Link
                href={plan.ctaLink}
                className={`block w-full text-center px-6 py-3 rounded-xl font-body font-semibold text-sm transition-colors ${
                  plan.popular
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mx-auto mb-4">
              <Zap className="h-6 w-6 text-orange-500" />
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Configuración Rápida
            </h3>
            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Tu taller listo en menos de 10 minutos. Sin complicaciones técnicas.
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Pagos Seguros
            </h3>
            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Integración con Stripe para pagos online seguros y confiables.
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-4">
              <HeadphonesIcon className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Soporte Dedicado
            </h3>
            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Equipo de soporte disponible para ayudarte cuando lo necesites.
            </p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-24 text-center">
          <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-8">
            Preguntas Frecuentes
          </h2>
          <div className="max-w-2xl mx-auto space-y-4 text-left">
            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Hay periodo de prueba?
              </h3>
              <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                Sí, todos los planes incluyen 14 días de prueba gratuita. No necesitas tarjeta de crédito para empezar.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Puedo cambiar de plan?
              </h3>
              <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                Sí, puedes cambiar de plan en cualquier momento desde tu panel de administración. Los cambios se aplican de inmediato.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Qué pasa si supero los límites de mi plan?
              </h3>
              <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                Te notificaremos cuando te acerques a los límites. Podrás hacer upgrade a un plan superior en cualquier momento.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            href="/registro?type=workshop"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-lg transition-colors shadow-lg hover:shadow-xl"
          >
            Comenzar Gratis
            <ArrowRight className="h-5 w-5" />
          </Link>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mt-4">
            Sin compromiso • Cancela cuando quieras
          </p>
        </div>
      </div>
    </div>
  );
}
