-- XeroxMate: add a dedicated public Shop Owner signup role.
-- Run once in Supabase SQL Editor after the Phase 2 schema.

alter type public.app_role add value if not exists 'shop_owner';

-- Public signup may create only customer or shop-owner roles.
-- Never trust metadata for privileged roles such as shop_admin or super_admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  if requested_role not in ('student', 'staff', 'shop_owner') then
    requested_role := 'student';
  end if;

  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    requested_role::public.app_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Only signed-in Shop Owner accounts may submit an application.
drop policy if exists "applications_submit" on public.shop_applications;
create policy "applications_submit" on public.shop_applications
for insert to authenticated
with check (
  status = 'pending'
  and applicant_user_id = (select auth.uid())
  and reviewed_by is null
  and reviewed_at is null
  and resulting_shop_id is null
  and public.current_app_role()::text = 'shop_owner'
);

grant select, insert, update on table public.shop_applications to authenticated;
grant select on table public.profiles to authenticated;

-- Existing approval RPC changes the applicant's role from shop_owner to shop_admin
-- only after the Super Admin approves and creates the shop membership.
