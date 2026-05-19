// app/t/[slug]/reservar/page.tsx
import { getTenantBySlug, getPublicCatalogItems } from "@/lib/catalog/actions";
import { notFound } from "next/navigation";
import { BookingWizard } from "@/components/booking/BookingWizard";

export default async function BookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const catalogItems = await getPublicCatalogItems(tenant.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <BookingWizard tenant={tenant} catalogItems={catalogItems} />
    </div>
  );
}
