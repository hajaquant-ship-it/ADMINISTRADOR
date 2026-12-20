'use strict';
/* Programa v2 · quadro: mouse, toque, teclado, barras */
const PTR=new Map();let pinch=null,drag=null,space=false;
const CREATE=['sticky','rect','round','ellipse','diamond','text','frame'];
const TOOLS=[['select','cursor','Selecionar (V)'],['hand','hand','Mover a tela (H ou Espaço)'],['sticky','sticky','Nota adesiva (N)'],['shapes','rect','Formas (R)'],['text','text','Texto (T)'],['line','line','Conector (L)'],['frame','frame','Área / Frame (F)'],['tpl','tpl','Modelos']];
function toolsHTML(){const t=BD.tool;return TOOLS.map(([k,i,tip])=>{const on=t===k||(k==='shapes'&&SHAPES.includes(t));return`<button class="tb${on?' on':''}" data-tool="${k}" data-tip="${tip}">${ic(k==='shapes'&&SHAPES.includes(t)?t:i,20)}</button>`}).join('')+'<i class="sep"></i>'+`<button class="tb" data-tool="undo" data-tip="Desfazer (Ctrl+Z)">${ic('undo',20)}</button><button class="tb" data-tool="redo" data-tip="Refazer (Ctrl+Y)">${ic('redo',20)}</button>`}
function setTool(t){BD.tool=t;$('#tools').innerHTML=toolsHTML();cv.dataset.tool=t;if(CREATE.includes(t)||t==='line'){BD.sel=[];BD.cs=null;drawOv();drawWires()}}
const nearSide=(i,x,y)=>{const d={l:Math.abs(x-i.x),r:Math.abs(x-i.x-i.w),t:Math.abs(y-i.y),b:Math.abs(y-i.y-i.h)};return Object.keys(d).sort((a,b)=>d[a]-d[b])[0]};
function frameKids(sel){const mv=new Set(sel);sel.map(I).filter(i=>i&&i.ty==='frame').forEach(f=>B().items.forEach(i=>{if(i.ty!=='frame'&&i.x>=f.x&&i.y>=f.y&&i.x+i.w<=f.x+f.w&&i.y+i.h<=f.y+f.h)mv.add(i.id)}));return[...mv].map(I).filter(Boolean)}
function onDown(e){const t=e.target;if(t.closest('.fl,#mini,#bempty .btn')||t.closest('.lk'))return;if(BD.edit){if(t.isContentEditable)return;document.activeElement&&document.activeElement.blur()}
 PTR.set(e.pointerId,[e.clientX,e.clientY]);
 if(PTR.size===2){const[a,b]=[...PTR.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),k:BD.view.k,x:BD.view.x,y:BD.view.y,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2};if(drag&&drag.pre&&drag.moved)hp(drag.pre);drag=null;BD.drag=0;return}
 try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const[wx,wy]=toW(e.clientX,e.clientY),tool=BD.tool;
 if(tool==='hand'||space||e.button===1){drag={m:'pan',sx:e.clientX,sy:e.clientY,vx:BD.view.x,vy:BD.view.y};cv.classList.add('grabbing');return}
 if(CREATE.includes(tool)){hp();const it=bCreate(tool,wx,wy);BD.sel=[it.id];BD.cs=null;setTool('select');commit();if(tool!=='frame')bEdit(it.id);return}
 const hd=t.closest('.hd'),dt=t.closest('.dot'),cn=t.closest('.cn,.clb'),el=t.closest('.it');
 if(hd){const i=I(BD.sel[0]);if(i)drag={m:'rs',h:hd.dataset.h,i,o:{...i},sx:wx,sy:wy,pre:snapB()};return}
 if(dt){const i=I(BD.sel[0]);if(i)drag={m:'cn',i,s:dt.dataset.d,sx:e.clientX,sy:e.clientY};return}
 if(tool==='line'&&el){const i=I(el.dataset.id);drag={m:'cn',i,s:nearSide(i,wx,wy),sx:e.clientX,sy:e.clientY,line:1};return}
 if(cn&&!el){BD.cs=cn.dataset.c;BD.sel=[];drawWires();drawOv();return}
 if(el){const id=el.dataset.id,sh=e.shiftKey||e.ctrlKey||e.metaKey;BD.cs=null;if(sh)BD.sel=BD.sel.includes(id)?BD.sel.filter(x=>x!==id):[...BD.sel,id];else if(!BD.sel.includes(id))BD.sel=[id];
  drag={m:'mv',id,sh,sx:wx,sy:wy,L:frameKids(BD.sel).map(i=>({i,x:i.x,y:i.y})),pre:snapB()};drawWires();drawOv();return}
 if(e.shiftKey){drag={m:'mq',sx:e.clientX,sy:e.clientY};return}
 drag={m:'pan',sx:e.clientX,sy:e.clientY,vx:BD.view.x,vy:BD.view.y,clear:1};cv.classList.add('grabbing')}
