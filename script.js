'use strict';
const $=s=>document.querySelector(s),KEY='aero-fin-v1';
const CATS={out:[['Alimentação','#f59e0b'],['Moradia','#3b82f6'],['Transporte','#10b981'],['Saúde','#ef4444'],['Lazer','#a855f7'],['Educação','#06b6d4'],['Outros','#64748b']],in:[['Salário','#16a34a'],['Extra','#84cc16'],['Outros','#64748b']]};
const col=c=>(CATS.out.concat(CATS.in).find(x=>x[0]===c)||[0,'#64748b'])[1];
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=p=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),l:ic('<path d="M14.5 6l-6 6 6 6"/>'),r:ic('<path d="M9.5 6l6 6-6 6"/>'),moon:ic('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),sun:ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')};
const ORDER=['home','tx','acc'];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||{theme:'light',acc:[{id:'a1',name:'Carteira',ini:0}],tx:[]};
if(!S.cfg){S.cfg={vol:.12,mute:false,wave:true,ws:1,wi:1,anim:true};S.theme='light'}
let view='home',mon=today().slice(0,7),q='',tt='out',tid=null,aid=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Sem espaço para salvar neste navegador')}};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}
const shift=(m,n)=>{const [y,o]=m.split('-').map(Number),d=new Date(y,o-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mlabel=(m,s)=>{const [y,o]=m.split('-');return new Date(y,o-1,1).toLocaleDateString('pt-BR',s?{month:'short'}:{month:'long',year:'numeric'}).replace('.','')};
const sum=(l,t)=>l.filter(x=>x.type===t).reduce((a,x)=>a+x.val,0);
const bal=a=>a.ini+S.tx.filter(t=>t.acc===a.id&&t.paid).reduce((s,t)=>s+(t.type==='in'?t.val:-t.val),0);
const nav=()=>`<div class="mn"><button class="glass icon" data-a="pm" aria-label="Mês anterior">${IC.l}</button><b>${mlabel(mon)}</b><button class="glass icon" data-a="nm" aria-label="Próximo mês">${IC.r}</button></div>`;
const applyTheme=()=>{document.documentElement.dataset.theme=S.theme;$('#theme').innerHTML=S.theme==='dark'?IC.sun:IC.moon};

function home(){
 const m=S.tx.filter(t=>t.date.startsWith(mon)),I=sum(m,'in'),O=sum(m,'out'),cur=today().slice(0,7),fut=mon>cur,tot=S.acc.reduce((s,a)=>s+a.ini,0)+S.tx.filter(t=>t.date.slice(0,7)<=mon&&(fut||t.paid)).reduce((s,t)=>s+(t.type==='in'?t.val:-t.val),0),by={};
 m.filter(t=>t.type==='out').forEach(t=>by[t.cat]=(by[t.cat]||0)+t.val);
 const ent=Object.entries(by).sort((a,b)=>b[1]-a[1]);let off=0;
 const arcs=ent.map(([c,v])=>{const p=v/O*100,s=`<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${col(c)}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-off}"/>`;off+=p;return s}).join('');
 const ms=[5,4,3,2,1,0].map(i=>{const k=shift(mon,-i),l=S.tx.filter(t=>t.date.startsWith(k));return{k,i:sum(l,'in'),o:sum(l,'out')}}),mx=Math.max(1,...ms.flatMap(x=>[x.i,x.o]));
 return nav()+`<section class="card"><span>${fut?'Saldo previsto no fim do mês':'Saldo nas contas'}</span><strong class="${tot<0?'neg':''}" style="display:block;font-size:2.2rem;margin:2px 0 12px">${brl(tot)}</strong><div class="two"><div><small>Receitas do mês</small><b class="pos">${brl(I)}</b></div><div><small>Despesas do mês</small><b class="neg">${brl(O)}</b></div></div></section>
 <section class="card"><h2>Despesas por categoria</h2>${ent.length?`<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="Gráfico de despesas por categoria"><g transform="rotate(-90 21 21)">${arcs}</g></svg><ul>${ent.map(([c,v])=>`<li><i style="background:${col(c)}"></i>${esc(c)}<b>${Math.round(v/O*100)}%</b></li>`).join('')}</ul></div>`:'<p class="empty">Nenhuma despesa neste mês.</p>'}</section>
 <section class="card"><h2>Receitas e despesas, 6 meses</h2><div class="bars">${ms.map(x=>`<div><span><u class="gi" style="height:${x.i/mx*100}%"></u><u class="go" style="height:${x.o/mx*100}%"></u></span><small>${mlabel(x.k,1)}</small></div>`).join('')}</div></section>`}

function txv(){
 const l=S.tx.filter(t=>t.date.startsWith(mon)&&(t.desc+' '+t.cat).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
 return nav()+`<input class="in" id="q" placeholder="Buscar lançamento" value="${esc(q)}">`+(l.length?`<section class="card list">${l.map(t=>`<button class="row" data-a="edit" data-id="${t.id}"><i style="background:${col(t.cat)}"></i><span><b>${esc(t.desc)}</b><small>${esc(t.cat)} · ${t.date.slice(8)}/${t.date.slice(5,7)}${t.paid?'':' · pendente'}${t.fixo?' · fixo':''}</small></span><em class="${t.type==='in'?'pos':'neg'}">${t.type==='in'?'+':'−'}${brl(t.val)}</em></button>`).join('')}</section>`:'<p class="empty">Nada por aqui. Toque em + para lançar.</p>')}

function accv(){return `<section class="card list">${S.acc.map(a=>`<button class="row" data-a="eacc" data-id="${a.id}"><i style="background:var(--acc)"></i><span><b>${esc(a.name)}</b><small>Toque para editar</small></span><em>${brl(bal(a))}</em></button>`).join('')}</section><button class="btn" data-a="nacc">Nova conta</button>
<section class="card"><h2>Backup dos dados</h2><p class="empty">Seus dados ficam salvos neste navegador. Exporte um backup para levar a outro aparelho.</p><div class="two"><button class="glass pill" data-a="exp">Exportar</button><label class="glass pill" style="margin:0;color:var(--ink)">Importar<input type="file" id="imp" accept=".json" hidden></label></div></section>`}

function render(anim=true,dir=0){const v=$('#view');v.classList.remove('vin','vout');v.style.setProperty('--d',dir);v.innerHTML=({home,tx:txv,acc:accv})[view]();if(anim){void v.offsetWidth;v.classList.add('vin')}
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));$('.ind').style.transform=`translateX(${ORDER.indexOf(view)*100}%)`}
let busy=0;function swap(dir){const v=$('#view');clearTimeout(busy);if(!S.cfg.anim)return render(false);v.style.setProperty('--d',dir);v.classList.remove('vin');v.classList.add('vout');$('.ind').style.transform=`translateX(${ORDER.indexOf(view)*100}%)`;busy=setTimeout(()=>render(true,dir),150)}
const sheet=h=>{$('#sheetBody').innerHTML=`<button class="x" data-a="x" aria-label="Fechar">${IC.x}</button>`+h;$('#sheet').hidden=false};
const close=()=>{const e=$('#sheet');if(e.hidden)return;e.classList.add('cl');setTimeout(()=>{e.hidden=true;e.classList.remove('cl')},220)};
const opts=()=>CATS[tt].map(c=>`<option>${c[0]}</option>`).join('');

function txForm(id){
 const t=S.tx.find(x=>x.id===id)||{type:tt,desc:'',val:'',date:today(),cat:'',acc:S.acc[0].id,paid:true};tid=id||null;tt=t.type;
 sheet(`<h2>${id?'Editar':'Novo'} lançamento</h2><div class="seg"><button data-a="tt" data-t="out" class="${tt==='out'?'on':''}">Despesa</button><button data-a="tt" data-t="in" class="${tt==='in'?'on':''}">Receita</button></div>
 <label>Descrição<input class="in" id="f-d" value="${esc(t.desc)}"></label>
 <label>Valor (R$)<input class="in" id="f-v" inputmode="decimal" value="${t.val===''?'':String(t.val).replace('.',',')}"></label>
 <div id="f-par" ${id?'hidden':''}><label>Repetição<select class="in" id="f-m"><option value="t">Parcelado: valor total dividido nos meses</option><option value="m">Mesmo valor em cada mês, por alguns meses</option><option value="f">Valor fixo todo mês, sem data final</option></select></label><div id="f-np"><label>Quantos meses<input class="in" id="f-n" type="number" min="1" max="60" value="1" inputmode="numeric"></label></div><div id="f-cp"><label>Em qual parcela você está agora<input class="in" id="f-c0" type="number" min="1" max="60" value="1" inputmode="numeric"></label><small>A data abaixo é a da parcela atual. As anteriores são lançadas nos meses passados.</small></div><small id="f-pv"></small></div>
 <label>Data<input class="in" id="f-t" type="date" value="${t.date}"></label>
 <label>Categoria<select class="in" id="f-c">${opts()}</select></label>
 <label>Conta<select class="in" id="f-a">${S.acc.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>
 <label class="chk"><input type="checkbox" id="f-p" ${t.paid?'checked':''}> Já efetivado</label>
 <button class="btn" data-a="save">Salvar lançamento</button>${id?'<button class="glass pill danger" data-a="del">Excluir lançamento</button>'+(t.g?'<button class="glass pill danger" data-a="delg">Excluir todas as repetições</button>':''):''}`);
 $('#f-m').value=tt==='in'?'m':'t';
 if(t.cat)$('#f-c').value=t.cat;$('#f-a').value=t.acc}

function accForm(id){
 const a=S.acc.find(x=>x.id===id)||{name:'',ini:0};aid=id||null;
 sheet(`<h2>${id?'Editar':'Nova'} conta</h2><label>Nome<input class="in" id="g-n" value="${esc(a.name)}"></label><label>Saldo inicial (R$)<input class="in" id="g-i" inputmode="decimal" value="${String(a.ini).replace('.',',')}"></label>
 <button class="btn" data-a="sacc">Salvar conta</button>${id?'<button class="glass pill danger" data-a="dacc">Excluir conta</button>':''}`)}

const addm=(d,k)=>{const [y,m,dd]=d.split('-').map(Number),l=new Date(y,m+k,0).getDate(),x=new Date(y,m-1+k,Math.min(dd,l));return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function pv(){const e=$('#f-pv');if(!e||$('#f-par').hidden)return;const md=$('#f-m').value,fx=md==='f';$('#f-np').hidden=fx;$('#f-cp').hidden=fx;const n=parseInt($('#f-n').value)||1,v=num($('#f-v').value),t=md==='t';e.textContent=v>0?(fx?`${brl(v)} por mês, sem data final (lançado para os próximos 5 anos)`:n>1?(t?`${n}× de ${brl(v/n)} (total ${brl(v)})`:`${n}× de ${brl(v)} (total ${brl(v*n)})`):''):''}
const num=s=>{s=s.trim();return parseFloat(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)};
const arm=b=>{if(b.dataset.armed)return true;b.dataset.armed=1;b.textContent='Toque de novo para confirmar';return false};

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a],[data-v]'),bg=e.target.id==='sheet';
 if(bg)return close();if(!b)return;
 if(b.dataset.v){if(b.dataset.v===view)return;const d=ORDER.indexOf(b.dataset.v)>ORDER.indexOf(view)?1:-1;view=b.dataset.v;return swap(d)}
 const a=b.dataset.a;
 if(a==='pm'||a==='nm'){mon=shift(mon,a==='pm'?-1:1);swap(a==='pm'?-1:1)}
 else if(a==='x')close();
 else if(a==='edit')txForm(b.dataset.id);
 else if(a==='tt'){tt=b.dataset.t;document.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('on',x===b));$('#f-c').innerHTML=opts();$('#f-m').value=tt==='in'?'m':'t';pv()}
 else if(a==='save'){
  const d=$('#f-d').value.trim(),v=num($('#f-v').value),dt=$('#f-t').value;
  if(!d||!(v>0)||!dt)return toast('Informe descrição, valor maior que zero e data');
  const base={type:tt,cat:$('#f-c').value,acc:$('#f-a').value},pd=$('#f-p').checked,r2=x=>Math.round(x*100)/100;
  if(tid){const o=S.tx.find(x=>x.id===tid);Object.assign(o,base,{desc:d,val:r2(v),date:dt,paid:pd})}
  else{const fx=$('#f-m').value==='f',n=fx?60:Math.max(1,Math.min(60,parseInt($('#f-n').value)||1)),tot=!fx&&n>1&&$('#f-m').value==='t',each=tot?r2(v/n):r2(v),g=n>1?uid():undefined;
   const c0=fx?1:Math.min(n,Math.max(1,parseInt($('#f-c0').value)||1));
   for(let k=0;k<n;k++){const dk=addm(dt,k-(c0-1));S.tx.push({...base,id:uid(),g,fixo:fx||undefined,desc:n>1&&!fx?`${d} (${k+1}/${n})`:d,val:tot&&k===n-1?r2(v-each*(n-1)):each,date:dk,paid:pd&&(k===c0-1||dk<=today())})}}
  save();close();render();toast('Lançamento salvo')}
 else if(a==='del'){if(!arm(b))return;S.tx=S.tx.filter(x=>x.id!==tid);save();close();render();toast('Lançamento excluído')}
 else if(a==='delg'){if(!arm(b))return;const g=S.tx.find(x=>x.id===tid).g;S.tx=S.tx.filter(x=>x.g!==g);save();close();render();toast('Repetições excluídas')}
 else if(a==='nacc')accForm();
 else if(a==='eacc')accForm(b.dataset.id);
 else if(a==='sacc'){
  const n=$('#g-n').value.trim(),i=num($('#g-i').value||'0');
  if(!n||isNaN(i))return toast('Informe o nome e um saldo inicial válido');
  if(aid){const x=S.acc.find(y=>y.id===aid);x.name=n;x.ini=i}else S.acc.push({id:uid(),name:n,ini:i});
  save();close();render();toast('Conta salva')}
 else if(a==='dacc'){
  if(S.acc.length<2||S.tx.some(t=>t.acc===aid))return toast('Só é possível excluir uma conta sem lançamentos e se houver outra conta');
  if(!arm(b))return;S.acc=S.acc.filter(x=>x.id!==aid);save();close();render();toast('Conta excluída')}
 else if(a==='exp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download='aero-financas-'+today()+'.json';l.click();toast('Backup exportado')}
});
document.addEventListener('input',e=>{
 if(['f-v','f-n','f-m'].includes(e.target.id))pv();
 if((e.target.id||'').startsWith('c-')){const c=S.cfg;c.mute=!$('#c-mute').checked;c.vol=+$('#c-vol').value;c.wave=$('#c-wave').checked;c.ws=+$('#c-ws').value;c.wi=+$('#c-wi').value;c.anim=$('#c-anim').checked;applyCfg();save()}
 if(e.target.id==='q'){q=e.target.value;render(false);const i=$('#q');i.focus();i.setSelectionRange(q.length,q.length)}});
