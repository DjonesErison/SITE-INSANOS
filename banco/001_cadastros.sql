-- Banco do site Insanos Adventure (Supabase na VPS).
-- Rode este arquivo uma vez no SQL Editor do Studio. Pode rodar de novo sem perder dados.
-- Cada pessoa só enxerga o próprio cadastro. Quem está em "organizadores" enxerga todos.
begin;

create table if not exists public.cadastros (
  id          uuid primary key references auth.users (id) on delete cascade,
  nome        text not null check (char_length(nome) between 3 and 90),
  telefone    text not null check (telefone ~ '^[0-9]{10,11}$'),
  email       text not null,
  nascimento  date not null check (nascimento >= date '1920-01-01'),
  responsavel text check (char_length(responsavel) <= 90),
  distancias  text[] not null check (cardinality(distancias) between 1 and 4
                and distancias <@ array['ate12', '13a24', '25a42', 'ultra']),
  camisa      text not null check (camisa in ('PP', 'P', 'M', 'G', 'GG', 'XGG')),
  avisos      boolean not null default false,
  autorizou   boolean not null check (autorizou),
  criado_em   timestamptz not null default now(),
  alterado_em timestamptz not null default now()
);

create table if not exists public.favoritos (
  pessoa    uuid not null default auth.uid() references public.cadastros (id) on delete cascade,
  prova     text not null check (prova ~ '^[a-z0-9]{3,60}$'),
  criado_em timestamptz not null default now(),
  primary key (pessoa, prova)
);

create table if not exists public.organizadores (
  id uuid primary key references auth.users (id) on delete cascade
);

-- E-mail e datas vêm do servidor, nunca do que o navegador mandou.
create or replace function public.preparar_cadastro() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select u.email into new.email from auth.users u where u.id = new.id;
  new.alterado_em := now();
  if tg_op = 'INSERT' then new.criado_em := now(); else new.criado_em := old.criado_em; end if;
  if new.nascimento > current_date then
    raise exception 'Data de nascimento no futuro' using errcode = '22023';
  end if;
  if new.nascimento > current_date - interval '18 years' then
    if coalesce(char_length(trim(new.responsavel)), 0) < 3 then
      raise exception 'Informe o responsável' using errcode = '22023';
    end if;
  else
    new.responsavel := null;
  end if;
  return new;
end $$;

drop trigger if exists preparar_cadastro on public.cadastros;
create trigger preparar_cadastro before insert or update on public.cadastros
  for each row execute function public.preparar_cadastro();

-- No máximo 400 favoritos por pessoa.
create or replace function public.limitar_favoritos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.favoritos f where f.pessoa = new.pessoa) >= 400 then
    raise exception 'Limite de favoritos' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists limitar_favoritos on public.favoritos;
create trigger limitar_favoritos before insert on public.favoritos
  for each row execute function public.limitar_favoritos();

create or replace function public.sou_organizador() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.organizadores o where o.id = (select auth.uid()))
$$;

-- Apaga a conta de quem chamou. Cadastro e favoritos vão junto.
create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Entre na conta primeiro' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

alter table public.cadastros     enable row level security;
alter table public.favoritos     enable row level security;
alter table public.organizadores enable row level security;

drop policy if exists "ver cadastro" on public.cadastros;
drop policy if exists "criar cadastro" on public.cadastros;
drop policy if exists "mudar cadastro" on public.cadastros;
create policy "ver cadastro" on public.cadastros for select to authenticated
  using (id = (select auth.uid()) or (select public.sou_organizador()));
create policy "criar cadastro" on public.cadastros for insert to authenticated
  with check (id = (select auth.uid()));
create policy "mudar cadastro" on public.cadastros for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "ver favoritos" on public.favoritos;
drop policy if exists "criar favorito" on public.favoritos;
drop policy if exists "tirar favorito" on public.favoritos;
create policy "ver favoritos" on public.favoritos for select to authenticated
  using (pessoa = (select auth.uid()) or (select public.sou_organizador()));
create policy "criar favorito" on public.favoritos for insert to authenticated
  with check (pessoa = (select auth.uid()));
create policy "tirar favorito" on public.favoritos for delete to authenticated
  using (pessoa = (select auth.uid()));

-- "organizadores" não tem política: pela internet ninguém lê nem muda. Só pelo SQL Editor.
revoke all on public.cadastros, public.favoritos, public.organizadores from anon, authenticated;
grant select, insert, update on public.cadastros to authenticated;
grant select, insert, delete on public.favoritos to authenticated;

revoke all on function public.preparar_cadastro(), public.limitar_favoritos(),
  public.sou_organizador(), public.apagar_minha_conta() from public, anon, authenticated;
grant execute on function public.sou_organizador(), public.apagar_minha_conta() to authenticated;

commit;
