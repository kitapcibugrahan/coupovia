# Coupovia

AI shopping advisor for Türkiye. Compare products across Turkish stores, get AI recommendations, and track prices.

## Stack

- **Next.js 16** (App Router)
- **React 19** + Tailwind CSS v4
- **Supabase** (coupons, click tracking, price history)
- **OpenAI** (chat, recommendations, search insights)
- **Playwright** (store search and product scraping)

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project with migrations applied
- An [OpenAI](https://platform.openai.com) API key

## Local development

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Fill in `.env.local` (see [Environment variables](#environment-variables)).

3. Install dependencies and Playwright Chromium:

```bash
npm install
npx playwright install chromium
```

4. Apply Supabase migrations (via Supabase CLI or dashboard), then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes (production) | Public site URL for SEO, sitemap, and Open Graph |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase anon/publishable key |
| `OPENAI_API_KEY` | Yes | OpenAI API key for chat and recommendations |
| `OPENAI_MODEL` | No | Model override (default: `gpt-4o-mini`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Yes (production) | Google Analytics 4 measurement ID |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Yes (production) | Microsoft Clarity project ID |
| `NEXT_PUBLIC_POSTHOG_KEY` | Yes (production) | PostHog project API key |
| `NEXT_PUBLIC_POSTHOG_HOST` | No | PostHog API host (default: `https://us.i.posthog.com`) |
| `DATABASE_URL` | No | Postgres connection string for CLI migration scripts |
| `SUPABASE_DB_PASSWORD` | No | Alternative for CLI migration scripts |

Set all required variables in `.env.local` for local development and in the **Vercel project settings** for production.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Run production server locally |
| `npm run lint` | Run ESLint |
| `npm run db:apply-coupons` | Apply coupons migration via CLI |
| `npm run db:verify-coupons` | Verify coupons table count |

## Deploy on Vercel

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com/new).

2. Add all required environment variables in **Project → Settings → Environment Variables**.

3. Vercel uses `vercel.json` to install Playwright Chromium during deploy. The chat API route allows up to **60 seconds** for search + scrape + recommendation.

4. Apply Supabase migrations to your production database before going live.

5. Deploy. Vercel runs `npm run build` automatically.

See [docs/LAUNCH.md](docs/LAUNCH.md) for the v0.1 launch checklist, domain setup, and production verification steps.

### Production notes

- **`/api/test-scraper`** is disabled in production (development-only debugging).
- Store scraping uses Playwright headless Chromium. Some retailers may block datacenter IPs; failures are handled per store.
- Ensure Supabase RLS policies and migrations for `product_offer_clicks` and `product_price_snapshots` are applied.

## Verify production build locally

```bash
npm run build
npm run start
```

Then test:

- Homepage chat flow at `/`
- Search page at `/search?q=iphone`
- Buy redirect at `/go/product?...` (from product cards after a search)

## Architecture

See `docs/ARCHITECTURE.md` for the full system design.
