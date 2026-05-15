-- =============================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- =============================================

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- =============================================
-- FUNCIONES HELPER PARA RLS
-- =============================================

-- Obtener el tenant_id del usuario autenticado
CREATE OR REPLACE FUNCTION public.user_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id 
  FROM public.tenant_members 
  WHERE user_id = auth.uid() 
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Verificar si el usuario es admin de un tenant
CREATE OR REPLACE FUNCTION public.is_tenant_admin(tenant_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.tenant_members 
    WHERE user_id = auth.uid() 
      AND tenant_id = tenant_uuid 
      AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Verificar si el usuario es superadmin
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
      AND role = 'superadmin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- =============================================
-- POLICIES: TENANTS
-- =============================================

-- Lectura pública de talleres activos
CREATE POLICY "public_read_active_tenants" ON tenants
  FOR SELECT
  USING (is_active = true);

-- Tenant admin puede actualizar su propio taller
CREATE POLICY "tenant_admin_update_own_tenant" ON tenants
  FOR UPDATE
  USING (
    public.is_tenant_admin(id)
  );

-- Superadmin puede hacer todo
CREATE POLICY "superadmin_all_tenants" ON tenants
  FOR ALL
  USING (public.is_superadmin());

-- =============================================
-- POLICIES: PROFILES
-- =============================================

-- Los usuarios pueden leer su propio perfil
CREATE POLICY "users_read_own_profile" ON profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Los usuarios pueden actualizar su propio perfil
CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Superadmin puede leer todos los perfiles
CREATE POLICY "superadmin_read_all_profiles" ON profiles
  FOR SELECT
  USING (public.is_superadmin());

-- =============================================
-- POLICIES: TENANT_MEMBERS
-- =============================================

-- Los usuarios pueden ver sus propias membresías
CREATE POLICY "users_read_own_memberships" ON tenant_members
  FOR SELECT
  USING (auth.uid() = user_id);

-- Tenant admin puede ver miembros de su taller
CREATE POLICY "tenant_admin_read_members" ON tenant_members
  FOR SELECT
  USING (public.is_tenant_admin(tenant_id));

-- Superadmin puede hacer todo
CREATE POLICY "superadmin_all_tenant_members" ON tenant_members
  FOR ALL
  USING (public.is_superadmin());

-- =============================================
-- POLICIES: CATALOG_ITEMS
-- =============================================

-- Lectura pública de ítems activos de talleres activos
CREATE POLICY "public_read_active_catalog" ON catalog_items
  FOR SELECT
  USING (
    is_active = true 
    AND EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = catalog_items.tenant_id 
        AND tenants.is_active = true
    )
  );

-- Tenant admin CRUD sobre su catálogo
CREATE POLICY "tenant_admin_manage_catalog" ON catalog_items
  FOR ALL
  USING (public.is_tenant_admin(tenant_id));

-- =============================================
-- POLICIES: CARS
-- =============================================

-- Los usuarios pueden gestionar sus propios vehículos
CREATE POLICY "users_manage_own_cars" ON cars
  FOR ALL
  USING (auth.uid() = user_id);

-- =============================================
-- POLICIES: APPOINTMENTS
-- =============================================

-- Anon y authenticated pueden insertar citas (guest booking)
CREATE POLICY "anyone_insert_appointments" ON appointments
  FOR INSERT
  WITH CHECK (true);

-- Los usuarios pueden ver sus propias citas
CREATE POLICY "users_read_own_appointments" ON appointments
  FOR SELECT
  USING (auth.uid() = user_id);

-- Tenant admin puede ver todas las citas de su taller
CREATE POLICY "tenant_admin_read_appointments" ON appointments
  FOR SELECT
  USING (public.is_tenant_admin(tenant_id));

-- Tenant admin puede actualizar citas de su taller
CREATE POLICY "tenant_admin_update_appointments" ON appointments
  FOR UPDATE
  USING (public.is_tenant_admin(tenant_id));

-- =============================================
-- POLICIES: APPOINTMENT_ITEMS
-- =============================================

-- Los ítems de cita heredan los permisos de la cita
CREATE POLICY "appointment_items_inherit_permissions" ON appointment_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM appointments 
      WHERE appointments.id = appointment_items.appointment_id
        AND (
          auth.uid() = appointments.user_id
          OR public.is_tenant_admin(appointments.tenant_id)
        )
    )
  );

-- Permitir inserción para nuevas citas
CREATE POLICY "anyone_insert_appointment_items" ON appointment_items
  FOR INSERT
  WITH CHECK (true);

-- =============================================
-- POLICIES: SUBSCRIPTION_TYPES
-- =============================================

-- Lectura pública de tipos de suscripción de talleres activos
CREATE POLICY "public_read_subscription_types" ON subscription_types
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = subscription_types.tenant_id 
        AND tenants.is_active = true
    )
  );

-- Tenant admin CRUD sobre sus tipos de suscripción
CREATE POLICY "tenant_admin_manage_subscription_types" ON subscription_types
  FOR ALL
  USING (public.is_tenant_admin(tenant_id));

-- =============================================
-- POLICIES: USER_SUBSCRIPTIONS
-- =============================================

-- Los usuarios pueden ver sus propias suscripciones
CREATE POLICY "users_read_own_subscriptions" ON user_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Tenant admin puede ver suscripciones de su taller
CREATE POLICY "tenant_admin_read_subscriptions" ON user_subscriptions
  FOR SELECT
  USING (public.is_tenant_admin(tenant_id));

-- Sistema puede crear/actualizar suscripciones (vía service_role)
-- Los usuarios autenticados pueden crear suscripciones
CREATE POLICY "authenticated_insert_subscriptions" ON user_subscriptions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- =============================================
-- POLICIES: CALENDAR_CONFIG
-- =============================================

-- Lectura pública de configuración de calendario
CREATE POLICY "public_read_calendar_config" ON calendar_config
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = calendar_config.tenant_id 
        AND tenants.is_active = true
    )
  );

-- Tenant admin puede gestionar su configuración de calendario
CREATE POLICY "tenant_admin_manage_calendar_config" ON calendar_config
  FOR ALL
  USING (public.is_tenant_admin(tenant_id));

-- =============================================
-- POLICIES: INVOICES
-- =============================================

-- Tenant admin puede gestionar facturas de su taller
CREATE POLICY "tenant_admin_manage_invoices" ON invoices
  FOR ALL
  USING (public.is_tenant_admin(tenant_id));

-- Los clientes pueden ver facturas de sus citas
CREATE POLICY "users_read_own_invoices" ON invoices
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM appointments 
      WHERE appointments.id = invoices.appointment_id 
        AND appointments.user_id = auth.uid()
    )
  );
