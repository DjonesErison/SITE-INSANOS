{
const RG={Nordeste:'MA PI CE RN PB PE AL SE BA',Norte:'AC AM RR RO PA AP TO','Centro-Oeste':'MT MS GO DF',Sudeste:'MG ES RJ SP',Sul:'PR SC RS'};
const RN=Object.keys(RG),reg=u=>RN.find(r=>RG[r].split(' ').includes(u));
const MS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],WD=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const now=new Date(),hoje=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
const br=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:v%1?2:0}),nk=v=>String(v).replace('.',',');
const km=g=>{const r=Math.PI/180,a=-9.389*r,b=g[0]*r,h=Math.sin((b-a)/2)**2+Math.cos(a)*Math.cos(b)*Math.sin((g[1]+40.503)*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)))};
const XY=g=>[(g[1]+75)*10,(6-g[0])*10];
for(const e of EV){e.r=reg(e.u);e.q=norm(e.n+' '+e.c+' '+e.u+' '+UF[e.u][0]);if(e.g)e.km=km(e.g);
 e.st='a l'.includes(e.s)?(e.ate&&e.ate<hoje?'x':'a'):e.s;
 e.lb={a:'Disponível',c:'Confirmar no site',e:'Esgotada',x:'Encerrada',k:'Cancelada'}[e.st];
 e.ultra=(e.k||[]).some(x=>x>42.9||/Ultra|Backyard/.test(x))}
const A=EV.filter(e=>e.d>=hoje);
const velho=new Map(EV.map(e=>[norm(e.n+e.c).replace(/[^a-z]/g,'').slice(0,40)+e.d.slice(8)+e.d.slice(5,7),e.id])),novos=L=>[...new Set(L.map(i=>velho.get(i)||i))]; // favoritos salvos na primeira versão da demonstração
// Com INSANOS_CONFIG preenchido, os cadastros vão para o Supabase. Sem isso, é demonstração e ficam só no navegador.
const CF=window.INSANOS_CONFIG||{},REAL=!!(CF.url&&CF.chave),sb=REAL&&window.supabase?window.supabase.createClient(CF.url,CF.chave):null;
const mem={},ler=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?mem[k]??d:JSON.parse(v)}catch{return mem[k]??d}},gravar=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const DS=[['0-12','Até 12 km'],['12.01-24.9','13 a 24 km'],['25-42.9','25 a 42 km'],['43-999','Ultra, acima de 42 km']],CM=['PP','P','M','G','GG','XGG'];
let users=REAL?[]:ler('insanos-users',[]),eu=users.find(u=>u.email==ler('insanos-user',''))||null,org=false,fav=new Set;for(const u of users)u.fav=novos(u.fav);if(eu)fav=new Set(eu.fav);
const salva=()=>{if(REAL)return;if(eu)eu.fav=[...fav];gravar('insanos-users',users);gravar('insanos-user',eu?eu.email:'')};
const COD=['ate12','13a24','25a42','ultra'];
const daLinha=l=>({id:l.id,nome:l.nome,tel:fone(l.telefone),email:l.email,nasc:l.nascimento,resp:l.responsavel||'',camisa:l.camisa,dist:l.distancias.map(c=>DS[COD.indexOf(c)][0]),nov:l.avisos,ok:l.autorizou,fav:[]});
const paraLinha=(id,v)=>({id,nome:v.nome,telefone:v.tel.replace(/\D/g,''),email:'',nascimento:v.nasc,responsavel:v.resp||null,distancias:v.dist.map(d=>COD[DS.findIndex(x=>x[0]==d)]),camisa:v.camisa,avisos:v.nov,autorizou:v.ok});
const naDist=(e,v)=>{const[a,b]=v.split('-').map(Number);return(e.k||[]).some(x=>x>=a&&x<=b)||(a==43&&e.ultra)};
const S0={r:'',q:'',uf:'',mes:'',dist:'',sit:'',ord:'d',fav:false,md:false,city:''};let S={...S0},open={},vb=[0,0,436,410];
$('uf').innerHTML='<option value="">Todo estado</option>'+Object.keys(UF).filter(u=>A.some(e=>e.u==u)).sort((a,b)=>UF[a][0].localeCompare(UF[b][0])).map(u=>`<option value="${u}">${UF[u][0]}</option>`).join('');
$('mes').innerHTML='<option value="">Todo mês</option>'+MS.map((m,i)=>`<option value="${String(i+1).padStart(2,'0')}">${m[0].toUpperCase()+m.slice(1)}</option>`).join('');
const ok=(e,sk)=>{if(sk!='r'&&S.r&&e.r!=S.r)return 0;if(S.uf&&e.u!=S.uf&&sk!='r')return 0;if(S.city&&e.c+e.u!=S.city&&sk!='c'&&sk!='r')return 0;
 if(S.q&&!norm(S.q).split(/\s+/).every(w=>e.q.includes(w)))return 0;if(S.mes&&e.d.slice(5,7)!=S.mes)return 0;
 if(S.dist&&!naDist(e,S.dist))return 0;if(S.md&&eu&&!eu.dist.some(v=>naDist(e,v)))return 0;
 if(S.sit&&(S.sit=='e'?!'exk'.includes(e.st):e.st!=S.sit))return 0;if(S.fav&&!fav.has(e.id))return 0;return 1};
