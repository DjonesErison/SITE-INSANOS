#!/bin/sh
# Troca os endereços do Insanos, por exemplo quando o domínio próprio ficar pronto.
# Os cadastros e favoritos continuam no banco; cada pessoa só precisa entrar de novo.
#
# Uso: sh trocar-endereco.sh insanos.novodominio.com.br api-insanos.novodominio.com.br
set -eu
SITE="${1:?diga o endereço novo do site}"; API="${2:?diga o endereço novo da API}"
BASE=/opt/insanos; ENV=$BASE/supabase/.env
erro() { echo "ERRO: $*" >&2; exit 1; }

for x in "$SITE" "$API"; do
	case "$x" in *[!a-z0-9.-]*|'') erro "endereço inválido: $x (escreva sem https:// e sem barra)";; esac
	getent hosts "$x" >/dev/null || erro "o endereço $x ainda não existe no DNS; crie o registro A e espere alguns minutos"
done
[ "$SITE" != "$API" ] || erro "o site e a API precisam de endereços diferentes"
[ -f $ENV ] || erro "não achei $ENV"
ler() { grep "^$1=" $ENV | tail -1 | cut -d= -f2-; }
PORTA=$(ler API_GW_HTTP_PORT); chave=$(ler SUPABASE_PUBLISHABLE_KEY)
case "$chave" in sb_publishable_*) ;; *) erro "não achei a chave pública em $ENV";; esac

sed -i -e "s|^SUPABASE_PUBLIC_URL=.*|SUPABASE_PUBLIC_URL=https://$API|" \
	-e "s|^API_EXTERNAL_URL=.*|API_EXTERNAL_URL=https://$API/auth/v1|" \
	-e "s|^SITE_URL=.*|SITE_URL=https://$SITE|" $ENV
echo "window.INSANOS_CONFIG = { url: 'https://$API', chave: '$chave' };" > $BASE/publico/config.js
sed -e 1d -e "s/SITE_DOMINIO/$SITE/g; s/API_DOMINIO/$API/g; s/API_PORTA/$PORTA/g" \
	$BASE/site-insanos/vps/insanos.caddy > $BASE/insanos.caddy

( cd $BASE/supabase && docker compose up -d --wait )
sh $BASE/site-insanos/vps/publicar.sh
