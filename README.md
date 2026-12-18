# kadam.kg — volunteer platform for Kyrgyzstan

kadam.kg connects volunteers with organizers of social events in Kyrgyzstan. Organizers publish events, volunteers apply, and organizers review the applications.

## Features

- Sign up and log in with Supabase Auth
- Three roles: **volunteer**, **organizer**, **admin**
- Organizers create events and review volunteer applications
- Volunteers browse events, apply and track their applications
- Admin panel for moderation
- REST API for events, applications and the current user
- Light and dark theme

## Tech stack

- **Next.js** (App Router) and **React**
- **Supabase**: PostgreSQL database and authentication
- **Tailwind CSS**
- **Vitest** for tests

## Project structure

```
app/            pages and API routes (events, applications, auth, admin, profile)
components/     UI components (Header, EventCard, AuthForm, ThemeToggle)
lib/            Supabase clients, validation, API helpers
database/       schema.sql: profiles, events, applications
tests/          unit tests
```

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and run `database/schema.sql` in its SQL editor.

3. Create `.env.local` with your Supabase keys:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

5. Run tests:

   ```bash
   npm test
   ```

## Author

Uson Turgunbaev — full-stack developer, Bishkek, Kyrgyzstan
