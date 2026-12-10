-- Wi-Fi separado por prédio. As redes da equipe já cadastradas ficam no Getúlio Vargas.
-- Só estrutura: nomes e senhas são cadastrados no painel /admin/wifi (nunca no repositório).
alter table wifi_redes add column if not exists predio text not null default 'Getúlio Vargas';
