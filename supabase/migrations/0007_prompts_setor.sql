-- Galeria de Prompts passa a ser de todos os setores. Os prompts já cadastrados são do Comercial.
alter table prompts add column if not exists setor text not null default 'Comercial';
