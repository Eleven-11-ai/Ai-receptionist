# Deskline — AI Receptionist SaaS

Multi-tenant AI receptionist product for local businesses. Retell is infrastructure; Deskline is the customer-facing product.

## Phase 1

Foundation only:

- Auth (Supabase): signup, login, logout, session persistence, protected routes
- Multi-tenant businesses with RLS
- Onboarding (6 steps)
- Dashboard, AI Receptionist, Calls, Customers, Knowledge, Integrations, Settings
- Schema ready for Retell mapping, subscriptions, calls, reservations, notifications

**Not in Phase 1:** Retell / Cal.com / OpenTable / Stripe APIs, reservation engine, floor management, SMS, AI knowledge extraction, full notifications.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase Auth + Postgres + Row Level Security
- Vitest

## Setup

1. Create a Supabase project.
2. Run `supabase/migrations/20260824160000_phase1_foundation.sql` in the SQL editor (or via Supabase CLI).
3. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Install and run:

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
```

## Product routes

| Route | Access |
|-------|--------|
| `/login`, `/signup` | Public |
| `/onboarding` | Authenticated |
| `/dashboard` | Authenticated + onboarded |
| `/ai-receptionist` | Authenticated + onboarded |
| `/calls` | Authenticated + onboarded |
| `/customers` | Authenticated + onboarded |
| `/knowledge` | Authenticated + onboarded |
| `/integrations` | Authenticated + onboarded |
| `/settings` | Authenticated + onboarded |

Never put the Supabase service-role key in browser env vars.
