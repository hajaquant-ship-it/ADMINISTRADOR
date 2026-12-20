'use strict';
/* Programa v2 · painel esquerdo: tarefas, do zero, arquivos, notas */
const LT=[['tasks','check','Tarefas'],['zero','rocket','Do zero'],['files','folder','Arquivos'],['notes','note','Notas']];
const TV={view:'list',f:'open',all:0};let NOTE=null,FFOLD='',FQ='';
const lb=()=>$('#lpBody');
function renderLeft(){const t=S.lt||'tasks';$('#lpTabs').innerHTML=LT.map(([k,i,n])=>`<button class="${t===k?'on':''}" data-t="${k}">${ic(i,16)}<span>${n}</span></button>`).join('');
 $('#app').classList.toggle('lpw',t==='tasks'&&TV.view==='kanban');lb().onclick=lb().oninput=lb().onchange=lb().ondrop=lb().ondragover=null;({tasks:rTasks,zero:rZero,files:rFiles,notes:rNotes})[t]()}
/* tarefas */
const PO={alta:0,media:1,baixa:2};
function rTasks(){const td=todayS(),c=C();let L=TV.all?S.companies.flatMap(co=>co.tasks.map(t=>({t,c:co}))):c.tasks.map(t=>({t,c}));
 const n={open:0,today:0,late:0};L.forEach(({t})=>{if(t.st!=='done'){n.open++;if(t.due===td)n.today++;if(t.due&&t.due<td)n.late++}});
 const F={all:()=>1,open:x=>x.t.st!=='done',today:x=>x.t.due===td&&x.t.st!=='done',late:x=>x.t.due&&x.t.due<td&&x.t.st!=='done',done:x=>x.t.st==='done'};
 const cmp=(a,b)=>((a.t.st==='done')-(b.t.st==='done'))||((a.t.due||'9999').localeCompare(b.t.due||'9999'))||(PO[a.t.p]-PO[b.t.p]);
 const list=TV.view==='list'?L.filter(F[TV.f]).sort(cmp):L.sort(cmp);
 lb().innerHTML=`<div class="qadd"><input id="tIn" placeholder="Nova tarefa… (Enter)" autocomplete="off"><select id="tP" class="mini">${Object.entries(PRIO).map(([k,v])=>`<option value="${k}"${k==='media'?' selected':''}>${v}</option>`).join('')}</select><input id="tD" type="date" class="mini" title="Prazo"></div>
 <div class="bar2"><div class="seg"><button data-v="list" class="${TV.view==='list'?'on':''}" title="Lista">${ic('list',15)}</button><button data-v="kanban" class="${TV.view==='kanban'?'on':''}" title="Quadro kanban">${ic('cols',15)}</button></div>
 ${TV.view==='list'?`<div class="chips">${[['open','Abertas',n.open],['today','Hoje',n.today],['late','Atrasadas',n.late],['done','Feitas'],['all','Todas']].map(([k,l,v])=>`<button class="chip${TV.f===k?' on':''}${k==='late'&&v?' bad':''}" data-f="${k}">${l}${v?` <b>${v}</b>`:''}</button>`).join('')}</div>`:''}</div>
 <label class="tgl"><input type="checkbox" id="tAll"${TV.all?' checked':''}> Mostrar tarefas de todas as empresas</label>
 <div id="tList">${TV.view==='list'?(list.map(taskRow).join('')||empty('Nenhuma tarefa aqui','Adicione acima, ou selecione um item no quadro e clique em “Virar tarefa”.')):kanban(list)}</div>`;
 const add=()=>{const v=$('#tIn').value.trim();if(!v)return;c.tasks.unshift({id:uid(),t:v,p:$('#tP').value,due:$('#tD').value,st:'todo'});save();rTasks();$('#tIn').focus();refreshR()};
 $('#tIn').onkeydown=e=>{if(e.key==='Enter')add()};$('#tAll').onchange=e=>{TV.all=e.target.checked?1:0;rTasks()};
 lb().onclick=e=>{const sv=e.target.closest('.seg [data-v]');if(sv){TV.view=sv.dataset.v;return renderLeft()}const f=e.target.closest('[data-f]');if(f){TV.f=f.dataset.f;return rTasks()}
  const a=e.target.closest('[data-a]');if(!a)return;const row=a.closest('[data-id]'),co=S.companies.find(x=>x.id===row.dataset.co),t=co&&co.tasks.find(x=>x.id===row.dataset.id);if(!t)return;
  if(a.dataset.a==='ed')return taskModal(t,co);if(a.dataset.a==='tg'){t.st=t.st==='done'?'todo':'done';if(t.st==='done')toast('✅ Tarefa concluída')}
  if(a.dataset.a==='nx')t.st={todo:'doing',doing:'done',done:'todo'}[t.st];if(a.dataset.a==='rm')co.tasks=co.tasks.filter(x=>x!==t);save();rTasks();refreshR()};
 lb().ondragstart=e=>{const k=e.target.closest('.kcard');if(k)e.dataTransfer.setData('text/plain',k.dataset.co+'|'+k.dataset.id)};
 lb().ondragover=e=>{const col=e.target.closest('.kcol');if(col){e.preventDefault();$$('.kcol').forEach(x=>x.classList.toggle('over',x===col))}};
 lb().ondrop=e=>{const col=e.target.closest('.kcol');if(!col)return;e.preventDefault();const[co,id]=e.dataTransfer.getData('text/plain').split('|'),cc=S.companies.find(x=>x.id===co),t=cc&&cc.tasks.find(x=>x.id===id);if(t){t.st=col.dataset.st;save();rTasks();refreshR()}}}
