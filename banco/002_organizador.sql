-- Dá acesso à lista de cadastros. Primeiro a pessoa se cadastra no site,
-- depois rode com o e-mail dela, como mostra vps/GUIA.md.
insert into public.organizadores (id)
select id from auth.users where email = 'troque@pelo-seu-email.com.br'
on conflict do nothing
returning id;  -- se não aparecer nenhuma linha, o e-mail não tem cadastro ou já é organizador
