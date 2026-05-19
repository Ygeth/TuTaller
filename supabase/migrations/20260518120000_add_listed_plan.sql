-- Add Listed plan to platform_plans table
-- This is the free tier that all new workshops start with

-- FIRST: Update CHECK constraint on platform_plans.name to include 'Listed'
ALTER TABLE platform_plans DROP CONSTRAINT IF EXISTS platform_plans_name_check;
ALTER TABLE platform_plans ADD CONSTRAINT platform_plans_name_check 
  CHECK (name IN ('Listed', 'Starter', 'Professional', 'Enterprise'));

-- THEN: Insert the Listed plan
INSERT INTO platform_plans (
  name,
  description,
  stripe_product_id,
  monthly_price_id,
  annual_price_id,
  monthly_price,
  annual_price,
  features,
  limits,
  is_active
) VALUES (
  'Listed',
  'Visibilidad básica en el buscador',
  'prod_listed_free', -- Dummy product ID (no Stripe product needed)
  'price_listed_free_monthly', -- Dummy price ID
  'price_listed_free_annual', -- Dummy price ID
  0.00,
  0.00,
  '["Ficha en el buscador", "Información básica (nombre, dirección, descripción)", "Sin límites de visualización", "CTA de captación de clientes"]'::jsonb,
  '{"maxAppointmentsPerMonth": 0, "maxCatalogItems": 0, "maxSubscriptions": 0}'::jsonb,
  true
)
ON CONFLICT (name) DO NOTHING;

-- Update CHECK constraint on tenants.plan to match
ALTER TABLE tenants DROP CONSTRAINT IF EXISTS tenants_plan_check;
ALTER TABLE tenants ADD CONSTRAINT tenants_plan_check 
  CHECK (plan IN ('listed', 'starter', 'professional', 'enterprise'));
