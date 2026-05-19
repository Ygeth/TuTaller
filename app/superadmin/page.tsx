// app/superadmin/page.tsx
import { getGlobalKPIs } from "@/lib/superadmin/actions";
import { Building2, Calendar, DollarSign, TrendingDown, Users } from "lucide-react";

export default async function SuperAdminDashboardPage({
  searchParams,
}: {
  searchParams: { timeframe?: string };
}) {
  const timeframe = searchParams.timeframe || "30";
  const kpis = await getGlobalKPIs(timeframe);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display font-bold text-4xl text-neutral-900 dark:text-white">
            Super Admin Dashboard
          </h1>
          <p className="font-body text-lg text-neutral-600 dark:text-neutral-400">
            Métricas globales de la plataforma
          </p>
        </div>
        
        {/* Timeframe Selector */}
        <div className="flex items-center gap-2">
          <label className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Período:
          </label>
          <select
            defaultValue={timeframe}
            className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
          >
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
            <option value="365">Último año</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Active Tenants */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-blue-500" />
            </div>
            <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Talleres Activos
            </span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {kpis.activeTenants}
          </div>
          <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Con suscripción activa
          </p>
        </div>

        {/* Total Reservations */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-green-500" />
            </div>
            <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Reservas Totales
            </span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {kpis.totalReservations}
          </div>
          <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            En el período seleccionado
          </p>
        </div>

        {/* MRR */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-purple-500" />
            </div>
            <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              MRR
            </span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            €{kpis.mrr.toFixed(2)}
          </div>
          <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Ingresos mensuales recurrentes
          </p>
        </div>

        {/* Churn Rate */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-red-500" />
            </div>
            <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Churn Rate
            </span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {kpis.churnRate.toFixed(1)}%
          </div>
          <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Tasa de cancelación
          </p>
        </div>

        {/* Active Tenants No Bookings */}
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-orange-500" />
            </div>
            <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Sin Reservas
            </span>
          </div>
          <div className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {kpis.activeTenantsNoBookings}
          </div>
          <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Activos sin reservas
          </p>
        </div>
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4">
            Tendencia de Reservas
          </h3>
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
            <p className="font-body text-neutral-500 dark:text-neutral-400">Gráfica por implementar</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4">
            Distribución por Plan
          </h3>
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
            <p className="font-body text-neutral-500 dark:text-neutral-400">Gráfica por implementar</p>
          </div>
        </div>
      </div>
    </div>
  );
}
