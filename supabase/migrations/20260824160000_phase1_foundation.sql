-- Phase 1 foundation schema for multi-tenant AI Receptionist SaaS
-- Tenant isolation via business_id + Row Level Security

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.business_type as enum (
  'restaurant',
  'cafe_boba',
  'salon_barber',
  'retail',
  'auto_shop',
  'home_services',
  'other'
);

create type public.membership_role as enum ('owner', 'admin', 'member');

create type public.receptionist_status as enum ('active', 'inactive', 'suspended');

create type public.knowledge_source_type as enum (
  'website',
  'file',
  'manual',
  'combination'
);

create type public.knowledge_status as enum (
  'pending',
  'processing',
  'ready',
  'failed'
);

create type public.integration_provider as enum (
  'retell',
  'calcom',
  'opentable',
  'other'
);

create type public.integration_status as enum (
  'connected',
  'not_connected',
  'available',
  'coming_soon'
);

create type public.subscription_status as enum (
  'trialing',
  'active',
  'past_due',
  'cancelled',
  'incomplete',
  'unpaid'
);

create type public.call_direction as enum ('inbound', 'outbound');

create type public.call_outcome as enum (
  'answered',
  'ai_handled',
  'transferred',
  'missed',
  'voicemail',
  'failed',
  'needs_attention'
);

create type public.notification_type as enum (
  'large_party_request',
  'reservation_request',
  'transferred_call',
  'failed_call',
  'callback_required',
  'attention'
);

create type public.reservation_status as enum (
  'pending',
  'pending_approval',
  'confirmed',
  'seated',
  'completed',
  'cancelled',
  'no_show'
);

create type public.hours_override_type as enum (
  'special_hours',
  'holiday',
  'temporary_closure',
  'vacation'
);

-- ---------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- businesses
-- ---------------------------------------------------------------------------

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_type public.business_type not null default 'other',
  phone text,
  address text,
  timezone text not null default 'America/Los_Angeles',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger businesses_set_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- business_memberships
-- ---------------------------------------------------------------------------

create table public.business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.membership_role not null default 'owner',
  created_at timestamptz not null default timezone('utc', now()),
  unique (business_id, user_id)
);

create index business_memberships_user_id_idx
  on public.business_memberships (user_id);

create index business_memberships_business_id_idx
  on public.business_memberships (business_id);

-- Membership helper for RLS (security definer avoids recursive policies)
create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.business_memberships bm
    where bm.business_id = target_business_id
      and bm.user_id = auth.uid()
  );
$$;

create or replace function public.user_business_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select business_id
  from public.business_memberships
  where user_id = auth.uid();
$$;

revoke all on function public.is_business_member(uuid) from public;
grant execute on function public.is_business_member(uuid) to authenticated;

revoke all on function public.user_business_ids() from public;
grant execute on function public.user_business_ids() to authenticated;

-- ---------------------------------------------------------------------------
-- receptionist_settings
-- ---------------------------------------------------------------------------

create table public.receptionist_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  name text not null default 'AI Receptionist',
  greeting text not null default 'Thank you for calling. How can I help you today?',
  voice text not null default 'warm_professional',
  languages text[] not null default array['en']::text[],
  status public.receptionist_status not null default 'inactive',
  can_answer_questions boolean not null default true,
  can_handle_reservations boolean not null default false,
  can_handle_appointments boolean not null default false,
  can_take_messages boolean not null default true,
  can_transfer_calls boolean not null default true,
  can_handle_after_hours boolean not null default true,
  can_handle_large_parties boolean not null default false,
  human_transfer_number text,
  transfer_rules jsonb not null default '{}'::jsonb,
  after_hours_behavior text not null default 'take_message',
  escalation_behavior text not null default 'notify_staff',
  phone_status text not null default 'not_configured',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger receptionist_settings_set_updated_at
before update on public.receptionist_settings
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- business_hours (weekly schedule)
-- ---------------------------------------------------------------------------

create table public.business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  is_open boolean not null default true,
  open_time time,
  close_time time,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (business_id, day_of_week)
);

create trigger business_hours_set_updated_at
before update on public.business_hours
for each row execute function public.set_updated_at();

-- Prepared for special hours / holidays / temporary closures / vacations
create table public.business_hours_overrides (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  override_type public.hours_override_type not null,
  title text,
  starts_on date not null,
  ends_on date not null,
  is_closed boolean not null default false,
  open_time time,
  close_time time,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (ends_on >= starts_on)
);

