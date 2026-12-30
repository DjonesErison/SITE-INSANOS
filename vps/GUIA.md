# Colocar o site e o Supabase na VPS

Este guia vale para uma VPS **sem outro programa usando as portas 80 e 443**. Se ela já tem painel ou outros sites (Coolify, EasyPanel, Nginx, n8n), pare aqui: as etapas 3 e 4 mudam.

## Antes de começar

- Ubuntu ou Debian, com pelo menos 4 GB de memória (8 GB é melhor), 2 processadores e 40 GB de disco.
- Dois endereços apontando para o IP da VPS (registro A no DNS), por exemplo `insanos.seudominio.com.br` para o site e `api.seudominio.com.br` para o Supabase.
- Portas 80 e 443 liberadas.
- Uma conta de envio de e-mail (SMTP). Sem ela o código de login não chega a ninguém.

Confira se as portas estão livres. Este comando não deve mostrar nada:

```sh
sudo ss -ltnp | grep -E ':(80|443) '
```

## 1. Baixar o site

```sh
sudo mkdir -p /opt/insanos && sudo chown $USER /opt/insanos
git clone https://github.com/DjonesErison/SITE-INSANOS /opt/insanos/site-insanos
```

## 2. Instalar o Supabase

O instalador oficial coloca o Docker, cria as senhas e pergunta os endereços:

```sh
cd /opt/insanos
curl -fsSL https://supabase.link/setup.sh -o setup.sh
less setup.sh        # leia antes de rodar
sh setup.sh
cd supabase-project
```

## 3. Configurar

Abra o `.env` com `nano .env` e ajuste. Troque os endereços pelos seus:

```
SUPABASE_PUBLIC_URL=https://api.seudominio.com.br
API_EXTERNAL_URL=https://api.seudominio.com.br/auth/v1
SITE_URL=https://insanos.seudominio.com.br
PROXY_DOMAIN=api.seudominio.com.br

SMTP_ADMIN_EMAIL=nao-responda@seudominio.com.br
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_SENDER_NAME=Insanos Adventure

SITE_DOMAIN=insanos.seudominio.com.br
INSANOS_DIR=/opt/insanos/site-insanos
```

As duas últimas linhas não existem no arquivo original, acrescente no fim. Confira também se `ENABLE_EMAIL_AUTOCONFIRM` está em `false`: é isso que obriga a confirmar o e-mail.

## 4. Ligar

```sh
cp ../site-insanos/vps/docker-compose.insanos.yml .
cp ../site-insanos/vps/insanos.caddy volumes/proxy/caddy/
echo 'import insanos.caddy' >> volumes/proxy/caddy/Caddyfile   # só uma vez
sh run.sh config add caddy
sh run.sh config add insanos
sh run.sh start
```

O certificado HTTPS é criado sozinho. Para conferir, este comando deve responder `401`:

```sh
curl -I https://api.seudominio.com.br/auth/v1/
```

O complemento `insanos` também fecha o banco de dados para a internet, que o Supabase deixa aberto por padrão.

## 5. Criar as tabelas

Abra `https://api.seudominio.com.br` e entre com o usuário e a senha do painel (`sh run.sh secrets` mostra os dois). No **SQL Editor**, cole e rode o conteúdo de `banco/001_cadastros.sql`.

## 6. Ligar o site ao banco

Edite `/opt/insanos/site-insanos/site/config.js` com o endereço do Supabase e a `SUPABASE_PUBLISHABLE_KEY` do `.env`:

```js
window.INSANOS_CONFIG = { url: 'https://api.seudominio.com.br', chave: 'sb_publishable_...' };
```

A chave pública pode aparecer no site. A `SUPABASE_SECRET_KEY` nunca.

Abra o site, faça seu cadastro e confirme o código que chega no e-mail.

## 7. Virar organizador

Depois de se cadastrar, troque o e-mail em `banco/002_organizador.sql` e rode no SQL Editor. Recarregue o site: o botão **Ver cadastros** aparece no rodapé.

## Dia a dia

Atualizar o site:

```sh
cd /opt/insanos/site-insanos && git pull
```

Cópia de segurança do banco. Guarde fora da VPS e nunca no GitHub, porque tem dados pessoais:

```sh
( umask 077; docker exec supabase-db pg_dump -U postgres -Fc -n public -n auth postgres > ~/insanos-$(date +%F).dump )
```
