// app/t/[slug]/suscripciones/page.tsx
import { Check, ArrowRight, Calendar, Zap, Star, Info } from "lucide-react";
import Link from "next/link";

export default function SubscriptionPlansPage({ params }: { params: { slug: string } }) {
  // This would fetch subscription types from the database based on the slug
  // For now, showing a template with placeholder data
  const subscriptions = [
    {
      id: "1",
      name: "Mantenimiento Básico",
      description: "Ideal para mantenimiento regular de tu vehículo",
      price: 29,
      billingInterval: "month",
      includedServices: ["Cambio de aceite", "Revisión general", "Comprobación de niveles"],
      features: ["Prioridad en citas", "Descuento del 10% en reparaciones", "Recordatorios automáticos"],
      isPopular: true,
    },
    {
      id: "2",
      name: "Mantenimiento Premium",
      description: "Cobertura completa para tu vehículo",
      price: 59,
      billingInterval: "month",
      includedServices: [
        "Todo lo de Básico",
        "Alineación y equilibrado",
        "Cambio de filtros",
        "Inspección de frenos",
      ],
      features: [
        "Prioridad en citas",
        "Descuento del 15% en reparaciones",
        "Servicio de recogida y entrega",
        "Garantía extendida",
      ],
      isPopular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-neutral-900 dark:to-neutral-950">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-neutral-900 dark:text-white mb-4">
            Planes de Suscripción
          </h1>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400 mb-8">
            Mantén tu vehículo en perfectas condiciones con nuestros planes de mantenimiento recurrente. 
            Ahorra tiempo y dinero con servicios prioritarios.
          </p>
          <Link
            href={`/t/${params.slug}`}
            className="inline-flex items-center gap-2 text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-body font-semibold"
          >
            ← Volver al perfil del taller
          </Link>
        </div>

        {/* Info Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-4">
            <Info className="h-6 w-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-display font-semibold text-lg text-blue-900 dark:text-blue-300 mb-2">
                ¿Cómo funcionan las suscripciones?
              </h3>
              <p className="font-body text-blue-700 dark:text-blue-400">
                Con una suscripción, pagas una cuota mensual fija y recibes los servicios incluidos automáticamente. 
                Puedes cancelar en cualquier momento y cambiar de plan cuando lo necesites.
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {subscriptions.map((subscription) => (
            <div
              key={subscription.id}
              className={`relative p-8 rounded-2xl border-2 transition-all ${
                subscription.isPopular
                  ? "border-orange-500 bg-white dark:bg-neutral-900 shadow-xl scale-105"
                  : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
              }`}
            >
              {subscription.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-500 text-white font-body text-xs font-semibold">
                    <Star className="h-3 w-3" />
                    Más Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
                  {subscription.name}
                </h3>
                <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
                  {subscription.description}
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-display font-bold text-4xl text-neutral-900 dark:text-white">
                    €{subscription.price}
                  </span>
                  <span className="font-body text-neutral-600 dark:text-neutral-400">
                    /{subscription.billingInterval === "month" ? "mes" : "año"}
                  </span>
                </div>
              </div>

              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 mb-6">
                <p className="font-display font-semibold text-neutral-900 dark:text-white mb-3">
                  Servicios incluidos:
                </p>
                <ul className="space-y-2">
                  {subscription.includedServices.map((service) => (
                    <li key={service} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="font-body text-neutral-600 dark:text-neutral-400">
                        {service}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6 mb-6">
                <p className="font-display font-semibold text-neutral-900 dark:text-white mb-3">
                  Beneficios:
                </p>
                <ul className="space-y-2">
                  {subscription.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                      <span className="font-body text-neutral-600 dark:text-neutral-400">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-lg transition-colors shadow-lg hover:shadow-xl">
                Suscribirse
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-8 text-center">
            Preguntas Frecuentes
          </h2>
          <div className="space-y-4">
            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Puedo cancelar mi suscripción?
              </h3>
              <p className="font-body text-neutral-600 dark:text-neutral-400">
                Sí, puedes cancelar tu suscripción en cualquier momento desde tu perfil de cliente. 
                No hay penalizaciones ni cargos ocultos.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Qué pasa si necesito un servicio no incluido?
              </h3>
              <p className="font-body text-neutral-600 dark:text-neutral-400">
                Los suscriptores reciben descuentos exclusivos en servicios adicionales. 
                Contacta con nosotros para reservar cualquier servicio extra.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">
                ¿Puedo cambiar de plan?
              </h3>
              <p className="font-body text-neutral-600 dark:text-neutral-400">
                Sí, puedes cambiar a un plan superior o inferior en cualquier momento. 
                Los cambios se aplican de inmediato.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <div className="p-8 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700">
            <h2 className="font-display font-bold text-2xl text-white mb-4">
              ¿Tienes dudas?
            </h2>
            <p className="font-body text-lg text-white/90 mb-6">
              Contáctanos y te ayudaremos a encontrar el plan perfecto para tu vehículo
            </p>
            <Link
              href={`/t/${params.slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-neutral-50 text-orange-600 font-display font-semibold transition-colors"
            >
              Contactar con el Taller
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