const ks=e=>e.k?e.k.map(nk).join(', ')+(typeof e.k.at(-1)=='number'?' km':''):'Distâncias a confirmar';
const loc=e=>(e.g||e.c[0]!='L'||e.c!='Local a confirmar')?e.c+', '+e.u:'Local a confirmar, '+e.u;
const star=e=>`<button class="star" data-s="${e.id}" aria-pressed="${fav.has(e.id)}" aria-label="Favoritar ${esc(e.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.8z"/></svg></button>`;
const row=e=>`<div class="row"><button class="ev" data-id="${e.id}"><span class="day"><b>${e.d.slice(8)}</b>${MS[+e.d.slice(5,7)-1].slice(0,3)}</span><span><span class="nm">${esc(e.n)}</span><br><span class="pl">${esc(loc(e))}${S.ord=='k'&&e.km!=null?`, a ${e.km.toLocaleString('pt-BR')} km`:''}</span><div class="ks">${esc(ks(e))}</div></span><span class="rt"><span class="st ${e.st}">${e.lb}</span><br>${e.p!=null?`<small>a partir de</small> <b>${br(e.p)}</b>`:'<small>valor a confirmar</small>'}</span></button>${star(e)}</div>`;
const srt={d:(a,b)=>a.d<b.d?-1:a.d>b.d?1:0,p:(a,b)=>(a.p??1e9)-(b.p??1e9)||srt.d(a,b),k:(a,b)=>(a.km??1e9)-(b.km??1e9)||srt.d(a,b)};
const pl=n=>n+(n==1?' prova':' provas');
function lista(){const L=A.filter(e=>ok(e)).sort(srt[S.ord]);let h='';
 const free=S.ord!='d',one=S.r||S.uf||S.city||S.fav;
 if(!L.length)h=`<p class="none">${S.fav&&!fav.size?'Você ainda não tem favoritos. Toque na estrela de uma prova para guardar aqui.':'Nenhuma prova com esses filtros. Toque em Limpar para ver todas.'}</p>`;
 else if(free||one){const t=S.fav?'Seus favoritos':S.city?L[0].c:S.uf?UF[S.uf][0]:S.r||'Brasil',lim=open.x?999:40,V=L.slice(0,lim);let m='';
  h=`<section><h2>${esc(t)}</h2><p class="sum">${pl(L.length)}</p>${V.map(e=>{const x=e.d.slice(5,7);let s='';if(!free&&x!=m){m=x;s=`<h3>${MS[+x-1][0].toUpperCase()+MS[+x-1].slice(1)}</h3>`}return s+row(e)}).join('')}${L.length>lim?`<button class="more" data-o="x">Ver mais ${L.length-lim}</button>`:''}</section>`}
 else h=RN.map(r=>{const V=L.filter(e=>e.r==r);if(!V.length)return'';const lim=open[r]?999:6;
  return`<section><h2>${r}</h2><p class="sum">${pl(V.length)}, ${V.filter(e=>e.st=='a').length} com inscrição disponível</p>${V.slice(0,lim).map(row).join('')}${V.length>lim?`<button class="more" data-o="${r}">Ver todas as ${V.length} do ${r}</button>`:''}</section>`}).join('');
 $('list').innerHTML=h;return L}
