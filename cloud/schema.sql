-- Run once per Supabase project as the project database owner.
begin;
create table public.planners (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision>0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=4194304)
);
alter table public.planners enable row level security;
revoke all on public.planners from public, anon, authenticated;
grant select on public.planners to authenticated;
create policy own_rows on public.planners for select to authenticated using ((select auth.uid())=owner_id);

-- No caller-supplied user ID. A stale write returns null, never overwrites.
create function public.save_planner(expected bigint, snapshot jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); saved bigint;
begin
 if actor is null then raise exception 'Authentication required'; end if;
 if expected=0 then
  insert into public.planners(owner_id,payload) values(actor,snapshot)
  on conflict do nothing returning revision into saved;
 else
  update public.planners set revision=revision+1,payload=snapshot
  where owner_id=actor and revision=expected returning revision into saved;
 end if;
 return saved;
end;
$$;
revoke all on function public.save_planner(bigint,jsonb) from public,anon;
grant execute on function public.save_planner(bigint,jsonb) to authenticated;
commit;
