// components/booking/GuestContactForm.tsx
"use client";

import { useState } from "react";
import { BookingFormData } from "@/types/booking";
import { User, Mail, Phone, Car, ChevronLeft, ChevronRight } from "lucide-react";

interface GuestContactFormProps {
  formData: BookingFormData;
  onSubmit: (data: Partial<BookingFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function GuestContactForm({ formData, onSubmit, onNext, onPrevious }: GuestContactFormProps) {
  const [localData, setLocalData] = useState<BookingFormData>(formData);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormData, string>>>({});

  const handleChange = (field: keyof BookingFormData, value: string) => {
    setLocalData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BookingFormData, string>> = {};

    if (!localData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    }
    if (!localData.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(localData.email)) {
      newErrors.email = "Email inválido";
    }
    if (!localData.phone.trim()) {
      newErrors.phone = "El teléfono es obligatorio";
    }
    if (!localData.vehicle_info.trim()) {
      newErrors.vehicle_info = "La información del vehículo es obligatoria";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(localData);
      onNext();
    }
  };

  const handleBack = () => {
    onSubmit(localData);
    onPrevious();
  };

  return (
    <div className="flex flex-col">
      <div className="p-8 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Tus Datos de Contacto
        </h2>
        <p className="text-slate-600">
          Proporciona tu información para que podamos contactarte sobre tu reserva
        </p>
      </div>

      <div className="flex-1 p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Nombre completo *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={localData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Juan Pérez"
                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                  errors.name ? "border-red-500" : "border-slate-300"
                } focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all`}
              />
            </div>
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={localData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="juan@ejemplo.com"
                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                  errors.email ? "border-red-500" : "border-slate-300"
                } focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Teléfono *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="tel"
                value={localData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+34 600 123 456"
                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                  errors.phone ? "border-red-500" : "border-slate-300"
                } focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all`}
              />
            </div>
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>

          {/* Vehicle Info */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Información del vehículo *
            </label>
            <div className="relative">
              <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={localData.vehicle_info}
                onChange={(e) => handleChange("vehicle_info", e.target.value)}
                placeholder="Toyota Corolla 2020 - Matrícula: 1234 ABC"
                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                  errors.vehicle_info ? "border-red-500" : "border-slate-300"
                } focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all`}
              />
            </div>
            {errors.vehicle_info && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicle_info}</p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Incluye marca, modelo, año y matrícula si es posible
            </p>
          </div>

          {/* Notes (Optional) */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notas adicionales (opcional)
            </label>
            <textarea
              value={localData.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Alguna información adicional sobre tu vehículo o el servicio..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>
        </div>
      </div>

      <div className="p-8 border-t border-slate-200 bg-white">
        <div className="max-w-2xl mx-auto flex justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
          >
            <ChevronLeft className="w-5 h-5" />
            Atrás
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-8 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors"
            style={{ fontFamily: 'Oswald, sans-serif' }}
          >
            Continuar
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
