create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  company_name text,
  contact_name text,
  phone text,
  email text,
  region text,
  store_count text,
  message text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  source_url text,
  user_agent text,
  status text not null default 'new'
);

alter table public.leads enable row level security;

-- MVP에서는 서버의 Service Role Key로만 insert/select 합니다.
-- 브라우저에서 직접 Supabase에 접근하지 않으므로 공개 RLS policy는 만들지 않습니다.
