# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install              # also runs `prisma generate` (postinstall)
npm run dev              # Next.js dev server on http://localhost:3000
npm run build            # runs `prisma migrate deploy` then `next build` (needs a reachable DATABASE_URL)
npm start                # serve the production build
npm run lint             # eslint .
npx prisma migrate dev --name <name>   # create/apply a migration after editing prisma/schema.prisma
npx prisma db seed       # runs prisma/seed.ts via tsx (demo user + "Main Wallet" account + default categories)
npm run seed:demo        # RESETS the demo user's transactions to ~4 months of sample data (resetDemoData in lib/demo-data.ts)
npx dotenv -e .env.production.local -- npm run seed:demo   # same, against production (prints the target DB host first)
npx prisma studio        # browse the database
```

There is no test suite (CI: see below). `npm run format` / `npm run format:check` run Prettier over the repo. Local development uses Postgres.app (PostgreSQL 19, binaries in `/Applications/Postgres.app/Contents/Versions/latest/bin`) with the `financedb` database on `localhost:5432`. Environment variables (`.env`): `DATABASE_URL` (PostgreSQL), `NEXTAUTH_URL`, `NEXTAUTH_SECRET` (required: it signs session cookies), plus AI keys `GEMINI_API_KEY` / `GROQ_API_KEY` (at least one) and optional `AI_PROVIDERS` (fallback order, default `groq,gemini`). AI calls go through `generateJson()` in `lib/ai/index.ts`, which tries each configured provider in `lib/ai/providers/` in order; routes should not call an AI SDK directly. Deployed on Vercel (`.vercel/`). Production env vars live in `.env.production.local` (git-ignored); `dotenv-cli` is installed to run commands against it, e.g. `npx dotenv -e .env.production.local -- prisma migrate deploy`. There is no `.env.example`; the README's "Configure environment variables" section lists the variables.

Tooling versions: the project pins Prisma **5.21** and TypeScript **5.9**. VS Code's bundled TypeScript (6.x) and the Prisma extension (Prisma 7 rules) are newer, which is why `tsconfig.json` has no `baseUrl` (deprecated in TS 6; `paths` works without it) and `.vscode/settings.json` sets `prisma.pinToPrisma6`. Don't "fix" `url = env("DATABASE_URL")` in the schema for Prisma 7.

Lint: ESLint 9 with the flat config `eslint.config.mjs`, which loads `next/core-web-vitals` and `next/typescript` through `FlatCompat`. `eslint-config-next` is pinned to **15**, not 14, because 14 only supports ESLint 8; its rules work with Next 14 code. Don't switch the script to `next lint` (deprecated, and it prompts interactively when it finds no config).

CI: `.github/workflows/ci.yml` runs on pushes and PRs to `main`: `npm ci`, `format:check`, `lint`, `tsc --noEmit`, then `npm run build` against a Postgres service container, so every migration is also applied to an empty database. It uses throwaway env values; deploys stay with Vercel's Git integration.

## Architecture

Next.js 14 App Router + Prisma/PostgreSQL. Data flow is strictly:

client component → React Query (`useQuery`/`useMutation`) → fetch helper in `lib/api/*.ts` → REST route in `app/api/**/route.ts` → `prisma` singleton (`lib/prisma.ts`) → PostgreSQL.

- **Pages** under `app/(dashboard)/` share the sidebar layout; `/` redirects to `/dashboard`. Pages are thin and compose client components from `components/<feature>/`.
- **`lib/api/*.ts`** holds the client-side fetch functions and hand-written DTO types (`WalletDto`, `TransactionDto`, …). Prisma `Decimal` fields arrive as **strings** in JSON (e.g. `balance`, `amount`), so DTOs type them as `string`. Keep DTOs in sync when changing route responses.
- **DTOs can reuse server types** with `import type` (e.g. `SpendingInsightsDto` in `lib/api/ai.ts` reuses `SpendingStats` from `lib/insights.ts`). Use `import type`, not `import`, because those server modules import Prisma and the import must be erased from the client bundle. Only do this when the server type is already JSON-shaped (numbers/strings, no `Decimal` or `Date`).
- **React Query keys** in use: `["wallet"]`, `["transactions"]`, `["categories"]`, `["analytics", "monthly"]`. Mutations must invalidate every key whose data they affect (e.g. adding a transaction invalidates `transactions` and `wallet`; analytics is currently not invalidated). AI features (`/api/ai/categorize`, `/api/ai/insights`) are called through `useMutation` on a button click, not `useQuery`, to stay within AI rate limits.
- **Route caching:** a `GET()` handler that doesn't read the request is rendered statically at build time in Next.js 14, so production serves a frozen response. Database-backed GET routes must `export const dynamic = "force-dynamic";`.
- **`QueryProvider`** (`components/providers/query-provider.tsx`) wraps the app in the root layout.

### Auth / current user

NextAuth **v4** (`lib/auth.ts`, served by `app/api/auth/[...nextauth]/route.ts`) with JWT sessions and two Credentials providers:

- `"credentials"`: email + password. Passwords are hashed with Argon2id via `lib/password.ts` (`@node-rs/argon2`, a native module listed in `serverComponentsExternalPackages` in `next.config.js`, or the build fails). An unknown email still runs a hash check against `getDummyHash()` so timing doesn't reveal registered emails; keep that.
- `"demo"`: no input, signs in only as `DEMO_USER_ID` (`lib/default-data.ts`, created by `prisma/seed.ts`). The demo user has `passwordHash = null`, so it can never log in with a password.

Rules for new code:

- **API routes** must start with `const userId = await getCurrentUserId(); if (!userId) return unauthorized();` (both from `lib/current-user.ts`) and scope every query by `userId`. `getCurrentUserId()` returns `null` instead of throwing because routes wrap their bodies in `try/catch` that turn errors into 500s. Never hard-code a user ID.
- **Pages** are protected by `middleware.ts` (`withAuth`), which redirects to `/login?callbackUrl=…`. Its matcher skips `/api/` (routes answer 401 themselves), `/login`, `/register` and files with an extension. `app/(dashboard)/layout.tsx` re-checks the session and passes `session.user` to the sidebar.
- **Redirects after login** must go through `safeRedirectPath()` (`lib/safe-redirect.ts`) to prevent open redirects.
- **Sign-up** is `POST /api/register`; its zod rules live in `lib/validation/register.ts` and are shared with `components/auth/RegisterForm.tsx`. It creates the user, wallet and default categories (`lib/default-data.ts`) in one nested write.
- Login and logout call `queryClient.clear()` so cached data never crosses users.
- `session.user.id` is typed in `types/next-auth.d.ts`.
- **Demo reset:** `vercel.json` runs a daily Vercel Cron Job (03:00 UTC) against `GET /api/cron/reset-demo`, which calls `resetDemoData()` from `lib/demo-data.ts` (shared with `prisma/seed-demo.ts`). The route is not session-protected; it requires `Authorization: Bearer $CRON_SECRET` (constant-time compare) and refuses everything when `CRON_SECRET` is unset. Sample dates are relative to the run date, and today's items are included so the 1st of a month isn't empty.

`POST /api/categories`, `/api/budgets` and `/api/transactions/[id]` are still placeholders without the auth check; add it when implementing them.

### Domain model (`prisma/schema.prisma`)

- `User` → `Account`, `Category`, `Transaction`, `Budget`, all scoped by `userId`.
- The "wallet" is simply the user's first `Account` (`findFirst({ where: { userId } })`); `Account.balance` is the wallet balance.
- `Transaction.amount` is **signed**: income positive, expense negative. There is no type column on `Transaction`; income/expense is derived from the sign (see `app/api/analytics/monthly/route.ts`). `POST /api/transactions` accepts `{ type, amount }`, signs the amount, and creates the transaction **and** increments `Account.balance` inside one `prisma.$transaction`. Any new code that creates, edits, or deletes transactions must keep the balance consistent in the same way.
- `Budget` is unique per `(userId, categoryId, month, year)`.

### AI spending insights

- `getSpendingStats()` in `lib/insights.ts` computes every figure: month-to-date expenses (UTC months, like `/api/analytics/monthly`) compared with the same elapsed time of last month, capped at last month's end, totals and per-category, with transactions that have no category or an unknown category grouped as "Uncategorized".
- `POST /api/ai/insights` sends the model only those precomputed facts (category names and amounts, no IDs or notes) and asks it to phrase them. It then drops any summary or insight sentence containing a number that is not in the facts, and replaces a rejected summary with `fallbackSummary()`. Keep this check if you change the prompt; the model must never be the source of a number.
- Shown by `components/dashboard/SpendingInsightsCard.tsx` on the dashboard.

### Stubbed / in-progress

`POST /api/categories`, `app/api/budgets`, and `app/api/transactions/[id]` (PATCH/DELETE) return placeholder responses. The budgets, categories, and settings pages are not yet wired up.

## UI conventions

- Tailwind CSS v4 (via `@tailwindcss/postcss`) + shadcn/ui components in `components/ui/`. The shadcn style is `base-vega`, built on **`@base-ui/react`**, not Radix, so composition uses the `render` prop (e.g. `<DialogTrigger render={<Button />} />`) rather than `asChild`. (`@radix-ui/react-label` and `@radix-ui/react-slot` are still in `package.json` but unused; don't reach for them.)
- Use `cn()` from `lib/utils.ts` for class merging; import paths use the `@/` alias.
- Prettier: double quotes, semicolons, `trailingComma: "es5"`.
