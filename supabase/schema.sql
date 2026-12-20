-- Rode no SQL Editor do Supabase.
create table if not exists musicas (
  id text primary key,
  title text not null,
  part text not null,
  kind text not null default 'letra' check (kind in ('letra','resposta','oracao')),
  fixed boolean not null default false,
  euc boolean not null default false,      -- oração eucarística (escolhida na parte própria)
  fim boolean not null default false,      -- doxologia e Pai-Nosso
  padrao boolean not null default false,   -- já vem na missa padrão
  rascunho boolean not null default false, -- título provisório, precisa revisar
  slides jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table musicas enable row level security;
create policy "ler: todos" on musicas for select using (true);
create policy "gravar: logados" on musicas for insert to authenticated with check (true);
create policy "editar: logados" on musicas for update to authenticated using (true);
create policy "apagar: logados" on musicas for delete to authenticated using (true);

-- Banco que já existia antes destas colunas:
alter table musicas add column if not exists euc boolean not null default false;
alter table musicas add column if not exists fim boolean not null default false;
alter table musicas add column if not exists padrao boolean not null default false;
alter table musicas add column if not exists rascunho boolean not null default false;
