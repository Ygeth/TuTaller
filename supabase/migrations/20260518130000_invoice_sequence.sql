-- =============================================
-- Invoice sequence counter table for race-condition-safe
-- FAC-YYYY-NNNN numbering per tenant per year
-- =============================================

CREATE TABLE IF NOT EXISTS invoice_sequences (
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  year        INTEGER NOT NULL,
  last_seq    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (tenant_id, year)
);

-- RLS: only tenant admins can read/update sequences (server-side uses service role)
ALTER TABLE invoice_sequences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_admin_invoice_sequences" ON invoice_sequences
  FOR ALL
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Function to atomically get the next invoice number for a tenant+year
-- Returns the formatted string: FAC-YYYY-NNNN
CREATE OR REPLACE FUNCTION generate_invoice_number(p_tenant_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_year   INTEGER := EXTRACT(YEAR FROM now())::INTEGER;
  v_seq    INTEGER;
BEGIN
  -- Upsert the sequence row and increment atomically
  INSERT INTO invoice_sequences (tenant_id, year, last_seq)
  VALUES (p_tenant_id, v_year, 1)
  ON CONFLICT (tenant_id, year)
  DO UPDATE SET last_seq = invoice_sequences.last_seq + 1
  RETURNING last_seq INTO v_seq;

  RETURN 'FAC-' || v_year::TEXT || '-' || LPAD(v_seq::TEXT, 4, '0');
END;
$$;
