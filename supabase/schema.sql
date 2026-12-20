-- Rode no SQL Editor do Supabase.
create table if not exists musicas (
  id text primary key,
  title text not null,
  part text not null,
  kind text not null default 'letra' check (kind in ('letra','resposta','oracao')),
  fixed boolean not null default false,
  slides jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table musicas enable row level security;
create policy "ler: todos" on musicas for select using (true);
create policy "gravar: logados" on musicas for insert to authenticated with check (true);
create policy "editar: logados" on musicas for update to authenticated using (true);
create policy "apagar: logados" on musicas for delete to authenticated using (true);
