-- Dados de teste. Antes: crie os usuários em Authentication > Users
-- (admin@portaria.com.br = admin; porteiro@portaria.com.br = porteiro de teste, opcional).
with c as (insert into condominios (nome) values ('Condomínio Teste') returning id)
insert into perfis (id, condominio_id, nome, papel)
select au.id, c.id, v.nome, v.papel
from c, (values ('admin@portaria.com.br', 'Administrador', 'admin'), ('porteiro@portaria.com.br', 'Porteiro Teste', 'porteiro')) v(email, nome, papel)
join auth.users au on au.email = v.email;
