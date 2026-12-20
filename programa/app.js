/* ============ DADOS ============ */
const KEY='programa_v1';
const uid=()=>Math.random().toString(36).slice(2,10);
const COLORS=['#D84807','#2F6FED','#2fbf71','#a855f7','#f0b429','#e5484d','#14b8a6','#64748b'];
const PHASES=['Ideia','Validação','Desenvolvimento','Lançamento','Vendendo','Escala'];
const ZERO=[
 ['Ideia e mercado',['Definir o nome da empresa/produto','Definir a dor principal que o produto resolve','Definir o público-alvo (persona)','Pesquisar concorrentes e referências','Escrever a proposta de valor em 1 frase']],
 ['Oferta',['Definir o produto principal (MVP)','Definir preço e forma de pagamento','Criar bônus / upsell / order bump','Definir garantia e política de reembolso']],
 ['Marca',['Criar logo e identidade visual (cores e fontes)','Registrar domínio','Criar @ no Instagram / TikTok / YouTube','Criar e-mail profissional']],
 ['Estrutura',['Abrir CNPJ / MEI','Configurar plataforma de checkout','Configurar entrega do produto','Criar página de vendas (landing page)','Instalar Pixel e analytics']],
 ['Lançamento',['Produzir criativos e vídeos de anúncio','Configurar campanhas de tráfego pago','Montar atendimento (WhatsApp)','Primeira venda!','Coletar depoimentos e feedbacks']],
 ['Crescimento',['Acompanhar métricas semanalmente','Testar novos criativos (testes A/B)','Criar novos produtos para a base','Automatizar processos']]
];
function seedCompany(name,color,branches,products){
  const root={id:uid(),text:name,x:0,y:0,parent:null,root:true};
  const nodes=[root];
  branches.forEach((b,i)=>{
    const a=(i/branches.length)*Math.PI*2-Math.PI/2;
    const n={id:uid(),text:b[0],x:Math.cos(a)*280,y:Math.sin(a)*190,parent:root.id};
    nodes.push(n);
    (b[1]||[]).forEach((c,j)=>{
      const a2=a+(j-(b[1].length-1)/2)*0.38;
      nodes.push({id:uid(),text:c,x:Math.cos(a2)*500,y:Math.sin(a2)*330,parent:n.id});
    });
  });
  return {id:uid(),name,color,nodes,view:null,tasks:[],zero:{},products:products.map(p=>({id:uid(),name:p[0],phase:p[1],note:''})),
    metrics:[],goals:[],notes:'',files:[]};
}
function defaultState(){
  const hq=seedCompany('Haja Quant','#D84807',[
    ['Produtos',['Robô Fimathe','E-book Dominando o SMC','Analisador de mercado']],
    ['Marketing',['Reels e carrosséis','Tráfego pago','Stories']],
    ['Vendas',['Checkout','Atendimento WhatsApp']],
    ['Ideias',[]]
  ],[['Robô Fimathe',4],['E-book Dominando o SMC',3],['Analisador de mercado',2]]);
  hq.tasks=[{id:uid(),text:'Criar novo criativo do Robô Fimathe',prio:'alta',due:'',done:false},{id:uid(),text:'Responder dúvidas no WhatsApp',prio:'media',due:'',done:false}];
  const vb=seedCompany('Verbalis Movies','#2F6FED',[
    ['Produtos',['Pacote Friends (Anki)','Planilha de frases (upsell)']],
    ['Marketing',['Vídeos UGC','Landing page']],
    ['Vendas',['Cakto','Entrega via Drive']],
    ['Próximas séries',[]]
  ],[['Pacote Friends',4],['Planilha de frases',0]]);
  return {companies:[hq,vb],current:hq.id};
}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.companies||!S.companies.length)S=defaultState();
const C=()=>S.companies.find(c=>c.id===S.current)||S.companies[0];
let saveT;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Armazenamento cheio')}},200)}
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const $=s=>document.querySelector(s);
const money=v=>'R$ '+(+v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

/* ============ IndexedDB p/ arquivos ============ */
let db;const dbReady=new Promise(r=>{const q=indexedDB.open('programa_files',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{db=q.result;r()};q.onerror=()=>r()});
const idbPut=(k,v)=>dbReady.then(()=>new Promise(r=>{const t=db.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=r}));
const idbGet=k=>dbReady.then(()=>new Promise(r=>{const q=db.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result)}));
const idbDel=k=>dbReady.then(()=>new Promise(r=>{const t=db.transaction('f','readwrite');t.objectStore('f').delete(k);t.oncomplete=r}));

/* ============ HEADER ============ */
function renderCompanies(){
  $('#companies').innerHTML=S.companies.map(c=>`<button class="chip ${c.id===S.current?'on':''}" data-id="${c.id}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('');
  document.documentElement.style.setProperty('--accent',C().color);
}
$('#companies').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;S.current=b.dataset.id;save();renderAll(true)};
$('#companies').ondblclick=e=>{const b=e.target.closest('.chip');if(b)editCompany(b.dataset.id)};
$('#addCompany').onclick=()=>editCompany(null);
function editCompany(id){
  const c=id?S.companies.find(x=>x.id===id):null;
  let col=c?c.color:COLORS[S.companies.length%COLORS.length];
  modal(`<h3>${c?'Editar empresa':'Nova empresa'}</h3>
   <div class="stack"><input id="mName" placeholder="Nome da empresa" value="${esc(c?c.name:'')}">
   <div class="row" id="mCols">${COLORS.map(k=>`<button class="sw" data-c="${k}" style="width:28px;height:28px;border-radius:50%;background:${k};border:3px solid ${k===col?'#fff':'transparent'}"></button>`).join('')}</div>
   <div class="row" style="justify-content:space-between">${c&&S.companies.length>1?'<button class="btn" id="mDel" style="color:var(--bad)">Excluir</button>':'<span></span>'}
   <div class="row"><button class="btn" id="mCancel">Cancelar</button><button class="btn pri" id="mOk">Salvar</button></div></div></div>`);
  $('#mCols').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;col=b.dataset.c;[...$('#mCols').children].forEach(x=>x.style.borderColor=x.dataset.c===col?'#fff':'transparent')};
  $('#mCancel').onclick=closeModal;
  if($('#mDel'))$('#mDel').onclick=()=>{if(!confirm('Excluir '+c.name+' e todos os dados?'))return;S.companies=S.companies.filter(x=>x!==c);S.current=S.companies[0].id;save();closeModal();renderAll(true)};
  $('#mOk').onclick=()=>{const n=$('#mName').value.trim();if(!n)return;
    if(c){c.name=n;c.color=col;const r=c.nodes.find(x=>x.root);if(r)r.text=n}
    else{const nc=seedCompany(n,col,[['Produtos',[]],['Marketing',[]],['Vendas',[]],['Ideias',[]]],[]);S.companies.push(nc);S.current=nc.id}
    save();closeModal();renderAll(true)};
  setTimeout(()=>$('#mName').focus(),50);
}
function modal(html){$('#modalBox').innerHTML=html;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on')}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};

/* ============ ABAS ============ */
document.querySelectorAll('.tabs').forEach(t=>t.onclick=e=>{
  const b=e.target.closest('.tab');if(!b)return;
  t.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));
  t.parentElement.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='pane-'+b.dataset.pane));
});

/* ============ MAPA MENTAL ============ */
const center=$('#center'),world=$('#world'),nodesEl=$('#nodes'),edges=$('#edges');
let view={x:0,y:0,k:1},sel=null;
function applyView(){world.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.k})`;C().view=view;save()}
function fit(){
  const ns=C().nodes;if(!ns.length)return;
  const xs=ns.map(n=>n.x),ys=ns.map(n=>n.y);
  const minX=Math.min(...xs)-140,maxX=Math.max(...xs)+140,minY=Math.min(...ys)-60,maxY=Math.max(...ys)+60;
  const w=center.clientWidth,h=center.clientHeight;
  const k=Math.min(1.2,Math.max(.25,Math.min(w/(maxX-minX),h/(maxY-minY))));
  view={k,x:w/2-(minX+maxX)/2*k,y:h/2-(minY+maxY)/2*k+20};applyView();
}
function colorOf(n){
  const ns=C().nodes;let cur=n;
  while(cur){if(cur.color)return cur.color;if(cur.root)return C().color;cur=ns.find(x=>x.id===cur.parent)}
  return '#3a4050';
}
function renderMap(){
  const c=C();
  nodesEl.innerHTML=c.nodes.map(n=>{
    const col=n.root?c.color:colorOf(n);
    return `<div class="node ${n.root?'root':''} ${n.note?'note':''} ${sel===n.id?'sel':''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;--c:${col}">${esc(n.text)}</div>`;
  }).join('');
  drawEdges();
  $('#ctool').style.visibility=sel?'visible':'hidden';
}
function drawEdges(){
  const c=C();let p='';
  c.nodes.forEach(n=>{if(!n.parent)return;const a=c.nodes.find(x=>x.id===n.parent);if(!a)return;
    const mx=(a.x+n.x)/2;
    p+=`<path d="M${a.x},${a.y} C${mx},${a.y} ${mx},${n.y} ${n.x},${n.y}" stroke="${colorOf(n)}" stroke-width="${a.root?4:2.5}" fill="none" opacity=".75" stroke-linecap="round"/>`});
  edges.innerHTML=p;
}
$('#swatches').innerHTML=COLORS.map(k=>`<button class="sw" data-color="${k}" style="background:${k}"></button>`).join('');
function addNode(parentId,note){
  const c=C(),par=c.nodes.find(n=>n.id===parentId)||c.nodes.find(n=>n.root);
  const kids=c.nodes.filter(n=>n.parent===par.id);
  let dx=par.root?260:220,dy=0;
  if(!par.root){const gp=c.nodes.find(n=>n.id===par.parent);if(gp&&par.x<gp.x)dx=-220}
  if(par.root){const a=kids.length*0.9;dx=Math.cos(a)*280;dy=Math.sin(a)*190}
  else dy=(kids.length)*64-(kids.length?32:0);
  const n={id:uid(),text:note?'Nota':'Novo tópico',x:par.x+dx,y:par.y+dy,parent:note?null:par.id,note:!!note};
  if(note){n.x=par.x+60;n.y=par.y+120}
  c.nodes.push(n);sel=n.id;save();renderMap();startEdit(n.id);
}
function startEdit(id){
  const el=nodesEl.querySelector(`[data-id="${id}"]`);if(!el)return;
  el.contentEditable=true;el.focus();
  const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);
  el.onblur=()=>{el.contentEditable=false;const n=C().nodes.find(x=>x.id===id);if(n){n.text=el.innerText.trim()||'—';if(n.root){C().name=n.text;renderCompanies()}save();renderMap()}};
  el.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();el.blur()}if(e.key==='Escape')el.blur();e.stopPropagation()};
}
function delNode(id){
  const c=C(),n=c.nodes.find(x=>x.id===id);if(!n||n.root)return;
  const kill=new Set([id]);let ch=true;while(ch){ch=false;c.nodes.forEach(x=>{if(x.parent&&kill.has(x.parent)&&!kill.has(x.id)){kill.add(x.id);ch=true}})}
  c.nodes=c.nodes.filter(x=>!kill.has(x.id));sel=null;save();renderMap();
}
$('#ctool').onclick=e=>{
  const b=e.target.closest('button');if(!b||!sel)return;const c=C(),n=c.nodes.find(x=>x.id===sel);if(!n)return;
  if(b.dataset.color){n.color=b.dataset.color;if(n.root){c.color=b.dataset.color;renderCompanies()}save();renderMap();return}
  const a=b.dataset.act;
  if(a==='child')addNode(n.id);
  if(a==='sibling')addNode(n.parent||n.id);
  if(a==='note')addNode(n.id,true);
  if(a==='edit')startEdit(n.id);
  if(a==='del')delNode(n.id);
  if(a==='task'){c.tasks.unshift({id:uid(),text:n.text,prio:'media',due:'',done:false});save();renderTasks();toast('Tarefa criada: '+n.text)}
};
// interação: arrastar nós, pan, zoom, pinch
let drag=null;const pts=new Map();let pinch=null;
center.addEventListener('pointerdown',e=>{
  if(e.target.closest('.ctool,.zoom'))return;
  const nodeEl=e.target.closest('.node');
  if(nodeEl&&nodeEl.isContentEditable)return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:view.k,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};drag=null;return}
  center.setPointerCapture(e.pointerId);
  if(nodeEl){const n=C().nodes.find(x=>x.id===nodeEl.dataset.id);
    // arrastar o nó leva os filhos junto
    const sub=[n];const ids=new Set([n.id]);let ch=true;while(ch){ch=false;C().nodes.forEach(x=>{if(x.parent&&ids.has(x.parent)&&!ids.has(x.id)){ids.add(x.id);sub.push(x);ch=true}})}
    drag={type:'node',n,sub:sub.map(s=>({s,x:s.x,y:s.y})),sx:e.clientX,sy:e.clientY,moved:false};
    if(sel!==n.id){sel=n.id;nodesEl.querySelectorAll('.node').forEach(el=>el.classList.toggle('sel',el.dataset.id===sel));$('#ctool').style.visibility='visible'}
  }else{drag={type:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false}}
});
center.addEventListener('pointermove',e=>{
  if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(pinch.k*d/pinch.d,pinch.cx,pinch.cy,true);return}
  if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;
  if(drag.type==='pan'){view.x=drag.vx+dx;view.y=drag.vy+dy;world.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.k})`}
  else if(drag.moved){drag.sub.forEach(o=>{o.s.x=o.x+dx/view.k;o.s.y=o.y+dy/view.k;const el=nodesEl.querySelector(`[data-id="${o.s.id}"]`);if(el){el.style.left=o.s.x+'px';el.style.top=o.s.y+'px'}});drawEdges()}
});
function endPtr(e){
  pts.delete(e.pointerId);if(pts.size<2)pinch=null;
  if(!drag)return;
  if(drag.type==='pan'&&!drag.moved&&sel){sel=null;renderMap()}
  if(drag.moved){save();if(drag.type==='pan')applyView()}
  drag=null;
}
center.addEventListener('pointerup',endPtr);center.addEventListener('pointercancel',endPtr);
center.addEventListener('dblclick',e=>{const el=e.target.closest('.node');if(el){startEdit(el.dataset.id)}else{
  const r=center.getBoundingClientRect();const c=C();
  const n={id:uid(),text:'Nota',x:(e.clientX-r.left-view.x)/view.k,y:(e.clientY-r.top-view.y)/view.k,parent:null,note:true};
  c.nodes.push(n);sel=n.id;save();renderMap();startEdit(n.id)}});
function zoomAt(k,cx,cy,raw){
  const r=center.getBoundingClientRect();k=Math.min(2.5,Math.max(.2,k));
  const px=cx-r.left,py=cy-r.top;
  view.x=px-(px-view.x)*k/view.k;view.y=py-(py-view.y)*k/view.k;view.k=k;applyView();
}
center.addEventListener('wheel',e=>{e.preventDefault();zoomAt(view.k*Math.exp(-e.deltaY*0.0015),e.clientX,e.clientY)},{passive:false});
$('#zIn').onclick=()=>{const r=center.getBoundingClientRect();zoomAt(view.k*1.2,r.left+r.width/2,r.top+r.height/2)};
$('#zOut').onclick=()=>{const r=center.getBoundingClientRect();zoomAt(view.k/1.2,r.left+r.width/2,r.top+r.height/2)};
$('#zFit').onclick=fit;
document.addEventListener('keydown',e=>{
  if(!sel||e.target.closest('input,textarea,[contenteditable=true]'))return;
  const n=C().nodes.find(x=>x.id===sel);if(!n)return;
  if(e.key==='Tab'){e.preventDefault();addNode(n.id)}
  else if(e.key==='Enter'){e.preventDefault();addNode(n.parent||n.id)}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delNode(n.id)}
  else if(e.key==='F2'){startEdit(n.id)}
});

/* ============ ARQUIVOS ============ */
function renderFiles(){
  const c=C();
  const folders=[...new Set(c.files.map(f=>f.folder||'Geral'))];
  $('#pane-files').innerHTML=`
   <div class="drop" id="drop">Arraste arquivos aqui<br><button class="btn sm pri" id="upBtn" style="margin-top:8px">Enviar arquivos</button></div>
   <div class="row" style="margin-top:10px"><input id="fFolder" placeholder="Pasta (ex: Criativos)" list="fl"><datalist id="fl">${folders.map(f=>`<option value="${esc(f)}">`).join('')}</datalist></div>
   <div class="row" style="margin-top:8px"><input id="lName" placeholder="Nome do link"><input id="lUrl" placeholder="https://..."><button class="btn sm" id="lAdd">+ Link</button></div>
   <input id="fSearch" placeholder="Buscar arquivos..." style="margin-top:12px">
   <div id="fList"></div>`;
  const list=()=>{const q=($('#fSearch').value||'').toLowerCase();
    const fs=c.files.filter(f=>f.name.toLowerCase().includes(q));
    const groups={};fs.forEach(f=>(groups[f.folder||'Geral']=groups[f.folder||'Geral']||[]).push(f));
    $('#fList').innerHTML=Object.keys(groups).length?Object.entries(groups).map(([g,arr])=>`<div class="folder">📁 ${esc(g)} <span>(${arr.length})</span></div>`+arr.map(f=>{
      const ext=f.link?'URL':(f.name.split('.').pop()||'').slice(0,4).toUpperCase();
      return `<div class="item"><div class="ficon">${esc(ext)}</div><div class="grow"><div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div><div class="small muted">${f.link?esc(f.url):fmtSize(f.size)+' · '+new Date(f.date).toLocaleDateString('pt-BR')}</div></div><button class="btn sm" data-open="${f.id}">Abrir</button><button class="x" data-delf="${f.id}">×</button></div>`}).join('')).join('')
    :'<p class="muted small" style="margin-top:14px">Nenhum arquivo ainda. Guarde aqui contratos, criativos, PDFs, logos, links do Drive, da Cakto, etc.</p>';
  };
  list();$('#fSearch').oninput=list;
  $('#upBtn').onclick=()=>$('#fileInput').click();
  const d=$('#drop');d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');
  d.ondrop=e=>{e.preventDefault();d.classList.remove('over');addFiles(e.dataTransfer.files)};
  $('#lAdd').onclick=()=>{let u=$('#lUrl').value.trim();if(!u)return;if(!/^https?:/i.test(u))u='https://'+u;
    c.files.unshift({id:uid(),name:$('#lName').value.trim()||u,url:u,link:true,folder:$('#fFolder').value.trim()||'Links',date:Date.now()});save();renderFiles()};
  $('#fList').onclick=async e=>{
    const o=e.target.closest('[data-open]'),dl=e.target.closest('[data-delf]');
    if(o){const f=c.files.find(x=>x.id===o.dataset.open);if(f.link)return window.open(f.url,'_blank');
      const blob=await idbGet(f.id);if(!blob)return alert('Arquivo não encontrado neste navegador.');
      const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.target='_blank';
      if(!/^(image|video|audio)\/|pdf|text/.test(blob.type))a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
    if(dl){if(!confirm('Excluir este item?'))return;idbDel(dl.dataset.delf);c.files=c.files.filter(x=>x.id!==dl.dataset.delf);save();renderFiles()}
  };
}
const fmtSize=b=>b>1e6?(b/1e6).toFixed(1)+' MB':Math.max(1,Math.round(b/1e3))+' KB';
$('#fileInput').onchange=e=>{addFiles(e.target.files);e.target.value=''};
async function addFiles(fl){const c=C();const folder=($('#fFolder')&&$('#fFolder').value.trim())||'Geral';
  for(const f of fl){const id=uid();await idbPut(id,f);c.files.unshift({id,name:f.name,size:f.size,folder,date:Date.now()})}
  save();renderFiles();toast(fl.length+' arquivo(s) salvo(s)')}

/* ============ TAREFAS ============ */
let taskFilter='todas';
function renderTasks(){
  const c=C();
  const t=c.tasks.filter(x=>taskFilter==='todas'||(taskFilter==='abertas'?!x.done:x.done));
  const open=c.tasks.filter(x=>!x.done).length;
  $('#pane-tasks').innerHTML=`
   <div class="stack"><input id="tText" placeholder="O que precisa ser feito?">
   <div class="row"><select id="tPrio"><option value="alta">Prioridade alta</option><option value="media" selected>Média</option><option value="baixa">Baixa</option></select><input id="tDue" type="date"><button class="btn pri" id="tAdd">Adicionar</button></div>
   <div class="seg">${['todas','abertas','feitas'].map(f=>`<button data-f="${f}" class="${taskFilter===f?'on':''}">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div>
   <p class="small muted">${open} aberta(s) · ${c.tasks.length-open} concluída(s)</p></div>
   <div id="tList" style="margin-top:10px">${t.map(x=>{
     const late=x.due&&!x.done&&x.due<new Date().toISOString().slice(0,10);
     return `<div class="item ${x.done?'done':''}"><button class="check ${x.done?'on':''}" data-tg="${x.id}">${x.done?'✓':''}</button><div class="grow">${esc(x.text)}${x.due?`<div class="small" style="color:${late?'var(--bad)':'var(--muted)'}">${late?'Atrasada · ':''}${x.due.split('-').reverse().join('/')}</div>`:''}</div><span class="tag p-${x.prio}">${x.prio}</span><button class="x" data-dt="${x.id}">×</button></div>`}).join('')||'<p class="muted small">Nenhuma tarefa aqui.</p>'}</div>`;
  const add=()=>{const v=$('#tText').value.trim();if(!v)return;c.tasks.unshift({id:uid(),text:v,prio:$('#tPrio').value,due:$('#tDue').value,done:false});save();renderTasks();$('#tText').focus()};
  $('#tAdd').onclick=add;$('#tText').onkeydown=e=>{if(e.key==='Enter')add()};
  $('#pane-tasks').querySelector('.seg').onclick=e=>{const b=e.target.closest('button');if(b){taskFilter=b.dataset.f;renderTasks()}};
  $('#tList').onclick=e=>{const g=e.target.closest('[data-tg]'),d=e.target.closest('[data-dt]');
    if(g){const x=c.tasks.find(y=>y.id===g.dataset.tg);x.done=!x.done;save();renderTasks()}
    if(d){c.tasks=c.tasks.filter(y=>y.id!==d.dataset.dt);save();renderTasks()}};
}

/* ============ DO ZERO (checklist) ============ */
function renderZero(){
  const c=C();let total=0,done=0;
  const html=ZERO.map(([g,items],gi)=>{
    const rows=items.map((it,ii)=>{const k=gi+'-'+ii;total++;const on=!!c.zero[k];if(on)done++;
      return `<div class="item ${on?'done':''}" data-z="${k}" style="cursor:pointer"><span class="check ${on?'on':''}">${on?'✓':''}</span><div class="grow" style="white-space:normal">${esc(it)}</div></div>`}).join('');
    return `<h3 style="margin-top:16px">${gi+1}. ${g}</h3>${rows}`}).join('');
  const custom=(c.zeroCustom||[]).map(x=>`<div class="item ${x.done?'done':''}" data-zc="${x.id}" style="cursor:pointer"><span class="check ${x.done?'on':''}">${x.done?'✓':''}</span><div class="grow">${esc(x.text)}</div><button class="x" data-zcd="${x.id}">×</button></div>`).join('');
  (c.zeroCustom||[]).forEach(x=>{total++;if(x.done)done++});
  const pct=total?Math.round(done/total*100):0;
  $('#pane-zero').innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><b>Passo a passo: empresa do zero</b><b>${pct}%</b></div><div class="bar" style="margin-top:8px"><b style="width:${pct}%"></b></div><p class="small muted" style="margin-top:6px">${done} de ${total} etapas</p></div>
   ${html}<h3 style="margin-top:16px">Etapas personalizadas</h3>${custom}
   <div class="row" style="margin-top:8px"><input id="zText" placeholder="Adicionar etapa..."><button class="btn" id="zAdd">+</button></div>`;
  $('#pane-zero').onclick=e=>{
    const del=e.target.closest('[data-zcd]');if(del){c.zeroCustom=c.zeroCustom.filter(x=>x.id!==del.dataset.zcd);save();renderZero();return}
    const z=e.target.closest('[data-z]');if(z){c.zero[z.dataset.z]=!c.zero[z.dataset.z];save();renderZero();return}
    const zc=e.target.closest('[data-zc]');if(zc){const x=c.zeroCustom.find(y=>y.id===zc.dataset.zc);x.done=!x.done;save();renderZero()}
  };
  const add=()=>{const v=$('#zText').value.trim();if(!v)return;(c.zeroCustom=c.zeroCustom||[]).push({id:uid(),text:v,done:false});save();renderZero()};
  $('#zAdd').onclick=add;$('#zText').onkeydown=e=>{if(e.key==='Enter')add()};
}

/* ============ MÉTRICAS ============ */
function renderMetrics(){
  const c=C();const m=[...c.metrics].sort((a,b)=>a.month.localeCompare(b.month));
  const last=m[m.length-1]||{},prev=m[m.length-2]||{};
  const lucro=x=>(+x.receita||0)-(+x.gasto||0);
  const cac=x=>x.vendas?(+x.gasto||0)/x.vendas:0;
  const conv=x=>x.leads?(x.vendas/x.leads*100):0;
  const ticket=x=>x.vendas?(+x.receita||0)/x.vendas:0;
  const delta=(a,b)=>{if(!b)return'';const d=(a-b)/Math.abs(b)*100;return `<div class="d" style="color:${d>=0?'var(--ok)':'var(--bad)'}">${d>=0?'▲':'▼'} ${Math.abs(d).toFixed(0)}% vs mês anterior</div>`};
  const k=(lbl,val,d)=>`<div class="kpi"><small>${lbl}</small><b>${val}</b>${d||''}</div>`;
  const max=Math.max(1,...m.map(x=>+x.receita||0));
  const bars=m.slice(-8).map(x=>{const h=(+x.receita||0)/max*100;const lh=Math.max(0,lucro(x))/max*100;
    return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div style="height:110px;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:2px"><div title="Receita" style="width:40%;height:${h}%;background:var(--accent);border-radius:4px 4px 0 0"></div><div title="Lucro" style="width:40%;height:${lh}%;background:var(--ok);border-radius:4px 4px 0 0"></div></div><span class="small muted">${x.month.slice(5)}/${x.month.slice(2,4)}</span></div>`}).join('');
  const thisMonth=new Date().toISOString().slice(0,7);
  $('#pane-metrics').innerHTML=`
   <h3>${m.length?'Último mês: '+last.month.split('-').reverse().join('/'):'Métricas de '+esc(c.name)}</h3>
   <div class="kpis">
    ${k('Faturamento',money(last.receita),delta(+last.receita||0,+prev.receita||0))}
    ${k('Lucro',money(lucro(last)),delta(lucro(last),prev.month?lucro(prev):0))}
    ${k('Vendas',last.vendas||0,delta(+last.vendas||0,+prev.vendas||0))}
    ${k('Leads',last.leads||0,delta(+last.leads||0,+prev.leads||0))}
    ${k('Ticket médio',money(ticket(last)))}
    ${k('CAC',money(cac(last)))}
    ${k('Conversão',conv(last).toFixed(1)+'%')}
    ${k('ROAS',last.gasto?((+last.receita||0)/last.gasto).toFixed(2)+'x':'—')}
   </div>
   ${m.length?`<div class="card" style="margin-top:12px"><div class="row small" style="gap:12px"><span><b style="color:var(--accent)">■</b> Receita</span><span><b style="color:var(--ok)">■</b> Lucro</span></div><div style="display:flex;gap:6px;margin-top:8px">${bars}</div></div>`:''}
   <h3 style="margin-top:16px">Lançar mês</h3>
   <div class="card stack">
    <input id="mMonth" type="month" value="${thisMonth}">
    <div class="row"><input id="mRec" type="number" step="0.01" placeholder="Faturamento R$"><input id="mGas" type="number" step="0.01" placeholder="Gasto anúncios R$"></div>
    <div class="row"><input id="mVen" type="number" placeholder="Vendas"><input id="mLea" type="number" placeholder="Leads"></div>
    <div class="row"><input id="mSeg" type="number" placeholder="Seguidores"><button class="btn pri" id="mSave">Salvar</button></div>
   </div>
   ${m.length?`<h3 style="margin-top:16px">Histórico</h3><table><tr><th>Mês</th><th>Fat.</th><th>Gasto</th><th>Vendas</th><th></th></tr>${m.slice().reverse().map(x=>`<tr><td>${x.month.split('-').reverse().join('/')}</td><td>${money(x.receita)}</td><td>${money(x.gasto)}</td><td>${x.vendas||0}</td><td><button class="x" data-dm="${x.month}">×</button></td></tr>`).join('')}</table>`:''}`;
  const fill=mo=>{const x=c.metrics.find(y=>y.month===mo)||{};$('#mRec').value=x.receita??'';$('#mGas').value=x.gasto??'';$('#mVen').value=x.vendas??'';$('#mLea').value=x.leads??'';$('#mSeg').value=x.seguidores??''};
  fill(thisMonth);$('#mMonth').onchange=e=>fill(e.target.value);
  $('#mSave').onclick=()=>{const mo=$('#mMonth').value;if(!mo)return;
    const x={month:mo,receita:+$('#mRec').value||0,gasto:+$('#mGas').value||0,vendas:+$('#mVen').value||0,leads:+$('#mLea').value||0,seguidores:+$('#mSeg').value||0};
    c.metrics=c.metrics.filter(y=>y.month!==mo);c.metrics.push(x);save();renderMetrics();toast('Mês salvo')};
  $('#pane-metrics').querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{c.metrics=c.metrics.filter(y=>y.month!==b.dataset.dm);save();renderMetrics()});
}

