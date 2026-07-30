// components/booking/BookingConfirmationModal.tsx
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { X, Calendar, Clock, User, Car, CreditCard, CheckCircle, Loader2, Edit2, DollarSign } from "lucide-react";
import { Database } from "@/types/database.types";
import { CartItem } from "@/types/booking";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/booking/cart-store";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
type User = any; // From auth
type Profile = any; // From auth

interface BookingConfirmationModalProps {
  tenant: Tenant;
  selectedDate: Date;
  selectedTime: string;
  cartItems: CartItem[];
  total: number;
  user: User | null;
  profile: Profile | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function BookingConfirmationModal({
  tenant,
  selectedDate,
  selectedTime,
  cartItems,
  total,
  user,
  profile,
  onClose,
  onConfirm,
}: BookingConfirmationModalProps) {
  const router = useRouter();
  const { clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state for guest or user info
  const [formData, setFormData] = useState({
    name: profile?.full_name || "",
    email: user?.email || "",
    phone: profile?.phone || "",
    vehicle_info: "",
    notes: "",
  });

  const isGuest = !user;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (isGuest && (!formData.name || !formData.email || !formData.phone)) {
      setError("Por favor, completa todos los campos obligatorios");
      return;
    }

    if (!formData.vehicle_info) {
      setError("Por favor, ingresa la información del vehículo");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const bookingData = {
        tenant_id: tenant.id,
        booking_type: isGuest ? "guest" : "registered",
        date_time: selectedDate.toISOString(),
        slot: selectedTime,
        items: cartItems.map((item) => ({
          catalog_item_id: item.catalog_item_id,
          title: item.title,
          quantity: item.quantity,
          unit_price: item.price,
        })),
        guest_name: isGuest ? formData.name : undefined,
        guest_email: isGuest ? formData.email : undefined,
        guest_phone: isGuest ? formData.phone : undefined,
        car_info: formData.vehicle_info,
        cart_total: total,
        payment_method: "cash" as const,
        notes: formData.notes,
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
      
      // Clear cart and navigate
      clearCart();
      router.push(`/t/${tenant.slug}/reservar/confirmada/${data.appointmentId}`);
      
      onConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear la reserva");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalDuration = cartItems.reduce((sum, item) => sum + (item.duration || 0) * item.quantity, 0);

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-xl mb-0.5">
                Confirma tu reserva
              </h2>
              <p className="font-body text-sm text-orange-100">
                Revisa los detalles y completa la información
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(85vh-160px)]">
          <div className="p-4 space-y-4">
            {/* Services Summary */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
              <h3 className="font-display font-semibold text-base text-neutral-900 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-orange-500" />
                Servicios seleccionados
              </h3>
              <div className="space-y-1.5">
                {cartItems.map((item) => (
                  <div key={item.catalog_item_id} className="flex justify-between items-start bg-white rounded-lg p-2 border border-neutral-200">
                    <div className="flex-1">
                      <p className="font-body font-semibold text-sm text-neutral-900">{item.title}</p>
                      <p className="font-body text-xs text-neutral-600">
                        {item.quantity} × €{item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-display font-bold text-sm text-neutral-900">
                      €{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-neutral-200 flex justify-between items-center">
                <span className="font-body text-xs text-neutral-600">Duración estimada</span>
                <span className="font-body text-xs font-semibold text-neutral-900">{totalDuration} min</span>
              </div>
            </div>

            {/* Date & Time */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
              <h3 className="font-display font-semibold text-base text-neutral-900 mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-500" />
                Fecha y hora
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="bg-white rounded-lg p-3 border border-neutral-200">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neutral-400" />
                    <div>
                      <p className="font-body text-xs text-neutral-500">Fecha</p>
                      <p className="font-body text-sm font-semibold text-neutral-900">
                        {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 border border-neutral-200">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neutral-400" />
                    <div>
                      <p className="font-body text-xs text-neutral-500">Hora</p>
                      <p className="font-body text-sm font-semibold text-neutral-900">{selectedTime}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information Form */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
              <h3 className="font-display font-semibold text-base text-neutral-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-orange-500" />
                {isGuest ? "Tus datos" : "Información de contacto"}
              </h3>
              
              {isGuest ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-body text-xs font-medium text-neutral-700 mb-1.5 block">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:border-orange-500 focus:outline-none font-body transition-colors"
                      placeholder="Juan Pérez"
                    />
                  </div>
                  <div>
                    <label className="font-body text-xs font-medium text-neutral-700 mb-1.5 block">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:border-orange-500 focus:outline-none font-body transition-colors"
                      placeholder="juan@ejemplo.com"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-body text-xs font-medium text-neutral-700 mb-1.5 block">
                      Teléfono *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:border-orange-500 focus:outline-none font-body transition-colors"
                      placeholder="+34 600 000 000"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg p-3 border border-neutral-200">
                  <p className="font-body text-sm text-neutral-900">
                    <span className="font-semibold">Usuario registrado:</span> {profile?.full_name || user?.email}
                  </p>
                  <p className="font-body text-xs text-neutral-600 mt-0.5">
                    La reserva se guardará en tu historial
                  </p>
                </div>
              )}
            </div>

            {/* Vehicle Information */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
              <h3 className="font-display font-semibold text-base text-neutral-900 mb-3 flex items-center gap-2">
                <Car className="w-4 h-4 text-orange-500" />
                Información del vehículo
              </h3>
              <div>
                <label className="font-body text-xs font-medium text-neutral-700 mb-1.5 block">
                  Marca, modelo y matrícula *
                </label>
                <input
                  type="text"
                  value={formData.vehicle_info}
                  onChange={(e) => setFormData({ ...formData, vehicle_info: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:border-orange-500 focus:outline-none font-body transition-colors"
                  placeholder="Ej: Toyota Corolla - 1234 ABC"
                />
              </div>
              <div className="mt-3">
                <label className="font-body text-xs font-medium text-neutral-700 mb-1.5 block">
                  Notas adicionales (opcional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-neutral-300 focus:border-orange-500 focus:outline-none font-body transition-colors resize-none"
                  rows={2}
                  placeholder="Describe cualquier detalle importante sobre tu vehículo o la reparación..."
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200">
              <h3 className="font-display font-semibold text-base text-neutral-900 mb-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-orange-500" />
                Método de pago
              </h3>
              <div className="bg-white rounded-lg p-3 border border-orange-300">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-neutral-400" />
                  <div className="flex-1">
                    <p className="font-body text-sm font-semibold text-neutral-900">Pago en efectivo</p>
                    <p className="font-body text-xs text-neutral-600">Paga directamente en el taller</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="font-body text-xs text-neutral-500 mt-2 text-center">
                💳 Próximamente disponible pago online con tarjeta
              </p>
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 rounded-xl p-4 text-white">
              <div className="flex justify-between items-center">
                <span className="font-body text-base">Total a pagar</span>
                <span className="font-display text-3xl font-bold text-orange-400">
                  €{total.toFixed(2)}
                </span>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl font-body text-sm">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-200 bg-neutral-50">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-neutral-300 text-neutral-700 font-body font-semibold hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 text-sm rounded-lg bg-orange-500 hover:bg-orange-600 disabled:bg-neutral-300 disabled:cursor-not-allowed text-white font-display font-bold transition-all hover:shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Confirmar Reserva
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
