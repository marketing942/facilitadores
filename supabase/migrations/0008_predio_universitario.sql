-- O prédio novo é o do bairro Universitário (antes anotado como Luiz Gonzaga) e ganha endereço nos Dados da empresa.
update wifi_redes set predio = 'Universitário' where predio = 'Luiz Gonzaga';

insert into settings (key, value)
values ('endereco_universitario', '{"logradouro":"PE-095, 562","bairro":"Universitário","cidade":"Caruaru","uf":"PE","cep":"","mapa":"https://maps.app.goo.gl/nT5Lh1HMvKqa2w9t8"}')
on conflict (key) do nothing;
