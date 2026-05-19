// app/admin/catalogo/page.tsx
import { getCatalogItems } from "@/lib/catalog/actions";
import { CatalogView } from "@/components/admin/catalog/CatalogView";

export default async function CatalogPage() {
  const initialItems = await getCatalogItems();
  
  return (
    <div className="p-4">
      <CatalogView initialItems={initialItems} />
    </div>
  );
}
