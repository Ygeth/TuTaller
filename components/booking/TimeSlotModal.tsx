// components/booking/TimeSlotModal.tsx
"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { X, Clock, Loader2 } from "lucide-react";
import { AvailabilityResponse } from "@/types/calendar";

interface TimeSlotModalProps {
  tenantSlug: string;
  selectedDate: Date;
  onSelectTime: (time: string) => void;
  onClose: () => void;
}

export function TimeSlotModal({ tenantSlug, selectedDate, onSelectTime, onClose }: TimeSlotModalProps) {
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAvailability();
  }, [selectedDate, tenantSlug]);

  const fetchAvailability = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const response = await fetch(`/api/t/${tenantSlug}/availability?date=${dateStr}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch availability");
      }
      
      const data: AvailabilityResponse = await response.json();
      setAvailability(data);
    } catch (err) {
      console.error("Error fetching availability:", err);
      setError("No se pudo cargar la disponibilidad");
      setAvailability(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[75vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-xl mb-0.5">
                Selecciona tu horario
              </h2>
              <p className="font-body text-sm text-orange-100">
                {format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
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
        <div className="p-4 overflow-y-auto max-h-[calc(75vh-100px)]">
          {loading && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin mb-3" />
              <p className="font-body text-sm text-neutral-600">Cargando horarios disponibles...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <p className="font-body text-sm text-red-600">{error}</p>
              <button
                onClick={fetchAvailability}
                className="mt-3 px-4 py-1.5 text-sm bg-red-500 hover:bg-red-600 text-white font-body font-semibold rounded-lg transition-colors"
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && availability && (
            <>
              {!availability.is_working_day ? (
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-center">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
                  <p className="font-body text-neutral-600 text-base">
                    El taller no trabaja este día
                  </p>
                </div>
              ) : availability.is_blocked ? (
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-center">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
                  <p className="font-body text-neutral-600 text-base">
                    Esta fecha está bloqueada
                  </p>
                </div>
              ) : availability.slots.length === 0 ? (
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-center">
                  <Clock className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
                  <p className="font-body text-neutral-600 text-base">
                    No hay horarios disponibles para este día
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <h3 className="font-display font-semibold text-base text-neutral-900 mb-1">
                      Horarios disponibles
                    </h3>
                    <p className="font-body text-xs text-neutral-600">
                      Selecciona la franja horaria que mejor te convenga
                    </p>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                    {availability.slots.map((slot) => {
                      const isAvailable = slot.status === "available";
                      const isLimited = slot.status === "limited";
                      
                      return (
                        <button
                          key={slot.time}
                          onClick={() => isAvailable || isLimited ? onSelectTime(slot.time) : null}
                          disabled={!isAvailable && !isLimited}
                          className={`
                            relative p-2 rounded-lg font-body font-semibold text-xs transition-all duration-200
                            ${isAvailable 
                              ? "bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 hover:border-orange-400 hover:scale-105" 
                              : isLimited
                              ? "bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-400 hover:scale-105"
                              : "bg-neutral-100 border border-neutral-200 text-neutral-400 cursor-not-allowed opacity-50"
                            }
                          `}
                        >
                          <div className="flex flex-col items-center">
                            <Clock className="w-3 h-3 mb-0.5" />
                            <span>{slot.time}</span>
                          </div>
                          {isLimited && (
                            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="mt-4 pt-4 border-t border-neutral-200">
                    <div className="flex flex-wrap gap-3 text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-orange-100 border border-orange-300" />
                        <span className="font-body text-neutral-600">Disponible</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-amber-100 border border-amber-300 relative">
                          <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
                        </div>
                        <span className="font-body text-neutral-600">Pocas plazas</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-neutral-100 border border-neutral-300" />
                        <span className="font-body text-neutral-600">No disponible</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
