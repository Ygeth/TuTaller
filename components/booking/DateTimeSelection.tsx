// components/booking/DateTimeSelection.tsx
"use client";

import { BookingCalendar } from "@/components/calendar/BookingCalendar";
import { SlotSelection } from "@/types/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Clock, Calendar as CalendarIcon } from "lucide-react";

interface DateTimeSelectionProps {
  tenantSlug: string;
  selectedDate: Date | null;
  selectedSlot: string | null;
  onDateTimeSelect: (date: Date, slot: string) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function DateTimeSelection({
  tenantSlug,
  selectedDate,
  selectedSlot,
  onDateTimeSelect,
  onNext,
  onPrevious,
}: DateTimeSelectionProps) {
  const handleSlotSelect = (selection: SlotSelection) => {
    if (selection.date && selection.time) {
      onDateTimeSelect(selection.date, selection.time);
    }
  };

  const canContinue = selectedDate && selectedSlot;

  return (
    <div className="flex flex-col">
      <div className="p-8 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Selecciona Fecha y Hora
        </h2>
        <p className="text-slate-600">
          Elige el día y horario que mejor se adapte a tu agenda
        </p>
      </div>

      <div className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <BookingCalendar
            tenantSlug={tenantSlug}
            onSlotSelect={handleSlotSelect}
            selectedSlot={selectedDate && selectedSlot ? { date: selectedDate, time: selectedSlot } : null}
          />
        </div>
      </div>

      {selectedDate && selectedSlot && (
        <div className="p-8 bg-slate-50 border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Fecha seleccionada</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {format(selectedDate, "EEEE, d MMMM yyyy", { locale: es })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Horario seleccionado</p>
                    <p className="text-lg font-semibold text-slate-900">{selectedSlot}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-8 border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto flex justify-between">
          <button
            onClick={onPrevious}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
          >
            <ChevronLeft className="w-5 h-5" />
            Atrás
          </button>
          <button
            onClick={onNext}
            disabled={!canContinue}
            className="flex items-center gap-2 px-8 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold transition-colors"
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
