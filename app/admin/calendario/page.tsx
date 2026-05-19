// app/admin/calendario/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Save, Plus, Trash2, X } from "lucide-react";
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  const [showBlockedDates, setShowBlockedDates] = useState(false);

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
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-sm">Cargando configuración...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl text-neutral-900 dark:text-white flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Configuración de Calendario
        </h1>
        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
          Configura los horarios de trabajo, capacidad y duración de las citas
        </p>
      </div>

      <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
        {/* General Config */}
        <div>
          <h2 className="font-display font-semibold text-sm text-neutral-900 dark:text-white mb-3">Configuración General</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="slot-capacity" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                Capacidad por franja
              </label>
              <Input
                id="slot-capacity"
                type="number"
                min="1"
                value={config.slot_capacity}
                onChange={(e) =>
                  setConfig({ ...config, slot_capacity: parseInt(e.target.value) || 1 })
                }
                className="text-sm"
              />
              <p className="font-body text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                Máximo de citas simultáneas por franja
              </p>
            </div>

            <div>
              <label htmlFor="slot-duration" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                Duración de cita (minutos)
              </label>
              <Input
                id="slot-duration"
                type="number"
                min="15"
                step="15"
                value={config.slot_duration}
                onChange={(e) =>
                  setConfig({ ...config, slot_duration: parseInt(e.target.value) || 60 })
                }
                className="text-sm"
              />
            </div>
          </div>
        </div>

        {/* Working Hours Table */}
        <div>
          <h2 className="font-display font-semibold text-sm text-neutral-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Horarios de Trabajo
          </h2>
          <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-neutral-50 dark:bg-neutral-800/50">
                  <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Día</TableHead>
                  <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Apertura</TableHead>
                  <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Cierre</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DAYS.map((day) => (
                  <TableRow key={day.key} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                    <TableCell className="font-body text-xs font-medium text-neutral-900 dark:text-white">
                      {day.label}
                    </TableCell>
                    <TableCell>
                      <Input
                        id={`${day.key}-start`}
                        type="time"
                        value={config.working_hours[day.key].start || ""}
                        onChange={(e) =>
                          handleDayChange(day.key, "start", e.target.value)
                        }
                        className="text-xs h-8"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        id={`${day.key}-end`}
                        type="time"
                        value={config.working_hours[day.key].end || ""}
                        onChange={(e) =>
                          handleDayChange(day.key, "end", e.target.value)
                        }
                        className="text-xs h-8"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="font-body text-[10px] text-neutral-500 dark:text-neutral-400 mt-2">
            Tip: Para indicar que no se trabaja un día, establece la hora de apertura y cierre igual (ej: 00:00 - 00:00)
          </p>
        </div>

        {/* Blocked Dates - Collapsible */}
        <Collapsible open={showBlockedDates} onOpenChange={setShowBlockedDates}>
          <CollapsibleTrigger asChild>
            {!showBlockedDates && (
              <button className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
                <Plus className="h-4 w-4" />
                Gestionar fechas bloqueadas
              </button>
            )}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="space-y-3 pt-2 border-t border-neutral-200 dark:border-neutral-700">
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={newBlockDate}
                  onChange={(e) => setNewBlockDate(e.target.value)}
                  className="text-sm flex-1"
                />
                <Button onClick={handleBlockDate} disabled={!newBlockDate} size="sm" className="px-3">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Bloquear
                </Button>
              </div>

              {config.blocked_dates.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {config.blocked_dates
                    .sort()
                    .map((date) => (
                      <div
                        key={date}
                        className="flex items-center gap-1 px-2 py-1 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md text-xs"
                      >
                        <span className="font-body text-xs text-neutral-900 dark:text-white">{date}</span>
                        <button
                          onClick={() => handleUnblockDate(date)}
                          className="text-red-600 hover:text-red-700 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">No hay fechas bloqueadas</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Save Button */}
        <div className="flex justify-end pt-2 border-t border-neutral-200 dark:border-neutral-700">
          <Button onClick={handleSave} disabled={saving} className="px-4 py-2">
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
