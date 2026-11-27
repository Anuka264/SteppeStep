-- SteppeStep normalized progress tables.
-- Run this once in Supabase SQL Editor (or with `supabase db push`).
-- The app keeps the private `progress.state` JSON backup as its source of truth;
-- these tables make mistakes, flashcards, and exam results easy to query.

create table if not exists public.mistake_items (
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

create table if not exists public.flashcard_progress (
  student_id uuid not null references public.profiles(id) on delete cascade,
  concept_id text not null,
  strength smallint not null default 0 check (strength between 0 and 5),
  due date not null,
  seen integer not null default 0 check (seen >= 0),
  updated_at timestamptz not null default now(),
  primary key (student_id, concept_id)
);

create table if not exists public.exam_results (
  student_id uuid not null references public.profiles(id) on delete cascade,
  exam_key text not null,
  exam_date date not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  topics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (student_id, exam_key)
);

alter table public.mistake_items enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.exam_results enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'mistake_items' and policyname = 'own mistake items') then
    create policy "own mistake items" on public.mistake_items for all using (student_id = auth.uid()) with check (student_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'flashcard_progress' and policyname = 'own flashcard progress') then
    create policy "own flashcard progress" on public.flashcard_progress for all using (student_id = auth.uid()) with check (student_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'exam_results' and policyname = 'own exam results') then
    create policy "own exam results" on public.exam_results for all using (student_id = auth.uid()) with check (student_id = auth.uid());
  end if;
end $$;

revoke all on public.mistake_items, public.flashcard_progress, public.exam_results from anon;
grant select, insert, update, delete on public.mistake_items, public.flashcard_progress, public.exam_results to authenticated;
