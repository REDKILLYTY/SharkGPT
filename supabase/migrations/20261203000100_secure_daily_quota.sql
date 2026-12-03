create table if not exists public.daily_token_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  used_tokens integer not null default 0 check (used_tokens between 0 and 5000),
  primary key (user_id, usage_date)
);

create table if not exists public.token_reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  reserved_tokens integer not null check (reserved_tokens between 1 and 5000),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);

alter table public.daily_token_usage enable row level security;
alter table public.token_reservations enable row level security;

drop policy if exists "users read their own daily usage" on public.daily_token_usage;
create policy "users read their own daily usage"
  on public.daily_token_usage for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "users read their own reservations" on public.token_reservations;
create policy "users read their own reservations"
  on public.token_reservations for select
  to authenticated
  using (auth.uid() = user_id);

revoke insert, update, delete on public.daily_token_usage from anon, authenticated;
revoke insert, update, delete on public.token_reservations from anon, authenticated;
grant select on public.daily_token_usage, public.token_reservations to authenticated;

create or replace function public.reserve_daily_tokens(requested_tokens integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
  used integer := 0;
  reserved integer := 0;
  granted integer := 0;
  reservation_id uuid;
begin
  if caller is null then
    raise exception 'SG-352: authenticated session required' using errcode = '28000';
  end if;
  if requested_tokens is null or requested_tokens < 1 or requested_tokens > 5000 then
    raise exception 'SG-354: token reservation is outside the allowed range' using errcode = '22023';
  end if;
  if not exists (
    select 1 from auth.users u
    where u.id = caller and u.email_confirmed_at is not null
  ) then
    raise exception 'SG-353: verified email required' using errcode = '28000';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(caller::text || today::text, 0));
  delete from public.token_reservations
    where user_id = caller and (usage_date <> today or expires_at <= now());

  select coalesce(u.used_tokens, 0) into used
    from public.daily_token_usage u where u.user_id = caller and u.usage_date = today;
  select coalesce(sum(r.reserved_tokens), 0)::integer into reserved
    from public.token_reservations r where r.user_id = caller and r.usage_date = today;
  granted := least(requested_tokens, greatest(0, 5000 - used - reserved));
  if granted = 0 then
    return jsonb_build_object('granted', 0, 'remaining', greatest(0, 5000 - used - reserved), 'reservationId', null);
  end if;

  insert into public.token_reservations(user_id, usage_date, reserved_tokens)
    values (caller, today, granted) returning id into reservation_id;
  return jsonb_build_object(
    'granted', granted,
    'remaining', greatest(0, 5000 - used - reserved - granted),
    'reservationId', reservation_id
  );
end;
$$;

create or replace function public.settle_daily_tokens(reservation_id uuid, actual_tokens integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller uuid := auth.uid();
  reservation public.token_reservations%rowtype;
  charge integer;
  today date := (now() at time zone 'UTC')::date;
  used integer := 0;
  reserved integer := 0;
begin
  if caller is null then
    raise exception 'SG-352: authenticated session required' using errcode = '28000';
  end if;
  if $2 is null or $2 < 0 or $2 > 5000 then
    raise exception 'SG-354: invalid token settlement' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(caller::text || today::text, 0));
  select * into reservation from public.token_reservations r
    where r.id = $1
      and r.user_id = caller and r.usage_date = today and r.expires_at > now()
    for update;
  if not found then
    raise exception 'SG-354: token reservation expired or missing' using errcode = '22023';
  end if;
  charge := least(reservation.reserved_tokens, $2);
  insert into public.daily_token_usage(user_id, usage_date, used_tokens)
    values (caller, today, charge)
    on conflict (user_id, usage_date)
    do update set used_tokens = least(5000, public.daily_token_usage.used_tokens + excluded.used_tokens);
  delete from public.token_reservations where id = reservation.id;
  select u.used_tokens into used from public.daily_token_usage u
    where u.user_id = caller and u.usage_date = today;
  select coalesce(sum(r.reserved_tokens), 0)::integer into reserved from public.token_reservations r
    where r.user_id = caller and r.usage_date = today and r.expires_at > now();
  return jsonb_build_object('charged', charge, 'used', used, 'remaining', greatest(0, 5000 - used - reserved));
end;
$$;

revoke all on function public.reserve_daily_tokens(integer) from public, anon;
revoke all on function public.settle_daily_tokens(uuid, integer) from public, anon;
grant execute on function public.reserve_daily_tokens(integer) to authenticated;
grant execute on function public.settle_daily_tokens(uuid, integer) to authenticated;