function onMove(e){if(PTR.has(e.pointerId))PTR.set(e.pointerId,[e.clientX,e.clientY]);
 if(pinch&&PTR.size>=2){const[a,b]=[...PTR.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),k=Math.min(4,Math.max(.06,pinch.k*d/pinch.d)),r=cv.getBoundingClientRect(),cx=(a[0]+b[0])/2-r.left,cy=(a[1]+b[1])/2-r.top,px=pinch.cx-r.left,py=pinch.cy-r.top;
  BD.view={k,x:cx-(px-pinch.x)*k/pinch.k,y:cy-(py-pinch.y)*k/pinch.k};applyView();return}
 if(!drag)return;const[wx,wy]=toW(e.clientX,e.clientY),v=BD.view;
 if(drag.m==='pan'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=1;v.x=drag.vx+dx;v.y=drag.vy+dy;world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;cv.style.backgroundPosition=v.x+'px '+v.y+'px';if(drag.moved&&!BD.drag){BD.drag=1;bCtx()}return}
 if(drag.m==='mv'){let dx=wx-drag.sx,dy=wy-drag.sy;if(!drag.moved&&Math.hypot(dx,dy)*v.k<4)return;drag.moved=1;BD.drag=1;
  const m=drag.L.find(o=>o.i.id===drag.id)||drag.L[0];BD.guides='';
  if(m){const cx=m.x+dx+m.i.w/2,cy=m.y+dy+m.i.h/2,th=6/v.k,mv=new Set(drag.L.map(o=>o.i.id));let gx=null,gy=null;
   for(const o of B().items){if(mv.has(o.id)||o.ty==='frame')continue;const ox=o.x+o.w/2,oy=o.y+o.h/2;if(gx===null&&Math.abs(ox-cx)<th){dx+=ox-cx;gx=ox}if(gy===null&&Math.abs(oy-cy)<th){dy+=oy-cy;gy=oy}if(gx!==null&&gy!==null)break}
   BD.guides=(gx!==null?`<div class="gd v" style="left:${gx}px;top:-1e5px;height:2e5px"></div>`:'')+(gy!==null?`<div class="gd h" style="top:${gy}px;left:-1e5px;width:2e5px"></div>`:'')}
  drag.L.forEach(o=>{o.i.x=Math.round(o.x+dx);o.i.y=Math.round(o.y+dy);const el=world.querySelector(`[data-id="${o.i.id}"]`);if(el){el.style.left=o.i.x+'px';el.style.top=o.i.y+'px'}});drawWires();drawOv();return}
 if(drag.m==='rs'){const o=drag.o,i=drag.i,h=drag.h,dx=wx-drag.sx,dy=wy-drag.sy;let x=o.x,y=o.y,w=o.w,hh=o.h;
  if(h[1]==='e')w=o.w+dx;else{w=o.w-dx;x=o.x+dx}if(h[0]==='s')hh=o.h+dy;else{hh=o.h-dy;y=o.y+dy}
  if(i.ty==='sticky'||e.shiftKey){const r=o.w/o.h;if(w/hh>r)hh=w/r;else w=hh*r;if(h[1]==='w')x=o.x+o.w-w;if(h[0]==='n')y=o.y+o.h-hh}
  if(w<40){if(h[1]==='w')x=o.x+o.w-40;w=40}if(hh<30){if(h[0]==='n')y=o.y+o.h-30;hh=30}
  Object.assign(i,{x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(hh)});drag.moved=1;BD.drag=1;
  const el=world.querySelector(`[data-id="${i.id}"]`);if(el)Object.assign(el.style,{left:i.x+'px',top:i.y+'px',width:i.w+'px',height:i.h+'px'});drawWires();drawOv();return}
 if(drag.m==='cn'){if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6)return;drag.moved=1;BD.drag=1;const p=sp(drag.i,drag.s);
  BD.tmp=`<svg class="tmp"><path d="M${p} L${wx},${wy}"/><circle cx="${wx}" cy="${wy}" r="${5/v.k}"/></svg>`;drawOv();
  const tg=document.elementFromPoint(e.clientX,e.clientY),el=tg&&tg.closest('.it');$$('.it.tg').forEach(x=>x.classList.remove('tg'));if(el&&el.dataset.id!==drag.i.id)el.classList.add('tg');return}
 if(drag.m==='mq'){const r=cv.getBoundingClientRect(),x=Math.min(drag.sx,e.clientX)-r.left,y=Math.min(drag.sy,e.clientY)-r.top,w=Math.abs(e.clientX-drag.sx),h=Math.abs(e.clientY-drag.sy);Object.assign($('#marq').style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});drag.r=[x,y,w,h]}}
