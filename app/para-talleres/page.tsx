// app/para-talleres/page.tsx
import { Check, Calendar, Clock, Users, Zap, Shield, TrendingUp, Star } from "lucide-react";
import Link from "next/link";
import { WorkshopCTA } from "@/components/workshop/WorkshopCTA";

export default function ParaTalleresPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-neutral-900 dark:to-neutral-950">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-neutral-900 dark:text-white mb-6">
            Digitaliza tu taller y recibe más reservas
          </h1>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400 mb-8">
            La plataforma líder de gestión de reservas para talleres de coches en España. 
            Calendario online, catálogo de servicios y gestión de clientes en un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <WorkshopCTA variant="primary" />
            <Link
              href="/precios"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-display font-semibold text-lg transition-colors"
            >
              Ver Planes
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="font-display font-bold text-4xl text-orange-500 mb-2">500+</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Talleres en España
            </div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-4xl text-orange-500 mb-2">10k+</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Reservas mensuales
            </div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-4xl text-orange-500 mb-2">95%</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Tasa de satisfacción
            </div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-4xl text-orange-500 mb-2">24/7</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Soporte técnico
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-4">
            Todo lo que necesitas para gestionar tu taller
          </h2>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400">
            Potencia tu negocio con herramientas diseñadas específicamente para talleres de coches
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4">
              <Calendar className="h-6 w-6 text-orange-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Calendario Online
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Tus clientes reservan online 24/7. Olvídate del teléfono y las agendas de papel.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Gestión de Horarios
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Define tus horarios de trabajo y disponibilidad. Control total de tu agenda.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Gestión de Clientes
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Base de datos de clientes, historial de vehículos y seguimiento de servicios.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
              <Zap className="h-6 w-6 text-purple-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Pagos Online
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Cobra por adelantado con Stripe. Reduce las ausencias y mejora tu cash flow.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-yellow-600" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Suscripciones
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Ofrece planes de mantenimiento recurrente. Ingresos predecibles mes a mes.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-red-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">
              Analytics
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Métricas detalladas de tu negocio. Toma decisiones basadas en datos.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 bg-neutral-50 dark:bg-neutral-900">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-4">
            Empieza en minutos
          </h2>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400">
            Configura tu taller y empieza a recibir reservas en menos de 10 minutos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500 text-white flex items-center justify-center mx-auto mb-4 font-display font-bold text-2xl">
              1
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Regístrate
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Crea tu cuenta gratis. Sin tarjeta de crédito requerida.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500 text-white flex items-center justify-center mx-auto mb-4 font-display font-bold text-2xl">
              2
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Configura tu taller
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Añade tus servicios, horarios y datos de contacto.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500 text-white flex items-center justify-center mx-auto mb-4 font-display font-bold text-2xl">
              3
            </div>
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              Empieza a recibir reservas
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400">
              Comparte tu perfil y empieza a recibir reservas online.
            </p>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-4">
            Lo que dicen nuestros talleres
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
              "Desde que usamos TuTaller, hemos reducido las llamadas del teléfono en un 60% y las ausencias en un 40%. Increíble."
            </p>
            <div className="font-display font-semibold text-neutral-900 dark:text-white">
              Taller López, Madrid
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
              "La opción de suscripciones ha transformado nuestro negocio. Ahora tenemos ingresos recurrentes predecibles."
            </p>
            <div className="font-display font-semibold text-neutral-900 dark:text-white">
              AutoFix Castellón, Castellón
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
              "Súper fácil de usar. Configuramos todo en 10 minutos y el mismo día empezamos a recibir reservas."
            </p>
            <div className="font-display font-semibold text-neutral-900 dark:text-white">
              Mecánica García, Valencia
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <div className="p-8 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700">
          <h2 className="font-display font-bold text-3xl text-white mb-4">
            ¿Listo para digitalizar tu taller?
          </h2>
          <p className="font-body text-lg text-white/90 mb-8">
            Únete a más de 500 talleres que ya confían en TuTaller
          </p>
          <WorkshopCTA variant="secondary" />
        </div>
      </div>
    </div>
  );
}
