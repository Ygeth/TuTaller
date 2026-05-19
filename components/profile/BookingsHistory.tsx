// components/profile/BookingsHistory.tsx
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Calendar, Clock, MapPin, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Appointment {
  id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_slug: string;
  date_time: string;
  slot: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  car_info: string | null;
  cart_total: number | null;
}

export function BookingsHistory() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      const supabase = createClient();
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("appointments")
        .select(`
          id,
          tenant_id,
          date_time,
          slot,
          status,
          car_info,
          cart_total,
          tenants (
            name,
            slug
          )
        `)
        .eq("user_id", user.id)
        .order("date_time", { ascending: false })
        .limit(10);

      if (error) {
        setError(error.message);
      } else {
        const formattedData = data?.map((apt: any) => ({
          id: apt.id,
          tenant_id: apt.tenant_id,
          tenant_name: apt.tenants?.name || "Taller",
          tenant_slug: apt.tenants?.slug || "",
          date_time: apt.date_time,
          slot: apt.slot,
          status: apt.status,
          car_info: apt.car_info,
          cart_total: apt.cart_total,
        })) || [];
        setAppointments(formattedData);
      }

      setLoading(false);
    };

    fetchAppointments();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmada";
      case "completed":
        return "Completada";
      case "cancelled":
        return "Cancelada";
      default:
        return "Pendiente";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Historial de Reservas</h2>
        <div className="text-center py-8 text-gray-500">Cargando historial...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Historial de Reservas</h2>
        <div className="text-center py-8 text-red-500">Error al cargar historial: {error}</div>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Historial de Reservas</h2>
            <p className="text-sm text-gray-500">Tus reservas en todos los talleres</p>
          </div>
        </div>
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No tienes reservas aún</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
          <Calendar className="w-5 h-5 text-slate-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Historial de Reservas</h2>
          <p className="text-sm text-gray-500">Tus reservas en todos los talleres</p>
        </div>
      </div>

      <div className="space-y-4">
        {appointments.map((apt) => (
          <div
            key={apt.id}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                  {getStatusLabel(apt.status)}
                </span>
                <span className="text-sm text-gray-500">{apt.tenant_name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-1">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(apt.date_time)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatTime(apt.slot)}</span>
                </div>
              </div>
              {apt.car_info && (
                <p className="text-sm text-gray-500">Vehículo: {apt.car_info}</p>
              )}
              {apt.cart_total && (
                <p className="text-sm font-medium text-gray-900">Total: {apt.cart_total.toFixed(2)}€</p>
              )}
            </div>
            {apt.tenant_slug && (
              <Button
                variant="ghost"
                size="icon"
                className="flex-shrink-0"
                onClick={() => window.open(`/t/${apt.tenant_slug}`, "_blank")}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
