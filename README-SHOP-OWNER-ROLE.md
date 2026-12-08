# XeroxMate – Shop Owner Role Update

This update adds `Shop Owner` as a public signup account type while keeping `Shop Admin` and `Super Admin` protected.

## Apply the database migration first
1. Open Supabase Dashboard → SQL Editor → New query.
2. Open `xeroxmate-shop-owner-role.sql` from this project.
3. Paste the full SQL and click Run.

The migration:
- Adds `shop_owner` to `public.app_role`.
- Updates the auth-user trigger so signup metadata can select only `student`, `staff`, or `shop_owner`.
- Requires a signed-in Shop Owner profile to submit a shop application.
- Keeps administrator roles unavailable through public signup.

## Run the app
1. Copy your existing `.env.local` into this project's root folder (beside `package.json`). The ZIP intentionally does not include environment files.
2. In a terminal run:

```bash
npm.cmd install
npm.cmd run dev
```

## Test
1. Sign out of the existing account.
2. Open Create account.
3. Choose **Shop Owner** as Account type and create a new account.
4. Verify the email if Supabase email confirmation is enabled.
5. Sign in with that account and open **Register your shop** from its dashboard.
6. Submit an application. It should appear in Super Admin → Shop applications.
7. After Super Admin approval, the existing approval RPC promotes the account to `shop_admin` and assigns shop membership.

Note: Existing accounts created before this migration keep their existing role. The migration does not automatically convert existing users to Shop Owner.
