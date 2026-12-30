#!/bin/sh
# Publica o Insanos pelo Caddy que já existe na VPS.
# Guarda uma cópia do que havia e, se o Caddy recusar a mudança, volta tudo como estava.
#
# Uso: sh publicar.sh
set -eu
BASE=/opt/insanos; CF=/etc/caddy/Caddyfile; NOVO=/etc/caddy/insanos.caddy
LINHA="import $NOVO"
erro() { echo "ERRO: $*" >&2; exit 1; }
adaptar() { caddy adapt --config $CF 2>/dev/null; }

[ -f $BASE/insanos.caddy ] || erro "rode antes o preparar.sh"
[ -f $CF ] || erro "não achei $CF"
# As linhas que abrem cada bloco, sem recuo, trazem os endereços
enderecos=$(sed -n 's/^\([a-z0-9.-]*\) {$/\1/p' $BASE/insanos.caddy)
[ "$(echo "$enderecos" | wc -l)" = 2 ] || erro "não achei os dois endereços em $BASE/insanos.caddy"
for e in $enderecos; do
	getent hosts "$e" >/dev/null || erro "o endereço $e ainda não existe no DNS; crie o registro A e espere alguns minutos"
done

copia=$BASE/copias/$(date +%Y%m%d-%H%M%S)-$$
( umask 077; mkdir -p "$copia" )
cp -p $CF "$copia/"
[ ! -f $NOVO ] || cp -p $NOVO "$copia/"
voltar() {
	cat "$copia/Caddyfile" > $CF
	if [ -f "$copia/insanos.caddy" ]; then cp -p "$copia/insanos.caddy" $NOVO; else rm -f $NOVO; fi
}

install -m 644 $BASE/insanos.caddy $NOVO
# Se o Caddyfile já inclui a pasta toda, não precisa de outra linha
primeiro=$(echo "$enderecos" | head -1)
if ! grep -qxF "$LINHA" $CF && ! adaptar | grep -qF "\"$primeiro\""; then
	printf '\n%s\n' "$LINHA" >> $CF
fi
if ! adaptar | grep -qF "\"$primeiro\"" || ! systemctl reload caddy; then
	voltar
	erro "o Caddy não aceitou a mudança. Voltei tudo como estava, e os outros sites seguem no ar"
fi
echo "Publicado em https://$primeiro"
echo "Cópia do que havia antes: $copia"
