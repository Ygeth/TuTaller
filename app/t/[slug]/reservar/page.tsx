// app/t/[slug]/reservar/page.tsx
import { getTenantBySlug, getPublicCatalogItems } from "@/lib/catalog/actions";
import { notFound } from "next/navigation";
import { UnifiedBookingFlow } from "@/components/booking/UnifiedBookingFlow";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ services?: string }>;
}) {
  const { slug } = await params;
  const { services } = await searchParams;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const catalogItems = await getPublicCatalogItems(tenant.id);
  
  // Parse service IDs from URL
  const preSelectedServiceIds = services ? services.split(',') : [];

  return (
    <UnifiedBookingFlow 
      tenant={tenant} 
      catalogItems={catalogItems}
      preSelectedServiceIds={preSelectedServiceIds}
    />
  );
}
