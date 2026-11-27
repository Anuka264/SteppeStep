-- Record the active-day milestone that unlocked each weekly exam.
alter table public.exam_results
  add column if not exists milestone integer;
