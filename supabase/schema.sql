-- Tezyoz: onlayn reyting jadvali
-- Supabase → SQL Editor → shu faylni to'liq qo'yib, "Run" tugmasini bosing.

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 2 and 20 and name !~ '[<>]'),
  wpm        int  not null check (wpm between 1 and 350),
  raw        int  not null check (raw between 0 and 500),
  acc        int  not null check (acc between 75 and 100),
  cons       int  not null check (cons between 0 and 100),
  mode       text not null check (mode in ('time', 'words')),
  n          int  not null check (
               (mode = 'time'  and n in (15, 30, 60, 120)) or
               (mode = 'words' and n in (10, 25, 50, 100))),
  lang       text not null check (lang in ('en', 'uz', 'uzc', 'ru')),
  punc       boolean not null default false,
  num        boolean not null default false
);

create index if not exists scores_board_idx
  on public.scores (mode, n, lang, punc, num, wpm desc);

alter table public.scores enable row level security;

-- Hamma reytingni o'qiy oladi
drop policy if exists "scores_select" on public.scores;
create policy "scores_select" on public.scores
  for select to anon, authenticated using (true);

-- Hamma natija qo'sha oladi, lekin sanani o'zgartira olmaydi.
-- Tahrirlash va o'chirish ruxsat etilmagan (faqat Supabase paneli orqali).
drop policy if exists "scores_insert" on public.scores;
create policy "scores_insert" on public.scores
  for insert to anon, authenticated
  with check (created_at between now() - interval '1 minute' and now() + interval '1 minute');

grant select, insert on public.scores to anon, authenticated;
