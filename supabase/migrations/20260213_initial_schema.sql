-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create enum for user roles
create type user_role as enum ('SUPER_ADMIN', 'MANAGER', 'DEV', 'PENDING', 'IGNORED');

-- Create enum for report status
create type report_status as enum ('draft', 'published');

-- Users table
create table users (
  id uuid primary key default uuid_generate_v4(),
  github_id text unique not null,
  github_handle text not null,
  name text,
  avatar_url text,
  email text,
  role user_role not null default 'PENDING',
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

-- Reports table
create table reports (
  id uuid primary key default uuid_generate_v4(),
  developer_id uuid not null references users(id) on delete cascade,
  manager_id uuid not null references users(id) on delete cascade,
  period text not null,
  status report_status not null default 'draft',
  ai_content jsonb,
  edited_content text,
  business_context text,
  generated_at timestamptz not null default now(),
  published_at timestamptz
);

-- PR Cache table
create table pr_cache (
  id uuid primary key default uuid_generate_v4(),
  developer_id uuid not null references users(id) on delete cascade,
  period text not null,
  normalized_data jsonb not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique(developer_id, period)
);

-- System Config table
create table system_config (
  id uuid primary key default uuid_generate_v4(),
  key text unique not null,
  value text not null,
  updated_by uuid references users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Indexes
create index users_github_id_idx on users(github_id);
create index users_role_idx on users(role);
create index reports_developer_id_idx on reports(developer_id);
create index reports_manager_id_idx on reports(manager_id);
create index reports_status_idx on reports(status);
create index pr_cache_developer_period_idx on pr_cache(developer_id, period);

-- Row Level Security (RLS)
alter table users enable row level security;
alter table reports enable row level security;
alter table pr_cache enable row level security;
alter table system_config enable row level security;

-- RLS Policies

-- Users: Everyone can read their own data
create policy "Users can view own data"
  on users for select
  using (auth.uid()::text = id::text);

-- Users: Super admins can view all
create policy "Super admins can view all users"
  on users for select
  using (
    exists (
      select 1 from users
      where id::text = auth.uid()::text
      and role = 'SUPER_ADMIN'
    )
  );

-- Users: Super admins can update roles
create policy "Super admins can update users"
  on users for update
  using (
    exists (
      select 1 from users
      where id::text = auth.uid()::text
      and role = 'SUPER_ADMIN'
    )
  );

-- Reports: Developers can view their own published reports
create policy "Developers can view own published reports"
  on reports for select
  using (
    developer_id::text = auth.uid()::text
    and status = 'published'
  );

-- Reports: Managers can view reports they created
create policy "Managers can view own reports"
  on reports for select
  using (manager_id::text = auth.uid()::text);

-- Reports: Managers can create reports
create policy "Managers can create reports"
  on reports for insert
  with check (
    manager_id::text = auth.uid()::text
    and exists (
      select 1 from users
      where id::text = auth.uid()::text
      and role in ('MANAGER', 'SUPER_ADMIN')
    )
  );

-- Reports: Managers can update their own reports
create policy "Managers can update own reports"
  on reports for update
  using (
    manager_id::text = auth.uid()::text
    and exists (
      select 1 from users
      where id::text = auth.uid()::text
      and role in ('MANAGER', 'SUPER_ADMIN')
    )
  );

-- System Config: Only super admins can access
create policy "Only super admins can access config"
  on system_config for all
  using (
    exists (
      select 1 from users
      where id::text = auth.uid()::text
      and role = 'SUPER_ADMIN'
    )
  );

-- Function: Auto-assign SUPER_ADMIN to first user
create or replace function public.handle_new_user()
returns trigger as $$
declare
  user_count integer;
begin
  -- Count existing users
  select count(*) into user_count from public.users;
  
  -- If this is the first user, make them SUPER_ADMIN
  if user_count = 0 then
    new.role = 'SUPER_ADMIN';
  else
    new.role = 'PENDING';
  end if;
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger: Apply first user logic
create trigger on_auth_user_created
  before insert on public.users
  for each row execute procedure public.handle_new_user();

-- Function: Update last_login_at on sign in
create or replace function public.update_last_login()
returns trigger as $$
begin
  update public.users
  set last_login_at = now()
  where github_id = new.raw_user_meta_data->>'provider_id';
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger: Update last login (assuming Supabase auth.users table)
-- Note: This trigger needs to be created on auth.users table via Supabase dashboard SQL editor
-- CREATE TRIGGER on_auth_signin
--   AFTER UPDATE on auth.users
--   FOR EACH ROW EXECUTE PROCEDURE public.update_last_login();
