"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCatalogItem, updateCatalogItem, getCatalogItems } from "@/lib/catalog/actions";
import { uploadTenantAsset } from "@/lib/storage/upload";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { ImageIcon, Loader2, X } from "lucide-react";

// Esquema de validación con Zod
const formSchema = z.object({
  title: z.string().min(2, "El título debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "El precio no puede ser negativo"),
  category: z.enum(["service", "extra", "material", "package"]),
  duration: z.coerce.number().min(0).optional(),
  image_url: z.string().optional(),
  included_items: z.array(z.string()).default([]),
  is_active: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

interface CatalogItemFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<FormValues> & { id?: string };
  categoryFilter?: string;
}

export function CatalogItemForm({ open, onOpenChange, defaultValues, categoryFilter }: CatalogItemFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [availableItems, setAvailableItems] = useState<any[]>([]);
  const { tenantId } = useAuth();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: defaultValues?.title || "",
      description: defaultValues?.description || "",
      price: defaultValues?.price || 0,
      category: (defaultValues?.category as any) || categoryFilter || "service",
      duration: defaultValues?.duration || 0,
      image_url: defaultValues?.image_url || "",
      included_items: defaultValues?.included_items || [],
      is_active: defaultValues?.is_active ?? true,
    },
  });

  const category = form.watch("category");

  useEffect(() => {
    if (open) {
      const fetchItems = async () => {
        const items = await getCatalogItems();
        // Filtrar el propio item si estamos editando para evitar recursividad
        setAvailableItems(items.filter((item: any) => item.id !== defaultValues?.id));
      };
      fetchItems();
    }
  }, [open, defaultValues?.id]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;

    try {
      setUploading(true);
      const { publicUrl } = await uploadTenantAsset(tenantId, file, "catalog");
      form.setValue("image_url", publicUrl);
      toast.success("Imagen subida correctamente");
    } catch (error) {
      toast.error("Error al subir la imagen");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true);
      if (defaultValues?.id) {
        await updateCatalogItem(defaultValues.id, values);
        toast.success("Ítem actualizado correctamente");
      } else {
        await createCatalogItem(values);
        toast.success("Ítem creado correctamente");
      }
      onOpenChange(false);
      form.reset();
    } catch (error: any) {
      toast.error(error.message || "Ocurrió un error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
            {defaultValues?.id ? "Editar" : "Nuevo"} Ítem del Catálogo
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-xl p-4 bg-neutral-50 dark:bg-neutral-800/50 relative group hover:border-orange-500 dark:hover:border-orange-500 transition-colors">
              {form.watch("image_url") ? (
                <div className="relative w-full aspect-video">
                  <img 
                    src={form.watch("image_url")} 
                    alt="Preview" 
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                    onClick={() => form.setValue("image_url", "")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center cursor-pointer w-full py-8">
                  {uploading ? (
                    <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
                  ) : (
                    <>
                      <ImageIcon className="h-10 w-10 text-neutral-400 mb-2" />
                      <span className="text-sm text-neutral-500 dark:text-neutral-400 font-body">Subir imagen de portada</span>
                    </>
                  )}
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                </label>
              )}
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej. Cambio de Aceite" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Descripción</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe brevemente el servicio..." 
                      className="resize-none min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Precio (€)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Duración (minutos)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Categoría</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="service" className="font-body">Servicio</SelectItem>
                      <SelectItem value="extra" className="font-body">Extra</SelectItem>
                      <SelectItem value="material" className="font-body">Material</SelectItem>
                      <SelectItem value="package" className="font-body">Paquete</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {category === "package" && (
              <div className="space-y-3 pt-2">
                <FormLabel className="font-display font-medium text-neutral-900 dark:text-white">Ítems incluidos en el paquete</FormLabel>
                <div className="border border-neutral-200 dark:border-neutral-700 rounded-xl p-3 space-y-2 max-h-[150px] overflow-y-auto bg-neutral-50 dark:bg-neutral-800/50">
                  {availableItems.length === 0 ? (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 italic font-body">No hay otros ítems disponibles.</p>
                  ) : (
                    availableItems.map((item) => (
                      <label key={item.id} className="flex items-center space-x-2 cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-700 p-2 rounded-lg transition-colors">
                        <input
                          type="checkbox"
                          className="rounded border-neutral-300 text-orange-500 focus:ring-orange-500 focus:ring-offset-0 h-4 w-4"
                          checked={form.watch("included_items")?.includes(item.id)}
                          onChange={(e) => {
                            const current = form.getValues("included_items") || [];
                            if (e.target.checked) {
                              form.setValue("included_items", [...current, item.id]);
                            } else {
                              form.setValue("included_items", current.filter(id => id !== item.id));
                            }
                          }}
                        />
                        <span className="text-sm font-medium font-body text-neutral-900 dark:text-white">{item.title}</span>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400 font-body">({item.price} €)</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}

            <DialogFooter className="pt-4">
              <Button 
                type="submit" 
                className="w-full px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                disabled={loading || uploading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {defaultValues?.id ? "Actualizar Ítem" : "Crear Ítem"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
