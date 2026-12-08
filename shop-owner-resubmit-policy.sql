-- Allow an authenticated shop owner to resubmit only their own rejected or
-- needs-information application. The update resets review fields and returns
-- the application to pending. Admin policies remain separate.
grant update on table public.shop_applications to authenticated;

drop policy if exists "shop_owner_resubmit_own_application" on public.shop_applications;
create policy "shop_owner_resubmit_own_application"
on public.shop_applications
for update
 to authenticated
using (
  applicant_user_id = (select auth.uid())
  and public.current_app_role()::text in ('shop_owner', 'shop_admin')
  and status in ('rejected', 'needs_information')
)
with check (
  applicant_user_id = (select auth.uid())
  and public.current_app_role()::text in ('shop_owner', 'shop_admin')
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and rejection_reason is null
  and resulting_shop_id is null
);
