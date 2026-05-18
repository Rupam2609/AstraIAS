-- =========================================================================
-- ASTRA IAS COMMAND CENTER — SUPABASE SQL SCHEMA MIGRATION
-- Run this script in your Supabase SQL Editor to initialize remote sync tables
-- =========================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Table for generic remote storage sync (Tasks, Notes, CA Logs, Revision Topics)
create table if not exists public.user_storage_sync (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  storage_key text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, storage_key)
);

-- Enable Row Level Security (RLS)
alter table public.user_storage_sync enable row level security;

-- Policy: Users can only read and write their own data
create policy "Users can read own synced storage"
  on public.user_storage_sync for select
  using (auth.uid() = user_id);

create policy "Users can upsert own synced storage"
  on public.user_storage_sync for insert
  with check (auth.uid() = user_id);

create policy "Users can update own synced storage"
  on public.user_storage_sync for update
  using (auth.uid() = user_id);

create policy "Users can delete own synced storage"
  on public.user_storage_sync for delete
  using (auth.uid() = user_id);