document.addEventListener('change',e=>{
 if(e.target.id!=='imp'||!e.target.files[0])return;
 const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.tx)||!Array.isArray(d.acc)||!d.acc.length)throw 0;if(!confirm('Substituir todos os dados atuais pelo backup?'))return;S=d;S.cfg=S.cfg||{vol:.12,mute:false,wave:true,ws:1,wi:1,anim:true};save();applyTheme();applyCfg();render();toast('Backup importado')}catch(x){toast('Arquivo de backup inválido')}};r.readAsText(e.target.files[0])});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('#add').onclick=()=>txForm();
$('#theme').onclick=()=>{S.theme=S.theme==='dark'?'light':'dark';applyTheme();save()};
function cfgSheet(){const c=S.cfg;sheet(`<h2>Ajustes</h2>
 <label class="chk"><input type="checkbox" id="c-mute" ${c.mute?'':'checked'}> Som de fundo</label>
 <label>Volume<input type="range" class="rg" id="c-vol" min="0" max="1" step=".01" value="${c.vol}"></label>
 <label class="chk"><input type="checkbox" id="c-wave" ${c.wave?'checked':''}> Ondas animadas no fundo</label>
 <label>Velocidade das ondas<input type="range" class="rg" id="c-ws" min=".2" max="3" step=".1" value="${c.ws}"></label>
 <label>Intensidade das ondas<input type="range" class="rg" id="c-wi" min=".3" max="2" step=".1" value="${c.wi}"></label>
 <label class="chk"><input type="checkbox" id="c-anim" ${c.anim?'checked':''}> Animações da interface</label>`)}
