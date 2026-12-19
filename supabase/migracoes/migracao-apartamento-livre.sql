-- Para o banco que JÁ rodou o schema antigo: apartamento passa a ser texto digitado (ex.: A-101).
-- Mantém as encomendas existentes (copia o rótulo antigo) e apaga a tabela unidades.
-- A policy antiga usa unidade_id, então sai antes de apagar a coluna.
drop policy "registra" on encomendas;
alter table encomendas add column apartamento text, add column retirado_apartamento text;
update encomendas e set
  apartamento = (select rotulo from unidades where id = e.unidade_id),
  retirado_apartamento = (select rotulo from unidades where id = e.retirado_unidade_id);
alter table encomendas drop column unidade_id, drop column retirado_unidade_id;
drop table unidades cascade;
alter table encomendas
  alter column apartamento set not null,
  add check (apartamento ~ '^[A-Z]-[0-9]{1,4}$'),
  add check (retirado_apartamento ~ '^[A-Z]-[0-9]{1,4}$');

create policy "registra" on encomendas for insert to authenticated
  with check (condominio_id = meu_condominio() and recebido_por = auth.uid() and retirado_em is null);

drop function dar_baixa(uuid, text, uuid);
create function dar_baixa(p_id uuid, p_nome text, p_apartamento text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_nome), '') = '' then raise exception 'Informe quem retirou'; end if;
  if p_apartamento !~ '^[A-Z]-[0-9]{1,4}$' then raise exception 'Apartamento inválido'; end if;
  update encomendas
     set retirado_por_nome = trim(p_nome), retirado_apartamento = p_apartamento,
         retirado_em = now(), baixa_por = auth.uid()
   where id = p_id and condominio_id = meu_condominio() and retirado_em is null;
  if not found then raise exception 'Encomenda não encontrada ou já retirada'; end if;
end $$;
revoke all on function dar_baixa from public, anon;
grant execute on function dar_baixa to authenticated;
