// app/superadmin/metricas/page.tsx
"use client";
import { useState, useEffect } from "react";
import { BarChart3, Search, Calendar, DollarSign, Users, CreditCard, ExternalLink } from "lucide-react";
import { getTenants } from "@/lib/superadmin/actions";
import { getTenantMetrics } from "@/lib/superadmin/actions";

interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: string;
  stripe_account_id: string | null;
}

interface TenantMetrics {
  bookingCount: number;
  revenue: number;
  subscriptionCount: number;
  stripeStatus: {
    accountId: string | null;
    verificationStatus: string;
    payoutsEnabled: boolean;
    accountType: string;
  } | null;
}

export default function MetricasPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [metrics, setMetrics] = useState<Record<string, TenantMetrics>>({});
  const [search, setSearch] = useState("");
  const [timeframe, setTimeframe] = useState("30");

  const loadTenants = async () => {
    const data = await getTenants({ status: true });
    setTenants(data as Tenant[]);
  };

  const loadMetrics = async () => {
    const metricsData: Record<string, TenantMetrics> = {};
    for (const tenant of tenants) {
      const tenantMetrics = await getTenantMetrics(tenant.id, timeframe);
      metricsData[tenant.id] = tenantMetrics;
    }
    setMetrics(metricsData);
  };

  useEffect(() => {
    loadTenants();
  }, []);

  useEffect(() => {
    if (tenants.length > 0) {
      loadMetrics();
    }
  }, [tenants, timeframe]);

  const filteredTenants = tenants.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Métricas por Taller
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Reservas, ingresos y estado de Stripe Connect
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Período:
          </label>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
          >
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
            <option value="365">Último año</option>
          </select>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o slug..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
        />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTenants.map((tenant) => {
          const tenantMetrics = metrics[tenant.id];
          return (
            <div
              key={tenant.id}
              className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
                    {tenant.name}
                  </h3>
                  <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                    {tenant.slug}
                  </p>
                </div>
                <span className="inline-flex px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                  {tenant.plan}
                </span>
              </div>

              {/* Metrics */}
              {tenantMetrics ? (
                <div className="space-y-3">
                  {/* Bookings */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800">
                    <Calendar className="h-5 w-5 text-green-500" />
                    <div className="flex-1">
                      <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                        Reservas
                      </p>
                      <p className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                        {tenantMetrics.bookingCount}
                      </p>
                    </div>
                  </div>

                  {/* Revenue */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800">
                    <DollarSign className="h-5 w-5 text-purple-500" />
                    <div className="flex-1">
                      <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                        Ingresos
                      </p>
                      <p className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                        €{tenantMetrics.revenue.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Subscriptions */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800">
                    <Users className="h-5 w-5 text-blue-500" />
                    <div className="flex-1">
                      <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                        Suscripciones
                      </p>
                      <p className="font-display font-bold text-lg text-neutral-900 dark:text-white">
                        {tenantMetrics.subscriptionCount}
                      </p>
                    </div>
                  </div>

                  {/* Stripe Status */}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800">
                    <CreditCard className="h-5 w-5 text-orange-500" />
                    <div className="flex-1">
                      <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                        Stripe Connect
                      </p>
                      <p className="font-body text-sm text-neutral-900 dark:text-white">
                        {tenantMetrics.stripeStatus ? (
                          <span className="flex items-center gap-2">
                            {tenantMetrics.stripeStatus.verificationStatus}
                            {tenantMetrics.stripeStatus.accountId && (
                              <a
                                href={`https://dashboard.stripe.com/connect/accounts/${tenantMetrics.stripeStatus.accountId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-orange-500 hover:text-orange-600"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </span>
                        ) : (
                          <span className="text-neutral-500">No conectado</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
                  <p className="font-body text-neutral-500 dark:text-neutral-400">Cargando...</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-sm text-neutral-500 dark:text-neutral-400">
        Mostrando {filteredTenants.length} talleres
      </div>
    </div>
  );
}
