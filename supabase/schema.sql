-- Rodar inteiro no SQL Editor do Supabase.
create table condominios (
  id uuid primary key default gen_random_uuid(),
  nome text not null
);

create table perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  condominio_id uuid not null references condominios(id),
  nome text not null,
  papel text not null default 'porteiro' check (papel in ('admin','porteiro')),
  ativo boolean not null default true,
  desativado_em timestamptz
);

create table encomendas (
  id uuid primary key default gen_random_uuid(),
  condominio_id uuid not null references condominios(id),
  apartamento text not null check (apartamento ~ '^[A-Z]-[0-9]{1,4}$'), -- digitado pelo porteiro, ex.: A-101
  destinatario text not null check (length(destinatario) <= 120),
  transportadora text,
  observacao text check (length(observacao) <= 500),
  foto_path text not null,
  recebido_por uuid not null default auth.uid() references perfis(id),
  recebido_em timestamptz not null default now(),
  retirado_por_nome text,
  retirado_apartamento text check (retirado_apartamento ~ '^[A-Z]-[0-9]{1,4}$'),
  retirado_em timestamptz,
  baixa_por uuid references perfis(id)
);
create index on encomendas (condominio_id, retirado_em, recebido_em desc);

create function meu_condominio() returns uuid
language sql stable security definer set search_path = public as
$$ select condominio_id from perfis where id = auth.uid() $$;

create function eh_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select papel = 'admin' from perfis where id = auth.uid()), false) $$;

-- Projetos novos do Supabase não liberam tabelas novas sozinhos; o RLS abaixo é quem restringe.
grant select on condominios, perfis to authenticated;
grant select, update, delete on encomendas to authenticated;
grant insert (id, condominio_id, apartamento, destinatario, transportadora, observacao, foto_path) on encomendas to authenticated; -- datas e quem recebeu são automáticos
grant select, insert on perfis to service_role;
grant update (ativo, desativado_em, nome) on perfis to service_role; -- a função criar-usuario grava o perfil do porteiro

alter table condominios enable row level security;
alter table perfis      enable row level security;
alter table encomendas  enable row level security;

create policy "le" on condominios for select to authenticated using (id = meu_condominio());
create policy "le" on perfis      for select to authenticated using (condominio_id = meu_condominio());
create policy "le" on encomendas  for select to authenticated using (condominio_id = meu_condominio());
-- Porteiro só registra como ele mesmo, sem preencher campos de baixa.
create policy "registra" on encomendas for insert to authenticated
  with check (condominio_id = meu_condominio() and recebido_por = auth.uid()
              and retirado_em is null);
-- Porteiro não tem policy de update/delete: a única forma de mudar é dar_baixa().
-- Admin tem acesso total dentro do próprio condomínio.
create policy "admin" on encomendas for all to authenticated
  using (eh_admin() and condominio_id = meu_condominio()) with check (eh_admin() and condominio_id = meu_condominio());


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

-- Storage: bucket privado, caminho {condominio_id}/{encomenda_id}.jpg, sem update/delete.
-- Só JPEG de até 3 MB: o app já comprime para ~300 KB; o limite barra upload de outros arquivos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('encomendas', 'encomendas', false, 3145728, array['image/jpeg']);
create policy "foto le" on storage.objects for select to authenticated
  using (bucket_id = 'encomendas' and (storage.foldername(name))[1] = meu_condominio()::text);
create policy "foto envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'encomendas' and (storage.foldername(name))[1] = meu_condominio()::text);
create policy "foto admin apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'encomendas' and eh_admin() and (storage.foldername(name))[1] = meu_condominio()::text);
-- Foto de perfil: bucket privado "avatares", um arquivo por pessoa ({id}.jpg). Pode rodar mais de uma vez.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', false, 512000, array['image/jpeg'])
on conflict (id) do update set file_size_limit = 512000, allowed_mime_types = array['image/jpeg'];
drop policy if exists "avatar le" on storage.objects;
drop policy if exists "avatar envia" on storage.objects;
drop policy if exists "avatar troca" on storage.objects;
drop policy if exists "avatar apaga" on storage.objects;
create policy "avatar le" on storage.objects for select to authenticated using (bucket_id = 'avatares');
create policy "avatar envia" on storage.objects for insert to authenticated with check (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
create policy "avatar troca" on storage.objects for update to authenticated using (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg') with check (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
create policy "avatar apaga" on storage.objects for delete to authenticated using (bucket_id = 'avatares' and name = auth.uid()::text || '.jpg');