function onUp(e){PTR.delete(e.pointerId);if(PTR.size<2)pinch=null;cv.classList.remove('grabbing');if(!drag)return;const d=drag;drag=null;BD.drag=0;BD.guides='';BD.tmp='';
 if(d.m==='pan'){if(d.moved)applyView();if(!d.moved&&d.clear&&(BD.sel.length||BD.cs)){BD.sel=[];BD.cs=null;drawWires()}drawOv();return}
 if(d.m==='mv'){if(d.moved){hp(d.pre);commit()}else{if(!d.sh&&BD.sel.length>1)BD.sel=[d.id];drawOv()}return}
 if(d.m==='rs'){if(d.moved){hp(d.pre);commit()}else drawOv();return}
 if(d.m==='mq'){$('#marq').style.display='none';if(d.r){const v=BD.view,[x,y,w,h]=d.r,R={x:(x-v.x)/v.k,y:(y-v.y)/v.k,w:w/v.k,h:h/v.k};BD.sel=B().items.filter(i=>i.ty==='frame'?(i.x>=R.x&&i.y>=R.y&&i.x+i.w<=R.x+R.w&&i.y+i.h<=R.y+R.h):ovl(i,R)).map(i=>i.id)}drawWires();drawOv();return}
 if(d.m==='cn'){$$('.it.tg').forEach(x=>x.classList.remove('tg'));if(d.line)setTool('select');
  if(!d.moved){if(!d.line)addNext(d.i,d.s);else drawOv();return}
  const tg=document.elementFromPoint(e.clientX,e.clientY),el=tg&&tg.closest('.it'),b=B(),pc=b.conns.find(c=>c.b===d.i.id),base={as:d.s,st:pc?pc.st:'elbow',ar:pc?pc.ar:'end',c:pc?pc.c:'#3d4150'};
  if(el&&el.dataset.id!==d.i.id){hp();const c={id:uid(),a:d.i.id,b:el.dataset.id,...base};b.conns.push(c);BD.sel=[];BD.cs=c.id;commit();return}
  const[wx,wy]=toW(e.clientX,e.clientY),s=d.i;hp();const it={id:uid(),ty:s.ty==='text'||s.ty==='frame'?'round':s.ty,tx:'',w:s.w,h:s.h,f:s.ty==='text'?'#ffffff':s.f,fs:s.fs,b:0,x:0,y:0};it.x=Math.round(wx-it.w/2);it.y=Math.round(wy-it.h/2);b.items.push(it);b.conns.push({id:uid(),a:s.id,b:it.id,...base});BD.sel=[it.id];commit();bEdit(it.id)}}
function onKey(e){const tg=e.target;if(tg.closest&&tg.closest('input,textarea,select,[contenteditable="true"]'))return;if($('#modal').classList.contains('on'))return;
 const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;
 if(e.code==='Space'){if(!space){space=true;cv.classList.add('panning')}e.preventDefault();return}
 if(m&&k==='z'){e.preventDefault();e.shiftKey?bRedo():bUndo();return}if(m&&k==='y'){e.preventDefault();bRedo();return}
 if(m&&k==='d'){e.preventDefault();bDup();return}if(m&&k==='c'){bCopy();return}if(m&&k==='v'){bPaste();return}
 if(m&&k==='a'){e.preventDefault();BD.sel=B().items.map(i=>i.id);BD.cs=null;drawWires();drawOv();return}if(m||e.altKey)return;
 if(k==='delete'||k==='backspace'){if(BD.sel.length||BD.cs){e.preventDefault();bDel()}return}
 if(k==='escape'){BD.sel=[];BD.cs=null;setTool('select');drawWires();drawOv();return}
 if(k==='enter'&&BD.sel.length===1){e.preventDefault();bEdit(BD.sel[0]);return}
 if(k==='tab'&&BD.sel.length===1){e.preventDefault();addNext(I(BD.sel[0]),e.shiftKey?'b':'r');return}
 if(k.startsWith('arrow')&&BD.sel.length){e.preventDefault();const s=e.shiftKey?10:1,dx=k==='arrowleft'?-s:k==='arrowright'?s:0,dy=k==='arrowup'?-s:k==='arrowdown'?s:0;hp();BD.sel.map(I).filter(Boolean).forEach(i=>{i.x+=dx;i.y+=dy});commit();return}
 if(e.shiftKey&&(k==='!'||e.code==='Digit1')){bFit();return}
 const T={v:'select',h:'hand',n:'sticky',r:'rect',o:'ellipse',t:'text',l:'line',f:'frame'}[k];if(T){setTool(T);return}
 if(k==='+'||k==='=')zoomBy(1.2);else if(k==='-')zoomBy(1/1.2);else if(k==='0')zoomAt(1,cv.clientWidth/2,cv.clientHeight/2)}
