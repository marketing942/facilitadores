-- Links de divulgação do Marketing (aba /social-media). Só estrutura: os links são cadastrados no painel.
create table if not exists links_social (
  id uuid primary key default gen_random_uuid(),
  marca text not null,
  categoria text not null,
  url text not null,
  ativo boolean not null default true,
  position int not null default 0
);
alter table links_social enable row level security;
