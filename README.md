# SITE-INSANOS

Site de provas da equipe Insanos Adventure, de Petrolina (PE): trail run e ultra trail no Brasil em 2027, com cadastro, login e favoritos.

| Pasta | O que tem |
|---|---|
| `site/` | O site pronto, em arquivos estáticos |
| `banco/` | Tabelas e regras de acesso do Supabase |
| `vps/` | [Passo a passo da VPS](vps/GUIA.md), modelo de e-mail e configuração do servidor |
| `ferramentas/` | A lista de provas e o programa que monta o site |

Com `site/config.js` vazio, o site abre como demonstração e nada sai do navegador. Na VPS, o `vps/preparar.sh` cria outro `config.js` fora da pasta do Git, com o endereço e a chave pública do banco, e é esse que o site usa.

## Atualizar as provas

1. Edite `ferramentas/provas.txt`. Cada linha é uma prova, com 9 campos separados por `|`:
   dia e mês, nome, cidade, UF, distâncias, situação, valores, link e observação.
2. Rode `python3 ferramentas/montar.py`.
3. Envie a mudança para o GitHub e rode `git pull` na VPS.

Não edite `index.html`, `estilo.css`, `app.js` e `provas.js` dentro de `site/`: eles são gerados. A aparência e o código ficam em `ferramentas/modelo.html`.

**Situação:** `a` disponível na página da prova, `l` aberta segundo calendário, `c` confirmar no site, `e` esgotada, `x` encerrada, `k` cancelada. O prazo vem junto, como em `a10/01`.

**Valores:** `8=185;18=199;21=E` (o `E` marca distância esgotada). `g70` quer dizer "a partir de R$ 70, segundo o GoTrilha", e `v80` o mesmo para o VamuCorrer.

O nome da prova identifica os favoritos. Se mudar o nome, quem favoritou perde a marcação. Data, cidade e valores podem mudar sem problema.

## Dados pessoais

- O repositório é público. Nunca envie para cá o `.env` da VPS, senhas, a `SUPABASE_SECRET_KEY` ou listas de cadastros.
- Cada pessoa só vê o próprio cadastro. Só quem está na tabela `organizadores` vê todos.
- A pessoa pode apagar a própria conta pelo site, e os dados saem do banco. Cópias de segurança antigas precisam ser descartadas à parte.
- O login é por código no e-mail, sem senha.
- A lista de provas é pública. O cadastro na entrada organiza o acesso, mas não esconde a lista de quem souber procurar.

## Fontes

Provas levantadas em 29/12/2026 em páginas oficiais de inscrição, Trail Running Brasil, Somos Trail, Brasil Que Corre, GoTrilha e VamuCorrer. Mapa dos estados: click_that_hood. Cidades: municipios-brasileiros.
