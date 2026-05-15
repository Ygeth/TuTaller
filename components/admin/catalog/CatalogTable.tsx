"use client";

import { useState } from "react";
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
import { MoreHorizontal, Pencil, Trash2, ArrowUp, ArrowDown, Package } from "lucide-react";
import { deleteCatalogItem, reorderCatalogItems } from "@/lib/catalog/actions";
import { toast } from "sonner";
import { CatalogItemForm } from "./CatalogItemForm";

interface CatalogTableProps {
  items: any[];
}

export function CatalogTable({ items }: CatalogTableProps) {
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este ítem?")) {
      try {
        await deleteCatalogItem(id);
        toast.success("Ítem eliminado");
      } catch (error) {
        toast.error("No se pudo eliminar el ítem");
      }
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    // Intercambiar elementos
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    // Preparar datos para el servidor (nuevo sort_order basado en el índice)
    const updates = newItems.map((item, idx) => ({
      id: item.id,
      sort_order: idx
    }));

    try {
      await reorderCatalogItems(updates);
      toast.success("Orden actualizado");
    } catch (error) {
      toast.error("Error al actualizar el orden");
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-700">
        <Package className="h-12 w-12 mx-auto mb-4 text-neutral-400" />
        <p className="font-body font-medium">No hay ítems en esta categoría.</p>
        <p className="font-body text-sm mt-1">Añade tu primer ítem para comenzar.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-neutral-50 dark:bg-neutral-800/50">
              <TableHead className="w-[40px]"></TableHead>
              <TableHead className="font-display font-semibold text-neutral-900 dark:text-white">Título</TableHead>
              <TableHead className="font-display font-semibold text-neutral-900 dark:text-white">Precio</TableHead>
              <TableHead className="font-display font-semibold text-neutral-900 dark:text-white">Duración</TableHead>
              <TableHead className="w-[100px] font-display font-semibold text-neutral-900 dark:text-white">Estado</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors" 
                      disabled={index === 0}
                      onClick={() => handleMove(index, 'up')}
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors" 
                      disabled={index === items.length - 1}
                      onClick={() => handleMove(index, 'down')}
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    {item.image_url && (
                      <img src={item.image_url} alt="" className="w-10 h-10 object-cover rounded-lg" />
                    )}
                    <div>
                      <div className="font-body font-medium text-neutral-900 dark:text-white">{item.title}</div>
                      {item.category === 'package' && item.included_items?.length > 0 && (
                        <div className="text-[10px] text-orange-600 font-semibold bg-orange-50 dark:bg-orange-950 px-1.5 py-0.5 rounded inline-block">
                          Paquete: {item.included_items.length} ítems
                        </div>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-body text-neutral-900 dark:text-white">{item.price.toFixed(2)} €</TableCell>
                <TableCell className="font-body text-neutral-600 dark:text-neutral-400">{item.duration ? `${item.duration} min` : "-"}</TableCell>
                <TableCell>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium font-body ${item.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                    {item.is_active ? "Activo" : "Inactivo"}
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel className="font-display font-semibold text-neutral-900 dark:text-white">Acciones</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setEditingItem(item)} className="font-body hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 font-body transition-colors"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingItem && (
        <CatalogItemForm 
          open={!!editingItem} 
          onOpenChange={(open) => !open && setEditingItem(null)} 
          defaultValues={editingItem} 
        />
      )}
    </>
  );
}
