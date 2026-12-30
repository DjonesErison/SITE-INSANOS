"""Monta o site a partir de provas.txt e modelo.html.

Uso, dentro da pasta ferramentas:  python3 montar.py
Grava em ../site. Não mexe no config.js. Não precisa instalar nada.
"""
import base64, csv, datetime, json, os, random, re, sys, unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))
ler = lambda n: open(os.path.join(AQUI, n), encoding='utf-8').read()
slug = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
numero = re.compile(r'^[\d.]+$')
ANO = 2027
VEM_DE = {'g': 'GoTrilha', 'v': 'VamuCorrer'}


def data(ddmm, ano=ANO):
    return datetime.date(ano, int(ddmm[-2:]), int(ddmm[:2])).isoformat()


def provas():
    cid = {(slug(r['cidade']), r['uf']): [round(float(r['lat']), 3), round(float(r['lon']), 3)]
           for r in csv.DictReader(ler('cidades.csv').splitlines())}
    lista, ids = [], set()
    for i, linha in enumerate(ler('provas.txt').splitlines(), 1):
        if not linha.strip() or linha.startswith('#'):
            continue
        p = linha.split('|')
        if len(p) != 9:
            sys.exit(f'provas.txt, linha {i}: esperava 9 campos, achei {len(p)}')
        dia, nome, cidade, uf, dist, sit, preco, link, nota = p
        # O id sai só do nome, para o favorito continuar valendo se a data ou a cidade mudar.
        e = dict(id=slug(nome)[:60], d=data(dia), n=nome, c=cidade, u=uf, s=sit[0])
        if e['id'] in ids:
            sys.exit(f'provas.txt, linha {i}: nome repetido, "{nome}"')
        ids.add(e['id'])
        if len(sit) > 1:
            e['ate'] = data(sit[1:])
        if (slug(cidade), uf) in cid:
            e['g'] = cid[slug(cidade), uf]
        elif cidade != 'Local a confirmar':
            print(f'aviso: linha {i}, não achei {cidade}/{uf} em cidades.csv, a prova fica fora do mapa')
        if dist:
            e['k'] = [float(x) if numero.match(x) else x for x in dist.split(',')]
        if preco and preco[0] in VEM_DE:
            e['p'], e['ps'] = float(preco[1:]), VEM_DE[preco[0]]
        elif preco:
            t = [x.split('=') for x in preco.split(';')]
            e['t'] = [[a, None if b == 'E' else float(b)] for a, b in t]
            e['p'] = min([b for a, b in e['t'] if b and numero.match(a)] or [b for a, b in e['t'] if b])
        if link.startswith('ts:'):
            link = 'https://www.ticketsports.com.br/e/' + link[3:]
        elif link.startswith('st:'):
            link = 'https://somostrail.run/prova/' + link[3:] + '/'
        e['l'] = link or f'https://www.trailrunningbrasil.com.br/calendario/estado/{uf.lower()}/'
        if nota:
            e['o'] = nota
        lista.append(e)
    return lista


random.seed(11)  # as montanhas saem sempre iguais
def ridge(keys,rough,base=440):
    P=[tuple(k) for k in keys]
    for it in range(5):
        Q=[P[0]]
        for a,b in zip(P,P[1:]):
            L=b[0]-a[0];Q+= [((a[0]+b[0])/2+random.uniform(-.12,.12)*L,(a[1]+b[1])/2+random.uniform(-1,1)*L*rough),b]
        P=Q
    return P
f=lambda P:'L'.join(f'{x:.0f} {y:.0f}' for x,y in P)
L=[([(-20,250),(180,150),(330,215),(560,95),(760,205),(960,60),(1180,190),(1460,110)],.10,'#8ed93b','#7cc62f'),
([(-20,300),(150,235),(380,290),(640,190),(850,270),(1090,130),(1290,250),(1460,200)],.12,'#4c8a1c','#3d7415'),
([(-20,345),(230,280),(470,350),(720,290),(930,330),(1180,235),(1460,320)],.11,'#1f420d','#173408')]
o='<svg viewBox="0 0 1440 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
for i,(k,r,c,s) in enumerate(L):
    P=ridge(k,r);o+=f'<path fill="{c}" d="M-20 440L{f(P)}L1460 440Z"/>'
    # face de sombra à direita de cada pico
    for (x,y) in k[1:-1]:
        if any(q[0]==x for q in k) and y==min(q[1] for q in k if abs(q[0]-x)<260):
            R=[p for p in P if x<=p[0]<=x+170]
            if len(R)>3:
                e=R[-1];o+=f'<path fill="{s}" d="M{f(R)}L{e[0]+30:.0f} 440L{x-50} 440L{x+26} {y+150}L{x-12} {y+92}L{x+16} {y+48}Z"/>'
o+='<path fill="#b0fc50" d="M1180 243C1130 262 1235 275 1180 292C1095 316 1010 318 1075 346C1130 370 1010 385 860 440L985 440C1080 396 1190 372 1120 343C1075 322 1150 318 1212 294C1262 274 1158 262 1184 243Z"/>'
P=ridge([(-20,408),(300,372),(620,418),(800,436),(1060,438),(1200,400),(1460,370)],.05);o+=f'<path fill="#000" d="M-20 442L{f(P)}L1460 442Z"/></svg>'

h = ler('modelo.html')
ev = provas()
logo = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(AQUI, '../site/logo.png'), 'rb').read()).decode()
for a, b in (('@LOGO@', logo), ('@MTN@', o), ('@UF@', ler('mapa.json')),
             ('@EV@', ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in ev))):
    h = h.replace(a, b)
if len(sys.argv) > 1:  # página única, para demonstração
    open(sys.argv[1], 'w', encoding='utf-8').write(h)
else:
    out = os.path.join(AQUI, '../site')
    m = lambda t: re.search(t, h, re.S)
    css=m('<style>(.*?)</style>').group(1).strip();sc=re.findall('<script>(.*?)</script>',h,re.S)
    p=re.sub('<style>.*?</style>','<link rel="stylesheet" href="estilo.css">',h,flags=re.S)
    i=p.index('<script>');j=p.rindex('</script>')+9
    p=p[:i]+'<script src="supabase.js"></script>\n<script src="config.js"></script>\n<script src="provas.js"></script>\n<script src="app.js"></script>'+p[j:]
    p=p.replace(logo,'logo.png').replace('Mockup do site do grupo','Site do grupo').replace('<title>','<link rel="icon" href="logo.png">\n<title>')
    for n, t in (('index.html', p), ('estilo.css', css + '\n'), ('provas.js', sc[0].strip() + '\n'), ('app.js', sc[1].strip() + '\n')):
        open(os.path.join(out, n), 'w', encoding='utf-8').write(t)
print(len(ev), 'provas,', sum('p' in e for e in ev), 'com valor,', sum('g' in e for e in ev), 'no mapa')
