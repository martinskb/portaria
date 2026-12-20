-- Endurece encomendas. Pode rodar mais de uma vez.
alter table encomendas drop constraint if exists foto_path_ok, drop constraint if exists destinatario_len, drop constraint if exists observacao_len;
alter table encomendas add constraint foto_path_ok check (foto_path = condominio_id::text || '/' || id::text || '.jpg');
alter table encomendas add constraint destinatario_len check (length(destinatario) <= 120);
alter table encomendas add constraint observacao_len check (observacao is null or length(observacao) <= 500);
revoke insert on encomendas from authenticated;
grant insert (id, condominio_id, apartamento, destinatario, transportadora, observacao, foto_path) on encomendas to authenticated;