/* ============ FASES DOS PRODUTOS ============ */
function renderPhases(){
  const c=C();
  $('#pane-phases').innerHTML=`<p class="small muted">Toque nas barrinhas para mudar a fase de cada produto.</p>
   <div class="row" style="margin:10px 0"><input id="pName" placeholder="Novo produto"><button class="btn pri" id="pAdd">+</button></div>
   ${c.products.map(p=>`<div class="card" style="margin-top:8px"><div class="row"><b class="grow" style="flex:1">${esc(p.name)}</b><span class="tag" style="background:var(--bg);color:var(--accent)">${PHASES[p.phase]}</span><button class="x" data-dp="${p.id}">×</button></div>
    <div class="phases">${PHASES.map((ph,i)=>`<button title="${ph}" data-pp="${p.id}" data-i="${i}" class="${i<=p.phase?'on':''}"></button>`).join('')}</div>
    <div class="row small muted" style="justify-content:space-between;margin-top:4px"><span>Ideia</span><span>Escala</span></div>
    <textarea data-pn="${p.id}" rows="2" placeholder="Próximo passo / observações" style="margin-top:8px">${esc(p.note)}</textarea></div>`).join('')||'<p class="muted small">Nenhum produto.</p>'}
   <h3 style="margin-top:18px">Funil de fases</h3>
   ${PHASES.map((ph,i)=>{const n=c.products.filter(p=>p.phase===i).length;return `<div class="row small" style="margin-top:6px"><span style="width:110px">${ph}</span><div class="bar" style="flex:1"><b style="width:${c.products.length?n/c.products.length*100:0}%"></b></div><span style="width:20px;text-align:right">${n}</span></div>`}).join('')}`;
  const add=()=>{const v=$('#pName').value.trim();if(!v)return;c.products.push({id:uid(),name:v,phase:0,note:''});save();renderPhases()};
  $('#pAdd').onclick=add;$('#pName').onkeydown=e=>{if(e.key==='Enter')add()};
  $('#pane-phases').onclick=e=>{const b=e.target.closest('[data-pp]');if(b){c.products.find(p=>p.id===b.dataset.pp).phase=+b.dataset.i;save();renderPhases()}
    const d=e.target.closest('[data-dp]');if(d&&confirm('Remover produto?')){c.products=c.products.filter(p=>p.id!==d.dataset.dp);save();renderPhases()}};
  $('#pane-phases').querySelectorAll('[data-pn]').forEach(t=>t.oninput=()=>{c.products.find(p=>p.id===t.dataset.pn).note=t.value;save()});
}

