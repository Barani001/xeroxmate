-- XeroxMate: allow a shop applicant to view only their own application.
-- Run this in Supabase SQL Editor. It does not expose other owners' applications.

grant select on table public.shop_applications to authenticated;

drop policy if exists "shop_owner_read_own_application" on public.shop_applications;
create policy "shop_owner_read_own_application"
on public.shop_applications
for select
to authenticated
using (
  applicant_user_id = (select auth.uid())
  and public.current_app_role()::text in ('shop_owner', 'shop_admin')
);
