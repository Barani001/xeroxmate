# XeroxMate – Shop Registration Module

## What this update adds
- A real `/register-shop` form for signed-in XeroxMate users.
- Collects owner, shop, address, service, business-hour and holiday details.
- Submits to `public.shop_applications` with `status = pending`.
- Displays the generated application reference after successful submission.
- Lets applicants read only their own application row (via RLS).
- Fixes the Super Admin approval RPC parameter name.

## Apply the Supabase SQL
1. Open Supabase Dashboard → SQL Editor → New query.
2. Open `xeroxmate-shop-registration-permissions.sql`.
3. Paste the complete file and click Run.

The database must already have the Phase 2 tables, RLS policies, and the `approve_shop_application(uuid,text)` function installed. This update does not replace those migrations.

## Run the app
1. Copy your existing `.env.local` into this extracted project's root (beside `package.json`). Do not share that file.
2. Open the project folder in VS Code.
3. Run:
   ```bash
   npm.cmd install
   npm.cmd run dev
   ```
4. Create/login to a normal XeroxMate account.
5. Open `For shop owners` → fill the form → submit.
6. Sign in as Super Admin and open Dashboard → Shop applications → Refresh.

## Notes
- The shop owner must be signed in before submitting, so the application is linked to their Auth user.
- A submitted shop remains pending and is not publicly listed until a Super Admin approves it.
- Approval promotes the applicant profile to `shop_admin` using the existing trusted database function.
- Never put a Supabase service-role/secret key in `.env.local` or frontend code. Use only the publishable/anon key in the browser.
