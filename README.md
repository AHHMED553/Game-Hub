# GameHub

**Your world. Your games. Your community.** A bilingual-ready gaming community platform built with Next.js, TypeScript, PostgreSQL, and Supabase.

> Development is being delivered in five batches. Batch 1 establishes the application foundation, responsive GameHub feed UI, live Supabase-backed posts/likes, and the first secured database migration. Features not yet shipped are called out in the interface and roadmap rather than presented as working functionality.

## Batch 1: foundation and social core

- Responsive dark gaming interface with desktop sidebars and mobile navigation.
- English/Arabic language toggle with RTL layout.
- Supabase-backed public feed, post publishing for signed-in users, and likes.
- Supabase Auth user profile creation trigger and RLS for profiles, posts, likes, follows, and comments.
- Honest unconfigured state: the app shows setup instructions instead of substituting hardcoded posts for a backend.

## Requirements

- Node.js 20.9 or newer and npm.
- A Supabase project (the UI loads gracefully before credentials are provided).

## Local development

```bash
git clone https://github.com/AHHMED553/Game-Hub.git
cd Game-Hub
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` using values from your Supabase project. Use only the publishable/anon key in browser code; never put a service-role key in `NEXT_PUBLIC_*` variables or commit secrets.

## Supabase setup

1. Create a Supabase project and copy its project URL and publishable key into `.env.local`.
2. In the Supabase SQL Editor, run `supabase/migrations/202612050001_core_social.sql`.
3. In Authentication → URL Configuration, set the local site URL to `http://localhost:3000` and add your production domain when deployed.
4. Configure email confirmation and password recovery in Supabase Auth. Auth pages and flows are part of batch 2.
5. Restart `npm run dev` after changing environment variables.

The migration creates profile records from Supabase Auth users and enables RLS. Public posts and social metadata are readable; user-owned writes are limited to the authenticated user. Private profile rows are only visible to the owner; private profile/feed visibility rules will be expanded with the follow/friend privacy work.

## Deployment

1. Push the project to GitHub and import it into Vercel.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel project settings.
3. Apply the migration to the production Supabase project.
4. Add the deployed Vercel URL to Supabase Auth redirect/site URL configuration.
5. Deploy and verify the feed and auth project settings.

## Delivery plan

1. **Foundation & social core** — app shell, responsive UI, feed, initial schema/RLS. (In progress)
2. **Identity & profiles** — registration, login, reset/verification flows, editable profiles, post comments/media/bookmarks.
3. **Discovery & communities** — searchable games, game pages, community creation/membership, teams.
4. **Competition & realtime** — tournaments, messaging, notifications, realtime subscriptions.
5. **Trust, progression & launch** — achievements, developer hub, admin RBAC/moderation, hardening, QA, deployment docs.

## Current limitations

- Authentication flows, media storage, comments UI, games, communities, teams, tournament workflows, messaging, notifications, admin, and progression are not included in batch 1.
- Trending titles in the sidebar are visual navigation suggestions only; database game discovery will be implemented in batch 3.
- No Supabase credentials are bundled. Do not treat the interface as production-ready until migrations, auth configuration, storage policies, rate limits, privacy requirements, and security testing are completed.
