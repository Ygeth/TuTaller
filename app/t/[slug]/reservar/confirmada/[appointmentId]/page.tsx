// app/t/[slug]/reservar/confirmada/[appointmentId]/page.tsx
import { getTenantBySlug } from "@/lib/catalog/actions";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CheckCircle, Calendar as CalendarIcon, Clock, Car, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ slug: string; appointmentId: string }>;
}) {
  const { slug, appointmentId } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const supabase = await createClient();

  // Fetch appointment with items
  const { data: appointment, error: appointmentError } = await supabase
    .from("appointments")
    .select(`
      *,
      appointment_items (*)
    `)
    .eq("id", appointmentId)
    .eq("tenant_id", tenant.id)
    .single();

  if (appointmentError || !appointment) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Success Message */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
              ¡Reserva Confirmada!
            </h1>
            <p className="text-slate-300">
              Tu cita ha sido reservada exitosamente
            </p>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Appointment ID */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-sm text-slate-500 mb-1">Número de reserva</p>
              <p className="text-lg font-mono font-semibold text-slate-900">
                {appointment.id.slice(0, 8).toUpperCase()}
              </p>
            </div>

            {/* Date & Time */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <CalendarIcon className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Fecha y hora</p>
                  <p className="font-semibold text-slate-900">
                    {format(new Date(appointment.date_time), "EEEE, d MMMM yyyy", { locale: es })}
                  </p>
                  <p className="text-slate-600">{appointment.slot}</p>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-3">Servicios reservados</h3>
              <div className="space-y-2">
                {appointment.appointment_items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-slate-700">
                      {item.quantity} × {item.title}
                    </span>
                    <span className="font-medium text-slate-900">
                      €{(item.unit_price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 mt-3 pt-3 flex justify-between font-bold">
                <span className="text-slate-900">Total</span>
                <span className="text-amber-600">
                  €{appointment.cart_total?.toFixed(2) || "0.00"}
                </span>
              </div>
            </div>

            {/* Vehicle */}
            {appointment.car_info && (
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Car className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Vehículo</p>
                    <p className="font-semibold text-slate-900">{appointment.car_info}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Info */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Estado de pago</p>
                  <p className="font-semibold text-slate-900">
                    {appointment.payment_method === "cash" ? "Pendiente (pago en taller)" : "Procesando"}
                  </p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <h3 className="font-semibold text-amber-900 mb-2">Próximos pasos</h3>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>• Presenta 15 minutos antes de tu cita</li>
                <li>• El pago se realizará directamente en el taller</li>
                <li>• Recibirás una confirmación por email</li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-2">Información del taller</h3>
              <p className="text-slate-700 font-medium">{tenant.name}</p>
              {tenant.phone && <p className="text-slate-600">{tenant.phone}</p>}
              {tenant.address && <p className="text-slate-600">{tenant.address}</p>}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href={`/t/${slug}`}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium transition-colors"
              >
                <Home className="w-5 h-5" />
                Volver al Inicio
              </Link>
              <Link
                href={`/t/${slug}/reservar`}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                Otra Reserva
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