function taskRow({t,c}){const td=todayS(),late=t.due&&t.due<td&&t.st!=='done';
 return`<div class="trow${t.st==='done'?' done':''}" data-id="${t.id}" data-co="${c.id}"><button class="ck${t.st==='done'?' on':''}" data-a="tg" title="Concluir">${ic('check',13)}</button><div class="tm" data-a="ed"><div class="tt">${esc(t.t)}</div><div class="meta">${t.st==='doing'?'<span class="tag blue">Fazendo</span>':''}${t.due?`<span class="tag${late?' red':t.due===td?' orange':''}">${ic('cal',12)}${late?'Atrasada · ':''}${t.due===td?'Hoje':fmtD(t.due)}</span>`:''}<span class="tag p-${t.p}">${PRIO[t.p]}</span>${TV.all?`<span class="tag co" style="--cc:${c.color}">${esc(c.name)}</span>`:''}${t.nt?`<span class="tag">${ic('note',12)}</span>`:''}</div></div><button class="ib sm" data-a="rm" title="Excluir">${ic('trash',15)}</button></div>`}
function kanban(L){return`<div class="kb">${Object.entries(TST).map(([k,n])=>{const it=L.filter(x=>x.t.st===k);return`<div class="kcol" data-st="${k}"><div class="kh"><span class="kd ${k}"></span>${n}<b>${it.length}</b></div>${it.map(({t,c})=>`<div class="kcard" draggable="true" data-id="${t.id}" data-co="${c.id}"><div class="tt" data-a="ed">${esc(t.t)}</div><div class="meta"><span class="tag p-${t.p}">${PRIO[t.p]}</span>${t.due?`<span class="tag${t.due<todayS()&&k!=='done'?' red':''}">${fmtD(t.due)}</span>`:''}${TV.all?`<span class="tag co" style="--cc:${c.color}">${esc(c.name)}</span>`:''}<button class="ib xs" data-a="nx" title="Mover para a próxima coluna">${ic('right',14)}</button></div></div>`).join('')||'<div class="kempty">Arraste para cá</div>'}</div>`}).join('')}</div>`}
function taskModal(t,co){modal(mhead('Editar tarefa','check')+`<div class="form"><label>Tarefa<input id="mT" value="${esc(t.t)}" autofocus></label>
 <div class="g3"><label>Prioridade<select id="mP">${Object.entries(PRIO).map(([k,v])=>`<option value="${k}"${t.p===k?' selected':''}>${v}</option>`).join('')}</select></label><label>Status<select id="mS">${Object.entries(TST).map(([k,v])=>`<option value="${k}"${t.st===k?' selected':''}>${v}</option>`).join('')}</select></label><label>Prazo<input id="mD" type="date" value="${t.due||''}"></label></div>
 <label>Observações<textarea id="mN" rows="4" placeholder="Detalhes, links, próximos passos…">${esc(t.nt||'')}</textarea></label></div>
 <div class="mf"><button class="btn danger" id="mDel">${ic('trash',15)} Excluir</button><span class="grow"></span><button class="btn" data-close>Cancelar</button><button class="btn pri" id="mOk">Salvar</button></div>`,500);
 $('#mOk').onclick=()=>{t.t=$('#mT').value.trim()||t.t;t.p=$('#mP').value;t.st=$('#mS').value;t.due=$('#mD').value;t.nt=$('#mN').value;save();closeModal();renderLeft();refreshR()};
 $('#mDel').onclick=()=>{co.tasks=co.tasks.filter(x=>x!==t);save();closeModal();renderLeft();refreshR()}}
