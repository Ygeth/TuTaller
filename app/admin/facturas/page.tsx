// app/admin/facturas/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  getInvoices,
  cancelInvoice,
  type InvoiceWithAppointment,
} from "@/lib/billing/invoice-actions";
import {
  Receipt,
  Search,
  Filter,
  Eye,
  Download,
  Mail,
  XCircle,
  CheckCircle,
  FileText,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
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
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { MoreHorizontal } from "lucide-react";

const statusConfig = {
  draft: {
    label: "Borrador",
    color:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  issued: {
    label: "Emitida",
    color:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  cancelled: {
    label: "Anulada",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceWithAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    dateFrom: "",
    dateTo: "",
    search: "",
  });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadInvoices();
  }, [filters]);

  async function loadInvoices() {
    try {
      setLoading(true);
      const data = await getInvoices(filters);
      setInvoices(data);
    } catch (error) {
      console.error("Error loading invoices:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id: string) {
    if (!confirm("¿Seguro que quieres anular esta factura? Esta acción no se puede deshacer."))
      return;
    try {
      setActionLoading(id);
      await cancelInvoice(id);
      await loadInvoices();
    } catch (error) {
      console.error("Error cancelling invoice:", error);
      alert(error instanceof Error ? error.message : "Error anulando factura");
    } finally {
      setActionLoading(null);
    }
  }

  function handleDownload(id: string) {
    window.open(`/api/admin/invoices/${id}/pdf`, "_blank");
  }

  async function handleSendEmail(id: string) {
    try {
      setActionLoading(id);
      const baseUrl = window.location.origin;
      const res = await fetch(`/api/admin/invoices/${id}/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Error enviando email");
      }
      alert("Email enviado correctamente");
    } catch (error) {
      console.error("Error sending email:", error);
      alert(error instanceof Error ? error.message : "Error enviando email");
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
            Facturación
          </h1>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Gestiona las facturas de tus citas completadas
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 font-body text-sm transition-colors"
        >
          <Filter className="h-4 w-4" />
          Filtros
        </button>
      </div>

      {/* Filters */}
      <Collapsible open={showFilters} onOpenChange={setShowFilters}>
        <CollapsibleContent>
          <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Estado
                </label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">Todos</option>
                  <option value="draft">Borrador</option>
                  <option value="issued">Emitida</option>
                  <option value="cancelled">Anulada</option>
                </select>
              </div>
              <div>
                <label className="block font-body text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Desde
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    setFilters({ ...filters, dateFrom: e.target.value })
                  }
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
                  onChange={(e) =>
                    setFilters({ ...filters, dateTo: e.target.value })
                  }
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
                    placeholder="Nº factura, cliente, email..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters({ ...filters, search: e.target.value })
                    }
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() =>
                setFilters({ status: "", dateFrom: "", dateTo: "", search: "" })
              }
              className="px-3 py-1.5 rounded-lg text-xs text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
        </div>
      ) : invoices.length === 0 ? (
        <div className="p-8 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center">
          <Receipt className="h-8 w-8 text-neutral-400 mx-auto mb-3" />
          <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-white mb-1">
            No hay facturas
          </h3>
          <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
            Las facturas se generan desde las citas completadas
          </p>
          <Link
            href="/admin/citas"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors"
          >
            Ver citas
          </Link>
        </div>
      ) : (
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-neutral-50 dark:bg-neutral-800/50">
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Nº Factura
                </TableHead>
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Fecha
                </TableHead>
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Cliente
                </TableHead>
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Cita
                </TableHead>
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Total
                </TableHead>
                <TableHead className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                  Estado
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => {
                const config =
                  statusConfig[invoice.status as keyof typeof statusConfig];
                return (
                  <TableRow
                    key={invoice.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                  >
                    <TableCell className="font-body text-xs font-medium text-neutral-900 dark:text-white">
                      <Link
                        href={`/admin/facturas/${invoice.id}`}
                        className="hover:text-orange-500 transition-colors"
                      >
                        {invoice.invoice_number}
                      </Link>
                    </TableCell>
                    <TableCell className="font-body text-xs text-neutral-700 dark:text-neutral-300">
                      {format(new Date(invoice.issue_date), "dd MMM yyyy", {
                        locale: es,
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <div className="font-body text-xs font-medium text-neutral-900 dark:text-white">
                          {invoice.client_name}
                        </div>
                        {invoice.client_email && (
                          <div className="font-body text-[10px] text-neutral-500 dark:text-neutral-400">
                            {invoice.client_email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                      {invoice.appointments ? (
                        <Link
                          href={`/admin/citas/${invoice.appointment_id}`}
                          className="hover:text-orange-500 transition-colors"
                        >
                          {format(
                            new Date(invoice.appointments.date_time),
                            "dd MMM",
                            { locale: es }
                          )}{" "}
                          · {invoice.appointments.slot}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="font-body text-xs font-semibold text-neutral-900 dark:text-white">
                      {invoice.total.toFixed(2)}€
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium font-body ${config?.color ?? ""}`}
                      >
                        {config?.label ?? invoice.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-7 w-7 p-0 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                            disabled={actionLoading === invoice.id}
                          >
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel className="font-display font-semibold text-xs text-neutral-900 dark:text-white">
                            Acciones
                          </DropdownMenuLabel>
                          <DropdownMenuItem asChild className="font-body text-xs hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                            <Link href={`/admin/facturas/${invoice.id}`}>
                              <Eye className="mr-2 h-3.5 w-3.5" />
                              Ver detalle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="font-body text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                            onClick={() => handleDownload(invoice.id)}
                          >
                            <Download className="mr-2 h-3.5 w-3.5" />
                            Descargar PDF
                          </DropdownMenuItem>
                          {invoice.status !== "cancelled" &&
                            invoice.client_email && (
                              <DropdownMenuItem
                                className="font-body text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                                onClick={() => handleSendEmail(invoice.id)}
                              >
                                <Mail className="mr-2 h-3.5 w-3.5" />
                                Enviar email
                              </DropdownMenuItem>
                            )}
                          {invoice.status !== "cancelled" && (
                            <DropdownMenuItem
                              className="font-body text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              onClick={() => handleCancel(invoice.id)}
                            >
                              <XCircle className="mr-2 h-3.5 w-3.5" />
                              Anular
                            </DropdownMenuItem>
                          )}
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
    </div>
  );
}
