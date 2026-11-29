-- ============================================================================
-- MIGRATION_v15_christmas_calendar.sql
-- Stilledev Christmas 2026 — 24 Days of Opportunity
-- Tables for: calendar doors, lead capture, coupon codes, analytics events.
-- Uses RLS with service-role writes from server routes; admin reads via existing
-- admin password session (same pattern as labs/feedback/waitlist).
-- ============================================================================

-- ── 1. Calendar doors ──────────────────────────────────────────────────────
-- 24 rows, one per day 1–24. Editable from the admin panel. Content is
-- authored as a draft first (status='draft'), then published when approved.
create table if not exists public.christmas_doors (
  day             int primary key check (day between 1 and 24),
  status          text not null default 'draft' check (status in ('draft','published','disabled')),
  door_type       text not null default 'offer' check (door_type in (
    'offer','free','exclusive','digital','interactive','bonus'
  )),
  title_sv        text not null default '',
  title_en        text not null default '',
  subtitle_sv     text not null default '',
  subtitle_en     text not null default '',
  body_sv         text not null default '',
  body_en         text not null default '',
  eyebrow_sv      text not null default '',
  eyebrow_en      text not null default '',
  -- Offer mechanics
  coupon_code     text,                    -- nullable; set when door has a code
  coupon_max_uses int,                     -- nullable; unlimited when null
  coupon_uses     int not null default 0,
  coupon_valid_until timestamptz,          -- nullable; window to redeem
  -- Lead-capture requirement: 'none' = just show content, 'email' = require email
  require_email   text not null default 'email' check (require_email in ('none','email')),
  -- CTA button
  cta_label_sv    text not null default '',
  cta_label_en    text not null default '',
  cta_href        text,                    -- external link or mailto
  -- Visual hint (subtle icon/color tag): 'cyan','purple','gold','emerald','rose','amber'
  accent          text not null default 'cyan',
  -- Publishing
  unlock_date     date not null,           -- date in Europe/Stockholm when door unlocks
  published_at    timestamptz,
  updated_at      timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

-- ── 2. Lead captures (inquiries submitted via door CTA) ────────────────────
create table if not exists public.christmas_leads (
  id              uuid primary key default gen_random_uuid(),
  day             int not null references public.christmas_doors(day) on delete cascade,
  name            text not null,
  email           text not null,
  company         text,
  message         text,
  marketing_consent boolean not null default false,
  ip_hash         text,                    -- sha256 hash for rate-limiting (no raw IP)
  user_agent      text,
  created_at      timestamptz not null default now()
);

-- ── 3. Coupon redemptions (track who used a code) ──────────────────────────
create table if not exists public.christmas_coupon_redemptions (
  id              uuid primary key default gen_random_uuid(),
  day             int not null references public.christmas_doors(day) on delete cascade,
  coupon_code     text not null,
  email           text,                    -- optional; captured if user enters it
  ip_hash         text,
  redeemed_at     timestamptz not null default now()
);

-- ── 4. Analytics events (door opens, clicks, shares) ───────────────────────
create table if not exists public.christmas_events (
  id              bigserial primary key,
  event_type      text not null check (event_type in (
    'door_view','door_cta_click','coupon_copy','coupon_reveal',
    'lead_submit','share_click','calendar_view'
  )),
  day             int references public.christmas_doors(day) on delete set null,
  meta            jsonb not null default '{}'::jsonb,
  ip_hash         text,
  created_at      timestamptz not null default now()
);

create index if not exists christmas_events_type_day_idx  on public.christmas_events (event_type, day);
create index if not exists christmas_events_created_idx   on public.christmas_events (created_at desc);
create index if not exists christmas_leads_day_idx        on public.christmas_leads  (day);
create index if not exists christmas_leads_email_idx      on public.christmas_leads  (email);
create index if not exists christmas_coupons_day_idx      on public.christmas_coupon_redemptions (day);

-- ── 5. updated_at trigger ──────────────────────────────────────────────────
create or replace function public.tg_christmas_touch() returns trigger as $$
begin new.updated_at = now(); return new; end; $$ language plpgsql;
drop trigger if exists christmas_doors_touch on public.christmas_doors;
create trigger christmas_doors_touch before update on public.christmas_doors
  for each row execute function public.tg_christmas_touch();

-- ── 6. Helper: Stockholm-local-day for a timestamptz ───────────────────────
create or replace function public.stockholm_day(t timestamptz) returns date as $$
  begin return (t at time zone 'Europe/Stockholm')::date; end;
$$ language plpgsql immutable;

-- ── 7. RLS: Disable direct public access. All writes go through server API.
alter table public.christmas_doors              enable row level security;
alter table public.christmas_leads              enable row level security;
alter table public.christmas_coupon_redemptions enable row level security;
alter table public.christmas_events             enable row level security;

-- No policies = no public access (default deny). Server uses service role.
-- Admin panel reads/writes through service role from server API routes.

-- Public read for published doors whose unlock_date is today or earlier
-- (the calendar page uses this via anon key for SSR; service role still
-- bypasses RLS for admin work).
drop policy if exists "Published unlocked doors are publicly readable" on public.christmas_doors;
create policy "Published unlocked doors are publicly readable"
  on public.christmas_doors for select
  using (
    status = 'published'
    and unlock_date <= public.stockholm_day(now())
  );

-- Public can insert leads/coupon_redemptions/events (rate-limited server-side)
drop policy if exists "Public can insert leads" on public.christmas_leads;
create policy "Public can insert leads"
  on public.christmas_leads for insert with check (true);

drop policy if exists "Public can insert coupon redemptions" on public.christmas_coupon_redemptions;
create policy "Public can insert coupon redemptions"
  on public.christmas_coupon_redemptions for insert with check (true);

drop policy if exists "Public can insert events" on public.christmas_events;
create policy "Public can insert events"
  on public.christmas_events for insert with check (true);

-- ── 8. Seed draft doors (1-24) with sensible defaults. Oliver edits via admin.
insert into public.christmas_doors (day, door_type, unlock_date, accent, title_sv, title_en)
select
  d,
  case (d % 6)
    when 0 then 'free'
    when 1 then 'offer'
    when 2 then 'digital'
    when 3 then 'interactive'
    when 4 then 'exclusive'
    when 5 then 'bonus'
    else 'offer'
  end,
  make_date(2026, 12, d),
  case (d % 5)
    when 0 then 'gold'
    when 1 then 'cyan'
    when 2 then 'purple'
    when 3 then 'emerald'
    when 4 then 'rose'
    else 'amber'
  end,
  'Lucka ' || d,
  'Door ' || d
from generate_series(1,24) d
on conflict (day) do nothing;
-- RPC: atomically increment coupon_uses (with max check)
create or replace function public.increment_christmas_coupon_uses(door_num int)
returns void as $$
begin
  update public.christmas_doors
    set coupon_uses = coupon_uses + 1
  where day = door_num
    and status = 'published'
    and (coupon_max_uses is null or coupon_uses < coupon_max_uses);
end;
$$ language plpgsql security definer;

-- RPC: redeem a coupon (used when email is submitted alongside a coupon code)
create or replace function public.redeem_christmas_coupon(door_num int, email_val text)
returns void as $$
begin
  insert into public.christmas_coupon_redemptions (day, coupon_code, email)
    select day, coupon_code, email_val
    from public.christmas_doors
    where day = door_num and status = 'published';
  perform public.increment_christmas_coupon_uses(door_num);
end;
$$ language plpgsql security definer;
