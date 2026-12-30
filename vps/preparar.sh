#!/bin/sh
# Prepara o Supabase do Insanos em /opt/insanos, separado dos outros sistemas da VPS.
# Baixa os arquivos, cria as senhas e escreve as configurações. Não liga nada e não mexe no Caddy.
#
# Uso: sh preparar.sh insanos.seudominio.com.br api-insanos.seudominio.com.br [porta]
set -eu
SITE="${1:?diga o endereço do site}"; API="${2:?diga o endereço da API}"; PORTA="${3:-18700}"
VERSAO=self-hosted/v0.8.7
BASE=/opt/insanos; DESTINO=$BASE/supabase
erro() { echo "ERRO: $*" >&2; exit 1; }

for x in "$SITE" "$API"; do
	case "$x" in *[!a-z0-9.-]*|'') erro "endereço inválido: $x (escreva sem https:// e sem barra)";; esac
done
case "$PORTA" in *[!0-9]*) erro "porta inválida: $PORTA";; esac
[ "$SITE" != "$API" ] || erro "o site e a API precisam de endereços diferentes"
[ -d $BASE/site-insanos/vps ] || erro "baixe antes o site em $BASE/site-insanos"
[ ! -e $DESTINO ] || erro "$DESTINO já existe; não vou mexer nele"
portas=$(ss -ltn) || erro "não consegui conferir as portas em uso"
echo "$portas" | grep -q ":$PORTA " && erro "a porta $PORTA está ocupada; escolha outra"
docker ps -a --format '{{.Names}}' | grep -q '^insanos-' && erro "já existem contêineres insanos-*"

echo "Baixando o Supabase ($VERSAO)..."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git clone -q --filter=blob:none --no-checkout --depth=1 --branch $VERSAO https://github.com/supabase/supabase "$tmp/s" 2>/dev/null \
	|| erro "não consegui baixar o Supabase"
git -C "$tmp/s" sparse-checkout set docker
git -C "$tmp/s" checkout -q
umask 077
cp -r "$tmp/s/docker" "$tmp/pronto"
cd "$tmp/pronto"
cp $BASE/site-insanos/vps/docker-compose.insanos.yml .
# O contêiner lê estes arquivos com outro usuário
chmod -R go+rX volumes

grep -v -E '^(COMPOSE_FILE|SUPABASE_PUBLIC_URL|API_EXTERNAL_URL|SITE_URL|PROXY_DOMAIN|API_GW_HTTP_PORT)=' .env.example > .env
cat >> .env <<FIM

# Insanos Adventure
COMPOSE_PROJECT_NAME=insanos
COMPOSE_FILE=docker-compose.yml:docker-compose.insanos.yml
SUPABASE_PUBLIC_URL=https://$API
API_EXTERNAL_URL=https://$API/auth/v1
SITE_URL=https://$SITE
API_GW_HTTP_PORT=$PORTA
INSANOS_DIR=$BASE/site-insanos
FIM

echo "Criando as senhas..."
sh utils/generate-keys.sh --update-env >/dev/null
sh utils/add-new-auth-keys.sh --update-env >/dev/null
rm -f .env.old .env.tmp
chave=$(grep '^SUPABASE_PUBLISHABLE_KEY=' .env | cut -d= -f2-)
case "$chave" in sb_publishable_*) ;; *) erro "a chave pública não foi criada";; esac
[ "$(docker compose config --format json | python3 -c 'import json,sys; print(json.load(sys.stdin)["name"])')" = insanos ] \
	|| erro "a configuração não ficou separada dos outros sistemas"

umask 022
mkdir -p $BASE/publico
echo "window.INSANOS_CONFIG = { url: 'https://$API', chave: '$chave' };" > $BASE/publico/config.js
sed -e 1d -e "s/SITE_DOMINIO/$SITE/g; s/API_DOMINIO/$API/g; s/API_PORTA/$PORTA/g" \
	$BASE/site-insanos/vps/insanos.caddy > $BASE/insanos.caddy
mv "$tmp/pronto" $DESTINO

echo "Pronto. Nada foi ligado ainda. Falta preencher o e-mail (SMTP) em $DESTINO/.env."
