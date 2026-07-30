import { getTenantBySlug } from "@/lib/catalog/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CartSidebar } from "@/components/cart/CartSidebar";
import { CartSidebarWrapper } from "@/components/cart/CartSidebarWrapper";

export default async function TenantPublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const isListed = tenant.plan === "listed";
  const isAssociated = ["starter", "professional", "enterprise"].includes(tenant.plan);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Carrito flotante (solo para talleres asociados, no en /reservar) */}
      {isAssociated && <CartSidebarWrapper slug={slug} />}

        {/* Header Público */}
      {/* <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={`/t/${slug}`} className="flex items-center gap-3">
            {tenant.logo_url ? (
              <img src={tenant.logo_url} alt={tenant.name} className="h-10 w-10 object-contain" />
            ) : (
              <div className="h-10 w-10 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold">
                {tenant.name.substring(0, 1).toUpperCase()}
              </div>
            )}
            <span className="font-bold text-lg hidden sm:inline-block">{tenant.name}</span>
          </Link>
          
          {isAssociated && (
            <nav className="flex gap-4">
              <Link
                href={`/t/${slug}/servicios`}
                className="text-sm font-medium hover:text-blue-600 transition-colors"
              >
                Servicios
              </Link>
              <Link
                href={`/t/${slug}/reservar`}
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Reservar Cita
              </Link>
            </nav>
          )}
        </div>
      </header> */}

      {/* Contenido Principal */}
      <main className="flex-grow container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer Básico */}
      <footer className="bg-white border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} {tenant.name} — Potenciado por TuTaller</p>
        </div>
      </footer>
    </div>
  );
}