/* do zero */
function rZero(){const c=C();let tot=0,dn=0;
 const secs=ZERO.map(([g,its],gi)=>{let sd=0;const rows=its.map(([n,hint,q],ii)=>{const k=gi+'-'+ii,v=c.zero[k]||{};tot++;if(v.d){dn++;sd++}
  return`<div class="zi${v.d?' done':''}" data-k="${k}"><button class="ck${v.d?' on':''}" data-a="zt">${ic('check',13)}</button><div class="zc"><div class="zt"${q?' data-a="zo"':''}><span>${esc(n)}</span>${q?`<em>${v.a?'✎ resposta':'responder'}</em>`:''}</div>${q?`<div class="za${v.o?' on':''}"><textarea data-k="${k}" rows="2" placeholder="${esc(hint)}">${esc(v.a||'')}</textarea></div>`:''}</div></div>`}).join('');
  return`<div class="zs"><div class="zh"><b>${gi+1}. ${g}</b><span>${sd}/${its.length}</span></div>${rows}</div>`}).join('');
 const p=Math.round(dn/tot*100);
 lb().innerHTML=`<div class="hero"><div class="ring" style="--p:${p}"><span>${p}%</span></div><div><b>Empresa do zero</b><small>${dn} de ${tot} etapas. Responda as perguntas e marque o que já fez.</small><button class="btn sm" id="zB">${ic('tpl',15)} Levar respostas para o quadro</button></div></div>${secs}`;
 lb().onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const zi=a.closest('[data-k]'),v=c.zero[zi.dataset.k]=c.zero[zi.dataset.k]||{};
  if(a.dataset.a==='zt'){v.d=!v.d;save();rZero();refreshR()}else{v.o=!v.o;zi.querySelector('.za').classList.toggle('on',!!v.o);if(v.o)zi.querySelector('textarea').focus();save()}};
 lb().oninput=e=>{const ta=e.target.closest('textarea[data-k]');if(!ta)return;const v=c.zero[ta.dataset.k]=c.zero[ta.dataset.k]||{};v.a=ta.value;if(v.a.trim()&&!v.d){v.d=1;const zi=ta.closest('.zi');zi.classList.add('done');zi.querySelector('.ck').classList.add('on')}save()};
 $('#zB').onclick=zeroToBoard}