function regs(){$('regs').innerHTML=['',...RN].map(r=>`<button data-r="${r}" aria-pressed="${S.r==r&&!(r==''&&S.uf)}"><b>${A.filter(e=>(!r||e.r==r)&&ok(e,'r')).length}</b>${r||'Brasil todo'}</button>`).join('')}
const paths=Object.entries(UF).map(([u,v])=>`<path data-u="${u}" d="${v[1]}"><title>${v[0]}</title></path>`).join('');$('est').innerHTML=paths;
const bx={};for(const p of $('est').children){const b=p.getBBox();bx[p.dataset.u]=[b.x,b.y,b.x+b.width,b.y+b.height]}
const box=us=>{const B=us.map(u=>bx[u]),a=Math.min(...B.map(b=>b[0])),b=Math.min(...B.map(b=>b[1])),c=Math.max(...B.map(b=>b[2])),d=Math.max(...B.map(b=>b[3])),p=Math.max(c-a,d-b)*.07+2;return[a-p,b-p,c-a+2*p,d-b+2*p]};
let PL=[],raf;
function pins(){const sv=$('m'),z=Math.max(vb[2]/sv.clientWidth,vb[3]/sv.clientHeight)||1;
 // junta cidades que ficariam coladas no zoom atual
 const C=[];for(const e of PL){const[x,y]=XY(e.g);let c=C.find(c=>Math.hypot(c.x-x,c.y-y)<27*z);if(!c)C.push(c={x,y,e:[]});c.e.push(e)}
 $('pins').innerHTML=C.map((c,i)=>{const n=c.e.length,r=(n>1?Math.min(17,9.5+Math.sqrt(n)*1.5):6.5)*z,t=n==1?c.e[0].n:pl(n)+': '+[...new Set(c.e.map(e=>e.c))].slice(0,4).join(', ');return`<g class="pin" tabindex="0" role="button" data-ids="${c.e.map(e=>e.id).join()}" aria-label="${esc(t)}"><title>${esc(t)}</title><circle cx="${c.x}" cy="${c.y}" r="${r}"/>${n>1?`<text x="${c.x}" y="${c.y+4.5*z}" font-size="${13*z}">${n}</text>`:''}</g>`}).join('')}
function setvb(v){vb=v;$('m').setAttribute('viewBox',v.join(' '));pins()}
function go(t){cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden)return setvb(t);const f=[...vb],t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/350),q=1-(1-k)**3;setvb(f.map((a,i)=>a+(t[i]-a)*q));if(k<1)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)}
const alvo=()=>S.uf?box([S.uf]):S.r?box(RG[S.r].split(' ')):[0,0,436,410];
let lastA='';
function draw(){regs();const L=lista();PL=L.filter(e=>e.g);const sem=L.length-PL.length;
 for(const p of $('est').children)p.classList.toggle('on',S.uf?p.dataset.u==S.uf:!!S.r&&reg(p.dataset.u)==S.r);
 $('cap').textContent=`${pl(PL.length)} no mapa`+(sem?`, ${sem} sem local confirmado`:'');
 for(const k of['q','uf','mes','dist','sit','ord'])if($(k).value!=S[k])$(k).value=S[k];
 $('fav').setAttribute('aria-pressed',S.fav);$('md').setAttribute('aria-pressed',S.md);topo();const a=S.r+S.uf;if(a!=lastA){lastA=a;go(alvo())}else pins()}
