-- RLS policies for superadmin access
-- Superadmin can read/write all data using service_role key in server actions

-- Enable RLS on all tables if not already enabled
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Note: Superadmin access is handled via service_role key in server actions
-- These policies allow anon/auth users to read public data
-- Superadmin bypasses RLS when using service_role key on the server side

-- Ensure public can read active tenants
DROP POLICY IF EXISTS public_read_tenants ON tenants;
CREATE POLICY public_read_tenants ON tenants
  FOR SELECT
  USING (is_active = true);

-- Ensure public can read catalog items from active tenants
DROP POLICY IF EXISTS public_read_catalog ON catalog_items;
CREATE POLICY public_read_catalog ON catalog_items
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE is_active = true
    )
    AND is_active = true
  );

-- Tenant admin policies (already exist, keeping for reference)
DROP POLICY IF EXISTS tenant_admin_tenants ON tenants;
CREATE POLICY tenant_admin_tenants ON tenants
  FOR ALL
  USING (
    id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_catalog ON catalog_items;
CREATE POLICY tenant_admin_catalog ON catalog_items
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_appointments ON appointments;
CREATE POLICY tenant_admin_appointments ON appointments
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_calendar ON calendar_config;
CREATE POLICY tenant_admin_calendar ON calendar_config
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_invoices ON invoices;
CREATE POLICY tenant_admin_invoices ON invoices
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_subscription_types ON subscription_types;
CREATE POLICY tenant_admin_subscription_types ON subscription_types
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS tenant_admin_user_subscriptions ON user_subscriptions;
CREATE POLICY tenant_admin_user_subscriptions ON user_subscriptions
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Customer policies
DROP POLICY IF EXISTS customer_read_own_profile ON profiles;
CREATE POLICY customer_read_own_profile ON profiles
  FOR SELECT
  USING (id = auth.uid());

DROP POLICY IF EXISTS customer_update_own_profile ON profiles;
CREATE POLICY customer_update_own_profile ON profiles
  FOR UPDATE
  USING (id = auth.uid());

DROP POLICY IF EXISTS customer_read_own_cars ON cars;
CREATE POLICY customer_read_own_cars ON cars
  FOR ALL
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS customer_insert_appointments ON appointments;
CREATE POLICY customer_insert_appointments ON appointments
  FOR INSERT
  WITH CHECK (
    booking_type = 'registered' AND user_id = auth.uid()
  );

DROP POLICY IF EXISTS customer_read_own_appointments ON appointments;
CREATE POLICY customer_read_own_appointments ON appointments
  FOR SELECT
  USING (user_id = auth.uid());

-- Guest (anon) policies
DROP POLICY IF EXISTS guest_insert_appointments ON appointments;
CREATE POLICY guest_insert_appointments ON appointments
  FOR INSERT
  WITH CHECK (booking_type = 'guest');
