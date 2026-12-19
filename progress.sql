create table public.jade_progress (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision integer not null default 1 check (revision>0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<2000000)
);
alter table public.jade_progress enable row level security;
revoke all on public.jade_progress from anon, authenticated, public;
grant select,insert,update on public.jade_progress to authenticated;
create policy own_progress on public.jade_progress for all to authenticated
 using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
