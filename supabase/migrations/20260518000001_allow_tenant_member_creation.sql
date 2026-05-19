-- Allow users to add themselves as tenant members during onboarding
CREATE POLICY "users_can_add_themselves_as_tenant_members" ON tenant_members
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
