-- Endurece encomendas (rodar uma vez em bancos já criados; confira antes que nenhuma linha viole os checks)
alter table encomendas add constraint foto_path_ok check (foto_path = condominio_id::text || '/' || id::text || '.jpg');
alter table encomendas add constraint destinatario_len check (length(destinatario) <= 120);
alter table encomendas add constraint observacao_len check (observacao is null or length(observacao) <= 500);
revoke insert on encomendas from authenticated;
grant insert (id, condominio_id, apartamento, destinatario, transportadora, observacao, foto_path) on encomendas to authenticated;
