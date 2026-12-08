# XeroxMate — Shop application status fix

## What changed
- The Shop Owner dashboard now fetches the signed-in user's latest shop application.
- It displays the application reference, shop name, submission date and current status.
- Rejected applications display the Super Admin's rejection reason.
- The same status panel is also visible if the account role currently reads `shop_admin`, so an existing role label does not hide the application.

## Required Supabase step
1. Open Supabase Dashboard → SQL Editor.
2. Run `shop-owner-application-status-policy.sql`.
3. Refresh the XeroxMate dashboard while logged in as the same account that submitted the application.

The policy allows a signed-in applicant to read only rows where `applicant_user_id = auth.uid()`. It does not allow reading other owners' applications.

## Important
If the panel says “No shop application found”, the application row may have `applicant_user_id` set to a different account or NULL. Confirm the account used to submit the application. Do not disable RLS or make the table publicly readable.
