import { getTenantBySlug, getPublicCatalogItems } from "@/lib/catalog/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ArrowRight, Crown } from "lucide-react";
import { ServiceCard } from "@/components/catalog/ServiceCard";
import { ClaimWorkshopForm } from "@/components/workshop/ClaimWorkshopForm";
import { ReserveButton } from "@/components/workshop/ReserveButton";

export default async function WorkshopProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const isListed = tenant.plan === "listed";
  const isAssociated = ["starter", "professional", "enterprise"].includes(tenant.plan);

  // Fetch catalog items only for associated workshops
  const catalogItems = isAssociated ? await getPublicCatalogItems(tenant.id) : [];
  const featuredItems = catalogItems.slice(0, 6);

  return (
    <div className="min-h-screen">
      {isAssociated ? (
        <AssociatedProfile tenant={tenant} featuredItems={featuredItems} slug={slug} />
      ) : (
        <ListedProfile tenant={tenant} slug={slug} />
      )}
    </div>
  );
}

function AssociatedProfile({
  tenant,
  featuredItems,
  slug,
}: {
  tenant: any;
  featuredItems: any[];
  slug: string;
}) {
  return (
    <div className="animate-fade-in">
      {/* Header Section */}
      <div className="bg-white border-b-2 border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Logo */}
            {tenant.logo_url && (
              <div className="flex-shrink-0">
                <img
                  src={tenant.logo_url}
                  alt={tenant.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg shadow-md border border-neutral-200"
                />
              </div>
            )}

            {/* Info */}
            <div className="flex-grow">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900">
                  {tenant.name}
                </h1>
                {tenant.plan === "enterprise" && (
                  <Crown className="w-5 h-5 text-purple-600" />
                )}
              </div>

              {tenant.description && (
                <p className="font-body text-sm text-neutral-600 mb-3 max-w-2xl">
                  {tenant.description}
                </p>
              )}

              {/* Contact Info */}
              <div className="flex flex-wrap gap-3 text-xs text-neutral-600">
                {tenant.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    <span>{tenant.address}</span>
                    {tenant.city && <span>, {tenant.city}</span>}
                    {tenant.province && <span>({tenant.province})</span>}
                  </div>
                )}
                {tenant.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-orange-500" />
                    <span>{tenant.phone}</span>
                  </div>
                )}
                {tenant.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-orange-500" />
                    <span>{tenant.email}</span>
                  </div>
                )}
              </div>
            </div>

            {/* CTA Button */}
            <div className="flex-shrink-0">
              <ReserveButton slug={slug} />
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Preview Section */}
      {featuredItems.length > 0 && (
        <section className="py-12 bg-neutral-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900">
                  Nuestros Servicios
                </h2>
              </div>
              <Link
                href={`/t/${slug}/servicios`}
                className="text-neutral-600 hover:text-orange-500 font-body font-medium text-sm flex items-center gap-1.5 transition-colors"
              >
                Ver todos
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredItems.map((item) => (
                <ServiceCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  price={item.price}
                  duration={item.duration}
                  description={item.description}
                  image_url={item.image_url}
                  category={item.category}
                  included_items={item.included_items}
                  all_items={featuredItems}
                  slug={slug}
                />
              ))}
            </div>

            <div className="mt-10 text-center">
              <ReserveButton slug={slug} variant="secondary">
                Ver Catálogo Completo
              </ReserveButton>
            </div>
          </div>
        </section>
      )}

      {/* Empty State for Catalog */}
      {featuredItems.length === 0 && (
        <section className="py-16 bg-stone-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="font-['DM_Serif_Display'] text-2xl font-bold text-stone-600 mb-2">
              Catálogo en preparación
            </p>
            <p className="text-stone-500 mb-6">
              Este taller pronto publicará sus servicios.
            </p>
            <ReserveButton slug={slug}>
              Contactar directamente
            </ReserveButton>
          </div>
        </section>
      )}
    </div>
  );
}

function ListedProfile({ tenant, slug }: { tenant: any; slug: string }) {
  return (
    <div className="animate-fade-in">
      {/* Header Section */}
      <div className="bg-white border-b-4 border-stone-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Logo or Placeholder */}
            <div className="flex-shrink-0">
              {tenant.logo_url ? (
                <img
                  src={tenant.logo_url}
                  alt={tenant.name}
                  className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-lg shadow-lg border-2 border-stone-400 bg-white"
                />
              ) : (
                <div className="w-24 h-24 sm:w-32 sm:h-32 bg-stone-200 rounded-lg shadow-lg border-2 border-stone-400 flex items-center justify-center">
                  <span className="text-4xl font-bold text-stone-500">
                    {tenant.name.charAt(0)}
                  </span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-['DM_Serif_Display'] text-3xl sm:text-4xl font-bold text-stone-900">
                  {tenant.name}
                </h1>
                <span className="px-3 py-1 bg-stone-200 text-stone-600 text-xs font-semibold uppercase tracking-wider border border-stone-300">
                  Listado
                </span>
              </div>

              {tenant.description && (
                <p className="text-stone-600 mb-4 max-w-3xl leading-relaxed">
                  {tenant.description}
                </p>
              )}

              {/* Basic Location Info */}
              <div className="flex flex-wrap gap-4 text-sm text-stone-700">
                {tenant.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-600" />
                    <span>{tenant.address}</span>
                    {tenant.city && <span>, {tenant.city}</span>}
                    {tenant.province && <span>({tenant.province})</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section for Claiming */}
      <section className="py-16 bg-stone-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white border-2 border-stone-200 rounded-2xl p-8 sm:p-12">
            <h2 className="font-['DM_Serif_Display'] text-3xl font-bold text-stone-900 mb-4">
              ¿Es tu taller?
            </h2>
            <p className="text-stone-600 mb-6 leading-relaxed">
              Gestiona tus reservas online con TuTaller. Más clientes, menos llamadas, mejor organización.
              Únete a la plataforma y empieza a recibir reservas hoy mismo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link
                href="/buscar"
                className="inline-flex items-center justify-center gap-2 bg-amber-600 text-white border-2 border-amber-600 px-6 py-3 font-bold text-sm uppercase tracking-widest transition-all duration-300 hover:bg-white hover:text-amber-600 rounded-lg"
              >
                Únete a TuTaller
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Claim Form */}
            <div className="bg-stone-50 border border-stone-200 rounded-lg p-6 text-left">
              <h3 className="font-semibold text-lg text-stone-900 mb-4">
                O déjanos tus datos y te contactamos
              </h3>
              <ClaimWorkshopForm workshopName={tenant.name} workshopSlug={slug} />
            </div>
          </div>
        </div>
      </section>

      {/* Info Box */}
      <section className="py-8 bg-white border-t border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-stone-50 border border-stone-200 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900 mb-2">
                  Este taller aún no está integrado en TuTaller
                </h3>
                <p className="text-sm text-stone-600">
                  Actualmente solo mostramos información básica. Para reservar citas online, contacta
                  directamente con el taller o anímales a unirse a TuTaller.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
