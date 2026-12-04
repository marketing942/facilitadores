-- Apresentações (Comercial): slides de produtos, por link público e/ou arquivo HTML para baixar.
-- O arquivo fica no próprio banco, em partes: a Vercel limita o corpo de cada envio a ~4,5 MB.
-- "arquivo_envio" aponta o envio que vale; a troca de arquivo só acontece quando todas as partes chegam.
-- RLS ligado e sem policies, como nas demais tabelas: só o servidor do sistema acessa.

create table if not exists apresentacoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  url text,
  arquivo_envio uuid,
  arquivo_nome text,
  arquivo_tamanho int,
  ativo boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists apresentacao_partes (
  apresentacao_id uuid not null references apresentacoes(id) on delete cascade,
  envio uuid not null,
  indice int not null,
  dados bytea not null,
  primary key (apresentacao_id, envio, indice)
);

alter table apresentacoes enable row level security;
alter table apresentacao_partes enable row level security;
