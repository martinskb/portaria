-- Permite desativar porteiros (rodar uma vez)
alter table perfis add column if not exists ativo boolean not null default true;
grant update (ativo) on perfis to service_role;
