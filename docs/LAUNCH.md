# Coupovia v0.1 Launch Checklist

## 1. Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel link
vercel --prod
```

Or connect the GitHub repository in the [Vercel dashboard](https://vercel.com/new) and deploy from `main`.

## 2. Production environment variables

Set these in **Vercel → Project → Settings → Environment Variables** (Production):

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://coupovia.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase anon key |
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Yes | Google Analytics 4 measurement ID |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Yes | Microsoft Clarity project ID |
| `NEXT_PUBLIC_POSTHOG_KEY` | Yes | PostHog project API key |
| `NEXT_PUBLIC_POSTHOG_HOST` | No | PostHog host (default: `https://us.i.posthog.com`) |
| `OPENAI_MODEL` | No | Model override |

## 3. Connect production domain

1. Vercel → Project → **Settings → Domains**
2. Add `coupovia.com` and `www.coupovia.com`
3. Update DNS at your registrar per Vercel instructions
4. Wait for SSL provisioning

## 4. Supabase migrations

Apply all migrations in `supabase/migrations/`, including:

- `20260326200000_create_product_offer_clicks.sql`
- `20260326210000_create_product_price_snapshots.sql`
- `20260326220000_create_recommendation_feedback.sql`

## 5. Production verification

After deploy, verify on `https://coupovia.com`:

- [ ] Homepage loads with **Beta** badge
- [ ] AI conversation responds to first message (`first_message` in PostHog)
- [ ] Search completes after preference collection (`search_completed`)
- [ ] Product cards appear (`recommendation_shown`)
- [ ] Feedback widget accepts 👍/👎 + comment
- [ ] Buy button redirects via `/go/product` (`buy_button_clicked`)
- [ ] Google Analytics Realtime shows page views
- [ ] Microsoft Clarity dashboard receives sessions
- [ ] PostHog Live Events shows tracked events

## 6. Analytics events

| Event | Trigger |
| --- | --- |
| `first_message` | User sends their first chat message |
| `search_completed` | Store search finishes (with or without results) |
| `recommendation_shown` | Product recommendation cards render |
| `buy_button_clicked` | User clicks Buy Recommended / View Offer |
| `recommendation_feedback` | User submits helpfulness feedback |

## 7. Launch

Once verification passes, announce v0.1 publicly.
