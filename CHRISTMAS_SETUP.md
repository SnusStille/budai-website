# Stilledev Christmas Calendar 2026 — Setup Guide

**Routes:**
- `/christmas` (English)
- `/sv/julkalender` (Swedish)
- `/admin/christmas` (admin panel — existing admin password)

## 1. Apply the SQL migration

Run the contents of `MIGRATION_v15_christmas_calendar.sql` in your Supabase SQL editor.
It creates:

| Table | Purpose |
|---|---|
| `christmas_doors` | 24 rows, one per day 1–24, with all content (titles, body, coupon, status) |
| `christmas_leads` | Lead submissions from door CTAs (name, email, company, message, consent) |
| `christmas_coupon_redemptions` | Tracks when visitors copy/reveal coupon codes |
| `christmas_events` | Privacy-friendly analytics (views, clicks, copies, shares) |

Plus RLS policies, indexes, an `updated_at` trigger, and a helper RPC function
`stockholm_day()`.

Then run `MIGRATION_v15_christmas_calendar.sql.rpcs.sql` — two small RPCs that
atomically increment coupon usage (service-role only via API).

After migration, 24 seed rows are inserted as `draft` with placeholder titles.

## 2. Seed content from the admin panel

1. Sign in to `/admin` with your admin password
2. Click **🎄 Christmas** in the sidebar
3. Click **Reset to seed content** to load all 24 draft doors with the proposed
   offers, copy, coupons and settings
4. Review each door — all text is clearly marked `[DRAFT]` where real offers
   must be confirmed (prices, dates, limits).

## 3. Review and publish each door

Click **Edit** on each door to:
- Confirm all Swedish and English copy
- Set `coupon_max_uses` to the real limit (leave empty for unlimited)
- Set `coupon_valid_until` (the seed uses `couponValidDays` after unlock)
- Set `require_email` to `email` (for lead-capture doors) or `none` (free digital downloads, interactive features)
- Change `status` from `Draft` → `Published` when ready

A door only becomes visible to the public when:
1. `status = 'published'` AND
2. `unlock_date` is today (Europe/Stockholm) or earlier

So you can publish all 24 doors in advance — they unlock one per day automatically.

## 4. Offers to review (DRAFT)

All 24 doors are authored as proposals. Key placeholder values to confirm:

| Day | Offer | Key items to confirm |
|---|---|---|
| 1 | 15% off new websites | Percentage, eligible project types |
| 2 | Free website audit | Volume/cap |
| 5 | Priority January start (3 slots) | Number of slots, value |
| 6 | Free 30-min AI consultation | Volume |
| 8 | AI chat fixed price 9,900 kr / €990 | Price, regular price, capacity |
| 9 | Free bonus feature | Value of free feature |
| 10 | Idea contest (3 winners) | Prize value, deadline |
| 11 | Free UX video review (10) | Volume |
| 13 | 20% off automation | Percentage, scope |
| 14 | 2-hour code review bundle (5) | Pricing, volume |
| 15 | 45-min strategy session | Volume |
| 18 | 7-day fast-track site 14,900 kr / €1,490 | Price, scope, slots |
| 20 | 3-month retainer at 20% off | Hourly rate, months |
| 22 | 25% off FiveM (5 slots) | Percentage, hour cap |
| 24 | Christmas Eve surprise | Needs dedicated content |

## 5. Design & UX features

- **Subtle snowfall** (canvas, 60 particles, pauses when tab hidden, respects `prefers-reduced-motion`)
- **Stockholm-time day unlock** — computed server-side, client syncs on load
- **Before Dec 1** — countdown to Dec 1, 00:00
- **After Dec 24** — archive mode (all doors open)
- **6 color themes** per door (cyan, purple, gold, emerald, rose, amber)
- **Smooth entrance/modal animations** via Framer Motion
- **One-click coupon copy** with visual feedback
- **GDPR separation** — offer-request consent is required (handling the request); marketing consent is a separate opt-in checkbox
- **Spam protection** — per-IP rate limits, 24h email deduplication per door, server-side validation
- **Accessibility** — all doors are `<button>`s, modal has proper aria attributes, Esc closes, backdrop click closes
- **Responsive** — 6 columns on desktop, 4 on tablet, 3 on mobile
- **SEO** — proper canonical, OG metadata, hreflang SV/EN for both routes

## 6. Environment

No new environment variables needed — reuses existing:
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side, never exposed to browser)
- `ADMIN_PASSWORD` (for the admin panel)

## 7. Admin panel

Visit `/admin/christmas` (linked from admin sidebar as "🎄 Christmas"):
- **Doors tab** — list all 24 doors, edit content, status, coupon settings inline
- **Leads tab** — table of all submissions with day, name, email, company, marketing opt-in
- **Stats tab** — totals (leads, views, coupon copies, marketing opt-in) + per-door performance bar chart

## 8. Manual privacy note

- Lead IPs are stored only as **salted SHA-256 hashes** (for rate-limiting and deduplication), never as raw IPs
- Events table contains no PII (just event type, day number, IP hash)
- Marketing consent is stored separately from the offer-handling consent (checkbox default unchecked)
- No third-party trackers are added by this feature

## 9. Files created

```
app/christmas/
  layout.tsx              — SEO metadata, CSS import
  page.tsx                — EN server component
  christmas.css           — All Christmas-specific styles
app/sv/julkalender/
  page.tsx                — SV server component + metadata
app/admin/christmas/
  page.tsx                — Admin UI (doors editor / leads / stats)
app/api/christmas/calendar/route.ts  — Public API (GET + POST events/leads)
app/api/admin/christmas/
  doors/route.ts          — Admin: list/update/seed doors
  leads/route.ts          — Admin: list leads
  stats/route.ts          — Admin: aggregated stats
components/christmas/
  ChristmasCalendar.tsx   — Main client component
  Snowfall.tsx            — Canvas snow
lib/christmas/
  api.ts                  — IP hashing, Stockholm time, rate-limit helpers
  doors.ts                — 24 seed door definitions (DRAFT proposals)
MIGRATION_v15_christmas_calendar.sql         — Tables, RLS, indexes, seed
MIGRATION_v15_christmas_calendar.sql.rpcs.sql — Coupon increment RPCs
CHRISTMAS_SETUP.md                            — This file
```
