-- Limpeza automática: apaga encomendas retiradas há mais de 30 dias (foto + registro).
-- Pendentes nunca são apagadas. Rodar DEPOIS do schema.sql.
-- Antes, guarde no Vault (SQL Editor): 
--   select vault.create_secret('https://SEU-PROJETO.supabase.co', 'project_url');
--   select vault.create_secret('SUA_CHAVE_SECRETA_OU_SERVICE_ROLE', 'service_key');
create extension if not exists pg_cron;
create extension if not exists pg_net;

create function limpar_encomendas() returns void
language plpgsql security definer set search_path = public as $$
declare
  r record;
  url text := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url');
  chave text := (select decrypted_secret from vault.decrypted_secrets where name = 'service_key');
  h jsonb := jsonb_build_object('apikey', chave);
begin
  if chave like 'eyJ%' then h := h || jsonb_build_object('Authorization', 'Bearer ' || chave); end if;
  -- Fase 1: pede a remoção da foto pela API do Storage (apagar por SQL deixaria o arquivo órfão).
  -- É repetida todo dia, então uma falha de rede é refeita no dia seguinte.
  for r in select foto_path from encomendas where retirado_em < now() - interval '30 days' limit 500 loop
    perform net.http_delete(url => url || '/storage/v1/object/encomendas/' || r.foto_path, headers => h);
  end loop;
  -- Fase 2: o registro só some 2 dias depois, dando margem para a fase 1 ter funcionado.
  delete from encomendas where retirado_em < now() - interval '32 days';
end $$;
revoke all on function limpar_encomendas from public, anon, authenticated;

select cron.schedule('limpar-encomendas', '0 6 * * *', 'select limpar_encomendas()');
