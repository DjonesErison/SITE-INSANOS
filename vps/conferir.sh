#!/bin/sh
# Confere se a VPS está pronta para o Insanos. Só consulta: não instala nem altera nada,
# e não mostra senhas nem o conteúdo das configurações dos outros sistemas.
PORTA="${1:-18700}"
ok()  { echo "  ok       $*"; }
ver() { echo "  ATENÇÃO  $*"; }

echo "Programas"
for p in docker git openssl python3 curl; do command -v $p >/dev/null 2>&1 && ok "$p" || ver "falta $p"; done
v=$(docker compose version --short 2>/dev/null | sed 's/^v//')
if [ -n "$v" ] && [ "$(printf '%s\n2.24.4\n' "$v" | sort -V | head -1)" = 2.24.4 ]; then ok "docker compose $v"
else ver "docker compose ${v:-não encontrado} (precisa da 2.24.4 ou mais nova)"; fi

echo "Espaço"
m=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
[ "$m" -ge 1024 ] && ok "$m MB de memória disponível" || ver "só $m MB de memória disponível (o ideal é 1024)"
d=$(df -Pm / | awk 'NR==2{print int($4/1024)}')
[ "$d" -ge 10 ] && ok "$d GB de disco livre" || ver "só $d GB de disco livre (o ideal é 10)"

echo "Conflitos"
n=$(docker ps -a --format '{{.Names}}' 2>/dev/null | grep -c '^insanos-')
[ "$n" = 0 ] && ok "nenhum contêiner insanos-*" || ver "já existem $n contêineres insanos-*"
if ! l=$(ss -ltn 2>/dev/null); then ver "não deu para conferir a porta $PORTA (falta o comando ss)"
elif echo "$l" | grep -q ":$PORTA "; then ver "a porta $PORTA está ocupada"
else ok "porta $PORTA livre"; fi
[ -e /opt/insanos ] && ver "a pasta /opt/insanos já existe" || ok "pasta /opt/insanos livre"

echo "Caddy"
if systemctl is-active --quiet caddy 2>/dev/null; then ok "roda como serviço do sistema"; else ver "não é o serviço caddy do sistema"; fi
pid=$(systemctl show -p MainPID --value caddy 2>/dev/null)
[ "${pid:-0}" != 0 ] && echo "  comando: $(ps -o args= -p "$pid")"
if command -v caddy >/dev/null 2>&1 && [ -f /etc/caddy/Caddyfile ]; then
	ok "$(caddy version | cut -d' ' -f1), com /etc/caddy/Caddyfile"
	t=$(mktemp -d)
	caddy adapt --config /etc/caddy/Caddyfile >"$t/arquivo" 2>/dev/null
	curl -fs --max-time 5 http://localhost:2019/config/ >"$t/uso" 2>/dev/null
	python3 - "$t/arquivo" "$t/uso" <<'P'
import json, sys
try:
    a, b = (json.load(open(f)) for f in sys.argv[1:])
except Exception:
    print("  ATENÇÃO  não deu para comparar o Caddyfile com o que está em uso")
else:
    print("  ok       o Caddyfile é o que está em uso" if a == b else
          "  ATENÇÃO  o que está em uso é diferente do Caddyfile: não recarregue o Caddy ainda")
P
	rm -rf "$t"
else
	ver "não achei o comando caddy ou o /etc/caddy/Caddyfile"
fi
