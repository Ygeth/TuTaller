-- Allow authenticated users to create tenants during onboarding
CREATE POLICY "authenticated_users_can_create_tenants" ON tenants
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