function bInit(){cv=$('#cv');world=$('#world');itemsEl=$('#items');framesEl=$('#frames');wires=$('#wires');ov=$('#ov');
 cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
 cv.addEventListener('dblclick',e=>{if(e.target.closest('.fl,#mini,.lk'))return;const l=e.target.closest('.clb,.cn');if(l){const c=B().conns.find(x=>x.id===l.dataset.c);if(c)editLabel(c);return}
  const el=e.target.closest('.it');if(el){bEdit(el.dataset.id);return}if(BD.tool!=='select')return;const[wx,wy]=toW(e.clientX,e.clientY);hp();const it=bCreate('sticky',wx,wy);BD.sel=[it.id];commit();bEdit(it.id)});
 cv.addEventListener('wheel',e=>{if(e.target.closest('.fl'))return;e.preventDefault();const r=cv.getBoundingClientRect();
  if(e.ctrlKey||(!e.shiftKey&&Math.abs(e.deltaX)<1))zoomAt(BD.view.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX-r.left,e.clientY-r.top);
  else{BD.view.x-=e.shiftKey?e.deltaY:e.deltaX;BD.view.y-=e.shiftKey?0:e.deltaY;applyView()}},{passive:false});
 document.addEventListener('keydown',onKey);document.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;cv.classList.remove('panning')}});
 $('#tools').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;const t=b.dataset.tool;if(t==='undo')return bUndo();if(t==='redo')return bRedo();if(t==='tpl')return tplModal();
  if(t==='shapes')return pop(b,`<div class="prow">${SHAPES.map(s=>`<button class="pbt" data-v="${s}" title="${ITY[s]}">${ic(s,22)}</button>`).join('')}</div>`,v=>setTool(v));setTool(t)};
 $('#ctx').onclick=e=>{const b=e.target.closest('[data-a]');if(b)bAct(b.dataset.a,b)};
 $('#zoom').innerHTML=`<button class="ib${S.mini?' on':''}" data-z="mini" data-tip="Minimapa">${ic('layers')}</button><button class="ib" data-z="fit" data-tip="Ver tudo (Shift+1)">${ic('fit')}</button><i class="sep"></i><button class="ib" data-z="out" data-tip="Diminuir (−)">${ic('minus')}</button><button class="zp" id="zpct" data-z="100" data-tip="Zoom 100%">100%</button><button class="ib" data-z="in" data-tip="Aumentar (+)">${ic('plus')}</button>`;
 $('#zoom').onclick=e=>{const z=e.target.closest('[data-z]');if(!z)return;const a=z.dataset.z;if(a==='fit')bFit();else if(a==='in')zoomBy(1.25);else if(a==='out')zoomBy(.8);else if(a==='100')zoomAt(1,cv.clientWidth/2,cv.clientHeight/2);else{S.mini=S.mini?0:1;z.classList.toggle('on',!!S.mini);$('#mini').classList.toggle('off',!S.mini);save();bMini()}};
 $('#mini').classList.toggle('off',!S.mini);
 $('#mini').addEventListener('pointerdown',e=>{const m=BD.mm;if(!m)return;const r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)*2-m.ox)/m.s,y=((e.clientY-r.top)*2-m.oy)/m.s;BD.view.x=cv.clientWidth/2-x*BD.view.k;BD.view.y=cv.clientHeight/2-y*BD.view.k;applyView()});
 $('#quick').innerHTML=`<button class="sw" id="qc" data-tip="Cor da nota" style="background:${SY}"></button><input id="qi" placeholder="Digite uma ideia e aperte Enter para virar nota no quadro…" autocomplete="off"><button class="ib" id="qb">${ic('plus')}</button>`;
 $('#qi').onkeydown=e=>{if(e.key==='Enter'){quickAdd(e.target.value);e.target.value=''}};$('#qb').onclick=()=>{quickAdd($('#qi').value);$('#qi').value='';$('#qi').focus()};
 $('#qc').onclick=e=>pop(e.currentTarget,swatches(STK),v=>{BD.qc=v;$('#qc').style.background=v});
 $('#bempty').innerHTML=`<div>${ic('spark',30)}<b>Quadro vazio</b><small>Dê dois cliques para criar uma nota, use as ferramentas à esquerda ou comece com um modelo.</small><button class="btn pri" onclick="tplModal()">${ic('tpl',16)} Ver modelos</button></div>`;
 setTool('select');new ResizeObserver(()=>{drawOv();bMini()}).observe(cv)}
function bLoad(){BD.sel=[];BD.cs=null;BD.edit=null;const b=B();bRender();if(b.view&&b.view.k){BD.view={...b.view};applyView()}else bFit()}
