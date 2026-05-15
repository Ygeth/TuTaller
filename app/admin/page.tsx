// app/admin/page.tsx
import { getCatalogItems } from "@/lib/catalog/actions";
import { Package, Plus, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const items = await getCatalogItems();

  // Calculate KPIs
  const totalItems = items.length;
  const services = items.filter((i) => i.category === "service").length;
  const extras = items.filter((i) => i.category === "extra").length;
  const materials = items.filter((i) => i.category === "material").length;
  const packages = items.filter((i) => i.category === "package").length;
  const activeItems = items.filter((i) => i.is_active).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="font-display font-bold text-4xl text-neutral-900 dark:text-white">
          Panel de Administración
        </h1>
        <p className="font-body text-lg text-neutral-600 dark:text-neutral-400">
          Gestiona tu taller y controla tu negocio
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Items */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in stagger-1">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Package className="h-6 w-6 text-orange-500" />
            </div>
            <span className="font-body text-sm text-neutral-500 dark:text-neutral-400">Total</span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-1">
            {totalItems}
          </div>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Ítems en catálogo
          </p>
        </div>

        {/* Services */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in stagger-2">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Package className="h-6 w-6 text-blue-500" />
            </div>
            <span className="font-body text-sm text-neutral-500 dark:text-neutral-400">Servicios</span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-1">
            {services}
          </div>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Servicios principales
          </p>
        </div>

        {/* Active Items */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in stagger-3">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Package className="h-6 w-6 text-green-500" />
            </div>
            <span className="font-body text-sm text-neutral-500 dark:text-neutral-400">Activos</span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-1">
            {activeItems}
          </div>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Ítems visibles
          </p>
        </div>

        {/* Packages */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in stagger-4">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Package className="h-6 w-6 text-purple-500" />
            </div>
            <span className="font-body text-sm text-neutral-500 dark:text-neutral-400">Paquetes</span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white mb-1">
            {packages}
          </div>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Ofertas combinadas
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg animate-fade-in stagger-5">
        <h2 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-4">
          Desglose por Categoría
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800">
            <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{services}</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Servicios</div>
          </div>
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800">
            <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{extras}</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Extras</div>
          </div>
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800">
            <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{materials}</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Materiales</div>
          </div>
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800">
            <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{packages}</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Paquetes</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
        <Link
          href="/admin/catalogo"
          className="group p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-xl mb-2">Gestionar Catálogo</h3>
              <p className="font-body text-sm text-orange-100">
                Añade, edita o elimina servicios, extras y paquetes
              </p>
            </div>
            <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border-2 border-dashed border-neutral-300 dark:border-neutral-700 shadow-lg opacity-50 cursor-not-allowed">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white mb-2">Ver Citas</h3>
              <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                Gestiona tus reservas y citas pendientes
              </p>
            </div>
            <span className="font-body text-xs text-neutral-500 dark:text-neutral-400 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800">
              Próximamente
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
