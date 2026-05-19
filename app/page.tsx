import { getFeaturedWorkshops } from "@/lib/search/actions";
import { TallerCard } from "@/components/search/TallerCard";
import Link from "next/link";

export default async function Home() {
  const featuredWorkshops = await getFeaturedWorkshops(6);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-bold text-4xl sm:text-5xl lg:text-6xl text-gray-900 dark:text-white mb-6 leading-tight" style={{ fontFamily: "Outfit, sans-serif" }}>
              Encuentra y reserva en los{" "}
              <span className="text-orange-500">mejores talleres</span> de tu zona
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto" style={{ fontFamily: "DM Sans, sans-serif" }}>
              Gestiona tus citas de taller mecánico online. Horarios disponibles, confirmación instantánea y sin esperas.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <Link href="/buscar">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="¿Qué necesitas reparar?"
                    className="flex-1 px-5 py-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  />
                  <input
                    type="text"
                    placeholder="Tu ciudad o código postal"
                    className="flex-1 px-5 py-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  />
                  <button className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors whitespace-nowrap" style={{ fontFamily: "DM Sans, sans-serif" }}>
                    Buscar
                  </button>
                </div>
              </Link>
            </div>

            {/* Quick Links */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: "DM Sans, sans-serif" }}>Popular:</span>
              {["Cambio de aceite", "Frenos", "Neumáticos", "ITV", "Aire acondicionado"].map((term) => (
                <Link
                  key={term}
                  href={`/buscar?q=${encodeURIComponent(term)}`}
                  className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-700 dark:text-gray-300 hover:border-orange-500 hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "DM Sans, sans-serif" }}
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </section>

      {/* Featured Workshops Section */}
      {featuredWorkshops.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mb-4" style={{ fontFamily: "Outfit, sans-serif" }}>
                Talleres Destacados
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto" style={{ fontFamily: "DM Sans, sans-serif" }}>
                Los mejores talleres asociados a TuTaller
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredWorkshops.map((workshop) => (
                <TallerCard key={workshop.id} {...workshop} />
              ))}
            </div>

            <div className="text-center mt-12">
              <Link
                href="/buscar"
                className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors"
                style={{ fontFamily: "DM Sans, sans-serif" }}
              >
                Ver todos los talleres
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mb-4" style={{ fontFamily: "Outfit, sans-serif" }}>
              ¿Por qué usar TuTaller?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto" style={{ fontFamily: "DM Sans, sans-serif" }}>
              La forma más sencilla de gestionar el mantenimiento de tu vehículo
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🔍",
                title: "Encuentra talleres cerca de ti",
                description: "Busca por ubicación, servicio o valoración. Compara opciones en segundos."
              },
              {
                icon: "📅",
                title: "Reserva online 24/7",
                description: "Elige el horario que mejor te conviene. Sin llamadas, sin esperas."
              },
              {
                icon: "✅",
                title: "Confirmación instantánea",
                description: "Recibe confirmación inmediata por email. Tu cita está asegurada."
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-lg transition-all duration-300 animate-fade-in opacity-0 stagger-${index + 1}`}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-xl text-gray-900 dark:text-white mb-2" style={{ fontFamily: "Outfit, sans-serif" }}>
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400" style={{ fontFamily: "DM Sans, sans-serif" }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section for Workshops */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-orange-600 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-bold text-3xl sm:text-4xl text-white mb-4" style={{ fontFamily: "Outfit, sans-serif" }}>
            ¿Tienes un taller?
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto" style={{ fontFamily: "DM Sans, sans-serif" }}>
            Únete a TuTaller y gestiona tus reservas online. Más clientes, menos llamadas, mejor organización.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-orange-600 font-semibold rounded-xl hover:bg-gray-100 hover:scale-105 transition-all duration-200" style={{ fontFamily: "DM Sans, sans-serif" }}>
              Empezar gratis
            </button>
            <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 hover:scale-105 transition-all duration-200" style={{ fontFamily: "DM Sans, sans-serif" }}>
              Saber más
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