const set=o=>{S={...S,...o};open={};draw()};
for(const k of['q','mes','dist','sit','ord'])$(k).addEventListener('input',()=>set({[k]:$(k).value,...k=='q'?{city:''}:{}}));
$('uf').addEventListener('input',()=>set({uf:$('uf').value,r:'',city:''}));
$('regs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)set({r:b.dataset.r,uf:'',city:''})});
const topo=()=>{$('nf').textContent='Favoritos'+(fav.size?' '+fav.size:'');$('eu').textContent=eu?eu.nome.split(' ')[0]:'Entrar';$('badm').hidden=REAL&&!org};
let tav;const aviso=t=>{$('av').textContent=t;$('av').hidden=false;clearTimeout(tav);tav=setTimeout(()=>$('av').hidden=true,6000)};
const favo=async id=>{const p=!fav.has(id),dono=eu;p?fav.add(id):fav.delete(id);salva();if(!REAL)return;
 const T=sb.from('favoritos');let q;try{q=await(p?T.upsert({pessoa:dono.id,prova:id},{onConflict:'pessoa,prova',ignoreDuplicates:true}):T.delete().eq('pessoa',dono.id).eq('prova',id))}catch(e){q={error:e}}
 if(q.error&&eu==dono){p?fav.delete(id):fav.add(id);draw();aviso('Não consegui salvar o favorito. Confira a internet e tente de novo.')}};
$('fav').addEventListener('click',()=>set({fav:!S.fav}));$('md').addEventListener('click',()=>set({md:!S.md}));$('nf').addEventListener('click',()=>{set({...S0,fav:true});$('provas').scrollIntoView()});$('limpa').addEventListener('click',()=>{$('hq').value='';set(S0)});
$('hf').addEventListener('submit',e=>{e.preventDefault();set({...S0,q:$('hq').value.trim()});$('provas').scrollIntoView()});
$('est').addEventListener('click',e=>{const u=e.target.dataset.u;if(u)set({uf:S.uf==u?'':u,r:'',city:''})});
const zoom=(f,x=vb[0]+vb[2]/2,y=vb[1]+vb[3]/2)=>{const w=Math.min(436,Math.max(12,vb[2]*f)),h=w*vb[3]/vb[2];go([x-w/2,y-h/2,w,h])};
$('zi').addEventListener('click',()=>zoom(.55));$('zo').addEventListener('click',()=>vb[2]>235?go([0,0,436,410]):zoom(1.8));
const pin=g=>{const E=g.dataset.ids.split(',').map(i=>EV.find(e=>e.id==i)),c=new Set(E.map(e=>e.c+e.u));if(E.length==1)ver(E[0].id);else if(c.size==1)set({city:[...c][0]});else{const P=E.map(e=>XY(e.g)),x=P.map(p=>p[0]),y=P.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),d=Math.min(...y),f=Math.max(...y),w=Math.max((b-a)*1.6,(f-d)*1.6,8);go([(a+b-w)/2,(d+f-w)/2,w,w])}};
$('pins').addEventListener('click',e=>{const g=e.target.closest('.pin');if(g)pin(g)});
$('pins').addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pin(e.target.closest('.pin'))}});
$('list').addEventListener('click',e=>{const m=e.target.closest('.more');if(m){open[m.dataset.o]=1;return lista()}const s=e.target.closest('.star');if(s){favo(s.dataset.s);if(S.fav)draw();else{s.setAttribute('aria-pressed',fav.has(s.dataset.s));topo()}return}const b=e.target.closest('.ev');if(b)ver(b.dataset.id)});
const hi=(id,v)=>{for(const g of $('pins').children)if(g.dataset.ids.split(',').includes(id))g.classList.toggle('hi',v)};
$('list').addEventListener('mouseover',e=>{const b=e.target.closest('.ev');if(b)hi(b.dataset.id,true)});$('list').addEventListener('mouseout',e=>{const b=e.target.closest('.ev');if(b)hi(b.dataset.id,false)});
let cur='';
function ver(id){const e=EV.find(x=>x.id==id);if(!e)return;cur=id;const[y,m,d]=e.d.split('-').map(Number),wd=WD[new Date(y,m-1,d).getDay()];
 const host=new URL(e.l).host.replace(/^www\./,''),of=!/somostrail|trailrunningbrasil|vamucorrer/.test(host),b=box([e.u]);
 let tab=e.t?`<table>${e.t.map(([a,v])=>`<tr><td>${esc(/^[\d.]/.test(a)?a.replace(/^([\d.]+)/,(_,n)=>nk(n)+' km'):a+(/ \d+$/.test(a)?' km':''))}</td><td${v==null?' class="so"':''}>${v==null?'Esgotado':br(v)}</td></tr>`).join('')}</table>`:e.k?`<table>${e.k.map(k=>`<tr><td>${nk(k)}${typeof k=='number'?' km':''}</td><td${e.st=='e'?' class="so">Esgotado':' style="font-weight:400;color:var(--mut)">a confirmar'}</td></tr>`).join('')}</table>`:'<p>Distâncias e valores ainda não divulgados nas fontes consultadas.</p>';
 if(!e.t&&e.p!=null)tab=`<p>Inscrição a partir de <b>${br(e.p)}</b>, segundo ${e.ps}.</p>`+tab;
 $('dlg').innerHTML=`<div class="dh"><h2 id="dt">${esc(e.n)}</h2><p>${wd[0].toUpperCase()+wd.slice(1)}, ${d} de ${MS[m-1]} de ${y}<br>${esc(loc(e))}</p><button data-x aria-label="Fechar">×</button></div><div class="db"><div><h3>Distâncias e valores</h3>${tab}</div><div><p style="margin-bottom:12px"><span class="st ${e.st}">${e.lb}</span>${e.ate&&e.st=='a'?`<br>Inscrições até ${e.ate.split('-').reverse().join('/')}`:''}</p>${e.g?`<svg class="mm" viewBox="${b.join(' ')}" role="img" aria-label="${esc(e.c)} no mapa de ${UF[e.u][0]}">${paths.replace(`data-u="${e.u}"`,'class="on"')}<circle cx="${XY(e.g)[0]}" cy="${XY(e.g)[1]}" r="${Math.max(b[2],b[3])*.028}" fill="#b0fc50" stroke="#000" stroke-width="${b[2]*.006}"/></svg><p class="note">A cerca de ${e.km.toLocaleString('pt-BR')} km de Petrolina em linha reta.</p>`:'<p class="note">Local ainda não confirmado nas fontes consultadas.</p>'}${e.o?`<p class="note">${esc(e.o)}</p>`:''}</div></div><div class="act"><a href="${esc(e.l)}" target="_blank" rel="noopener">${of?'Abrir página da prova':'Ver no calendário '+esc(host)}</a>${e.g?`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.c+', '+e.u+', Brasil')}" target="_blank" rel="noopener">Abrir no Google Maps</a>`:''}<button data-f>${fav.has(id)?'Tirar dos favoritos':'Favoritar'}</button></div>`;
 if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
