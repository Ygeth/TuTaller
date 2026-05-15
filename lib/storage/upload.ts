"use server";

import { createClient } from "@/lib/supabase/server";

export async function uploadTenantAsset(
  tenantId: string,
  file: File,
  type: "logo" | "cover" | "catalog" | "other"
) {
  const supabase = await createClient();

  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${tenantId}/${type}/${fileName}`;

  const { data, error } = await supabase.storage
    .from("tenant-assets")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("tenant-assets").getPublicUrl(filePath);

  return {
    path: data.path,
    publicUrl,
  };
}

export async function deleteTenantAsset(path: string) {
  const supabase = await createClient();

  const { error } = await supabase.storage.from("tenant-assets").remove([path]);

  if (error) {
    throw error;
  }

  return { success: true };
}

export async function getTenantAssetUrl(path: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${supabaseUrl}/storage/v1/object/public/tenant-assets/${path}`;
}
