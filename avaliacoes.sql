-- Avaliações do site Cineplay — colar UMA VEZ no Supabase:
-- supabase.com > seu projeto > SQL Editor > New query > colar tudo > Run
create table if not exists public.cineplay_avaliacoes (
  id bigint generated always as identity primary key,
  nome text check (nome is null or char_length(nome) <= 40),
  estrelas int not null check (estrelas between 1 and 5),
  comentario text not null check (char_length(comentario) between 3 and 500),
  aprovado boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.cineplay_avaliacoes enable row level security;
grant select, insert on public.cineplay_avaliacoes to anon;
grant select, insert, update, delete on public.cineplay_avaliacoes to authenticated;
drop policy if exists "avaliacoes leitura publica" on public.cineplay_avaliacoes;
create policy "avaliacoes leitura publica" on public.cineplay_avaliacoes
  for select to anon using (aprovado = true);
drop policy if exists "avaliacoes envio publico" on public.cineplay_avaliacoes;
create policy "avaliacoes envio publico" on public.cineplay_avaliacoes
  for insert to anon with check (estrelas between 1 and 5 and char_length(comentario) between 3 and 500);
drop policy if exists "avaliacoes moderacao" on public.cineplay_avaliacoes;
create policy "avaliacoes moderacao" on public.cineplay_avaliacoes
  for all to authenticated using (true) with check (true);
-- Para esconder uma avaliação abusiva: Table Editor > cineplay_avaliacoes > aprovado = false
