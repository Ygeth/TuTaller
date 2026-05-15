// components/calendar/AvailabilityLegend.tsx
import { CheckCircle, AlertCircle, XCircle } from "lucide-react";

export function AvailabilityLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="flex items-center gap-1">
          <CheckCircle className="h-4 w-4 text-green-600" />
          Disponible
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <span className="flex items-center gap-1">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          Pocos cupos
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <span className="flex items-center gap-1">
          <XCircle className="h-4 w-4 text-red-600" />
          Completo
        </span>
      </div>
    </div>
  );
}
