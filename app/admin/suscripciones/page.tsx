// app/admin/suscripciones/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Plus, Edit, Trash2, Check, X, CreditCard, Calendar, Zap, Users } from "lucide-react";
import {
  getSubscriptionTypes,
  createSubscriptionType,
  updateSubscriptionType,
  deleteSubscriptionType,
} from "@/lib/subscriptions/actions";
import { createClient } from "@/lib/supabase/server";

interface SubscriptionType {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_interval: "month" | "year";
  included_services: string[];
  features: string[];
  is_active: boolean;
}

export default function SuscripcionesPage() {
  const { tenantId } = useAuth();
  const [subscriptions, setSubscriptions] = useState<SubscriptionType[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<SubscriptionType | null>(null);
  const [activeTab, setActiveTab] = useState<"plans" | "subscribers">("plans");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    billingInterval: "month" as "month" | "year",
    includedServices: "",
    features: "",
    isActive: true,
  });

  const loadSubscriptions = async () => {
    if (!tenantId) return;
    const data = await getSubscriptionTypes(tenantId);
    setSubscriptions(data as SubscriptionType[]);
    
    // Load subscribers
    const supabase = await createClient();
    const { data: subsData } = await supabase
      .from("user_subscriptions")
      .select(`
        *,
        subscription_types (name, price),
        auth.users (email)
      `)
      .eq("tenant_id", tenantId);
    
    setSubscribers(subsData || []);
    setLoading(false);
  };

  useEffect(() => {
    loadSubscriptions();
  }, [tenantId]);

  const handleCreate = async () => {
    try {
      await createSubscriptionType({
        tenantId: tenantId!,
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        billingInterval: formData.billingInterval,
        includedServices: formData.includedServices.split(",").map((s) => s.trim()).filter(Boolean),
        features: formData.features.split("\n").map((s) => s.trim()).filter(Boolean),
        isActive: formData.isActive,
      });
      setShowModal(false);
      resetForm();
      loadSubscriptions();
    } catch (error) {
      alert("Error: " + (error as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (!editingSubscription) return;
    try {
      await updateSubscriptionType(editingSubscription.id, {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        billingInterval: formData.billingInterval,
        includedServices: formData.includedServices.split(",").map((s) => s.trim()).filter(Boolean),
        features: formData.features.split("\n").map((s) => s.trim()).filter(Boolean),
        isActive: formData.isActive,
      });
      setShowModal(false);
      setEditingSubscription(null);
      resetForm();
      loadSubscriptions();
    } catch (error) {
      alert("Error: " + (error as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este plan de suscripción?")) return;
    try {
      await deleteSubscriptionType(id);
      loadSubscriptions();
    } catch (error) {
      alert("Error: " + (error as Error).message);
    }
  };

  const handleEdit = (subscription: SubscriptionType) => {
    setEditingSubscription(subscription);
    setFormData({
      name: subscription.name,
      description: subscription.description,
      price: subscription.price.toString(),
      billingInterval: subscription.billing_interval,
      includedServices: subscription.included_services.join(", "),
      features: subscription.features.join("\n"),
      isActive: subscription.is_active,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      billingInterval: "month",
      includedServices: "",
      features: "",
      isActive: true,
    });
    setEditingSubscription(null);
  };

  if (loading) {
    return <div className="p-8 text-center">Cargando...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Suscripciones
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Gestiona tus planes de suscripción y suscriptores activos
          </p>
        </div>
        {activeTab === "plans" && (
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nuevo Plan
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-200 dark:border-neutral-800">
        <button
          onClick={() => setActiveTab("plans")}
          className={`px-4 py-2 font-body font-semibold transition-colors ${
            activeTab === "plans"
              ? "text-orange-600 dark:text-orange-400 border-b-2 border-orange-500"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          }`}
        >
          Planes
        </button>
        <button
          onClick={() => setActiveTab("subscribers")}
          className={`px-4 py-2 font-body font-semibold transition-colors ${
            activeTab === "subscribers"
              ? "text-orange-600 dark:text-orange-400 border-b-2 border-orange-500"
              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          }`}
        >
          Suscriptores ({subscribers.length})
        </button>
      </div>

      {/* Plans Tab */}
      {activeTab === "plans" && (
        <div className="space-y-6">
      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-display font-semibold text-sm text-blue-900 dark:text-blue-300">
              Sobre las suscripciones
            </h4>
            <p className="font-body text-sm text-blue-700 dark:text-blue-400 mt-1">
              Los planes de suscripción permiten a tus clientes pagar recurrentemente por servicios de mantenimiento. 
              Solo disponible para planes Professional y Enterprise.
            </p>
          </div>
        </div>
      </div>

      {/* Subscription Types List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subscriptions.map((subscription) => (
          <div
            key={subscription.id}
            className={`p-6 rounded-2xl border-2 transition-all ${
              subscription.is_active
                ? "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                : "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 opacity-75"
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                  <Calendar className="h-4 w-4 text-orange-500" />
                </div>
                <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
                  {subscription.name}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEdit(subscription)}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(subscription.id)}
                  className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-4">
              {subscription.description}
            </p>

            <div className="flex items-baseline gap-1 mb-4">
              <span className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
                €{subscription.price}
              </span>
              <span className="font-body text-neutral-600 dark:text-neutral-400">
                /{subscription.billing_interval === "month" ? "mes" : "año"}
              </span>
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-2">
              <p className="font-body text-sm font-semibold text-neutral-900 dark:text-white">
                Servicios incluidos:
              </p>
              <ul className="space-y-1">
                {subscription.included_services.map((service, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <Check className="h-3 w-3 text-green-500 flex-shrink-0 mt-1" />
                    <span className="font-body text-neutral-600 dark:text-neutral-400">
                      {service}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 mt-4">
              <p className="font-body text-sm font-semibold text-neutral-900 dark:text-white mb-2">
                Características:
              </p>
              <ul className="space-y-1">
                {subscription.features.slice(0, 3).map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <Zap className="h-3 w-3 text-orange-500 flex-shrink-0 mt-1" />
                    <span className="font-body text-neutral-600 dark:text-neutral-400">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <span className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                Estado:
              </span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  subscription.is_active
                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                    : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                }`}
              >
                {subscription.is_active ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
        ))}

        {subscriptions.length === 0 && (
          <div className="col-span-full p-12 rounded-2xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 text-center">
            <CreditCard className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
              No hay planes de suscripción
            </h3>
            <p className="font-body text-neutral-600 dark:text-neutral-400 mb-4">
              Crea tu primer plan para empezar a ofrecer suscripciones a tus clientes
            </p>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
              Crear Primer Plan
            </button>
          </div>
        )}
      </div>
      </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
                {editingSubscription ? "Editar Plan" : "Nuevo Plan"}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Nombre del plan *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Mantenimiento Básico"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe qué incluye este plan..."
                  rows={3}
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Precio (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="29.00"
                    className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  />
                </div>

                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Facturación
                  </label>
                  <select
                    value={formData.billingInterval}
                    onChange={(e) => setFormData({ ...formData, billingInterval: e.target.value as "month" | "year" })}
                    className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                  >
                    <option value="month">Mensual</option>
                    <option value="year">Anual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Servicios incluidos (separados por coma)
                </label>
                <input
                  type="text"
                  value={formData.includedServices}
                  onChange={(e) => setFormData({ ...formData, includedServices: e.target.value })}
                  placeholder="Cambio de aceite, revisión general, alineación"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Características (una por línea)
                </label>
                <textarea
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Prioridad en citas&#10;Descuento del 10% en reparaciones&#10;Soporte prioritario"
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700"
                />
                <label htmlFor="isActive" className="font-body text-sm text-neutral-700 dark:text-neutral-300">
                  Plan activo
                </label>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-200 dark:border-neutral-800 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={editingSubscription ? handleUpdate : handleCreate}
                className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold transition-colors"
              >
                {editingSubscription ? "Guardar" : "Crear"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subscribers Tab */}
      {activeTab === "subscribers" && (
        <div className="space-y-6">
          {subscribers.length === 0 ? (
            <div className="p-12 rounded-2xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 text-center">
              <Users className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
                No hay suscriptores activos
              </h3>
              <p className="font-body text-neutral-600 dark:text-neutral-400">
                Cuando los clientes se suscriban a tus planes, aparecerán aquí
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
              <table className="w-full">
                <thead className="bg-neutral-50 dark:bg-neutral-800">
                  <tr>
                    <th className="px-6 py-3 text-left font-body font-semibold text-neutral-700 dark:text-neutral-300">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left font-body font-semibold text-neutral-700 dark:text-neutral-300">
                      Plan
                    </th>
                    <th className="px-6 py-3 text-left font-body font-semibold text-neutral-700 dark:text-neutral-300">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left font-body font-semibold text-neutral-700 dark:text-neutral-300">
                      Periodo
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((subscriber) => (
                    <tr key={subscriber.id} className="border-t border-neutral-200 dark:border-neutral-800">
                      <td className="px-6 py-4">
                        <div className="font-body text-neutral-900 dark:text-white">
                          {(subscriber.auth as any)?.users?.email || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-body text-neutral-900 dark:text-white">
                          {(subscriber.subscription_types as any)?.name || "N/A"}
                        </div>
                        <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                          €{(subscriber.subscription_types as any)?.price || 0}/{subscriber.billing_interval === "month" ? "mes" : "año"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            subscriber.status === "active"
                              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                              : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                          }`}
                        >
                          {subscriber.status === "active" ? "Activo" : subscriber.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                          {new Date(subscriber.current_period_start).toLocaleDateString("es-ES")} -{" "}
                          {new Date(subscriber.current_period_end).toLocaleDateString("es-ES")}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
