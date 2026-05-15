-- =============================================
-- STORAGE BUCKETS
-- =============================================

-- Crear bucket para assets de talleres
INSERT INTO storage.buckets (id, name, public)
VALUES ('tenant-assets', 'tenant-assets', true)
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- STORAGE POLICIES
-- =============================================

-- Lectura pública de assets
CREATE POLICY "public_read_tenant_assets" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'tenant-assets');

-- Tenant admin puede subir archivos a su carpeta
CREATE POLICY "tenant_admin_upload_assets" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'tenant-assets'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM tenants
      WHERE public.is_tenant_admin(id)
    )
  );

-- Tenant admin puede actualizar archivos de su carpeta
CREATE POLICY "tenant_admin_update_assets" ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'tenant-assets'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM tenants
      WHERE public.is_tenant_admin(id)
    )
  );

-- Tenant admin puede eliminar archivos de su carpeta
CREATE POLICY "tenant_admin_delete_assets" ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'tenant-assets'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM tenants
      WHERE public.is_tenant_admin(id)
    )
  );
