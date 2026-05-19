// components/booking/BookingSummary.tsx
"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/booking/cart-store";
import { BookingState } from "@/types/booking";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Database } from "@/types/database.types";
import { ChevronLeft, CheckCircle, Clock, Calendar as CalendarIcon, User, Car, CreditCard, DollarSign } from "lucide-react";
import { useRouter } from "next/navigation";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];

interface BookingSummaryProps {
  tenant: Tenant;
  bookingState: BookingState;
  isGuest: boolean;
  onComplete: () => void;
  onPrevious: () => void;
}

export function BookingSummary({ tenant, bookingState, isGuest, onComplete, onPrevious }: BookingSummaryProps) {
  const { items, getTotal } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const bookingData = {
        tenant_id: tenant.id,
        booking_type: isGuest ? "guest" : "registered",
        date_time: bookingState.selectedDate?.toISOString(),
        slot: bookingState.selectedSlot,
        items: items.map((item) => ({
          catalog_item_id: item.catalog_item_id,
          title: item.title,
          quantity: item.quantity,
          unit_price: item.price,
        })),
        guest_name: isGuest ? bookingState.formData.name : undefined,
        guest_email: isGuest ? bookingState.formData.email : undefined,
        guest_phone: isGuest ? bookingState.formData.phone : undefined,
        car_info: bookingState.formData.vehicle_info,
        cart_total: getTotal(),
        payment_method: "cash" as const,
        notes: bookingState.formData.notes,
      };

      const response = await fetch(`/api/t/${tenant.slug}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al crear la reserva");
      }

      const data = await response.json();
      
      // Navigate to confirmation page
      router.push(`/t/${tenant.slug}/reservar/confirmada/${data.appointmentId}`);
      
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear la reserva");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="p-8 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Resumen de Reserva
        </h2>
        <p className="text-slate-600">
          Revisa todos los detalles antes de confirmar tu cita
        </p>
      </div>

      <div className="flex-1 p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Services */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-amber-600" />
              Servicios Seleccionados
            </h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.catalog_item_id} className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-500">
                      {item.quantity} × €{item.price.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-semibold text-slate-900">
                    €{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Date & Time */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-amber-600" />
              Fecha y Hora
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-slate-400" />
                <p className="text-slate-900">
                  {bookingState.selectedDate &&
                    format(bookingState.selectedDate, "EEEE, d MMMM yyyy", { locale: es })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" />
                <p className="text-slate-900">{bookingState.selectedSlot}</p>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-amber-600" />
              {isGuest ? "Datos de Contacto" : "Cuenta Registrada"}
            </h3>
            <div className="space-y-2">
              {isGuest ? (
                <>
                  <p className="text-slate-900">
                    <span className="font-medium">Nombre:</span> {bookingState.formData.name}
                  </p>
                  <p className="text-slate-900">
                    <span className="font-medium">Email:</span> {bookingState.formData.email}
                  </p>
                  <p className="text-slate-900">
                    <span className="font-medium">Teléfono:</span> {bookingState.formData.phone}
                  </p>
                </>
              ) : (
                <p className="text-slate-900">
                  <span className="font-medium">Usuario registrado:</span> Verás tu historial en tu perfil
                </p>
              )}
            </div>
          </div>

          {/* Vehicle */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Car className="w-5 h-5 text-amber-600" />
              Vehículo
            </h3>
            <p className="text-slate-900">{bookingState.formData.vehicle_info}</p>
          </div>

          {/* Payment Method */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-600" />
              Método de Pago
            </h3>
            <div className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200">
              <CreditCard className="w-6 h-6 text-slate-400" />
              <div className="flex-1">
                <p className="font-medium text-slate-900">Pago en efectivo</p>
                <p className="text-sm text-slate-500">Paga directamente en el taller</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Próximamente disponible pago online con tarjeta
            </p>
          </div>

          {/* Total */}
          <div className="bg-slate-900 rounded-xl p-6 text-white">
            <div className="flex justify-between items-center">
              <span className="text-lg">Total a pagar</span>
              <span className="text-3xl font-bold text-amber-400">
                €{getTotal().toFixed(2)}
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="p-8 border-t border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto flex justify-between">
          <button
            onClick={onPrevious}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            <ChevronLeft className="w-5 h-5" />
            Atrás
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-8 py-3 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold transition-colors"
            style={{ fontFamily: 'Oswald, sans-serif' }}
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Confirmar Reserva
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