/* ============ METAS ============ */
function renderGoals(){
  const c=C();
  $('#pane-goals').innerHTML=`<div class="card stack"><input id="gName" placeholder="Meta (ex: 100 vendas do robô)"><div class="row"><input id="gCur" type="number" placeholder="Atual"><input id="gTar" type="number" placeholder="Alvo"><input id="gDate" type="date"></div><button class="btn pri" id="gAdd">Adicionar meta</button></div>
   ${c.goals.map(g=>{const p=g.target?Math.min(100,g.current/g.target*100):0;return `<div class="card" style="margin-top:8px"><div class="row"><b style="flex:1">${esc(g.name)}</b><button class="x" data-dg="${g.id}">×</button></div>
   <div class="bar" style="margin-top:8px"><b style="width:${p}%;background:${p>=100?'var(--ok)':'var(--accent)'}"></b></div>
   <div class="row small muted" style="margin-top:6px;justify-content:space-between"><span><input type="number" value="${g.current}" data-gc="${g.id}" style="width:80px;padding:4px 6px"> de ${g.target}</span><span>${p.toFixed(0)}%${g.date?' · até '+g.date.split('-').reverse().join('/'):''}</span></div></div>`}).join('')||'<p class="muted small" style="margin-top:12px">Sem metas ainda.</p>'}`;
  $('#gAdd').onclick=()=>{const n=$('#gName').value.trim();if(!n)return;c.goals.push({id:uid(),name:n,current:+$('#gCur').value||0,target:+$('#gTar').value||0,date:$('#gDate').value});save();renderGoals()};
  $('#pane-goals').querySelectorAll('[data-dg]').forEach(b=>b.onclick=()=>{c.goals=c.goals.filter(g=>g.id!==b.dataset.dg);save();renderGoals()});
  $('#pane-goals').querySelectorAll('[data-gc]').forEach(i=>i.onchange=()=>{c.goals.find(g=>g.id===i.dataset.gc).current=+i.value||0;save();renderGoals()});
}

