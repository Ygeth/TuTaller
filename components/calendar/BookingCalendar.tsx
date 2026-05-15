// components/calendar/BookingCalendar.tsx
"use client";

import { useState, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { format, addMonths, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TimeSlotGrid } from "./TimeSlotGrid";
import { AvailabilityLegend } from "./AvailabilityLegend";
import { AvailabilityResponse, SlotSelection } from "@/types/calendar";

interface BookingCalendarProps {
  tenantSlug: string;
  onSlotSelect: (selection: SlotSelection) => void;
  selectedSlot?: SlotSelection | null;
}

export function BookingCalendar({ tenantSlug, onSlotSelect, selectedSlot }: BookingCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    selectedSlot?.date || undefined
  );
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch availability when date changes
  useEffect(() => {
    if (selectedDate) {
      fetchAvailability(selectedDate);
    }
  }, [selectedDate, tenantSlug]);

  const fetchAvailability = async (date: Date) => {
    setLoading(true);
    setError(null);
    
    try {
      const dateStr = format(date, "yyyy-MM-dd");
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

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    // Clear slot selection when date changes
    if (date && (!selectedSlot || !selectedSlot?.date || format(date, "yyyy-MM-dd") !== format(selectedSlot.date, "yyyy-MM-dd"))) {
      // Don't clear if same date
    }
  };

  const handleSlotSelect = (time: string) => {
    if (selectedDate) {
      const selection: SlotSelection = {
        date: selectedDate,
        time,
      };
      onSlotSelect(selection);
    }
  };

  const isDaySelectable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Mes anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-lg font-semibold">
            {format(currentMonth, "MMMM yyyy", { locale: es })}
          </h3>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Mes siguiente"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={handleDateSelect}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          locale={es}
          disabled={isDaySelectable}
          className="mx-auto"
        />
      </div>

      {/* Availability Legend */}
      <AvailabilityLegend />

      {/* Time Slots */}
      {selectedDate && (
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">
            Horarios disponibles - {format(selectedDate, "dd MMMM yyyy", { locale: es })}
          </h3>
          
          {loading && (
            <div className="text-center py-8 text-gray-500">
              Cargando disponibilidad...
            </div>
          )}
          
          {error && (
            <div className="text-center py-8 text-red-500">
              {error}
            </div>
          )}
          
          {!loading && !error && availability && (
            <>
              {!availability.is_working_day ? (
                <div className="text-center py-8 text-gray-500">
                  El taller no trabaja este día
                </div>
              ) : availability.is_blocked ? (
                <div className="text-center py-8 text-gray-500">
                  Esta fecha está bloqueada
                </div>
              ) : availability.slots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No hay horarios disponibles para este día
                </div>
              ) : (
                <TimeSlotGrid
                  slots={availability.slots}
                  selectedTime={selectedSlot?.time}
                  onSlotSelect={handleSlotSelect}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
