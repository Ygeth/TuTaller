// components/calendar/TimeSlotGrid.tsx
import { TimeSlot } from "@/types/calendar";
import { Clock } from "lucide-react";

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedTime?: string;
  onSlotSelect: (time: string) => void;
}

export function TimeSlotGrid({ slots, selectedTime, onSlotSelect }: TimeSlotGridProps) {
  const getStatusColor = (status: TimeSlot["status"]) => {
    switch (status) {
      case "available":
        return "bg-green-50 border-green-200 text-green-800 hover:bg-green-100";
      case "limited":
        return "bg-yellow-50 border-yellow-200 text-yellow-800 hover:bg-yellow-100";
      case "full":
        return "bg-red-50 border-red-200 text-red-800 cursor-not-allowed opacity-50";
      case "blocked":
        return "bg-gray-50 border-gray-200 text-gray-800 cursor-not-allowed opacity-50";
    }
  };

  const getStatusBadge = (status: TimeSlot["status"]) => {
    switch (status) {
      case "available":
        return "Disponible";
      case "limited":
        return "Pocos cupos";
      case "full":
        return "Completo";
      case "blocked":
        return "Bloqueado";
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {slots.map((slot) => (
        <button
          key={slot.time}
          onClick={() => slot.status !== "full" && slot.status !== "blocked" && onSlotSelect(slot.time)}
          disabled={slot.status === "full" || slot.status === "blocked"}
          className={`
            relative p-4 rounded-lg border-2 transition-all
            ${selectedTime === slot.time ? "ring-2 ring-blue-600 ring-offset-2" : ""}
            ${getStatusColor(slot.status)}
          `}
        >
          <div className="flex flex-col items-center gap-2">
            <Clock className="h-5 w-5" />
            <span className="font-semibold text-lg">{slot.time}</span>
            <span className="text-xs font-medium">
              {slot.available}/{slot.capacity}
            </span>
            <span className="text-xs">{getStatusBadge(slot.status)}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
