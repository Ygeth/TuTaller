-- Create platform_plans table for storing SaaS subscription plans
CREATE TABLE platform_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('starter', 'professional', 'enterprise')),
  description TEXT NOT NULL,
  stripe_product_id TEXT NOT NULL UNIQUE,
  monthly_price_id TEXT NOT NULL UNIQUE,
  annual_price_id TEXT NOT NULL UNIQUE,
  monthly_price DECIMAL(10,2) NOT NULL,
  annual_price DECIMAL(10,2) NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  limits JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for active plans
CREATE INDEX idx_platform_plans_active ON platform_plans(is_active) WHERE is_active = true;

-- Create tenant_subscriptions table for platform subscriptions
CREATE TABLE tenant_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT NOT NULL,
  plan_id UUID NOT NULL REFERENCES platform_plans(id),
  status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'unpaid', 'trialing')),
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('month', 'year')),
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id)
);

-- Create index for tenant subscriptions
CREATE INDEX idx_tenant_subscriptions_tenant ON tenant_subscriptions(tenant_id);
CREATE INDEX idx_tenant_subscriptions_status ON tenant_subscriptions(status);

-- Update tenants table to add platform subscription reference
ALTER TABLE tenants ADD COLUMN platform_subscription_id UUID REFERENCES tenant_subscriptions(id);

-- Enable RLS
ALTER TABLE platform_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies for platform_plans (public read for pricing page)
CREATE POLICY public_read_platform_plans ON platform_plans
  FOR SELECT
  USING (is_active = true);

-- RLS policies for tenant_subscriptions (tenant admin can read their own)
CREATE POLICY tenant_read_own_subscription ON tenant_subscriptions
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- RLS policies for tenant_subscriptions (service role can do everything)
-- Superadmin uses service_role key for management

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_platform_plans_updated_at
  BEFORE UPDATE ON platform_plans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tenant_subscriptions_updated_at
  BEFORE UPDATE ON tenant_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
