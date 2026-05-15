// lib/catalog/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getCatalogItems() {
  const supabase = await createClient();
  // RLS (Row Level Security) filtrará automáticamente los ítems del taller actual
  // basado en la sesión del usuario.
  const { data, error } = await supabase
    .from("catalog_items")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Error fetching catalog items:", error);
    return [];
  }

  return data;
}

export async function getTenantBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data;
}

export async function getPublicCatalogItems(tenantId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_items")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return [];
  return data;
}

export async function reorderCatalogItems(items: { id: string; sort_order: number }[]) {
  const supabase = await createClient();
  
  const updates = items.map(item => 
    supabase.from("catalog_items").update({ sort_order: item.sort_order }).eq("id", item.id)
  );

  await Promise.all(updates);
  revalidatePath("/admin/catalogo");
  return true;
}

export async function createCatalogItem(formData: any) {
  const supabase = await createClient();
  
  // 1. Obtener el usuario actual
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  // 2. Obtener el tenant_id del usuario administrador
  const { data: memberData, error: memberError } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .single();

  if (memberError || !memberData) {
    throw new Error("No autorizado o sin taller asignado");
  }

  const tenant_id = memberData.tenant_id;

  // 3. Obtener el máximo sort_order actual para ponerlo al final
  const { data: lastItem } = await supabase
    .from("catalog_items")
    .select("sort_order")
    .eq("tenant_id", tenant_id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .single();
  
  const next_order = (lastItem?.sort_order ?? -1) + 1;

  // 4. Crear el ítem
  const { data, error } = await supabase
    .from("catalog_items")
    .insert([{
      ...formData,
      tenant_id,
      sort_order: next_order,
      slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
    }])
    .select()
    .single();

  if (error) {
    console.error("Error creating item:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/catalogo");
  return data;
}

export async function updateCatalogItem(id: string, formData: any) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("catalog_items")
    .update({
      ...formData,
      slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating item:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/catalogo");
  return data;
}

export async function deleteCatalogItem(id: string) {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("catalog_items")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting item:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/catalogo");
  return true;
}
