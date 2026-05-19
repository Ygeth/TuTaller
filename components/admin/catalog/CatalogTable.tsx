"use client";

import { useState } from "react";
import { Pencil, Trash2, Package, Euro, Clock } from "lucide-react";
import { CatalogItem } from "@/types/booking";
import { deleteCatalogItem } from "@/lib/catalog/actions";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface CatalogTableProps {
  items: CatalogItem[];
  onEdit?: (item: CatalogItem) => void;
  onDelete?: (id: string) => void;
  onRefresh?: () => void;
}

export default function CatalogTable({ items, onEdit, onDelete, onRefresh }: CatalogTableProps) {
  const [sortField, setSortField] = useState<keyof CatalogItem>("title");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof CatalogItem) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedItems = [...items].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc" 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar "${title}"?`)) {
      return;
    }

    try {
      await deleteCatalogItem(id);
      toast.success(`"${title}" eliminado correctamente`);
      onDelete?.(id);
      onRefresh?.();
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Error al eliminar ítem");
    }
  };

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      <Table>
        <TableHeader className="bg-neutral-50 dark:bg-neutral-800/50">
          <TableRow>
            <TableHead 
              className="cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-display font-semibold text-xs"
              onClick={() => handleSort("title")}
            >
              Título {sortField === "title" && (sortDirection === "asc" ? "↑" : "↓")}
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-display font-semibold text-xs"
              onClick={() => handleSort("price")}
            >
              Precio {sortField === "price" && (sortDirection === "asc" ? "↑" : "↓")}
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-display font-semibold text-xs"
              onClick={() => handleSort("duration")}
            >
              Duración {sortField === "duration" && (sortDirection === "asc" ? "↑" : "↓")}
            </TableHead>
            <TableHead 
              className="cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors font-display font-semibold text-xs"
              onClick={() => handleSort("is_active")}
            >
              Estado {sortField === "is_active" && (sortDirection === "asc" ? "↑" : "↓")}
            </TableHead>
            <TableHead className="text-right font-display font-semibold text-xs w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedItems.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8">
                <div className="flex flex-col items-center gap-2">
                  <Package className="h-8 w-8 text-neutral-400" />
                  <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">No hay ítems en el catálogo</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            sortedItems.map((item) => (
              <TableRow key={item.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                <TableCell className="font-body text-xs font-medium text-neutral-900 dark:text-white">{item.title}</TableCell>
                <TableCell className="font-body text-xs text-neutral-700 dark:text-neutral-300">
                  <div className="flex items-center gap-1.5">
                    <Euro className="h-3 w-3 text-neutral-500" />
                    {item.price.toFixed(2)}
                  </div>
                </TableCell>
                <TableCell className="font-body text-xs text-neutral-700 dark:text-neutral-300">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-neutral-500" />
                    {item.duration ? `${item.duration} min` : "-"}
                  </div>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium font-body ${
                    item.is_active 
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                  }`}>
                    {item.is_active ? "Activo" : "Inactivo"}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/catalogo/${item.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                        <Pencil className="h-3 w-3" />
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(item.id, item.title)}
                      className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