$('dlg').addEventListener('click',e=>{if(e.target==$('dlg')||e.target.closest('[data-x]'))return $('dlg').close();const f=e.target.closest('[data-f]');if(f){favo(cur);f.textContent=fav.has(cur)?'Tirar dos favoritos':'Favoritar';open.x?lista():draw()}});
// Cadastro, login e perfil
$('cdist').innerHTML=DS.map(([v,t],i)=>`<label><input type="checkbox" id="d${i}" name="dist" value="${v}"><span>${t}</span></label>`).join('');
$('ccam').innerHTML=CM.map(v=>`<label><input type="radio" id="t${v}" name="camisa" value="${v}"><span>${v}</span></label>`).join('');
$('cd').max=hoje;const F=$('fc').elements;let modo='novo';
const idade=d=>{const[y,m,x]=d.split('-').map(Number);return now.getFullYear()-y-(now.getMonth()+1<m||(now.getMonth()+1==m&&now.getDate()<x)?1:0)};
const fone=v=>{const d=v.replace(/\D/g,'').slice(0,11),n=d.length;return n<3?d:`(${d.slice(0,2)}) `+(n<7?d.slice(2):d.slice(2,n-4)+'-'+d.slice(n-4))};
const menor=()=>{$('resp').hidden=!(/^\d{4}-/.test($('cd').value)&&$('cd').value<=hoje&&idade($('cd').value)<18)};
const pega=()=>({nome:F.nome.value,tel:F.tel.value,nasc:F.nasc.value,email:F.email.value,resp:F.resp.value,camisa:F.camisa.value,dist:DS.filter((_,i)=>$('d'+i).checked).map(d=>d[0]),nov:F.nov.checked,ok:F.ok.checked});
const poe=u=>{for(const k of['nome','tel','nasc','email','resp'])F[k].value=u[k]||'';for(const v of CM)$('t'+v).checked=u.camisa==v;DS.forEach((d,i)=>$('d'+i).checked=(u.dist||[]).includes(d[0]));F.nov.checked=!!u.nov;F.ok.checked=!!u.ok;menor()};
function gate(m){modo=m;const p=m=='perfil',k=m=='codigo';$('fc').hidden=m=='login'||k;$('fl').hidden=m!='login';$('fk').hidden=!k;$('tabs').hidden=p||k;$('dd').hidden=REAL;$('ce').readOnly=REAL&&(p||!!sess);
 $('dl').textContent=REAL?'Você recebe um código no e-mail. Não precisa de senha.':'No site definitivo, a pessoa recebe um código no e-mail para confirmar que é ela.';$('ek').textContent='';$('pf').style.display=p?'':'none';
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t==m);$('ec').textContent=$('el').textContent='';$('apaga').textContent='Apagar meus dados';
 $('gh').textContent=p?'Seu cadastro':k?'Confira seu e-mail':m=='login'?'Bom te ver de novo':'Entre para os Insanos';$('gp').textContent=p?'Mantenha seus dados em dia para as próximas provas.':'Cadastre-se para ver as provas de 2027 e guardar as suas favoritas.';
 $('bc').textContent=p?'Salvar alterações':'Criar cadastro';if(p)poe(eu);if(!$('gate').open)$('gate').showModal();$('gate').scrollTop=0}
