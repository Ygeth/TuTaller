import { getTenantBySlug, getPublicCatalogItems } from "@/lib/catalog/actions";
import { notFound } from "next/navigation";
import { ServiceCard } from "@/components/catalog/ServiceCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function PublicCatalogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);
  if (!tenant) notFound();

  const items = await getPublicCatalogItems(tenant.id);

  const categories = [
    { id: "service", name: "Servicios", icon: "⚙️" },
    { id: "package", name: "Paquetes y Ofertas", icon: "📦" },
    { id: "extra", name: "Extras y Añadidos", icon: "✨" },
    { id: "material", name: "Materiales", icon: "🧴" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="border-b-4 border-stone-800 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-start justify-between gap-8">
            <div className="flex-grow">
              <h1 className="font-['DM_Serif_Display'] text-5xl sm:text-6xl font-bold text-white mb-3 leading-tight">
                Catálogo de Servicios
              </h1>
              <p className="text-stone-300 text-lg max-w-2xl leading-relaxed">
                Explora los servicios de mantenimiento, reparación y paquetes especiales que ofrecemos en{" "}
                <span className="font-bold text-amber-400">{tenant.name}</span>. Todo diseñado para el cuidado
                integral de tu vehículo.
              </p>
            </div>
            {tenant.logo_url && (
              <div className="hidden sm:block">
                <img
                  src={tenant.logo_url}
                  alt={tenant.name}
                  className="h-24 w-24 object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Catálogo */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {categories.map((cat, catIdx) => {
          const catItems = items.filter((i) => i.category === cat.id);
          if (catItems.length === 0) return null;

          return (
            <section
              key={cat.id}
              className="mb-20"
              style={{
                animationDelay: `${catIdx * 100}ms`,
              }}
            >
              {/* Encabezado de categoría */}
              <div className="flex items-center gap-4 mb-10 pb-6 border-b-3 border-stone-800">
                <span className="text-5xl">{cat.icon}</span>
                <div>
                  <h2 className="font-['DM_Serif_Display'] text-4xl font-bold text-stone-900">
                    {cat.name}
                  </h2>
                  <div className="mt-1 h-1 w-16 bg-amber-600" />
                </div>
              </div>

              {/* Grid de tarjetas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catItems.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{
                      animationDelay: `${idx * 50}ms`,
                    }}
                  >
                    <ServiceCard
                      id={item.id}
                      title={item.title}
                      price={item.price}
                      duration={item.duration}
                      description={item.description}
                      image_url={item.image_url}
                      category={item.category}
                      included_items={item.included_items}
                      all_items={items}
                      slug={slug}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* Empty state */}
        {items.length === 0 && (
          <div className="text-center py-24 border-3 border-dashed border-stone-300 bg-stone-50">
            <p className="font-['DM_Serif_Display'] text-2xl font-bold text-stone-600 mb-2">
              Catálogo vacío
            </p>
            <p className="text-stone-500">
              Este taller aún no ha publicado servicios en su catálogo.
            </p>
          </div>
        )}

        {/* CTA a reservas */}
        {items.length > 0 && (
          <div className="mt-20 border-t-4 border-stone-800 pt-12">
            <div className="bg-stone-900 border-3 border-stone-800 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-['DM_Serif_Display'] text-2xl font-bold text-white mb-1">
                  ¿Listo para reservar?
                </h3>
                <p className="text-stone-300">
                  Selecciona tus servicios y elige tu fecha de cita.
                </p>
              </div>
              <Link
                href={`/t/${slug}/reservar`}
                className="flex items-center gap-2 bg-amber-600 text-white border-2 border-amber-600 px-8 py-4 font-bold text-sm uppercase tracking-widest whitespace-nowrap transition-all duration-300 hover:bg-white hover:text-amber-600 active:scale-95"
              >
                Ir a Reservas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
