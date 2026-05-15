// app/admin/calendario/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Save, Plus, Trash2 } from "lucide-react";
import { CalendarConfig, WorkingHoursDay } from "@/types/calendar";
import { 
  getCalendarConfigForAdmin, 
  updateCalendarConfig,
  blockDate,
  unblockDate 
} from "@/lib/calendar/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const DAYS = [
  { key: "mon" as const, label: "Lunes" },
  { key: "tue" as const, label: "Martes" },
  { key: "wed" as const, label: "Miércoles" },
  { key: "thu" as const, label: "Jueves" },
  { key: "fri" as const, label: "Viernes" },
  { key: "sat" as const, label: "Sábado" },
  { key: "sun" as const, label: "Domingo" },
];

export default function CalendarConfigPage() {
  const { isTenantAdmin, loading } = useAuth();
  const router = useRouter();
  const [config, setConfig] = useState<CalendarConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [newBlockDate, setNewBlockDate] = useState("");

  useEffect(() => {
    if (!loading && !isTenantAdmin) {
      router.push("/admin");
    } else if (isTenantAdmin) {
      loadConfig();
    }
  }, [loading, isTenantAdmin, router]);

  const loadConfig = async () => {
    try {
      const data = await getCalendarConfigForAdmin();
      setConfig(data);
    } catch (error) {
      console.error("Error loading config:", error);
      toast.error("Error al cargar configuración");
    }
  };

  const handleSave = async () => {
    if (!config) return;
    
    setSaving(true);
    try {
      await updateCalendarConfig({
        slot_capacity: config.slot_capacity,
        working_hours: config.working_hours,
        slot_duration: config.slot_duration,
      });
      toast.success("Configuración guardada correctamente");
    } catch (error) {
      console.error("Error saving config:", error);
      toast.error("Error al guardar configuración");
    } finally {
      setSaving(false);
    }
  };

  const handleDayChange = (dayKey: keyof CalendarConfig["working_hours"], field: keyof WorkingHoursDay, value: string) => {
    if (!config) return;
    setConfig({
      ...config,
      working_hours: {
        ...config.working_hours,
        [dayKey]: {
          ...config.working_hours[dayKey],
          [field]: value || null,
        },
      },
    });
  };

  const getWorkingHoursKey = (dayKey: string): keyof CalendarConfig["working_hours"] => {
    return dayKey as keyof CalendarConfig["working_hours"];
  };

  const handleBlockDate = async () => {
    if (!newBlockDate || !config) return;
    
    try {
      await blockDate(newBlockDate);
      setNewBlockDate("");
      await loadConfig();
      toast.success("Fecha bloqueada correctamente");
    } catch (error) {
      console.error("Error blocking date:", error);
      toast.error("Error al bloquear fecha");
    }
  };

  const handleUnblockDate = async (date: string) => {
    if (!config) return;
    
    try {
      await unblockDate(date);
      await loadConfig();
      toast.success("Fecha desbloqueada correctamente");
    } catch (error) {
      console.error("Error unblocking date:", error);
      toast.error("Error al desbloquear fecha");
    }
  };

  if (loading || !isTenantAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Cargando configuración...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Calendar className="h-8 w-8" />
          Configuración de Calendario
        </h1>
        <p className="text-gray-600 mt-2">
          Configura los horarios de trabajo, capacidad y duración de las citas
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuración General</CardTitle>
          <CardDescription>
            Ajusta la capacidad por franja horaria y la duración de cada cita
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="slot-capacity">Capacidad por franja</Label>
              <Input
                id="slot-capacity"
                type="number"
                min="1"
                value={config.slot_capacity}
                onChange={(e) =>
                  setConfig({ ...config, slot_capacity: parseInt(e.target.value) || 1 })
                }
              />
              <p className="text-sm text-gray-500">
                Número máximo de citas simultáneas por franja horaria
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-duration">Duración de cita (minutos)</Label>
              <Input
                id="slot-duration"
                type="number"
                min="15"
                step="15"
                value={config.slot_duration}
                onChange={(e) =>
                  setConfig({ ...config, slot_duration: parseInt(e.target.value) || 60 })
                }
              />
              <p className="text-sm text-gray-500">
                Duración de cada cita en minutos
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Horarios de Trabajo
          </CardTitle>
          <CardDescription>
            Configura los horarios de apertura y cierre para cada día de la semana
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {DAYS.map((day) => (
            <div key={day.key} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 bg-gray-50 rounded-lg">
              <div className="font-semibold">{day.label}</div>
              <div className="space-y-2">
                <Label htmlFor={`${day.key}-start`}>Hora de apertura</Label>
                <Input
                  id={`${day.key}-start`}
                  type="time"
                  value={config.working_hours[day.key].start || ""}
                  onChange={(e) =>
                    handleDayChange(day.key, "start", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${day.key}-end`}>Hora de cierre</Label>
                <Input
                  id={`${day.key}-end`}
                  type="time"
                  value={config.working_hours[day.key].end || ""}
                  onChange={(e) =>
                    handleDayChange(day.key, "end", e.target.value)
                  }
                />
              </div>
            </div>
          ))}
          <p className="text-sm text-gray-500">
            Tip: Para indicar que no se trabaja un día, establece la hora de apertura y cierre igual (ej: 00:00 - 00:00)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fechas Bloqueadas</CardTitle>
          <CardDescription>
            Bloquea fechas específicas (vacaciones, festivos, mantenimiento)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="date"
              value={newBlockDate}
              onChange={(e) => setNewBlockDate(e.target.value)}
            />
            <Button onClick={handleBlockDate} disabled={!newBlockDate}>
              <Plus className="h-4 w-4 mr-2" />
              Bloquear
            </Button>
          </div>

          {config.blocked_dates.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {config.blocked_dates
                .sort()
                .map((date) => (
                  <div
                    key={date}
                    className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <span className="text-sm">{date}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnblockDate(date)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No hay fechas bloqueadas</p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Guardando..." : "Guardar Configuración"}
        </Button>
      </div>
    </div>
  );
}