// Servidor
let sess=null,pend=null;
const erro=e=>{const m=(e?.message||'')+' '+(e?.code||'');return/rate|429|security purposes/i.test(m+e?.status)?'Muitas tentativas. Espere um minuto e tente de novo.':/signups? not allowed|otp_disabled|user_not_found/i.test(m)?'Não achei cadastro com esse e-mail. Use "Fazer cadastro".':/expired|invalid.*(token|otp)|otp/i.test(m)?'Código errado ou vencido. Confira ou peça outro.':/fetch|network/i.test(m)?'Sem conexão com o servidor. Tente de novo.':'Não deu certo agora. Tente de novo em instantes.'};
const vai=async(f,er,fn)=>{const b=f.querySelector('.go');if(b.disabled)return;b.disabled=true;$(er).textContent='';try{if(!sb)throw{message:'network'};await fn()}catch(e){$(er).textContent=erro(e)}finally{b.disabled=false}};
const ck=q=>{if(q.error)throw q.error;return q.data};
const pedeCodigo=async(email,novo)=>ck(await sb.auth.signInWithOtp({email,options:{shouldCreateUser:novo}}));
const tudo=async(t,c,o)=>{const L=[];for(let i=0;;i+=1000){let q=sb.from(t).select(c);for(const x of o)q=q.order(x);const p=ck(await q.range(i,i+999));L.push(...p);if(p.length<1000)return L}};
// Abre a conta de quem já confirmou o e-mail. Devolve false se ainda falta o cadastro.
const abre=async()=>{const l=ck(await sb.from('cadastros').select('*').eq('id',sess.user.id).maybeSingle());if(!l)return false;
 const u=daLinha(l);u.fav=ck(await sb.from('favoritos').select('prova').eq('pessoa',l.id)).map(x=>x.prova);org=ck(await sb.rpc('sou_organizador'));entra(u);return true};
