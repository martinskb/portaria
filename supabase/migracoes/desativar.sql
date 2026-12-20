-- Desativar, reativar e apagar porteiros (rodar uma vez)
alter table perfis add column if not exists ativo boolean not null default true;
alter table perfis add column if not exists desativado_em timestamptz;
grant update (ativo, desativado_em) on perfis to service_role;
-- Apagar um porteiro não pode apagar as encomendas: o nome dele some, o registro fica.
alter table encomendas alter column recebido_por drop not null;
alter table encomendas drop constraint if exists encomendas_recebido_por_fkey, drop constraint if exists encomendas_baixa_por_fkey;
alter table encomendas add constraint encomendas_recebido_por_fkey foreign key (recebido_por) references perfis(id) on delete set null;
alter table encomendas add constraint encomendas_baixa_por_fkey foreign key (baixa_por) references perfis(id) on delete set null;
-- Porteiro desativado há mais de 30 dias é apagado sozinho, todo dia às 06:10.
create or replace function limpar_desativados() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id in (select id from perfis where ativo = false and papel = 'porteiro' and desativado_em < now() - interval '30 days')
$$;
revoke all on function limpar_desativados from public, anon, authenticated;
create extension if not exists pg_cron;
select cron.schedule('limpar-desativados', '10 6 * * *', 'select limpar_desativados()');