create trigger business_hours_overrides_set_updated_at
before update on public.business_hours_overrides
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- knowledge_sources
-- ---------------------------------------------------------------------------

create table public.knowledge_sources (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  source_type public.knowledge_source_type not null,
  title text not null,
  content text,
  url text,
  file_path text,
  file_name text,
  mime_type text,
  status public.knowledge_status not null default 'pending',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index knowledge_sources_business_id_idx
  on public.knowledge_sources (business_id);

create trigger knowledge_sources_set_updated_at
before update on public.knowledge_sources
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- integrations
-- ---------------------------------------------------------------------------

create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  provider public.integration_provider not null,
  status public.integration_status not null default 'not_connected',
  external_account_id text,
  config jsonb not null default '{}'::jsonb,
  connected_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (business_id, provider)
);

create trigger integrations_set_updated_at
before update on public.integrations
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- subscription_accounts (Stripe-ready; no Stripe implementation in Phase 1)
-- ---------------------------------------------------------------------------

create table public.subscription_accounts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  plan text not null default 'starter',
  status public.subscription_status not null default 'trialing',
  billing_customer_id text,
  subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancelled_at timestamptz,
  grace_period_ends_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger subscription_accounts_set_updated_at
before update on public.subscription_accounts
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Future: retell_agents mapping (schema only; no API in Phase 1)
-- ---------------------------------------------------------------------------

