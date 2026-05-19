// app/admin/citas/page.tsx
"use client";

import { useEffect, useState } from "react";
import { getAppointments, updateAppointmentStatus } from "@/lib/appointments/actions";
import { Calendar, Clock, User, Phone, Mail, Car, Search, Filter, Plus, Eye, CheckCircle, XCircle, Clock as ClockIcon, List, LayoutGrid, MoreHorizontal } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

type Appointment = {
  id: string;
  booking_type: "registered" | "guest";
  status: "pending" | "confirmed" | "completed" | "cancelled";
  date_time: string;
  slot: string;
  car_info: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cart_total: number | null;
  paid: boolean;
  payment_method: "cash" | "online" | null;
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  profiles?: {
    display_name: string | null;
    email: string;
    phone: string | null;
  };
};

const statusConfig = {
  pending: { label: "Pendiente", icon: ClockIcon, color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  confirmed: { label: "Confirmada", icon: CheckCircle, color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  completed: { label: "Completada", icon: CheckCircle, color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  cancelled: { label: "Cancelada", icon: XCircle, color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [filters, setFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, [filters]);

  async function loadAppointments() {
    try {
      setLoading(true);
      const data = await getAppointments(filters);
      setAppointments(data);
    } catch (error) {
      console.error("Error loading appointments:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id: string, newStatus: "pending" | "confirmed" | "completed" | "cancelled") {
    try {
      await updateAppointmentStatus(id, newStatus);
      await loadAppointments();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  }

  function getCustomerName(appointment: Appointment) {
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.display_name || appointment.profiles.email;
    }
    return appointment.guest_name || "Invitado";
  }

  function getCustomerEmail(appointment: Appointment) {
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.email;
    }
    return appointment.guest_email;
  }

  function getCustomerPhone(appointment: Appointment) {
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.phone;
    }
    return appointment.guest_phone;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
            Gestión de Citas
          </h1>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Administra tus reservas y citas
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/citas/crear"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            Crear
          </Link>
          <button
            onClick={() => setView(view === "list" ? "calendar" : "list")}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body text-sm transition-colors"
          >
            {view === "list" ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
            {view === "list" ? "Calendario" : "Lista"}
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body text-sm transition-colors"
          >
            <Filter className="h-4 w-4" />
            Filtros
          </button>
        </div>
      </div>

      {/* Filters - Collapsible */}
      <Collapsible open={showFilters} onOpenChange={setShowFilters}>
        <CollapsibleTrigger asChild>
          {!showFilters && (
            <button className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors">
              <ChevronDown className="h-4 w-4" />
              Mostrar filtros
            </button>
          )}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Estado
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="pending">Pendiente</option>
                  <option value="confirmed">Confirmada</option>
                  <option value="completed">Completada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </div>
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Desde
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Hasta
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Buscar
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Nombre, email, teléfono..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilters({ status: "", dateFrom: "", dateTo: "", search: "" })}
                className="px-3 py-1.5 rounded-lg text-xs text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Appointments Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
        </div>
      ) : view === "list" ? (
        <>
          {appointments.length === 0 ? (
            <div className="p-8 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
              <Calendar className="h-8 w-8 text-neutral-400 mx-auto mb-3" />
              <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-white mb-1">
                No hay citas
              </h3>
              <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                No se encontraron citas con los filtros actuales
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-neutral-50 dark:bg-neutral-800/50">
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Fecha</TableHead>
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Hora</TableHead>
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Cliente</TableHead>
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Vehículo</TableHead>
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Estado</TableHead>
                    <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Total</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((appointment) => {
                    const config = statusConfig[appointment.status];
                    const StatusIcon = config.icon;

                    return (
                      <TableRow key={appointment.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                        <TableCell className="font-body text-xs text-neutral-700 dark:text-neutral-300">
                          {format(new Date(appointment.date_time), "dd MMM", { locale: es })}
                        </TableCell>
                        <TableCell className="font-body text-xs text-neutral-700 dark:text-neutral-300">
                          {appointment.slot}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-0.5">
                            <div className="font-body text-xs font-medium text-neutral-900 dark:text-white">
                              {getCustomerName(appointment)}
                            </div>
                            {getCustomerEmail(appointment) && (
                              <div className="font-body text-[10px] text-neutral-500 dark:text-neutral-400">
                                {getCustomerEmail(appointment)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                          {appointment.car_info || "-"}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium font-body ${config.color}`}>
                            <StatusIcon className="h-2.5 w-2.5" />
                            {config.label}
                          </span>
                        </TableCell>
                        <TableCell className="font-body text-xs text-neutral-900 dark:text-white">
                          {appointment.cart_total ? `${appointment.cart_total.toFixed(2)}€` : "-"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-7 w-7 p-0 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                                <span className="sr-only">Abrir menú</span>
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[140px]">
                              <DropdownMenuLabel className="font-display font-semibold text-xs text-neutral-900 dark:text-white">Acciones</DropdownMenuLabel>
                              <DropdownMenuItem asChild className="font-body text-xs hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                                <Link href={`/admin/citas/${appointment.id}`}>
                                  <Eye className="mr-2 h-3.5 w-3.5" />
                                  Ver detalle
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body transition-colors"
                                onClick={() => handleStatusChange(appointment.id, "pending")}
                              >
                                Marcar pendiente
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body transition-colors"
                                onClick={() => handleStatusChange(appointment.id, "confirmed")}
                              >
                                Confirmar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body transition-colors"
                                onClick={() => handleStatusChange(appointment.id, "completed")}
                              >
                                Completar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 font-body transition-colors"
                                onClick={() => handleStatusChange(appointment.id, "cancelled")}
                              >
                                Cancelar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      ) : (
        /* Calendar View */
        <CalendarView
          appointments={appointments}
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
        />
      )}
    </div>
  );
}

function CalendarView({
  appointments,
  currentMonth,
  onMonthChange,
}: {
  appointments: Appointment[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter((apt) =>
      isSameDay(new Date(apt.date_time), date)
    );
  };

  const getCustomerName = (appointment: Appointment) => {
    if (appointment.booking_type === "registered" && appointment.profiles) {
      return appointment.profiles.display_name || appointment.profiles.email;
    }
    return appointment.guest_name || "Invitado";
  };

  return (
    <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          ←
        </button>
        <h2 className="font-display font-semibold text-sm text-neutral-900 dark:text-white">
          {format(currentMonth, "MMMM yyyy", { locale: es })}
        </h2>
        <button
          onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
        >
          →
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((day) => (
          <div key={day} className="p-2 text-center font-body text-[10px] font-medium text-neutral-600 dark:text-neutral-400">
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {days.map((date) => {
          const dayAppointments = getAppointmentsForDay(date);
          const isTodayDate = isToday(date);

          return (
            <div
              key={date.toISOString()}
              className={`p-2 rounded-lg min-h-20 border ${
                isTodayDate
                  ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
                  : "border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
              }`}
            >
              <div className="font-body text-xs font-medium text-neutral-900 dark:text-white mb-1">
                {format(date, "d")}
              </div>
              <div className="space-y-0.5">
                {dayAppointments.slice(0, 3).map((apt) => {
                  const config = statusConfig[apt.status];
                  return (
                    <Link
                      key={apt.id}
                      href={`/admin/citas/${apt.id}`}
                      className={`block px-1.5 py-0.5 rounded text-[9px] truncate ${config.color}`}
                      title={`${apt.slot} - ${getCustomerName(apt)}`}
                    >
                      {apt.slot}
                    </Link>
                  );
                })}
                {dayAppointments.length > 3 && (
                  <div className="text-[9px] text-neutral-500 dark:text-neutral-400 px-1.5">
                    +{dayAppointments.length - 3}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