function zeroToBoard(){const c=C(),b=mkBoard(c,'Plano — '+c.name);
 ZERO.forEach(([g,its],gi)=>{const X=(gi%3)*780,Y=Math.floor(gi/3)*800;b.items.push({id:uid(),ty:'frame',tx:(gi+1)+'. '+g,x:X,y:Y,w:740,h:Math.ceil(its.length/3)*250+40,f:'#ffffff',fs:14,b:0});
  its.forEach(([n],ii)=>{const v=c.zero[gi+'-'+ii]||{};b.items.push({id:uid(),ty:'sticky',tx:n+(v.a?'\n\n'+v.a:''),x:X+30+(ii%3)*235,y:Y+30+Math.floor(ii/3)*250,w:215,h:215,f:v.d?'#d5f692':SY,fs:v.a?13:15,b:0})})});
 save();renderAll();toast(ic('tpl',16)+' Quadro “Plano” criado')}
/* arquivos */
function rFiles(){const c=C(),fold=[...new Set(c.files.map(f=>f.folder||'Geral'))];if(FFOLD&&!fold.includes(FFOLD))FFOLD='';
 lb().innerHTML=`<div class="drop" id="drop">${ic('ul',22)}<b>Arraste arquivos aqui</b><small>PDFs, imagens, criativos, contratos…</small><button class="btn sm pri" id="upB">Escolher arquivos</button></div>
 <div class="qadd"><input id="lU" placeholder="Colar link (Drive, Cakto, Canva, YouTube…)"><button class="btn sm" id="lA" title="Salvar link">${ic('link',15)}</button></div>
 <div class="row2"><input id="fQ" placeholder="Buscar arquivos…" value="${esc(FQ)}"><input id="fF" class="mini" list="fdl" placeholder="Pasta" value="${esc(FFOLD)}"><datalist id="fdl">${fold.map(f=>`<option value="${esc(f)}">`).join('')}</datalist></div>
 ${fold.length>1?`<div class="chips">${['',...fold].map(f=>`<button class="chip${FFOLD===f?' on':''}" data-fo="${esc(f)}">${f?esc(f):'Tudo'}</button>`).join('')}</div>`:''}<div id="fL"></div>`;
 fList();$('#fQ').oninput=e=>{FQ=e.target.value;fList()};$('#upB').onclick=()=>$('#fileIn').click();
 const d=$('#drop');d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');d.ondrop=e=>{e.preventDefault();d.classList.remove('over');addFiles(e.dataTransfer.files)};
 $('#lA').onclick=()=>{let u=$('#lU').value.trim();if(!u)return;if(!/^https?:/i.test(u))u='https://'+u;ask('Nome do link',u.replace(/^https?:\/\/(www\.)?/,'').slice(0,40),n=>{c.files.unshift({id:uid(),name:n||u,url:u,link:1,folder:$('#fF')?.value.trim()||'Links',date:Date.now()});save();rFiles()})};
 lb().onclick=async e=>{const fo=e.target.closest('[data-fo]');if(fo){FFOLD=fo.dataset.fo;return rFiles()}const a=e.target.closest('[data-a]');if(!a)return;const f=c.files.find(x=>x.id===a.closest('[data-id]').dataset.id);if(!f)return;
  if(a.dataset.a==='rm'){if(!confirm('Excluir “'+f.name+'”?'))return;idbDel(f.id);c.files=c.files.filter(x=>x!==f);save();return rFiles()}
  if(f.link)return window.open(f.url,'_blank','noopener');const bl=await idbGet(f.id);if(!bl)return toast('Arquivo não está neste navegador (só o nome veio no backup)');
  const u=URL.createObjectURL(bl),ln=document.createElement('a');ln.href=u;ln.target='_blank';if(!/^(image|video|audio)\/|pdf|text/.test(bl.type))ln.download=f.name;ln.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}}
