// app/superadmin/talleres/[id]/page.tsx
import { updateTenant } from "@/lib/superadmin/actions";
import { createClient } from "@/lib/supabase/server";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

async function getTenant(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export default async function TenantDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const tenant = await getTenant(params.id);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/superadmin/talleres"
          className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {tenant.name}
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            {tenant.slug}
          </p>
        </div>
      </div>

      {/* Edit Form */}
      <form action={updateTenant} className="space-y-6">
        <input type="hidden" name="id" value={tenant.id} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Info */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
              Información Básica
            </h2>
            
            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Nombre
              </label>
              <input
                type="text"
                name="name"
                defaultValue={tenant.name}
                required
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Slug
              </label>
              <input
                type="text"
                name="slug"
                defaultValue={tenant.slug}
                required
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                defaultValue={tenant.email || ""}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Teléfono
              </label>
              <input
                type="text"
                name="phone"
                defaultValue={tenant.phone || ""}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>
          </div>

          {/* Address */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
              Dirección
            </h2>
            
            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Dirección
              </label>
              <input
                type="text"
                name="address"
                defaultValue={tenant.address || ""}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Ciudad
                </label>
                <input
                  type="text"
                  name="city"
                  defaultValue={tenant.city || ""}
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Provincia
                </label>
                <input
                  type="text"
                  name="province"
                  defaultValue={tenant.province || ""}
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Código Postal
              </label>
              <input
                type="text"
                name="postal_code"
                defaultValue={tenant.postal_code || ""}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>
          </div>

          {/* Plan & Status */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
              Plan y Estado
            </h2>
            
            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Plan
              </label>
              <select
                name="plan"
                defaultValue={tenant.plan}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              >
                <option value="listed">Listed</option>
                <option value="starter">Starter</option>
                <option value="professional">Professional</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="is_active"
                id="is_active"
                defaultChecked={tenant.is_active}
                className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700"
              />
              <label htmlFor="is_active" className="font-body text-sm text-neutral-700 dark:text-neutral-300">
                Activo
              </label>
            </div>
          </div>

          {/* Stripe */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
              Stripe Connect
            </h2>
            
            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Account ID
              </label>
              <input
                type="text"
                name="stripe_account_id"
                defaultValue={tenant.stripe_account_id || ""}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            {tenant.stripe_account_id && (
              <a
                href={`https://dashboard.stripe.com/connect/accounts/${tenant.stripe_account_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-body text-sm transition-colors"
              >
                Ver en Stripe Dashboard
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
            Descripción
          </h2>
          <textarea
            name="description"
            defaultValue={tenant.description || ""}
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link
            href="/superadmin/talleres"
            className="px-6 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors"
          >
            <Save className="h-4 w-4" />
            Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  );
}
