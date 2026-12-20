'use strict';
/* Programa v2 · quadro estilo Miro: desenho, conectores, ações */
const BD={tool:'select',sel:[],cs:null,view:{x:0,y:0,k:1},H:{},clip:null,edit:null,drag:0,guides:'',tmp:''};
let cv,world,itemsEl,framesEl,wires,ov;
const ITY={sticky:'Nota',rect:'Retângulo',round:'Arredondado',ellipse:'Elipse',diamond:'Losango',text:'Texto',frame:'Área'};
const DEF={sticky:[200,200,SY,16],rect:[200,100,'#ffffff',16],round:[200,90,'#ffffff',16],ellipse:[180,120,'#ffffff',16],diamond:[170,170,'#ffffff',15],text:[240,50,'transparent',20],frame:[640,420,'#ffffff',14]};
const SHAPES=['rect','round','ellipse','diamond'];
const I=id=>B().items.find(i=>i.id===id);
const HZ=s=>s==='l'||s==='r';
const SIDE={l:[-1,0],r:[1,0],t:[0,-1],b:[0,1]};
function toW(cx,cy){const r=cv.getBoundingClientRect(),v=BD.view;return[(cx-r.left-v.x)/v.k,(cy-r.top-v.y)/v.k]}
function vc(){const v=BD.view;return[(cv.clientWidth/2-v.x)/v.k,(cv.clientHeight/2-v.y)/v.k]}
function bbox(L){if(!L||!L.length)return null;let a=1e9,b=1e9,c=-1e9,d=-1e9;L.forEach(i=>{a=Math.min(a,i.x);b=Math.min(b,i.y);c=Math.max(c,i.x+i.w);d=Math.max(d,i.y+i.h)});return{x:a,y:b,w:c-a,h:d-b}}
const ovl=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* histórico */
const snapB=()=>{const b=B();return JSON.stringify({i:b.items,c:b.conns})};
const hist=()=>{const b=B();return BD.H[b.id]||(BD.H[b.id]={u:[],r:[]})};
function hp(pre){const h=hist();h.u.push(pre||snapB());if(h.u.length>80)h.u.shift();h.r=[]}
function bUndo(){const h=hist();if(!h.u.length)return toast('Nada para desfazer');h.r.push(snapB());restoreB(h.u.pop())}
function bRedo(){const h=hist();if(!h.r.length)return;h.u.push(snapB());restoreB(h.r.pop())}
function restoreB(s){const o=JSON.parse(s),b=B();b.items=o.i;b.conns=o.c;BD.sel=BD.sel.filter(I);BD.cs=null;commit()}
function commit(){save();bRender()}

/* vista */
function applyView(){const v=BD.view;world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;world.style.setProperty('--ik',1/v.k);
 const g=24*v.k*(v.k<.35?4:v.k<.7?2:1);cv.style.backgroundSize=g+'px '+g+'px';cv.style.backgroundPosition=v.x+'px '+v.y+'px';
 const z=$('#zpct');if(z)z.textContent=Math.round(v.k*100)+'%';B().view={x:v.x,y:v.y,k:v.k};save();drawOv();bMini()}
function zoomAt(k,sx,sy){k=Math.min(4,Math.max(.06,k));const v=BD.view;v.x=sx-(sx-v.x)*k/v.k;v.y=sy-(sy-v.y)*k/v.k;v.k=k;applyView()}
const zoomBy=f=>zoomAt(BD.view.k*f,cv.clientWidth/2,cv.clientHeight/2);
function bFit(L){if(!cv||!cv.clientWidth)return;const bb=bbox(L||B().items),W=cv.clientWidth,H=cv.clientHeight;if(!bb){BD.view={x:W/2,y:H/2,k:1};return applyView()}
 const k=Math.min(1.1,Math.max(.06,Math.min(Math.max(120,W-160)/bb.w,Math.max(120,H-170)/bb.h)));BD.view={k,x:W/2-(bb.x+bb.w/2)*k,y:H/2-(bb.y+bb.h/2)*k+10};applyView()}
function focusItem(id){const i=I(id);if(!i)return;BD.sel=[id];BD.cs=null;const k=Math.max(BD.view.k,.8);BD.view={k,x:cv.clientWidth/2-(i.x+i.w/2)*k,y:cv.clientHeight/2-(i.y+i.h/2)*k};bRender();applyView()}

