// app/admin/facturas/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getInvoiceById,
  updateInvoice,
  issueInvoice,
  cancelInvoice,
  type InvoiceWithAppointment,
} from "@/lib/billing/invoice-actions";
import {
  ArrowLeft,
  Download,
  Mail,
  XCircle,
  CheckCircle,
  Edit3,
  Save,
  X,
  Receipt,
  AlertCircle,
  FileText,
  User,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";

const statusConfig = {
  draft: {
    label: "Borrador",
    color:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  issued: {
    label: "Emitida",
    color:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  cancelled: {
    label: "Anulada",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<InvoiceWithAppointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    client_name: "",
    client_email: "",
    client_address: "",
    tax_rate: 21,
    issue_date: "",
  });

  useEffect(() => {
    if (params.id) loadInvoice(params.id as string);
  }, [params.id]);

  async function loadInvoice(id: string) {
    try {
      setLoading(true);
      const data = await getInvoiceById(id);
      setInvoice(data);
      setEditForm({
        client_name: data.client_name,
        client_email: data.client_email ?? "",
        client_address: data.client_address ?? "",
        tax_rate: data.tax_rate,
        issue_date: data.issue_date,
      });
    } catch (error) {
      console.error("Error loading invoice:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!invoice) return;
    try {
      setSaving(true);
      await updateInvoice(invoice.id, {
        client_name: editForm.client_name,
        client_email: editForm.client_email || null,
        client_address: editForm.client_address || null,
        tax_rate: editForm.tax_rate,
        issue_date: editForm.issue_date,
      });
      await loadInvoice(invoice.id);
      setEditing(false);
    } catch (error) {
      console.error("Error saving invoice:", error);
      alert(error instanceof Error ? error.message : "Error guardando factura");
    } finally {
      setSaving(false);
    }
  }

  async function handleIssue() {
    if (!invoice) return;
    if (!confirm("¿Emitir esta factura? Una vez emitida, solo podrás anularla."))
      return;
    try {
      setActionLoading(true);
      await issueInvoice(invoice.id);
      await loadInvoice(invoice.id);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error emitiendo factura");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancel() {
    if (!invoice) return;
    if (
      !confirm(
        "¿Anular esta factura? Esta acción no se puede deshacer."
      )
    )
      return;
    try {
      setActionLoading(true);
      await cancelInvoice(invoice.id);
      await loadInvoice(invoice.id);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error anulando factura");
    } finally {
      setActionLoading(false);
    }
  }

  function handleDownload() {
    if (!invoice) return;
    window.open(`/api/admin/invoices/${invoice.id}/pdf`, "_blank");
  }

  async function handleSendEmail() {
    if (!invoice) return;
    if (!invoice.client_email) {
      alert("Esta factura no tiene email de cliente");
      return;
    }
    try {
      setActionLoading(true);
      const baseUrl = window.location.origin;
      const res = await fetch(
        `/api/admin/invoices/${invoice.id}/send-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ baseUrl }),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Error enviando email");
      }
      alert("Email enviado correctamente");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error enviando email");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="p-12 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
        <AlertCircle className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
        <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
          Factura no encontrada
        </h3>
        <Link
          href="/admin/facturas"
          className="inline-flex items-center gap-2 text-orange-500 hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a facturas
        </Link>
      </div>
    );
  }

  const config =
    statusConfig[invoice.status as keyof typeof statusConfig];
  const items =
    (invoice as any).appointments?.appointment_items ?? [];
  const isDraft = invoice.status === "draft";
  const isCancelled = invoice.status === "cancelled";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/facturas"
          className="p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            {invoice.invoice_number}
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400 mt-1">
            Emitida el{" "}
            {format(new Date(invoice.issue_date), "PPP", { locale: es })}
          </p>
        </div>
        <span
          className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${config?.color ?? ""}`}
        >
          {config?.label ?? invoice.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Invoice preview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client data */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white flex items-center gap-2">
                <User className="h-5 w-5 text-orange-500" />
                Datos del cliente
              </h2>
              {isDraft && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Editar
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-3">
                <div>
                  <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={editForm.client_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, client_name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.client_email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, client_email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Dirección fiscal
                  </label>
                  <input
                    type="text"
                    value={editForm.client_address}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        client_address: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Calle, número, ciudad, código postal"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                      IVA (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={editForm.tax_rate}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          tax_rate: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                      Fecha de emisión
                    </label>
                    <input
                      type="date"
                      value={editForm.issue_date}
                      onChange={(e) =>
                        setEditForm({ ...editForm, issue_date: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-medium text-sm transition-colors"
                  >
                    <X className="h-4 w-4" />
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-body font-semibold text-neutral-900 dark:text-white">
                  {invoice.client_name}
                </p>
                {invoice.client_email && (
                  <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                    {invoice.client_email}
                  </p>
                )}
                {invoice.client_address && (
                  <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                    {invoice.client_address}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Services / line items */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              Conceptos
            </h2>
            <div className="space-y-2">
              {items.length > 0 ? (
                items.map(
                  (
                    item: { title: string; quantity: number; unit_price: number },
                    idx: number
                  ) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800"
                    >
                      <div>
                        <p className="font-body font-medium text-neutral-900 dark:text-white text-sm">
                          {item.quantity}× {item.title}
                        </p>
                        <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                          {formatCurrency(item.unit_price)} c/u
                        </p>
                      </div>
                      <p className="font-body font-semibold text-neutral-900 dark:text-white text-sm">
                        {formatCurrency(item.quantity * item.unit_price)}
                      </p>
                    </div>
                  )
                )
              ) : (
                <p className="font-body text-sm text-neutral-500 dark:text-neutral-400 italic">
                  Sin conceptos registrados
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-700 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-body text-neutral-600 dark:text-neutral-400">
                  Subtotal
                </span>
                <span className="font-body text-neutral-900 dark:text-white">
                  {formatCurrency(invoice.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-body text-neutral-600 dark:text-neutral-400">
                  IVA ({invoice.tax_rate}%)
                </span>
                <span className="font-body text-neutral-900 dark:text-white">
                  {formatCurrency(invoice.tax_amount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-neutral-200 dark:border-neutral-700">
                <span className="font-display font-bold text-neutral-900 dark:text-white">
                  Total
                </span>
                <span className="font-display font-bold text-xl text-orange-600 dark:text-orange-400">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Actions + metadata */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-orange-500" />
              Acciones
            </h2>
            <div className="space-y-2">
              {isDraft && (
                <button
                  onClick={handleIssue}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-body font-medium text-sm transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="h-4 w-4" />
                  Emitir factura
                </button>
              )}
              <button
                onClick={handleDownload}
                disabled={actionLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-medium text-sm transition-colors disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Descargar PDF
              </button>
              {!isCancelled && invoice.client_email && (
                <button
                  onClick={handleSendEmail}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-medium text-sm transition-colors disabled:opacity-50"
                >
                  <Mail className="h-4 w-4" />
                  Enviar por email
                </button>
              )}
              {!isCancelled && (
                <button
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-body font-medium text-sm transition-colors disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Anular factura
                </button>
              )}
            </div>
          </div>

          {/* Linked appointment */}
          {invoice.appointments && (
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-orange-500" />
                Cita vinculada
              </h2>
              <Link
                href={`/admin/citas/${invoice.appointment_id}`}
                className="block p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
              >
                <p className="font-body text-sm font-medium text-neutral-900 dark:text-white">
                  {format(
                    new Date(invoice.appointments.date_time),
                    "PPP",
                    { locale: es }
                  )}
                </p>
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                  {invoice.appointments.slot}
                  {invoice.appointments.car_info &&
                    ` · ${invoice.appointments.car_info}`}
                </p>
              </Link>
            </div>
          )}

          {/* Metadata */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4">
              Metadatos
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Creada
                </p>
                <p className="font-body text-neutral-900 dark:text-white">
                  {format(new Date(invoice.created_at), "dd MMM yyyy HH:mm", {
                    locale: es,
                  })}
                </p>
              </div>
              <div className="flex justify-between">
                <p className="font-body text-neutral-600 dark:text-neutral-400">
                  Actualizada
                </p>
                <p className="font-body text-neutral-900 dark:text-white">
                  {format(new Date(invoice.updated_at), "dd MMM yyyy HH:mm", {
                    locale: es,
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
