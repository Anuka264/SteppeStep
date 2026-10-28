-- SteppeStep: accounts, consent-based teacher link.
-- Paste this whole file into Supabase > SQL Editor > Run.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','teacher')),
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

-- Full private backup of a student's progress. Only the student can read it.
create table public.progress (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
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
create policy "own invites"  on public.invites  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

-- links: both sides can see; only the student can change what is shared; either side can remove
create policy "see own links" on public.links for select using (student_id = auth.uid() or teacher_id = auth.uid());
create policy "student edits link" on public.links for update using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "either side removes" on public.links for delete using (student_id = auth.uid() or teacher_id = auth.uid());

-- table privileges (RLS above still applies on top of these)
revoke all on public.profiles, public.progress, public.invites, public.links from anon;
grant select, insert, update, delete on public.profiles, public.progress, public.invites, public.links to authenticated;
revoke update on public.profiles from authenticated;
grant update (name) on public.profiles to authenticated;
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
