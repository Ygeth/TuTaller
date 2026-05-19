// app/superadmin/listados/page.tsx
"use client";
import { useState, useEffect } from "react";
import { Building, Upload, Search, Phone, Mail, MessageSquare, Clock, Plus, FileText } from "lucide-react";
import { updateContactStatus } from "@/lib/superadmin/actions";
import { importListedWorkshops } from "@/lib/superadmin/actions";
import { getTenants } from "@/lib/superadmin/actions";

interface Tenant {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  city: string | null;
  province: string | null;
  phone: string | null;
  email: string | null;
  contact_status: string | null;
  last_contact_date: string | null;
  contact_notes: string | null;
}

export default function ListadosPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [contactStatus, setContactStatus] = useState("");
  const [contactNotes, setContactNotes] = useState("");

  const loadTenants = async () => {
    const data = await getTenants({ plan: "listed" });
    setTenants(data as Tenant[]);
  };

  useEffect(() => {
    loadTenants();
  }, []);

  const handleCSVImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split("\n").slice(1); // Skip header
    const workshops = lines
      .filter((line) => line.trim())
      .map((line) => {
        const [name, address, city, province, postal_code, phone, email, description] = line.split(",");
        return { name, address, city, province, postal_code, phone, email, description };
      });

    const result = await importListedWorkshops(workshops);
    alert(`Importados: ${result.success}\nFallidos: ${result.failed}\n${result.errors.join("\n")}`);
    setShowImportModal(false);
    loadTenants();
  };

  const handleContactUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenant) return;

    await updateContactStatus(selectedTenant.id, contactStatus, contactNotes);
    setShowContactModal(false);
    setSelectedTenant(null);
    setContactStatus("");
    setContactNotes("");
    loadTenants();
  };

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
            Talleres Listados
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Gestiona el directorio de talleres no asociados
          </p>
        </div>
        <button
          onClick={() => setShowImportModal(true)}
          className="flex items-center gap-2 px-6 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors"
        >
          <Upload className="h-4 w-4" />
          Importar CSV
        </button>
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

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTenants.map((tenant) => (
          <div
            key={tenant.id}
            className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white">
                  {tenant.name}
                </h3>
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                  {tenant.slug}
                </p>
              </div>
              <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium ${
                tenant.contact_status === "converted"
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                  : tenant.contact_status === "in_progress"
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                  : tenant.contact_status === "contacted"
                  ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                  : tenant.contact_status === "not_interested"
                  ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                  : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
              }`}>
                {tenant.contact_status || "Nuevo"}
              </span>
            </div>

            <div className="space-y-1 text-sm">
              {tenant.address && (
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  {tenant.address}, {tenant.city}
                </p>
              )}
              {tenant.phone && (
                <p className="font-body text-neutral-600 dark:text-neutral-400 flex items-center gap-2">
                  <Phone className="h-3 w-3" />
                  {tenant.phone}
                </p>
              )}
              {tenant.email && (
                <p className="font-body text-neutral-600 dark:text-neutral-400 flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  {tenant.email}
                </p>
              )}
              {tenant.last_contact_date && (
                <p className="font-body text-neutral-500 dark:text-neutral-500 flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  Último contacto: {new Date(tenant.last_contact_date).toLocaleDateString("es-ES")}
                </p>
              )}
              {tenant.contact_notes && (
                <p className="font-body text-neutral-500 dark:text-neutral-500 flex items-start gap-2">
                  <MessageSquare className="h-3 w-3 mt-0.5" />
                  {tenant.contact_notes}
                </p>
              )}
            </div>

            <button
              onClick={() => {
                setSelectedTenant(tenant);
                setContactStatus(tenant.contact_status || "new");
                setContactNotes(tenant.contact_notes || "");
                setShowContactModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
            >
              <FileText className="h-4 w-4" />
              Actualizar Contacto
            </button>
          </div>
        ))}
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
              Importar Talleres desde CSV
            </h2>
            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              Formato: nombre, address, city, province, postal_code, phone, email, description
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVImport}
              className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Update Modal */}
      {showContactModal && selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <form onSubmit={handleContactUpdate} className="w-full max-w-md p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-white">
              Actualizar Contacto
            </h2>
            <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
              {selectedTenant.name}
            </p>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Estado
              </label>
              <select
                value={contactStatus}
                onChange={(e) => setContactStatus(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              >
                <option value="new">Nuevo</option>
                <option value="contacted">Contactado</option>
                <option value="in_progress">En Progreso</option>
                <option value="converted">Convertido</option>
                <option value="not_interested">No Interesado</option>
              </select>
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Notas
              </label>
              <textarea
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowContactModal(false);
                  setSelectedTenant(null);
                  setContactStatus("");
                  setContactNotes("");
                }}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm transition-colors"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
