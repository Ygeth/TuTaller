// app/admin/page.tsx
import { getCatalogItems } from "@/lib/catalog/actions";
import { getAppointments } from "@/lib/appointments/actions";
import { Package, Plus, ArrowRight, Calendar, BarChart3 } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const items = await getCatalogItems();
  const appointments = await getAppointments();

  // Calculate KPIs
  const totalItems = items.length;
  const services = items.filter((i) => i.category === "service").length;
  const extras = items.filter((i) => i.category === "extra").length;
  const materials = items.filter((i) => i.category === "material").length;
  const packages = items.filter((i) => i.category === "package").length;
  const activeItems = items.filter((i) => i.is_active).length;

  // Calculate appointments in next 7 days
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcomingAppointments = appointments.filter(
    (apt) => {
      const aptDate = new Date(apt.date_time);
      return aptDate >= now && aptDate <= sevenDaysFromNow && apt.status !== "cancelled";
    }
  ).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display font-bold text-4xl text-neutral-900 dark:text-white">
            Panel de Administración
          </h1>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400">
            Gestiona tu taller y controla tu negocio
          </p>
        </div>
        <Link
          href="/admin/catalogo"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-lg transition-colors shadow-lg hover:shadow-xl"
        >
          <Plus className="h-5 w-5" />
          Nuevo Ítem
        </Link>
      </div>

      {/* KPI Charts - Placeholder */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-5 w-5 text-neutral-500" />
          <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">Gráficas de KPIs</h2>
        </div>
        <div className="flex items-center justify-center h-64 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
          <div className="text-center">
            <p className="font-body text-neutral-500 dark:text-neutral-400">Por definir</p>
            <p className="font-body text-sm text-neutral-400 dark:text-neutral-500 mt-1">Gráficas de métricas del negocio</p>
          </div>
        </div>
      </div>

      {/* Quick Actions - Large Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/catalogo"
          className="flex items-center gap-4 p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Package className="h-6 w-6 text-orange-500" />
          </div>
          <div className="flex-1">
            <div className="font-display font-semibold text-lg text-neutral-900 dark:text-white">Gestionar Catálogo</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Añade y edita tus servicios</div>
          </div>
          <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{totalItems}</div>
          <div className="font-body text-xs text-neutral-500 dark:text-neutral-400">ítems</div>
          <ArrowRight className="h-5 w-5" />
        </Link>

        <Link
          href="/admin/citas"
          className="flex items-center gap-4 p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-blue-500" />
          </div>
          <div className="flex-1">
            <div className="font-display font-semibold text-lg text-neutral-900 dark:text-white">Ver Citas</div>
            <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">Gestiona tus reservas</div>
          </div>
          <div className="font-display font-bold text-2xl text-neutral-900 dark:text-white">{upcomingAppointments}</div>
          <div className="font-body text-xs text-neutral-500 dark:text-neutral-400">próx. 7 días</div>
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}
