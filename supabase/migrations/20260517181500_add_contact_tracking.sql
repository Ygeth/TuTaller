-- Add contact tracking fields to tenants table for listed workshops management
-- This enables super admin to track contact status with listed workshops

ALTER TABLE tenants
  ADD COLUMN contact_status TEXT CHECK (contact_status IN ('new', 'contacted', 'in_progress', 'converted', 'not_interested')),
  ADD COLUMN last_contact_date DATE,
  ADD COLUMN contact_notes TEXT,
  ADD COLUMN contact_history JSONB DEFAULT '[]'::jsonb;

-- Add index for filtering by contact status
CREATE INDEX idx_tenants_contact_status ON tenants(contact_status) WHERE plan = 'listed';
