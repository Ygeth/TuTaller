// lib/cars/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getCars() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching cars:", error);
    return [];
  }

  return data;
}

export async function getCarById(id: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) return null;
  return data;
}

export async function createCar(formData: {
  license_plate: string;
  brand: string;
  model: string;
  color: string;
}) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { data, error } = await supabase
    .from("cars")
    .insert([{
      user_id: user.id,
      license_plate: formData.license_plate.toUpperCase(),
      brand: formData.brand,
      model: formData.model,
      color: formData.color,
    }])
    .select()
    .single();

  if (error) {
    console.error("Error creating car:", error);
    throw new Error(error.message);
  }

  revalidatePath("/perfil");
  return data;
}

export async function updateCar(id: string, formData: {
  license_plate: string;
  brand: string;
  model: string;
  color: string;
}) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { data, error } = await supabase
    .from("cars")
    .update({
      license_plate: formData.license_plate.toUpperCase(),
      brand: formData.brand,
      model: formData.model,
      color: formData.color,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    console.error("Error updating car:", error);
    throw new Error(error.message);
  }

  revalidatePath("/perfil");
  return data;
}

export async function deleteCar(id: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado");

  const { error } = await supabase
    .from("cars")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting car:", error);
    throw new Error(error.message);
  }

  revalidatePath("/perfil");
  return true;
}
