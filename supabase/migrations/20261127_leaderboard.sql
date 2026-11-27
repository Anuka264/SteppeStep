alter table public.profiles add column if not exists leaderboard_opt_in boolean not null default false;
alter table public.profiles add column if not exists leaderboard_avatar text not null default '🌱';
alter table public.profiles add column if not exists leaderboard_xp integer not null default 0;
grant update (leaderboard_opt_in, leaderboard_avatar) on public.profiles to authenticated;

create or replace function public.set_leaderboard_opt_in(p_opt_in boolean, p_avatar text default '🌱')
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.profiles
  set leaderboard_opt_in = coalesce(p_opt_in, false),
      leaderboard_avatar = left(coalesce(nullif(p_avatar, ''), '🌱'), 16),
      leaderboard_xp = case when coalesce(p_opt_in, false) then coalesce((select (state->>'xp')::integer from public.progress where student_id = auth.uid()), 0) else 0 end
  where id = auth.uid();
end $$;

create or replace function public.sync_leaderboard_progress()
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.profiles p
  set leaderboard_xp = coalesce((select (state->>'xp')::integer from public.progress where student_id = auth.uid()), 0)
  where p.id = auth.uid() and p.leaderboard_opt_in;
end $$;

create or replace function public.get_leaderboard()
returns table(rank bigint, name text, avatar text, xp integer, is_me boolean)
language sql security definer set search_path = public as $$
  select row_number() over (order by p.leaderboard_xp desc, p.created_at asc) as rank,
         p.name, p.leaderboard_avatar, p.leaderboard_xp, p.id = auth.uid() as is_me
  from public.profiles p
  where p.role = 'student' and p.leaderboard_opt_in
  order by p.leaderboard_xp desc, p.created_at asc
  limit 100;
$$;

revoke all on function public.set_leaderboard_opt_in(boolean, text) from public, anon;
revoke all on function public.sync_leaderboard_progress() from public, anon;
revoke all on function public.get_leaderboard() from public, anon;
grant execute on function public.set_leaderboard_opt_in(boolean, text) to authenticated;
grant execute on function public.sync_leaderboard_progress() to authenticated;
grant execute on function public.get_leaderboard() to authenticated;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'leaderboard preference') then
    create policy "leaderboard preference" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
  end if;
end $$;