const guarda=async v=>{ck(await sb.from('cadastros').upsert(paraLinha(sess.user.id,v)));await abre()};
const incompleto=()=>{gate('novo');$('ce').value=sess.user.email;$('ec').textContent='E-mail confirmado. Complete seu cadastro para entrar.'};
const codigo=()=>{gate('codigo');$('kp').textContent=`Enviamos um código para ${pend.email}. Se não chegar em alguns minutos, veja o spam.`;$('ck').value='';$('ck').focus()};
const entra=u=>{eu=u;fav=new Set(u.fav);salva();$('gate').close();draw()};
$('tabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(t)gate(t)});
$('gate').addEventListener('cancel',e=>{if(!eu)e.preventDefault()});$('gate').addEventListener('close',()=>{if(!eu)gate(modo=='perfil'?'login':modo)});
$('ct').addEventListener('input',()=>{const i=$('ct');if(i.selectionStart==i.value.length)i.value=fone(i.value)});$('cd').addEventListener('input',menor);
$('fc').addEventListener('submit',e=>{e.preventDefault();const v=pega();v.nome=v.nome.trim().replace(/\s+/g,' ');v.email=v.email.trim().toLowerCase();v.tel=fone(v.tel);v.resp=$('resp').hidden?'':v.resp.trim();
 const er=(id,t)=>{$('ec').textContent=t;$(id).focus();return true},n=v.tel.replace(/\D/g,'').length;
 if(v.nome.split(' ').length<2&&er('cn','Escreva nome e sobrenome.'))return;
 if((n<10||n>11)&&er('ct','Confira o telefone, com DDD.'))return;
 if((!/^\d{4}-\d\d-\d\d$/.test(v.nasc)||v.nasc>hoje||v.nasc<'1920')&&er('cd','Confira a data de nascimento.'))return;
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)&&er('ce','Confira o e-mail.'))return;
 if(!$('resp').hidden&&v.resp.split(' ').length<2&&er('cr','Escreva o nome completo do responsável.'))return;
 if(!v.dist.length&&er('d0','Escolha pelo menos uma distância.'))return;
 if(!v.camisa&&er('tPP','Escolha o tamanho da camisa.'))return;
 if(!v.ok&&er('cok','Marque a autorização para guardar os dados.'))return;
 const ou=users.find(u=>u.email==v.email);if(ou&&ou!=eu&&er('ce','Este e-mail já tem cadastro. Use "Já tenho cadastro".'))return;
 if(REAL)return vai($('fc'),'ec',async()=>{if(sess)return guarda(v);await pedeCodigo(v.email,true);pend={email:v.email,dados:v,novo:true};codigo()});
 if(modo=='perfil'){Object.assign(eu,v);return entra(eu)}
 const u={...v,em:new Date().toISOString(),fav:novos(ler('insanos-fav',[])).filter(i=>EV.some(e=>e.id==i))};gravar('insanos-fav',[]);users.push(u);$('fc').reset();entra(u)});
$('fk').addEventListener('submit',e=>{e.preventDefault();vai($('fk'),'ek',async()=>{const token=$('ck').value.replace(/\D/g,'');if(token.length<6)throw{message:'otp'};
 if(!sess)sess=ck(await sb.auth.verifyOtp({email:pend.email,token,type:'email'})).session;if(pend.dados)await guarda(pend.dados);else if(!await abre())incompleto();pend=null})});
$('re').addEventListener('click',async()=>{$('ek').textContent='';try{await pedeCodigo(pend.email,pend.novo);$('ek').textContent='Código reenviado.'}catch(x){$('ek').textContent=erro(x)}});
$('tr').addEventListener('click',()=>gate(pend?.novo?'novo':'login'));
$('fl').addEventListener('submit',e=>{e.preventDefault();if(REAL)return vai($('fl'),'el',async()=>{const email=$('le').value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+$/.test(email)){$('el').textContent='Confira o e-mail.';return}await pedeCodigo(email,false);pend={email,dados:null,novo:false};codigo()});const u=users.find(u=>u.email==$('le').value.trim().toLowerCase());if(!u){$('el').textContent='Não achei esse e-mail neste navegador. Confira ou faça o cadastro.';return}$('fl').reset();entra(u)});
const fora=()=>{if(REAL)sb.auth.signOut({scope:'local'}).catch(()=>{});sess=null;org=false;eu=null;fav=new Set;salva();$('fc').reset();menor();S={...S0};draw()};
$('eu').addEventListener('click',()=>gate(eu?'perfil':'login'));$('volta').addEventListener('click',()=>$('gate').close());$('sair').addEventListener('click',()=>{fora();gate('login')});
$('apaga').addEventListener('click',async()=>{if($('apaga').textContent[0]=='A'){$('apaga').textContent='Toque de novo para apagar tudo';return}if(REAL)try{ck(await sb.rpc('apagar_minha_conta'))}catch(x){$('ec').textContent=erro(x);return}
 users=users.filter(u=>u!=eu);fora();gate('novo')});
