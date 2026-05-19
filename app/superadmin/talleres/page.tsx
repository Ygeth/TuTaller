// app/superadmin/talleres/page.tsx
import { getTenants } from "@/lib/superadmin/actions";
import { toggleTenantActive } from "@/lib/superadmin/actions";
import { Building2, Search, MoreVertical, Edit, Power, Eye } from "lucide-react";
import Link from "next/link";

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: { plan?: string; status?: string; search?: string };
}) {
  const filters = {
    plan: searchParams.plan,
    status: searchParams.status === "true" ? true : searchParams.status === "false" ? false : undefined,
    search: searchParams.search,
  };

  const tenants = await getTenants(filters);
  const associatedTenants = tenants.filter((t) => t.plan !== "listed");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Talleres Asociados
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Gestiona los talleres con suscripción activa
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            name="search"
            defaultValue={filters.search}
            placeholder="Buscar por nombre, slug o email..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
          />
        </div>
        
        <select
          name="plan"
          defaultValue={filters.plan}
          className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
        >
          <option value="">Todos los planes</option>
          <option value="starter">Starter</option>
          <option value="professional">Professional</option>
          <option value="enterprise">Enterprise</option>
        </select>

        <select
          name="status"
          defaultValue={filters.status === undefined ? "" : filters.status.toString()}
          className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
        </select>

        <button
          type="submit"
          className="px-6 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors"
        >
          Filtrar
        </button>
      </div>

      {/* Tenants Table */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 dark:bg-neutral-800">
              <tr>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Creado
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Stripe
                </th>
                <th className="px-6 py-3 text-right font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {associatedTenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Building2 className="h-12 w-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
                    <p className="font-body text-neutral-500 dark:text-neutral-400">
                      No hay talleres asociados
                    </p>
                  </td>
                </tr>
              ) : (
                associatedTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-display font-semibold text-sm text-neutral-900 dark:text-white">
                          {tenant.name}
                        </div>
                        <div className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                          {tenant.slug}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                        {tenant.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium ${
                        tenant.is_active
                          ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                          : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                      }`}>
                        {tenant.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                        {new Date(tenant.created_at).toLocaleDateString("es-ES")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium ${
                        tenant.stripe_account_id
                          ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                          : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                      }`}>
                        {tenant.stripe_account_id ? "Conectado" : "Pendiente"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/superadmin/talleres/${tenant.id}`}
                          className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
                          title="Ver detalles"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <form action={toggleTenantActive}>
                          <input type="hidden" name="id" value={tenant.id} />
                          <button
                            type="submit"
                            className={`p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                              tenant.is_active
                                ? "text-red-600 dark:text-red-400"
                                : "text-green-600 dark:text-green-400"
                            }`}
                            title={tenant.is_active ? "Desactivar" : "Activar"}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-sm text-neutral-500 dark:text-neutral-400">
        Mostrando {associatedTenants.length} talleres
      </div>
    </div>
  );
}