/* ============ NOTAS ============ */
function renderNotes(){
  const c=C();
  $('#pane-notes').innerHTML=`<h3>Bloco de notas — ${esc(c.name)}</h3><textarea id="nText" style="height:calc(100vh - 220px);min-height:240px;resize:vertical;line-height:1.5" placeholder="Ideias, copies, links, senhas NÃO 😉, dores dos clientes, roteiros...">${esc(c.notes)}</textarea><p class="small muted" style="margin-top:6px">Salvo automaticamente.</p>`;
  $('#nText').oninput=e=>{c.notes=e.target.value;save()};
}

/* ============ BACKUP ============ */
function menu(){
  modal(`<h3>Backup e dados</h3><div class="stack">
   <p class="small muted">Os dados ficam salvos neste navegador. Exporte um backup para levar para outro aparelho.</p>
   <button class="btn" id="bExp">⬇ Exportar backup (.json)</button>
   <button class="btn" id="bImp">⬆ Importar backup</button>
   <button class="btn" id="bEdit">✎ Editar empresa atual</button>
   <button class="btn" id="bReset" style="color:var(--bad)">Restaurar dados de exemplo</button>
   <button class="btn" onclick="closeModal()">Fechar</button></div>`);
  $('#bExp').onclick=()=>{const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='programa-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()};
  $('#bImp').onclick=()=>$('#importInput').click();
  $('#bEdit').onclick=()=>{closeModal();editCompany(S.current)};
  $('#bReset').onclick=()=>{if(confirm('Apagar tudo e voltar ao exemplo?')){S=defaultState();save();closeModal();renderAll(true)}};
}
$('#menuBtn').onclick=menu;
$('#importInput').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!d.companies)throw 0;S=d;save();closeModal();renderAll(true);toast('Backup importado')}catch(_){alert('Arquivo inválido')}});e.target.value=''};

/* ============ MOBILE ============ */
document.querySelector('.mobnav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.mob;
  if(m==='menu')return menu();
  document.querySelectorAll('.mobnav button').forEach(x=>x.classList.toggle('on',x===b));
  $('#left').classList.toggle('open',m==='left');$('#right').classList.toggle('open',m==='right')};

/* ============ UTIL ============ */
function toast(t){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:var(--panel2);border:1px solid var(--accent);padding:10px 16px;border-radius:10px;z-index:99;font-weight:600';document.body.appendChild(d);setTimeout(()=>d.remove(),2000)}
function renderAll(refit){
  sel=null;renderCompanies();renderMap();renderFiles();renderTasks();renderZero();renderMetrics();renderPhases();renderGoals();renderNotes();
  const v=C().view;if(v&&v.k){view={...v};applyView()}else fit();
}
renderAll(true);
let lastW=center.clientWidth;
window.addEventListener('resize',()=>{if(Math.abs(center.clientWidth-lastW)>40){lastW=center.clientWidth;fit()}});
requestAnimationFrame(()=>{if(!C().view||C()._fresh!==false){fit();C()._fresh=false}});