/* desenho */
function itemHTML(i){const f=i.f||'#fff',ln=i.url?`<a class="lk" href="${esc(i.url)}" target="_blank" rel="noopener" title="${esc(i.url)}">${ic('ext',13)}</a>`:'';
 return`<div class="it ${i.ty}" data-id="${i.id}" style="left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px;--f:${f};color:${i.ty==='frame'?'var(--mu)':tcol(f)};font-size:${i.fs||16}px${i.b?';font-weight:700':''}">${i.ty==='frame'?`<div class="ft">${esc(i.tx)}</div>`:`<div class="tx">${esc(i.tx)}</div>`}${ln}</div>`}
function bRender(){const b=B();framesEl.innerHTML=b.items.filter(i=>i.ty==='frame').map(itemHTML).join('');itemsEl.innerHTML=b.items.filter(i=>i.ty!=='frame').map(itemHTML).join('');
 drawWires();drawOv();bMini();const e=$('#bempty');if(e)e.style.display=b.items.length?'none':'flex'}
function sp(i,s){return s==='l'?[i.x,i.y+i.h/2]:s==='r'?[i.x+i.w,i.y+i.h/2]:s==='t'?[i.x+i.w/2,i.y]:[i.x+i.w/2,i.y+i.h]}
function autoS(A,Bi){const gx=Math.max(Bi.x-A.x-A.w,A.x-Bi.x-Bi.w),gy=Math.max(Bi.y-A.y-A.h,A.y-Bi.y-Bi.h),dx=Bi.x+Bi.w/2-A.x-A.w/2,dy=Bi.y+Bi.h/2-A.y-A.h/2;
 const hz=gx<0&&gy<0?Math.abs(dx)>Math.abs(dy):gx>=gy;return hz?(dx>0?['r','l']:['l','r']):(dy>0?['b','t']:['t','b'])}
const face=(Bi,p,hz)=>hz?(p[0]<Bi.x+Bi.w/2?'l':'r'):(p[1]<Bi.y+Bi.h/2?'t':'b');
function route(c,A,Bi){let sa=c.as,sb=c.bs;if(!sa)[sa,sb]=autoS(A,Bi);const p=sp(A,sa);if(!sb)sb=face(Bi,p,HZ(sa));const q=sp(Bi,sb);
 if(c.st==='straight')return{P:[p,q],sa,sb};if(c.st==='curve')return{P:[p,q],sa,sb,cv:1};let P;
 if(HZ(sa)&&HZ(sb)){const m=(p[0]+q[0])/2;P=[p,[m,p[1]],[m,q[1]],q]}else if(!HZ(sa)&&!HZ(sb)){const m=(p[1]+q[1])/2;P=[p,[p[0],m],[q[0],m],q]}else if(HZ(sa))P=[p,[q[0],p[1]],q];else P=[p,[p[0],q[1]],q];return{P,sa,sb}}
function pathD(o){const P=o.P;if(o.cv){const p=P[0],q=P[1],d=Math.max(40,Math.hypot(q[0]-p[0],q[1]-p[1])/2.4),a=SIDE[o.sa],b=SIDE[o.sb];return`M${p} C${p[0]+a[0]*d},${p[1]+a[1]*d} ${q[0]+b[0]*d},${q[1]+b[1]*d} ${q}`}
 let s='M'+P[0];for(let i=1;i<P.length-1;i++){const a=P[i-1],m=P[i],n=P[i+1],d1=Math.hypot(m[0]-a[0],m[1]-a[1]),d2=Math.hypot(n[0]-m[0],n[1]-m[1]),r=Math.min(12,d1/2,d2/2);
  if(r<1){s+=' L'+m;continue}s+=` L${m[0]-(m[0]-a[0])/d1*r},${m[1]-(m[1]-a[1])/d1*r} Q${m} ${m[0]+(n[0]-m[0])/d2*r},${m[1]+(n[1]-m[1])/d2*r}`}return s+' L'+P[P.length-1]}
