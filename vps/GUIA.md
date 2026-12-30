# Colocar o site e o Supabase na VPS

Este guia vale para uma VPS que **já tem outros sistemas**, com o Caddy instalado direto no Ubuntu e atendendo as portas 80 e 443. O Insanos ganha um Supabase só dele, com nomes, rede, dados e porta próprios, e entra na internet pelo Caddy que já existe.

> Não use o instalador padrão do Supabase nesta VPS. Ele dá aos contêineres os mesmos nomes de qualquer outro Supabase e pode trocar ou parar o que já está rodando.

## Antes de começar

- Faça um snapshot da VPS, para poder voltar atrás.
- Tenha dois endereços apontando para o IP da VPS (registro A no DNS), por exemplo `insanos.seudominio.com.br` para o site e `api-insanos.seudominio.com.br` para o banco.
- Tenha uma conta de envio de e-mail (SMTP). Sem ela o código de login não chega a ninguém.
- Deixe 1 GB de memória livre. Nos testes o Insanos usou de 180 a 250 MB, e o painel, quando ligado, mais uns 400 MB.

Rode os comandos como `root`.

## 1. Conferir a VPS e baixar o site

```sh
curl -fsSL https://raw.githubusercontent.com/DjonesErison/SITE-INSANOS/main/vps/conferir.sh -o /tmp/conferir.sh
sh /tmp/conferir.sh
```

Ele só consulta, não altera nada. Todas as linhas devem começar com `ok`. Se aparecer `ATENÇÃO`, resolva antes de seguir. O aviso mais importante é o de que o Caddy em uso é diferente do Caddyfile: nesse caso a etapa 5 poderia tirar outros sites do ar.

```sh
mkdir -p /opt/insanos
git clone https://github.com/DjonesErison/SITE-INSANOS /opt/insanos/site-insanos
```

## 2. Preparar

Troque os endereços pelos seus:

```sh
sh /opt/insanos/site-insanos/vps/preparar.sh insanos.seudominio.com.br api-insanos.seudominio.com.br
```

Isso baixa o Supabase, cria as senhas e escreve as configurações em `/opt/insanos`. Nada é ligado ainda. A porta interna é a 18700; se ela estiver ocupada, escreva outra no fim do comando.

Depois abra `nano /opt/insanos/supabase/.env` e preencha o e-mail:

```
SMTP_ADMIN_EMAIL=nao-responda@seudominio.com.br
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_SENDER_NAME=Insanos Adventure
```

## 3. Ligar o banco

```sh
cd /opt/insanos/supabase
docker compose up -d --wait
docker compose ps
```

Só devem aparecer contêineres `insanos-*`.

## 4. Criar as tabelas

```sh
docker exec -i insanos-db psql -U postgres -v ON_ERROR_STOP=1 < /opt/insanos/site-insanos/banco/001_cadastros.sql
```

A última linha deve ser `COMMIT`.

## 5. Publicar pelo Caddy

```sh
sh /opt/insanos/site-insanos/vps/publicar.sh
```

O comando confere se os endereços já existem no DNS, guarda uma cópia do Caddyfile e recarrega o Caddy, sem derrubar os outros sites. Se o Caddy recusar a mudança, ele volta tudo como estava. O certificado HTTPS é criado sozinho. Para conferir, este comando deve responder `401`:

```sh
curl -sI https://api-insanos.seudominio.com.br/auth/v1/ | head -1
```

Confira também se os seus outros sites continuam abrindo.

## 6. Virar organizador

Abra o site, faça seu cadastro e confirme o código que chega no e-mail. Depois rode com o seu e-mail no lugar do exemplo:

```sh
sed "s/troque@pelo-seu-email.com.br/voce@exemplo.com/" /opt/insanos/site-insanos/banco/002_organizador.sql | docker exec -i insanos-db psql -U postgres
```

Deve aparecer `INSERT 0 1`. Recarregue o site: o botão **Ver cadastros** aparece no rodapé.

## Dia a dia

Atualizar o site:

```sh
git -C /opt/insanos/site-insanos pull
```

Trocar de domínio. Crie antes os dois registros A do endereço novo:

```sh
sh /opt/insanos/site-insanos/vps/trocar-endereco.sh insanos.novodominio.com.br api-insanos.novodominio.com.br
```

Os cadastros e favoritos continuam no banco. Cada pessoa só precisa entrar de novo, porque o navegador guarda o login por endereço. Se o e-mail de envio também mudar, ajuste as linhas `SMTP_` do `.env` antes. O endereço antigo deixa de funcionar.

Abrir o painel do Supabase, quando precisar. Ele não fica na internet. Ligue na VPS:

```sh
cd /opt/insanos/supabase
docker compose --profile painel up -d
grep ^DASHBOARD_ .env        # usuário e senha do painel
```

No seu computador, rode `ssh -L 18700:127.0.0.1:18700 root@IP-DA-VPS` e abra `http://localhost:18700`. Desligue depois de usar:

```sh
docker compose --profile painel stop studio meta
```

Cópia de segurança do banco. Guarde fora da VPS e nunca no GitHub, porque tem dados pessoais:

```sh
( umask 077; docker exec insanos-db pg_dump -U postgres -Fc -n public -n auth postgres > ~/insanos-$(date +%F).dump )
```

Desligar só o Insanos, sem apagar os dados:

```sh
cd /opt/insanos/supabase && docker compose --profile painel down
```