create table public.retell_agents (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  retell_agent_id text,
  retell_phone_number text,
  sync_status text not null default 'pending',
  last_synced_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger retell_agents_set_updated_at
before update on public.retell_agents
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Future: calls (webhook-ready fields; empty in Phase 1)
-- ---------------------------------------------------------------------------

create table public.calls (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  caller_name text,
  caller_phone text,
  started_at timestamptz not null default timezone('utc', now()),
  ended_at timestamptz,
  duration_seconds integer,
  direction public.call_direction not null default 'inbound',
  outcome public.call_outcome,
  transfer_status text,
  summary text,
  transcript text,
  recording_ref text,
  external_call_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index calls_business_id_started_at_idx
  on public.calls (business_id, started_at desc);

create trigger calls_set_updated_at
before update on public.calls
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Future: customers (lightweight directory)
-- ---------------------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text,
  phone text,
  email text,
  notes text,
  last_interaction_at timestamptz,
  interaction_count integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index customers_business_id_idx
  on public.customers (business_id);

create unique index customers_business_phone_uidx
  on public.customers (business_id, phone)
  where phone is not null;

create trigger customers_set_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Future: notifications (architecture only)
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text,
  severity text not null default 'info',
  is_read boolean not null default false,
  related_entity_type text,
  related_entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index notifications_business_id_created_at_idx
  on public.notifications (business_id, created_at desc);

create trigger notifications_set_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Future: reservations (optional restaurant module; schema only)
-- ---------------------------------------------------------------------------

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  provider text not null default 'internal',
  external_booking_id text,
  guest_name text,
  guest_phone text,
  party_size integer not null default 2,
  reserved_for timestamptz not null,
  status public.reservation_status not null default 'pending',
  requires_approval boolean not null default false,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index reservations_business_id_reserved_for_idx
  on public.reservations (business_id, reserved_for);

create trigger reservations_set_updated_at
before update on public.reservations
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_memberships enable row level security;
alter table public.receptionist_settings enable row level security;
alter table public.business_hours enable row level security;
alter table public.business_hours_overrides enable row level security;
alter table public.knowledge_sources enable row level security;
alter table public.integrations enable row level security;
alter table public.subscription_accounts enable row level security;
alter table public.retell_agents enable row level security;
alter table public.calls enable row level security;
alter table public.customers enable row level security;
alter table public.notifications enable row level security;
alter table public.reservations enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "Users can update own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- businesses
create policy "Members can view their businesses"
  on public.businesses for select
  using (public.is_business_member(id));

create policy "Authenticated users can create businesses"
  on public.businesses for insert
  to authenticated
  with check (true);

create policy "Members can update their businesses"
  on public.businesses for update
  using (public.is_business_member(id))
  with check (public.is_business_member(id));

-- business_memberships
create policy "Users can view own memberships"
  on public.business_memberships for select
  using (user_id = auth.uid() or public.is_business_member(business_id));

create policy "Users can create own membership as owner"
  on public.business_memberships for insert
  to authenticated
  with check (user_id = auth.uid());

-- Generic business-scoped tables
create policy "Members can select receptionist_settings"
  on public.receptionist_settings for select
  using (public.is_business_member(business_id));

create policy "Members can insert receptionist_settings"
  on public.receptionist_settings for insert
  with check (public.is_business_member(business_id));

create policy "Members can update receptionist_settings"
  on public.receptionist_settings for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select business_hours"
  on public.business_hours for select
  using (public.is_business_member(business_id));

create policy "Members can insert business_hours"
  on public.business_hours for insert
  with check (public.is_business_member(business_id));

create policy "Members can update business_hours"
  on public.business_hours for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can delete business_hours"
  on public.business_hours for delete
  using (public.is_business_member(business_id));

create policy "Members can select business_hours_overrides"
  on public.business_hours_overrides for select
  using (public.is_business_member(business_id));

create policy "Members can insert business_hours_overrides"
  on public.business_hours_overrides for insert
  with check (public.is_business_member(business_id));

create policy "Members can update business_hours_overrides"
  on public.business_hours_overrides for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can delete business_hours_overrides"
  on public.business_hours_overrides for delete
  using (public.is_business_member(business_id));

create policy "Members can select knowledge_sources"
  on public.knowledge_sources for select
  using (public.is_business_member(business_id));

create policy "Members can insert knowledge_sources"
  on public.knowledge_sources for insert
  with check (public.is_business_member(business_id));

create policy "Members can update knowledge_sources"
  on public.knowledge_sources for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can delete knowledge_sources"
  on public.knowledge_sources for delete
  using (public.is_business_member(business_id));

create policy "Members can select integrations"
  on public.integrations for select
  using (public.is_business_member(business_id));

create policy "Members can insert integrations"
  on public.integrations for insert
  with check (public.is_business_member(business_id));

create policy "Members can update integrations"
  on public.integrations for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select subscription_accounts"
  on public.subscription_accounts for select
  using (public.is_business_member(business_id));

create policy "Members can insert subscription_accounts"
  on public.subscription_accounts for insert
  with check (public.is_business_member(business_id));

create policy "Members can update subscription_accounts"
  on public.subscription_accounts for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select retell_agents"
  on public.retell_agents for select
  using (public.is_business_member(business_id));

create policy "Members can insert retell_agents"
  on public.retell_agents for insert
  with check (public.is_business_member(business_id));

create policy "Members can update retell_agents"
  on public.retell_agents for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select calls"
  on public.calls for select
  using (public.is_business_member(business_id));

create policy "Members can insert calls"
  on public.calls for insert
  with check (public.is_business_member(business_id));

create policy "Members can update calls"
  on public.calls for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select customers"
  on public.customers for select
  using (public.is_business_member(business_id));

create policy "Members can insert customers"
  on public.customers for insert
  with check (public.is_business_member(business_id));

create policy "Members can update customers"
  on public.customers for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can delete customers"
  on public.customers for delete
  using (public.is_business_member(business_id));

create policy "Members can select notifications"
  on public.notifications for select
  using (public.is_business_member(business_id));

create policy "Members can insert notifications"
  on public.notifications for insert
  with check (public.is_business_member(business_id));

create policy "Members can update notifications"
  on public.notifications for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

create policy "Members can select reservations"
  on public.reservations for select
  using (public.is_business_member(business_id));

create policy "Members can insert reservations"
  on public.reservations for insert
  with check (public.is_business_member(business_id));

create policy "Members can update reservations"
  on public.reservations for update
  using (public.is_business_member(business_id))
  with check (public.is_business_member(business_id));

-- ---------------------------------------------------------------------------
-- Storage bucket for knowledge uploads (policies assume bucket exists)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('knowledge-files', 'knowledge-files', false)
on conflict (id) do nothing;

create policy "Members can read own business knowledge files"
  on storage.objects for select
  using (
    bucket_id = 'knowledge-files'
    and (storage.foldername(name))[1]::uuid in (select public.user_business_ids())
  );

create policy "Members can upload knowledge files"
  on storage.objects for insert
  with check (
    bucket_id = 'knowledge-files'
    and (storage.foldername(name))[1]::uuid in (select public.user_business_ids())
  );

create policy "Members can update knowledge files"
  on storage.objects for update
  using (
    bucket_id = 'knowledge-files'
    and (storage.foldername(name))[1]::uuid in (select public.user_business_ids())
  );

create policy "Members can delete knowledge files"
  on storage.objects for delete
  using (
    bucket_id = 'knowledge-files'
    and (storage.foldername(name))[1]::uuid in (select public.user_business_ids())
  );