// Prévia do organizador
const EX=[['Ana Exemplo','(87) 90000-0001','1991-04-12','M',['0-12','12.01-24.9'],3],['Bruno Exemplo','(87) 90000-0002','1985-09-30','G',['25-42.9','43-999'],7],['Carla Exemplo','(74) 90000-0003','1998-01-22','P',['12.01-24.9'],2],['Davi Exemplo','(87) 90000-0004','1979-11-05','GG',['43-999'],5]].map(([nome,tel,nasc,camisa,dist,n],i)=>({nome,tel,nasc,camisa,dist,email:`exemplo${i+1}@example.com`,fav:Array(n).fill(''),nov:i%2==0,ex:1}));
const dn=v=>DS.find(d=>d[0]==v)[1],dt=d=>d.split('-').reverse().join('/');
async function adm(){let U=[...users,...EX];if(REAL)try{const[c,f]=await Promise.all([tudo('cadastros','*',['criado_em','id']),tudo('favoritos','pessoa,prova',['pessoa','prova'])]),P=new Map(c.map(l=>[l.id,daLinha(l)]));for(const x of f)P.get(x.pessoa)?.fav.push(x.prova);U=[...P.values()]}catch(x){return aviso(erro(x))}
 lista_=U;const n={};for(const u of U)if(!u.ex)for(const f of u.fav)n[f]=(n[f]||0)+1;const top=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('adm').innerHTML=`<div class="dh"><h2 id="ah">Cadastros</h2><p>${REAL?pl(U.length).replace('prova','pessoa'):'Prévia do que só o organizador vai ver. As linhas "Exemplo" são inventadas.'}</p><button data-x aria-label="Fechar">×</button></div><div class="ad"><h3>Camisas por tamanho</h3><div class="sz">${CM.map(c=>`<div><b>${U.filter(u=>u.camisa==c).length}</b>${c}</div>`).join('')}</div><h3>Pessoas</h3><div class="sc"><table><tr><th>Nome</th><th>Telefone</th><th>E-mail</th><th>Nascimento</th><th>Camisa</th><th>Distâncias</th><th>Favoritos</th><th>Avisos</th></tr>${U.map(u=>`<tr><td>${esc(u.nome)}${u.resp?`<br><small>Resp.: ${esc(u.resp)}</small>`:''}</td><td style="white-space:nowrap">${esc(u.tel)}</td><td>${esc(u.email)}</td><td>${esc(dt(u.nasc))}</td><td>${esc(u.camisa)}</td><td>${u.dist.map(dn).join('<br>')}</td><td>${u.fav.length}</td><td>${u.nov?'Sim':'Não'}</td></tr>`).join('')}</table></div>${top.length?`<h3>Provas mais favoritadas</h3>${top.map(([i,q])=>{const e=EV.find(e=>e.id==i);return e?`<p>${esc(e.n)}: ${q}</p>`:''}).join('')}`:''}<p style="margin-top:18px"><button class="lk" data-csv>Copiar tabela para o Excel</button></p></div>`;$('adm').showModal();$('adm').scrollTop=0}
let lista_=[];$('badm').addEventListener('click',adm);if(REAL)$('badm').textContent='Ver cadastros';
$('adm').addEventListener('click',e=>{if(e.target==$('adm')||e.target.closest('[data-x]'))return $('adm').close();const b=e.target.closest('[data-csv]');if(!b)return;
 const c=v=>{v=String(v).replace(/[\t\r\n]+/g,' ');return/^[=+\-@]/.test(v)?"'"+v:v};
 const t=[['Nome','Responsável','Telefone','E-mail','Nascimento','Camisa','Distâncias','Favoritos','Avisos'],...lista_.map(u=>[u.nome,u.resp||'',u.tel,u.email,dt(u.nasc),u.camisa,u.dist.map(dn).join('; '),u.fav.length,u.nov?'Sim':'Não'])].map(l=>l.map(c).join('\t')).join('\n');
 navigator.clipboard.writeText(t).then(()=>b.textContent='Copiado, agora cole no Excel',()=>b.textContent='O navegador não deixou copiar')});
const ro=new ResizeObserver(()=>pins());ro.observe($('m'));
const inicia=async()=>{if(!sb)return gate('login'),$('el').textContent=erro({message:'network'});try{sess=(await sb.auth.getSession()).data.session;if(!sess)return gate('novo');if(!await abre())incompleto()}catch(x){sess=null;gate('login');$('el').textContent=erro(x)}};
const start=d=>{if(d&&d.S)S={...S0,...d.S};setvb(alvo());lastA=S.r+S.uf;draw();if(REAL)return inicia();if(!eu){gate(d?.m=='login'?'login':'novo');if(d?.f)poe(d.f)}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,m:modo,f:eu?null:pega()}));
hot?.ready?hot.ready(start):start(hot?.data??{});
}