function midP(o){const P=o.P;if(o.cv||P.length===2)return[(P[0][0]+P[P.length-1][0])/2,(P[0][1]+P[P.length-1][1])/2];return P.length===4?[(P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2]:P[1]}
function drawWires(){const b=B(),cols=[...new Set(b.conns.map(c=>c.c||'#3d4150'))];let h='',lb='';
 const defs=cols.map((c,i)=>`<marker id="mk${i}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${c}"/></marker>`).join('');
 b.conns.forEach(c=>{const A=I(c.a),Bi=I(c.b);if(!A||!Bi)return;const o=route(c,A,Bi),d=pathD(o),col=c.c||'#3d4150',m=`url(#mk${cols.indexOf(col)})`;
  h+=`<g class="cn${BD.cs===c.id?' on':''}" data-c="${c.id}"><path class="hit" d="${d}"/><path class="ln" d="${d}" stroke="${col}"${c.dash?' stroke-dasharray="8 6"':''}${c.ar!=='none'?` marker-end="${m}"`:''}${c.ar==='both'?` marker-start="${m}"`:''}/></g>`;
  if(c.lb){const p=midP(o);lb+=`<div class="clb" data-c="${c.id}" style="left:${p[0]}px;top:${p[1]}px">${esc(c.lb)}</div>`}});
 wires.innerHTML=`<defs>${defs}</defs>`+h;$('#clbs').innerHTML=lb}
function drawOv(){if(!ov)return;const s=BD.sel.map(I).filter(Boolean);let h='';
 s.forEach(i=>h+=`<div class="sb${s.length>1?' mult':''}" style="left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px"></div>`);
 if(s.length===1&&!BD.edit&&!BD.drag){const i=s[0];['nw','ne','sw','se'].forEach(k=>h+=`<div class="hd ${k}" data-h="${k}" style="left:${i.x+(k[1]==='e'?i.w:0)}px;top:${i.y+(k[0]==='s'?i.h:0)}px"></div>`);
  if(i.ty!=='frame')[['l',i.x,i.y+i.h/2],['r',i.x+i.w,i.y+i.h/2],['t',i.x+i.w/2,i.y],['b',i.x+i.w/2,i.y+i.h]].forEach(([k,x,y])=>h+=`<div class="dot d${k}" data-d="${k}" style="left:${x}px;top:${y}px"></div>`)}
 ov.innerHTML=h+BD.guides+BD.tmp;bCtx()}

/* barra de contexto */
const bt=(a,i,tip,on)=>`<button class="ib${on?' on':''}" data-a="${a}" data-tip="${tip}">${i}</button>`;
function bCtx(){const el=$('#ctx');if(!el)return;const b=B(),s=BD.sel.map(I).filter(Boolean),c=BD.cs&&b.conns.find(x=>x.id===BD.cs);
 if(BD.edit||BD.drag||(!s.length&&!c)){el.classList.remove('on');return}let h,bb;
 if(c){const A=I(c.a),Bi=I(c.b);if(!A||!Bi){el.classList.remove('on');return}const m=midP(route(c,A,Bi));bb={x:m[0],y:m[1]-14,w:0,h:28};
  h=bt('cst',ic(c.st==='curve'?'crv':c.st==='straight'?'str':'elb'),'Estilo da linha')+bt('car',ic(c.ar==='both'?'both':c.ar==='none'?'nar':'arr'),'Setas')+bt('cdash',ic('dash'),'Tracejado',c.dash)+`<button class="sw big" data-a="ccol" data-tip="Cor" style="background:${c.c||'#3d4150'}"></button>`+bt('clb',ic('text'),'Texto na linha')+'<i class="sep"></i>'+bt('del',ic('trash'),'Excluir')}
 else{const i0=s[0],one=s.length===1,sh=s.every(i=>SHAPES.includes(i.ty));bb=bbox(s);
  h=`<button class="sw big" data-a="fill" data-tip="Cor" style="background:${i0.f==='transparent'?'repeating-conic-gradient(#ccd 0 25%,#fff 0 50%) 0 0/8px 8px':i0.f}"></button>`+(sh?bt('shape',ic(i0.ty),'Forma'):'')+'<i class="sep"></i>'+bt('fsm','<b class="tA">A</b><small>−</small>','Diminuir texto')+bt('fsp','<b class="tA">A</b><small>+</small>','Aumentar texto')+bt('bold',ic('bold'),'Negrito',s.every(i=>i.b))+'<i class="sep"></i>'+(one?bt('edit',ic('edit'),'Editar texto (Enter)')+bt('link',ic('link'),'Link',!!i0.url):'')+bt('task',ic('check'),'Virar tarefa')+'<i class="sep"></i>'+bt('dup',ic('copy'),'Duplicar (Ctrl+D)')+bt('front',ic('up'),'Trazer para frente')+bt('back',ic('down2'),'Enviar para trás')+bt('del',ic('trash'),'Excluir (Del)')}
 el.innerHTML=h;el.classList.add('on');const v=BD.view,w=el.offsetWidth,sx=(bb.x+bb.w/2)*v.k+v.x;const off=c?14:s.length===1?44:16;let sy=bb.y*v.k+v.y-off,below=sy-el.offsetHeight<64;if(below)sy=(bb.y+bb.h)*v.k+v.y+off;
 el.style.left=Math.min(Math.max(sx,w/2+8),cv.clientWidth-w/2-8)+'px';el.style.top=Math.min(sy,cv.clientHeight-60)+'px';el.classList.toggle('below',below)}
const nearFS=v=>FS.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
function bAct(a,el){const b=B(),s=BD.sel.map(I).filter(Boolean),c=b.conns.find(x=>x.id===BD.cs);
 if(a==='fill')pop(el,swatches(s.every(i=>i.ty==='sticky')?STK:FIL),v=>{hp();s.forEach(i=>i.f=v);commit()});
 else if(a==='shape')pop(el,`<div class="prow">${SHAPES.map(t=>`<button class="pbt" data-v="${t}" title="${ITY[t]}">${ic(t,22)}</button>`).join('')}</div>`,v=>{hp();s.forEach(i=>{if(SHAPES.includes(i.ty))i.ty=v});commit()});
 else if(a==='fsm'||a==='fsp'){hp();s.forEach(i=>{const k=FS.indexOf(nearFS(i.fs||16));i.fs=FS[Math.max(0,Math.min(FS.length-1,k+(a==='fsp'?1:-1)))]});commit()}
 else if(a==='bold'){hp();const v=s.some(i=>!i.b);s.forEach(i=>i.b=v?1:0);commit()}
 else if(a==='edit')bEdit(s[0].id);
 else if(a==='link')ask('Link do item',s[0].url,v=>{v=v.trim();hp();s[0].url=v?(/^https?:\/\//i.test(v)?v:'https://'+v):'';commit()},'https://...');
 else if(a==='task'){let n=0;s.forEach(i=>{const t=(i.tx||'').replace(/\s+/g,' ').trim();if(t){C().tasks.unshift({id:uid(),t,p:'media',due:'',st:'todo'});n++}});save();window.renderLeft&&renderLeft();window.renderRight&&renderRight();toast(ic('check',16)+(n?` ${n} tarefa(s) criada(s)`:' Escreva um texto no item primeiro'))}
 else if(a==='dup')bDup();
 else if(a==='front'){hp();b.items=b.items.filter(i=>!BD.sel.includes(i.id)).concat(s);commit()}
 else if(a==='back'){hp();b.items=s.concat(b.items.filter(i=>!BD.sel.includes(i.id)));commit()}
 else if(a==='del')bDel();
 else if(c){if(a==='cst'){hp();c.st={elbow:'curve',curve:'straight',straight:'elbow'}[c.st||'elbow'];commit()}
  else if(a==='car'){hp();c.ar={end:'both',both:'none',none:'end'}[c.ar||'end'];commit()}
  else if(a==='cdash'){hp();c.dash=!c.dash;commit()}
  else if(a==='ccol')pop(el,swatches(LNC),v=>{hp();c.c=v;commit()});
  else if(a==='clb')editLabel(c)}}
function editLabel(c){ask('Texto na linha',c.lb,v=>{hp();c.lb=v.trim();commit()},'Ex.: sim / não / 30%')}

/* criar, editar, apagar */
function bCreate(ty,x,y,o={}){const d=DEF[ty],w=o.w||d[0],h=o.h||d[1],it={id:uid(),ty,tx:o.tx??(ty==='frame'?'Área':''),x:Math.round(x-w/2),y:Math.round(y-h/2),w,h,f:o.f||d[2],fs:o.fs||d[3],b:o.b||0};B().items[ty==='frame'?'unshift':'push'](it);return it}
function bDel(){const b=B();if(BD.cs){hp();b.conns=b.conns.filter(c=>c.id!==BD.cs);BD.cs=null;return commit()}if(!BD.sel.length)return;hp();b.items=b.items.filter(i=>!BD.sel.includes(i.id));b.conns=b.conns.filter(c=>!BD.sel.includes(c.a)&&!BD.sel.includes(c.b));BD.sel=[];commit()}
function cloneIn(items,conns,dx,dy){const b=B(),map={},n=items.map(i=>{const o={...i,id:uid(),x:i.x+dx,y:i.y+dy};map[i.id]=o.id;return o});b.items.push(...n);conns.filter(c=>map[c.a]&&map[c.b]).forEach(c=>b.conns.push({...c,id:uid(),a:map[c.a],b:map[c.b]}));BD.sel=n.map(i=>i.id);BD.cs=null}
function bDup(){const s=BD.sel.map(I).filter(Boolean);if(!s.length)return;hp();cloneIn(s,B().conns,30,30);commit()}
function bCopy(){const s=BD.sel.map(I).filter(Boolean);if(!s.length)return;const ids=new Set(BD.sel);BD.clip={i:JSON.parse(JSON.stringify(s)),c:JSON.parse(JSON.stringify(B().conns.filter(c=>ids.has(c.a)&&ids.has(c.b)))),n:0};toast(ic('copy',16)+' Copiado')}
function bPaste(){if(!BD.clip)return;hp();const k=++BD.clip.n*30;cloneIn(BD.clip.i,BD.clip.c,k,k);commit()}
function addNext(src,side){if(!src)return;const b=B(),g=80;let x=src.x,y=src.y;hp();
 if(side==='r')x=src.x+src.w+g;else if(side==='l')x=src.x-src.w-g;else if(side==='b')y=src.y+src.h+g;else y=src.y-src.h-g;
 const hit=(x,y)=>b.items.some(i=>i.ty!=='frame'&&i.id!==src.id&&ovl({x,y,w:src.w,h:src.h},i));let n=0;while(hit(x,y)&&n++<30){if(HZ(side))y+=src.h+30;else x+=src.w+30}
 const ty=src.ty==='text'||src.ty==='frame'?'round':src.ty,it={id:uid(),ty,tx:'',x,y,w:src.w,h:src.h,f:src.ty==='text'?'#ffffff':src.f,fs:src.fs,b:0},pc=b.conns.find(c=>c.b===src.id);b.items.push(it);
 b.conns.push({id:uid(),a:src.id,b:it.id,st:pc?pc.st:'elbow',ar:pc?pc.ar:'end',c:pc?pc.c:'#3d4150'});BD.sel=[it.id];BD.cs=null;commit();bEdit(it.id)}
function bEdit(id){const it=I(id),el=world.querySelector(`[data-id="${id}"] .tx,[data-id="${id}"] .ft`);if(!it||!el)return;const pre=snapB();BD.edit=id;BD.sel=[id];drawOv();
 el.contentEditable='true';el.focus();const r=document.createRange();r.selectNodeContents(el);const sl=getSelection();sl.removeAllRanges();sl.addRange(r);
 const done=nx=>{if(BD.edit!==id)return;BD.edit=null;el.contentEditable='false';const t=el.innerText.replace(/\n$/,'');if(t!==it.tx){hp(pre);it.tx=t}commit();if(nx)addNext(it,'r')};
 el.onblur=()=>done();el.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'||(e.key==='Enter'&&!e.shiftKey)){e.preventDefault();el.blur()}else if(e.key==='Tab'){e.preventDefault();el.onblur=null;done(1)}}}
function freeSpot(w,h){const[cx,cy]=vc();for(let r=0;r<9;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx*(w+30)-w/2,y=cy+dy*(h+30)-h/2;if(!B().items.some(i=>i.ty!=='frame'&&ovl({x,y,w,h},i)))return[x+w/2,y+h/2]}return[cx,cy]}
function quickAdd(t){t=t.trim();if(!t)return;hp();const[x,y]=freeSpot(200,200),it=bCreate('sticky',x,y,{tx:t,f:BD.qc||SY});BD.sel=[it.id];commit();
 const v=BD.view,sx=x*v.k+v.x,sy=y*v.k+v.y;if(sx<0||sy<0||sx>cv.clientWidth||sy>cv.clientHeight)focusItem(it.id)}
function insertTpl(k){const t=tplBuild(k,C()),bb=bbox(t.items),b=B(),all=bbox(b.items),[cx,cy]=vc();let ox=cx-bb.w/2,oy=cy-bb.h/2;
 if(all&&ovl({x:ox,y:oy,w:bb.w,h:bb.h},all)){ox=all.x+all.w+200;oy=all.y}const dx=Math.round(ox-bb.x),dy=Math.round(oy-bb.y);hp();
 t.items.forEach(i=>{i.x+=dx;i.y+=dy});b.items.unshift(...t.items.filter(i=>i.ty==='frame'));b.items.push(...t.items.filter(i=>i.ty!=='frame'));b.conns.push(...t.conns);BD.sel=[];commit();bFit(t.items);toast(ic('tpl',16)+' Modelo “'+TPL[k].n+'” inserido')}
function tplPrev(k){const t=TPL[k],it=t.i.map(a=>({x:a[2],y:a[3],w:a[4],h:a[5],f:a[6]==='A'?C().color:a[6],ty:a[0]})),bb=bbox(it),sw=Math.max(bb.w,bb.h)/180;
 return`<svg viewBox="${bb.x-20} ${bb.y-20} ${bb.w+40} ${bb.h+40}">${it.map(i=>`<rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="${i.ty==='round'||i.ty==='ellipse'?Math.min(i.w,i.h)/2.5:i.ty==='frame'?12:3}" fill="${i.f}" stroke="#c3c8d2" stroke-width="${sw}"/>`).join('')}</svg>`}
function tplModal(){modal(mhead('Modelos','tpl')+`<p class="mu">Insira um modelo no quadro atual ou crie um quadro novo a partir dele.</p><div class="tgrid">${Object.entries(TPL).map(([k,t])=>`<div class="tcard"><div class="tprev">${tplPrev(k)}</div><b>${t.n}</b><small>${t.d}</small><div class="row"><button class="btn sm" data-ins="${k}">Inserir aqui</button><button class="btn sm pri" data-new="${k}">Novo quadro</button></div></div>`).join('')}</div>`,900);
 $('#mbox').onclick=e=>{const a=e.target.closest('[data-ins]'),n=e.target.closest('[data-new]');if(a){closeModal();insertTpl(a.dataset.ins)}if(n){closeModal();mkBoard(C(),TPL[n.dataset.new].n,n.dataset.new);save();window.renderAll&&renderAll()}}}
function bMini(){const c=$('#mini');if(!c||!c.clientWidth)return;const W=c.width=c.clientWidth*2,H=c.height=c.clientHeight*2,g=c.getContext('2d'),v=BD.view,its=B().items;g.clearRect(0,0,W,H);
 const vw={x:-v.x/v.k,y:-v.y/v.k,w:cv.clientWidth/v.k,h:cv.clientHeight/v.k},bb=bbox(its.concat([vw])),s=Math.min(W/(bb.w*1.08),H/(bb.h*1.08)),ox=(W-bb.w*s)/2-bb.x*s,oy=(H-bb.h*s)/2-bb.y*s;
 its.forEach(i=>{g.fillStyle=i.ty==='frame'?'rgba(140,148,165,.18)':i.f==='transparent'?'#9aa1ae':i.f;g.fillRect(ox+i.x*s,oy+i.y*s,Math.max(2,i.w*s),Math.max(2,i.h*s));g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;g.strokeRect(ox+i.x*s,oy+i.y*s,Math.max(2,i.w*s),Math.max(2,i.h*s))});
 g.strokeStyle='#4262ff';g.lineWidth=3;g.strokeRect(ox+vw.x*s,oy+vw.y*s,vw.w*s,vw.h*s);BD.mm={s,ox,oy}}
