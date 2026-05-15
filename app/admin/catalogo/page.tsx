// app/admin/catalogo/page.tsx
import { getCatalogItems } from "@/lib/catalog/actions";
import { CatalogView } from "@/components/admin/catalog/CatalogView";

export default async function CatalogManagementPage() {
  const items = await getCatalogItems();

  return (
    <div className="space-y-6 animate-fade-in">
      <CatalogView initialItems={items} />
    </div>
  );
}
