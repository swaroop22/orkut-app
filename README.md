# Orkiva

A nostalgic social network built with React, Vite and Supabase.

**Status: work in progress, not ready for the public.** Accounts, profile editing, scraps,
friends and the database rules are real. Feeds, private messages, photos and communities still display sample data.

## Run it locally

Needs Node 20.19+ or 22.12+.

```sh
npm install
cp .env.example .env
npm run dev
```

Without Supabase values in `.env`, the login page offers a demo login with sample data. The demo
login is never offered in production builds.

## Connect Supabase

1. Create a project at https://supabase.com.
2. Open the SQL editor, paste in `supabase/migrations/20261017000000_orkiva_initial_schema.sql` and run it once.
3. Put the project URL and anon key in `.env`, then restart `npm run dev`. Never use the `service_role` key here.
4. Under Authentication -> URL Configuration, set the Site URL and add `http://localhost:5173/**` to the
   redirect URLs. Add your live address the same way when you deploy. Password reset links need this.
5. Under Authentication -> Providers -> Email, keep "Confirm email" on and set the minimum password length to 8.

## Checks

```sh
npm run lint
npm test        # security rules, against an in-memory Postgres
npm run build
```
