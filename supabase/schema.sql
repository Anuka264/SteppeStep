-- SteppeStep: accounts, consent-based teacher link.
-- Paste this whole file into Supabase > SQL Editor > Run.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','teacher')),
  name text not null check (char_length(name) between 1 and 60),
  leaderboard_opt_in boolean not null default false,
  leaderboard_avatar text not null default '🌱',
  leaderboard_xp integer not null default 0 check (leaderboard_xp >= 0),
  created_at timestamptz not null default now()
);

-- Full private backup of a student's progress. Only the student can read it.
create table public.progress (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Queryable copies of the learning state. The progress JSON remains the
-- recovery backup; these tables make reports and teacher views efficient.
create table public.mistake_items (
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_key text not null,
  box smallint not null default 1 check (box between 1 and 5),
  due date not null,
  wrong_count integer not null default 1 check (wrong_count >= 1),
  last_wrong date,
  skill text,
  topic text,
  level text,
  updated_at timestamptz not null default now(),
  primary key (student_id, question_key)
);

create table public.flashcard_progress (
  student_id uuid not null references public.profiles(id) on delete cascade,
  concept_id text not null,
  strength smallint not null default 0 check (strength between 0 and 5),
  due date not null,
  seen integer not null default 0 check (seen >= 0),
  updated_at timestamptz not null default now(),
  primary key (student_id, concept_id)
);

create table public.exam_results (
  student_id uuid not null references public.profiles(id) on delete cascade,
  exam_key text not null,
  exam_date date not null,
  milestone integer,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  topics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (student_id, exam_key)
);

-- One-time invite codes created by students (valid 48 hours)
create table public.invites (
  code text primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null
);

-- A student-teacher link. `scopes` = what the student chose to share,
-- `summary` = only that shared information (written by the student's app).
create table public.links (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  scopes jsonb not null default '{"activity":true,"scores":true,"weak":false}',
  summary jsonb,
  created_at timestamptz not null default now(),
  unique (student_id, teacher_id),
  check (student_id <> teacher_id)
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.mistake_items enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.exam_results enable row level security;
alter table public.invites  enable row level security;
alter table public.links    enable row level security;

-- profiles: your own, plus the person on the other side of one of your links
create policy "own profile" on public.profiles for select using (id = auth.uid());
create policy "linked profiles" on public.profiles for select using (
  exists (select 1 from public.links l
          where (l.teacher_id = auth.uid() and l.student_id = profiles.id)
             or (l.student_id = auth.uid() and l.teacher_id = profiles.id)));
create policy "create own profile" on public.profiles for insert with check (id = auth.uid());
create policy "rename self" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- progress and invites: owner only
create policy "own progress" on public.progress for all using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "own mistake items" on public.mistake_items for all using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "own flashcard progress" on public.flashcard_progress for all using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "own exam results" on public.exam_results for all using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "own invites"  on public.invites  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

-- links: both sides can see; only the student can change what is shared; either side can remove
create policy "see own links" on public.links for select using (student_id = auth.uid() or teacher_id = auth.uid());
create policy "student edits link" on public.links for update using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "either side removes" on public.links for delete using (student_id = auth.uid() or teacher_id = auth.uid());

-- table privileges (RLS above still applies on top of these)
revoke all on public.profiles, public.progress, public.mistake_items, public.flashcard_progress, public.exam_results, public.invites, public.links from anon;
grant select, insert, update, delete on public.profiles, public.progress, public.mistake_items, public.flashcard_progress, public.exam_results, public.invites, public.links to authenticated;
revoke update on public.profiles from authenticated;
grant update (name) on public.profiles to authenticated;
grant update (leaderboard_opt_in, leaderboard_avatar) on public.profiles to authenticated;
revoke insert on public.links from authenticated;           -- links are only created by redeem_invite()
revoke update on public.links from authenticated;
grant update (scopes, summary) on public.links to authenticated;

-- A teacher enters the student's code: this creates the link.
create or replace function public.redeem_invite(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me public.profiles%rowtype;
  inv public.invites%rowtype;
  sname text;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null or me.role <> 'teacher' then
    raise exception 'Зөвхөн багшийн бүртгэлээр код оруулна';
  end if;
  select * into inv from public.invites where code = upper(trim(p_code)) and expires_at > now();
  if inv.code is null then
    raise exception 'Код буруу эсвэл хугацаа нь дууссан байна';
  end if;
  insert into public.links (student_id, teacher_id) values (inv.student_id, me.id)
    on conflict (student_id, teacher_id) do nothing;
  delete from public.invites where code = inv.code;
  select name into sname from public.profiles where id = inv.student_id;
  return jsonb_build_object('student_name', sname);
end $$;

revoke all on function public.redeem_invite(text) from public, anon;
grant execute on function public.redeem_invite(text) to authenticated;

-- A user can delete their own auth account; cascading foreign keys remove
-- the profile, progress, teacher links, invites and normalized reports.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Public leaderboard data is opt-in and intentionally limited to display name,
-- avatar and XP. Progress is the source of truth for the stored XP value.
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
