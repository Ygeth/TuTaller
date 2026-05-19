// app/admin/citas/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getAppointmentById, updateAppointmentStatus } from "@/lib/appointments/actions";
import { createInvoiceFromAppointment, getInvoiceForAppointment } from "@/lib/billing/invoice-actions";
import { ArrowLeft, Calendar, Clock, User, Phone, Mail, Car, Package, CreditCard, CheckCircle, XCircle, Clock as ClockIcon, AlertCircle, FileText, Receipt } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";

type Appointment = {
  id: string;
  booking_type: "registered" | "guest";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  date_time: string;
  slot: string;
  car_info: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cart_total: number | null;
  paid: boolean;
  payment_method: "cash" | "online" | null;
  payment_intent_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: Array<{
    id: string;
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  profiles?: {
    display_name: string | null;
    email: string;
    phone: string | null;
  };
};

const statusConfig = {
  pending: { label: "Pendiente", icon: ClockIcon, color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  confirmed: { label: "Confirmada", icon: CheckCircle, color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  completed: { label: "Completada", icon: CheckCircle, color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  cancelled: { label: "Cancelada", icon: XCircle, color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

export default function AppointmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [existingInvoice, setExistingInvoice] = useState<{ id: string; invoice_number: string; status: string } | null>(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    if (params.id) {
      loadAppointment(params.id as string);
      loadExistingInvoice(params.id as string);
    }
  }, [params.id]);

  async function loadExistingInvoice(id: string) {
    try {
      const inv = await getInvoiceForAppointment(id);
      setExistingInvoice(inv);
    } catch {
      // ignore
    }
  }

  async function handleGenerateInvoice() {
    if (!appointment) return;
    try {
      setInvoiceLoading(true);
      const inv = await createInvoiceFromAppointment(appointment.id);
      router.push(`/admin/facturas/${inv.id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error generando factura");
    } finally {
      setInvoiceLoading(false);
    }
  }

  async function loadAppointment(id: string) {
    try {
      setLoading(true);
      const data = await getAppointmentById(id);
      setAppointment(data);
    } catch (error) {
      console.error("Error loading appointment:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(newStatus: "pending" | "confirmed" | "completed" | "cancelled") {
    if (!appointment) return;
    try {
      setUpdating(true);
      await updateAppointmentStatus(appointment.id, newStatus);
      await loadAppointment(appointment.id);
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setUpdating(false);
    }
  }

  function getCustomerName() {
    if (!appointment) return "";
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.display_name || appointment.profiles.email;
    }
    return appointment.guest_name || "Invitado";
  }

  function getCustomerEmail() {
    if (!appointment) return "";
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.email;
    }
    return appointment.guest_email;
  }

  function getCustomerPhone() {
    if (!appointment) return "";
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.phone;
    }
    return appointment.guest_phone;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="p-12 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
        <AlertCircle className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
        <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
          Cita no encontrada
        </h3>
        <Link
          href="/admin/citas"
          className="inline-flex items-center gap-2 text-orange-500 hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a citas
        </Link>
      </div>
    );
  }

  const config = statusConfig[appointment.status];
  const StatusIcon = config.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/citas"
          className="p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Detalle de Cita
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400 mt-1">
            {appointment.id}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium ${config.color}`}>
          <StatusIcon className="h-4 w-4" />
          {config.label}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Date and Time */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-500" />
              Fecha y Hora
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-1">Fecha</p>
                <p className="font-body font-medium text-neutral-900 dark:text-white">
                  {format(new Date(appointment.date_time), "PPP", { locale: es })}
                </p>
              </div>
              <div>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-1">Hora</p>
                <p className="font-body font-medium text-neutral-900 dark:text-white">
                  {appointment.slot}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-orange-500" />
              Información del Cliente
            </h2>
            <div className="space-y-3">
              <div>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-1">Nombre</p>
                <p className="font-body font-medium text-neutral-900 dark:text-white">
                  {getCustomerName()}
                  {appointment.booking_type === "guest" && (
                    <span className="ml-2 text-xs text-neutral-500">(Invitado)</span>
                  )}
                </p>
              </div>
              {getCustomerEmail() && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-neutral-500" />
                  <a
                    href={`mailto:${getCustomerEmail()}`}
                    className="font-body text-neutral-600 dark:text-neutral-400 hover:text-orange-500"
                  >
                    {getCustomerEmail()}
                  </a>
                </div>
              )}
              {getCustomerPhone() && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-neutral-500" />
                  <a
                    href={`tel:${getCustomerPhone()}`}
                    className="font-body text-neutral-600 dark:text-neutral-400 hover:text-orange-500"
                  >
                    {getCustomerPhone()}
                  </a>
                </div>
              )}
              {appointment.car_info && (
                <div className="flex items-center gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-700">
                  <Car className="h-4 w-4 text-neutral-500" />
                  <p className="font-body text-neutral-600 dark:text-neutral-400">
                    {appointment.car_info}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Services */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-orange-500" />
              Servicios
            </h2>
            <div className="space-y-3">
              {appointment.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800">
                  <div>
                    <p className="font-body font-medium text-neutral-900 dark:text-white">
                      {item.quantity}x {item.title}
                    </p>
                    <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                      {item.unit_price.toFixed(2)}€ c/u
                    </p>
                  </div>
                  <p className="font-body font-semibold text-neutral-900 dark:text-white">
                    {(item.quantity * item.unit_price).toFixed(2)}€
                  </p>
                </div>
              ))}
              {appointment.cart_total && (
                <div className="flex justify-between items-center p-3 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                  <p className="font-display font-semibold text-neutral-900 dark:text-white">Total</p>
                  <p className="font-display font-bold text-xl text-orange-600 dark:text-orange-400">
                    {appointment.cart_total.toFixed(2)}€
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {appointment.notes && (
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-500" />
                Notas
              </h2>
              <p className="font-body text-neutral-600 dark:text-neutral-400">
                {appointment.notes}
              </p>
            </div>
          )}
        </div>

        {/* Right column - Actions and Payment */}
        <div className="space-y-6">
          {/* Status Update */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-500" />
              Cambiar Estado
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => handleStatusChange("pending")}
                disabled={updating || appointment.status === "pending"}
                className="w-full px-4 py-3 rounded-xl text-left font-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
              >
                <span className={`inline-flex items-center gap-2 ${appointment.status === "pending" ? "font-semibold text-yellow-600 dark:text-yellow-400" : "text-neutral-700 dark:text-neutral-300"}`}>
                  <ClockIcon className="h-4 w-4" />
                  Pendiente
                </span>
              </button>
              <button
                onClick={() => handleStatusChange("confirmed")}
                disabled={updating || appointment.status === "confirmed"}
                className="w-full px-4 py-3 rounded-xl text-left font-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 dark:hover:bg-blue-900/20"
              >
                <span className={`inline-flex items-center gap-2 ${appointment.status === "confirmed" ? "font-semibold text-blue-600 dark:text-blue-400" : "text-neutral-700 dark:text-neutral-300"}`}>
                  <CheckCircle className="h-4 w-4" />
                  Confirmada
                </span>
              </button>
              <button
                onClick={() => handleStatusChange("completed")}
                disabled={updating || appointment.status === "completed"}
                className="w-full px-4 py-3 rounded-xl text-left font-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-50 dark:hover:bg-green-900/20"
              >
                <span className={`inline-flex items-center gap-2 ${appointment.status === "completed" ? "font-semibold text-green-600 dark:text-green-400" : "text-neutral-700 dark:text-neutral-300"}`}>
                  <CheckCircle className="h-4 w-4" />
                  Completada
                </span>
              </button>
              <button
                onClick={() => handleStatusChange("cancelled")}
                disabled={updating || appointment.status === "cancelled"}
                className="w-full px-4 py-3 rounded-xl text-left font-body transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <span className={`inline-flex items-center gap-2 ${appointment.status === "cancelled" ? "font-semibold text-red-600 dark:text-red-400" : "text-neutral-700 dark:text-neutral-300"}`}>
                  <XCircle className="h-4 w-4" />
                  Cancelada
                </span>
              </button>
            </div>
          </div>

          {/* Payment Info */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-orange-500" />
              Información de Pago
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">Estado</p>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${appointment.paid ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"}`}>
                  {appointment.paid ? "Pagado" : "Pendiente"}
                </span>
              </div>
              {appointment.payment_method && (
                <div className="flex justify-between items-center">
                  <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">Método</p>
                  <p className="font-body font-medium text-neutral-900 dark:text-white">
                    {appointment.payment_method === "cash" ? "Efectivo" : "Online"}
                  </p>
                </div>
              )}
              {appointment.payment_intent_id && (
                <div>
                  <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-1">Payment Intent ID</p>
                  <p className="font-body text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                    {appointment.payment_intent_id}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Invoice */}
          {appointment.status === "completed" && (
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-orange-500" />
                Facturación
              </h2>
              {existingInvoice ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                    <p className="font-body text-xs text-green-700 dark:text-green-400 font-medium">
                      Factura generada: {existingInvoice.invoice_number}
                    </p>
                    <p className="font-body text-[10px] text-green-600 dark:text-green-500 mt-0.5 capitalize">
                      Estado: {existingInvoice.status === "draft" ? "Borrador" : existingInvoice.status === "issued" ? "Emitida" : "Anulada"}
                    </p>
                  </div>
                  <Link
                    href={`/admin/facturas/${existingInvoice.id}`}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-medium text-sm transition-colors"
                  >
                    <Receipt className="h-4 w-4" />
                    Ver factura
                  </Link>
                </div>
              ) : (
                <button
                  onClick={handleGenerateInvoice}
                  disabled={invoiceLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors disabled:opacity-50"
                >
                  <Receipt className="h-4 w-4" />
                  {invoiceLoading ? "Generando..." : "Generar factura"}
                </button>
              )}
            </div>
          )}

          {/* Metadata */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4">
              Metadatos
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <p className="font-body text-neutral-600 dark:text-neutral-400">Creada</p>
                <p className="font-body text-neutral-900 dark:text-white">
                  {format(new Date(appointment.created_at), "PPP HH:mm", { locale: es })}
                </p>
              </div>
              <div className="flex justify-between">
                <p className="font-body text-neutral-600 dark:text-neutral-400">Actualizada</p>
                <p className="font-body text-neutral-900 dark:text-white">
                  {format(new Date(appointment.updated_at), "PPP HH:mm", { locale: es })}
                </p>
              </div>
              <div className="flex justify-between">
                <p className="font-body text-neutral-600 dark:text-neutral-400">Tipo</p>
                <p className="font-body text-neutral-900 dark:text-white">
                  {appointment.booking_type === "registered" ? "Registrado" : "Invitado"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
