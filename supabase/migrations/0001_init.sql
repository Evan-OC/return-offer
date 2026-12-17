-- Return Offer database. Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Each row stores one item as JSON so the app can add fields without database changes.
-- Row level security means every user can only ever see and change their own rows.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['firms', 'contacts', 'logs', 'cards'] loop
    execute format($f$
      create table if not exists public.%1$I (
        user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
        id text not null,
        data jsonb not null default '{}'::jsonb,
        updated_at timestamptz not null default now(),
        primary key (user_id, id)
      );
      alter table public.%1$I enable row level security;
      grant select, insert, update, delete on public.%1$I to authenticated;
      drop policy if exists "own rows" on public.%1$I;
      create policy "own rows" on public.%1$I for all to authenticated
        using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
    $f$, t);
  end loop;
end $$;

alter table public.profiles enable row level security;
grant select, insert, update, delete on public.profiles to authenticated;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Lookups the app does often: a contact's firm, a firm's or contact's call log.
create index if not exists contacts_firm on public.contacts (user_id, (data ->> 'firmId'));
create index if not exists logs_firm on public.logs (user_id, (data ->> 'firmId'));
create index if not exists logs_contact on public.logs (user_id, (data ->> 'contactId'));
create index if not exists cards_firm on public.cards (user_id, (data ->> 'firmId'));