function fList(){const c=C(),q=FQ.toLowerCase(),L=c.files.filter(f=>(!FFOLD||(f.folder||'Geral')===FFOLD)&&f.name.toLowerCase().includes(q));
 $('#fL').innerHTML=L.map(f=>{const img=/\.(png|jpe?g|gif|webp|svg)$/i.test(f.name),ext=(f.name.split('.').pop()||'').slice(0,4).toUpperCase();
  return`<div class="frow" data-id="${f.id}"><div class="fic"${img?` data-th="${f.id}"`:''}>${f.link?ic('link',16):esc(ext)}</div><div class="fm" data-a="op"><div class="fn">${esc(f.name)}</div><small>${f.link?esc(f.url):fsz(f.size)+' · '+new Date(f.date).toLocaleDateString('pt-BR')} · ${esc(f.folder||'Geral')}</small></div><button class="ib sm" data-a="op" title="Abrir">${ic('ext',15)}</button><button class="ib sm" data-a="rm" title="Excluir">${ic('trash',15)}</button></div>`}).join('')||empty('Nenhum arquivo','Guarde contratos, criativos, PDFs, logos e links importantes.');
 $$('[data-th]',$('#fL')).forEach(el=>idbGet(el.dataset.th).then(bl=>{if(bl){el.style.backgroundImage=`url(${URL.createObjectURL(bl)})`;el.textContent=''}}))}
async function addFiles(fl){const c=C(),folder=($('#fF')&&$('#fF').value.trim())||'Geral';let n=0;for(const f of fl){const id=uid();await idbPut(id,f);c.files.unshift({id,name:f.name,size:f.size,folder,date:Date.now()});n++}save();if(S.lt==='files')rFiles();toast(ic('folder',16)+` ${n} arquivo(s) salvo(s)`)}
/* notas */
function rNotes(){const c=C(),n=NOTE&&c.notes.find(x=>x.id===NOTE);
 if(n){lb().innerHTML=`<div class="nbar"><button class="btn sm" id="nBk">${ic('left',15)} Notas</button><span class="grow"></span><small class="mu">${new Date(n.d).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</small><button class="ib sm${n.pin?' on':''}" id="nPn" title="Fixar">${ic('pin',15)}</button><button class="ib sm" id="nDl" title="Excluir">${ic('trash',15)}</button></div><input id="nT" class="ntitle" value="${esc(n.t)}" placeholder="Título"><textarea id="nB" class="nbody" placeholder="Escreva aqui: ideias, copies, roteiros, dores dos clientes…">${esc(n.b)}</textarea>`;
  const up=()=>{n.t=$('#nT').value;n.b=$('#nB').value;n.d=Date.now();save()};$('#nT').oninput=up;$('#nB').oninput=up;
  $('#nBk').onclick=()=>{if(!n.t.trim()&&!n.b.trim())c.notes=c.notes.filter(x=>x!==n);NOTE=null;save();rNotes()};$('#nPn').onclick=()=>{n.pin=!n.pin;save();rNotes()};$('#nDl').onclick=()=>{if(confirm('Excluir esta nota?')){c.notes=c.notes.filter(x=>x!==n);NOTE=null;save();rNotes()}};return}
 NOTE=null;const L=c.notes.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.d-a.d);
 lb().innerHTML=`<button class="btn pri wide" id="nNw">${ic('plus',16)} Nova nota</button><div class="ngrid">${L.map(x=>`<div class="ncard" data-id="${x.id}">${x.pin?`<span class="npin">${ic('pin',13)}</span>`:''}<b>${esc(x.t||'Sem título')}</b><p>${esc((x.b||'').slice(0,160))}</p><small>${new Date(x.d).toLocaleDateString('pt-BR')}</small></div>`).join('')}</div>${L.length?'':empty('Sem notas ainda','Guarde ideias, copies e roteiros.')}`;
 $('#nNw').onclick=newNote;lb().onclick=e=>{const k=e.target.closest('.ncard');if(k){NOTE=k.dataset.id;rNotes()}}}
function newNote(){const c=C(),n={id:uid(),t:'',b:'',d:Date.now()};c.notes.unshift(n);NOTE=n.id;S.lt='notes';save();renderLeft();setTimeout(()=>$('#nT')&&$('#nT').focus(),40)}
