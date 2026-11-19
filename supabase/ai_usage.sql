-- Run this once in Supabase SQL Editor before using the live AI tutor.
-- The function atomically allows at most five provider requests per student/day.
create table if not exists public.ai_usage (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  day date not null default current_date,
  requests integer not null default 0 check (requests >= 0),
  updated_at timestamptz not null default now()
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

create or replace function public.consume_ai_request(p_daily_limit integer default 5)
returns table (allowed boolean, used integer, remaining integer)
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := current_date;
  current_day date;
  current_requests integer;
  limit_value integer := least(5, greatest(1, p_daily_limit));
  was_allowed boolean := false;
begin
  if uid is null then raise exception 'Нэвтрэх шаардлагатай'; end if;
  if not exists (select 1 from public.profiles where id = uid and role = 'student') then
    raise exception 'Зөвхөн сурагч AI багш ашиглана';
  end if;

  select day, requests into current_day, current_requests
    from public.ai_usage where student_id = uid for update;

  if not found then
    current_requests := 1;
    insert into public.ai_usage(student_id, day, requests) values (uid, today, current_requests);
    was_allowed := true;
  elsif current_day <> today then
    current_requests := 1;
    update public.ai_usage set day = today, requests = current_requests, updated_at = now() where student_id = uid;
    was_allowed := true;
  elsif current_requests < limit_value then
    current_requests := current_requests + 1;
    update public.ai_usage set requests = current_requests, updated_at = now() where student_id = uid;
    was_allowed := true;
  end if;

  return query select was_allowed, current_requests, greatest(0, limit_value - current_requests);
end $$;

revoke all on function public.consume_ai_request(integer) from public, anon;
grant execute on function public.consume_ai_request(integer) to authenticated;