# Return Offer

An iPhone app for tracking finance internship recruiting: firms, contacts, calls, applications, interview prep and reminders.

Built with **Expo (React Native)** and **Supabase**. It matches the Claude Design mockups.

## What's in here

```
src/app/           Screens (Expo Router: every file is a screen)
  index.tsx        Sign-in gate, onboarding and the five tabs
  firm/[id].tsx    Firm page          contact/[id].tsx   Contact page
  log.tsx          Log a call         add-firm.tsx       Add or edit a firm
  import.tsx       Spreadsheet import (applications or networking contacts)
  prep.tsx         Practice questions recap.tsx          Your week
  thanks.tsx       Thank-you note     delete.tsx         Delete account
src/screens/       The five tabs (Today, Firms, Calendar, Progress, Profile), sign-in, onboarding
src/components/    Shared UI (cards, rows, badges, tab bar, form fields)
src/lib/
  domain.ts        Data model and all the rules (statuses, streaks, follow-ups, firm matching)
  store.tsx        Sign-in, loading, saving to Supabase, offline queue
  notify.ts        Phone reminders (thank-yous, interviews, deadlines)
  importer.ts      Reads Excel/CSV, finds the title row, guesses columns
  exporter.ts      Export to Excel via the share sheet
supabase/
  migrations/0001_init.sql        Database tables and privacy rules
  functions/make-cards            AI practice cards from your call notes (uses Claude)
  functions/delete-account        Deletes the account (required by the App Store)
```

## One-time setup

1. **Install Node.js** (version 20 or newer) from nodejs.org.
2. **Get the code:** `git clone https://github.com/<you>/return-offer.git`, then `cd return-offer` and `npm install`.
3. **Create the database:** already done for the Return Offer project. If you ever start a new Supabase project, open **SQL Editor → New query**, paste all of `supabase/migrations/0001_init.sql`, then click **Run**.
4. **Turn off email confirmation (optional, easier for testing):** go to **Authentication → Sign In / Providers → Email** and switch off **Confirm email**.
5. **Connect the app:** already connected to the Return Offer project in `src/lib/supabase.ts`. To use a different project, copy `.env.example` to `.env` and fill in its URL and Publishable key.
6. **Run it:** `npx expo start`, then scan the QR code with your iPhone camera. It opens in **Expo Go**.

## Optional: server functions

You need these for AI practice cards and for in-app account deletion:

```sh
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-REF
npx supabase functions deploy delete-account
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   # from console.anthropic.com, billed per use
npx supabase functions deploy make-cards
```

## Checks

```sh
npm run typecheck
npm run lint
```

## Getting it on the App Store (later)

1. Join the Apple Developer Program ($99/yr).
2. Build in the cloud. You don't need a Mac: `npx eas-cli@latest build -p ios --profile production`
3. Submit: `npx eas-cli@latest submit -p ios`

Before submitting, you still need:
- In-App Purchase for Pro
- a privacy policy URL
- Sign in with Apple, if you add Google sign-in later

## Not built yet

- Pro payments (needs StoreKit / RevenueCat in a development build)
- Home Screen widgets and the Lock Screen countdown (need a native widget extension)
- Real firm logos (needs a logo API key)