let started=false;const bgm=$('#bgm');
function start(){if(S.cfg.mute)return;bgm.play().then(()=>{started=true}).catch(()=>{})}
function applyCfg(){const c=S.cfg;bgm.volume=c.vol;document.documentElement.dataset.anim=c.anim?'1':'0';$('#waves').style.display=c.wave?'':'none';if(c.mute){bgm.pause();started=false}else if(!started)start()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();started=false}else start()});addEventListener('pagehide',()=>{bgm.pause();started=false});
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{if(!started)start()}));
const cv=$('#waves'),cx=cv.getContext('2d');let W,H,R,t=0,last=0;
function size(){R=Math.min(devicePixelRatio||1,1.5);W=cv.width=innerWidth*R;H=cv.height=innerHeight*R}
addEventListener('resize',size);size();
function draw(ts){requestAnimationFrame(draw);const dt=Math.min((ts-last)/1000,.05);last=ts;const c=S.cfg;if(!c.wave||document.hidden)return;t+=dt*c.ws;cx.clearRect(0,0,W,H);const dk=S.theme==='dark';
 for(let i=0;i<5;i++){const b=H*(.26+.13*i),a=(22+10*i)*c.wi*R,f=(1.1+i*.35)/W*6.28,p=t*(.35+.12*i)+i*1.7;cx.beginPath();
  for(let x=0;x<=W;x+=12*R){const y=b+Math.sin(x*f+p)*a+Math.sin(x*f*.5-p*.7)*a*.6;x?cx.lineTo(x,y):cx.moveTo(x,y)}
  cx.lineWidth=1.5*R;cx.strokeStyle=dk?'rgba(140,220,255,.4)':'rgba(255,255,255,.7)';cx.stroke();cx.lineTo(W,H);cx.lineTo(0,H);cx.closePath();
  const g=cx.createLinearGradient(0,b-a,0,b+a*3);g.addColorStop(0,dk?'rgba(80,190,255,.22)':'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.fill()}}
requestAnimationFrame(draw);
$('#cfg').onclick=cfgSheet;
const it=$('#intro');let gone=false;const hide=()=>{if(gone)return;gone=true;it.classList.add('out');setTimeout(()=>it.remove(),800)};
it.addEventListener('pointerdown',hide);setTimeout(hide,8000);
applyCfg();applyTheme();render();
