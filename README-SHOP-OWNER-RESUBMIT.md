# Shop Owner application resubmission

This update adds a resubmission flow for an application with status `rejected` or `needs_information`.

## Setup
1. In Supabase SQL Editor, run `shop-owner-resubmit-policy.sql`.
2. Replace the old project folder with this updated project (keep your `.env.local` file in the project root).
3. Run `npm.cmd install` if needed, then `npm.cmd run dev`.
4. Sign in with the same Shop Owner account that submitted the rejected application.
5. In Dashboard, choose **Update & resubmit application**. Previous shop details are prefilled. Edit them and click **Resubmit application**.

The existing application row and reference code are retained. Resubmission sets status back to `pending` and clears the previous review/rejection fields. The application is not duplicated.

Only the signed-in applicant can update their own rejected / needs-information application (for Shop Owner or Shop Admin accounts). Do not expose the Supabase service-role key in the browser.
