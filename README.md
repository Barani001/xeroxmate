# XeroxMate — Phase 1

React + TypeScript + Vite foundation for the multi-vendor XeroxMate marketplace.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- VS Code

## Setup
```bash
npm install
copy .env.example .env.local
npm run dev
```
On macOS/Linux use `cp .env.example .env.local` instead of `copy`.

Open the local URL printed by Vite (normally http://localhost:5173).

## Supabase configuration
1. Create a project at https://supabase.com/dashboard.
2. Open Project Settings → API.
3. Copy the Project URL and publishable/anon key into `.env.local`.
4. Restart the Vite dev server after editing environment variables.

The client helper is ready, but no database tables, authentication, Storage policies, or RLS policies are created in Phase 1. Those are implemented in later phases.

## Commands
- `npm run dev` — local development
- `npm run build` — TypeScript check + production build
- `npm run preview` — preview production build

## Security
Only the Supabase publishable/anon key belongs in this browser app. Never expose the `service_role` key, database password, Razorpay secret, or other server secrets in any `VITE_*` variable.

## Phase 1 scope
- Project foundation and dependencies
- Responsive public landing page
- Route structure for planned areas
- Central Supabase client configuration
- Environment variable template
- TypeScript strict mode
