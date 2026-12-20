'use strict';
/* Programa v2 · núcleo: utilidades, ícones, dados, modelos */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const num=v=>+v||0;
const money=v=>num(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const kfmt=v=>{v=num(v);const a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(1).replace('.',',')+'mi':a>=1e3?(v/1e3).toFixed(1).replace('.',',')+'mil':String(Math.round(v))};
const pct=(a,b)=>b?a/b*100:0;
const dstr=d=>{d=new Date(d);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const todayS=()=>dstr(new Date()),monthS=()=>todayS().slice(0,7);
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESF=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const fmtD=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'';
const fmtM=m=>m?MES[+m.slice(5,7)-1]+'/'+m.slice(2,4):'';
const addM=(m,n)=>{const d=new Date(+m.slice(0,4),+m.slice(5,7)-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const daysTo=s=>Math.round((new Date(s+'T12:00')-new Date(todayS()+'T12:00'))/864e5);
const lum=h=>{h=String(h||'#fff').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const tcol=h=>!h||h==='transparent'?'var(--tx)':lum(h)<.55?'#fff':'#1d1f27';

const IC={cursor:'M5 3l14 7-6 2-2 6z',hand:'M7 11V6a1.5 1.5 0 013 0v4M10 10V4.5a1.5 1.5 0 013 0V10M13 10V5.5a1.5 1.5 0 013 0V11M16 11V8a1.5 1.5 0 013 0v6a7 7 0 01-7 7h-1a6 6 0 01-5-3l-2.5-4a1.5 1.5 0 012.5-1.7L7 14',
sticky:'M4 4h16v10l-6 6H4zM14 20v-6h6',rect:'M4 5h16v14H4z',round:'M8 5h8a4 4 0 014 4v6a4 4 0 01-4 4H8a4 4 0 01-4-4V9a4 4 0 014-4z',ellipse:'M12 5c4.4 0 8 3.1 8 7s-3.6 7-8 7-8-3.1-8-7 3.6-7 8-7z',diamond:'M12 3l9 9-9 9-9-9z',
text:'M5 6V5h14v1M12 5v14M9 19h6',line:'M4 18c6 0 4-12 10-12h6M17 3l3 3-3 3',frame:'M7 3v18M17 3v18M3 7h18M3 17h18',tpl:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
undo:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-2',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h2',plus:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.3-4.3',sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',moon:'M21 13A9 9 0 1111 3a7 7 0 0010 10z',
trash:'M4 7h16M10 11v6M14 11v6M9 7V4h6v3M6 7l1 13h10l1-13',copy:'M9 9h11v11H9zM5 15H4V4h11v1',up:'M12 19V5M6 11l6-6 6 6',down2:'M12 5v14M6 13l6 6 6-6',chevron:'M6 9l6 6 6-6',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6',
x:'M6 6l12 12M18 6L6 18',check:'M5 12.5l4.5 4.5L19 7',list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',cols:'M4 4h5v16H4zM10 4h5v11h-5zM16 4h4v7h-4z',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',chart:'M4 20V11M10 20V5M16 20v-6M2 20h20',
folder:'M3 6.5V19h18V8.5h-9l-2-2z',note:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',target:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM12 11.5v1',box:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
rocket:'M14 4l6-1-1 6-8 8-5-5zM9 11l4 4M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2',home:'M3 11l9-8 9 8M5 9.5V20h14V9.5',menu:'M4 6h16M4 12h16M4 18h16',wallet:'M3 7h18v13H3zM16 13.5h2M5 7l11-4 1 4',
link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',dl:'M12 4v11M7 10l5 5 5-5M4 20h16',ul:'M12 20V9M7 14l5-5 5 5M4 4h16',bold:'M7 5h6a3.5 3.5 0 010 7H7zM7 12h7.5a3.5 3.5 0 010 7H7z',
pl:'M4 4h16v16H4zM9.5 4v16',pr:'M4 4h16v16H4zM14.5 4v16',spark:'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z',ext:'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',pin:'M9 4h6l-1 5 3 3H7l3-3zM12 12v8',
edit:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',arr:'M5 12h14M13 6l6 6-6 6',both:'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',nar:'M4 12h16',dash:'M3 12h3M10.5 12h3M18 12h3',elb:'M4 6h8v12h8',crv:'M4 18C4 8 20 16 20 6',str:'M4 20L20 4',
key:'M4 8h16v9H4zM7 12h.01M11 12h.01M15 12h2',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5'};
const ic=(n,s=18)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]||''}"/></svg>`;

const PH=['Dor/Problema','Pesquisa','Modelagem','Desenvolvimento','Validação','Lançado','Escala'];
const PRIO={alta:'Alta',media:'Média',baixa:'Baixa'},TST={todo:'A fazer',doing:'Fazendo',done:'Feito'};
const CTY=['Reels','Carrossel','Stories','Post','YouTube','Anúncio','E-mail'],CST=['Ideia','Roteiro','Gravado','Editado','Agendado','Publicado'];
const STK=['#fff9b1','#f5d128','#d5f692','#c9df56','#a6ccf5','#6cd8fa','#c9b6ff','#ffc1d9','#ffcf9f','#e6e6e6','#ffffff','#1d1f27'];
const FIL=['transparent','#ffffff','#e9ecf1','#fac710','#ff9d48','#D84807','#f16c7f','#12b76a','#4262ff','#2d9bf0','#8b5cf6','#1d1f27'];
const LNC=['#3d4150','#9aa1ae','#4262ff','#D84807','#12b76a','#e5484d'],CCOL=['#D84807','#2F6FED','#12b76a','#8b5cf6','#f5a524','#e5484d','#14b8a6','#334155'];
const FS=[11,13,14,16,18,22,28,36,48,64];
const ZERO=[['Ideia e mercado',[['Nome da empresa/produto','Qual vai ser o nome?',1],['Dor principal','Qual problema doloroso o produto resolve?',1],['Público-alvo (persona)','Quem é o cliente ideal? Idade, situação, desejo',1],['Concorrentes e referências','Quem já vende algo parecido? O que fazem bem e mal?',1],['Proposta de valor','Em 1 frase: por que comprar de você?',1]]],
['Oferta',[['Produto principal (MVP)','O que é entregue na primeira versão?',1],['Preço e pagamento','Preço, parcelas, plataforma',1],['Bônus, order bump e upsell','O que aumenta o ticket?',1],['Garantia','Prazo e regras de reembolso',1]]],
['Marca',[['Logo e identidade visual','',0],['Domínio','',0],['Perfis nas redes','Instagram, TikTok, YouTube',1],['E-mail profissional','',0]]],
['Estrutura',[['CNPJ / MEI','',0],['Plataforma de checkout','',0],['Entrega do produto','Como o cliente recebe?',1],['Landing page / VSL','',0],['Pixel e analytics','',0]]],
['Lançamento',[['Criativos e vídeos de anúncio','',0],['Campanhas de tráfego pago','',0],['Atendimento (WhatsApp)','',0],['Primeira venda! 🎉','',0],['Depoimentos e feedbacks','',0]]],
['Crescimento',[['Rotina semanal de métricas','',0],['Testes A/B de criativos','',0],['Novos produtos para a base','',0],['Automações','',0]]]];

const BL='#4262ff',YL='#fac710',GR='#12b76a',SY='#fff9b1';
const TPL={
miro:{n:'Estratégia de vendas',d:'Do seu Miro: etapas do produto + funil tráfego → VSL → checkout → venda',i:[['rect','DOR / PROBLEMA',0,0,240,110,BL,18,1],['rect','Pesquisa de mercado',300,10,220,90,BL],['rect','Modelagem / Melhoria',580,10,220,90,BL],['rect','Desenvolvimento',860,10,220,90,BL],['rect','Validação final',1140,10,220,90,BL],
['rect','Tráfego pago',-80,280,170,110,YL],['rect','Vitrine Instagram',190,330,190,90,YL],['rect','Criativos\nValidar os criativos',470,330,200,90,YL],['rect','Landing page (VSL)',760,310,200,130,YL],['rect','Captura de leads ao clicar em comprar',1050,310,210,130,YL],['rect','Checkout',1350,340,200,70,YL],['rect','Exitsell / Order bump / Upsell / Página pós-venda',1350,460,200,90,YL,13],['rect','Venda',1640,340,200,70,GR,18,1],['rect','Captura de leads quentes',1930,340,200,70,YL],['rect','Criar promoções',1930,460,200,70,YL],
['rect','Captura de leads',60,560,180,80,YL],['rect','Stories, DMs',60,720,180,80,YL],['rect','Tráfego orgânico',280,560,180,80,YL],['rect','Níveis de consciência',490,560,200,90,YL],['rect','Anúncios: escolha as melhores performances',490,760,200,90,YL,14],['rect','Vídeo longo apresentando a dor e a solução',880,760,210,110,YL,14],['rect','Produção de conteúdo',490,980,200,80,YL]],
l:[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9],[9,10],[10,12],[12,13],[13,14],[10,11],[6,15],[15,16],[6,17],[7,18],[18,19],[8,20],[8,19],[17,21],[19,21]]},
produto:{n:'Etapas do produto',d:'Dor → pesquisa → modelagem → desenvolvimento → validação',i:[['rect','DOR / PROBLEMA',0,0,220,100,BL,16,1],['rect','Pesquisa de mercado',280,0,220,100,BL],['rect','Modelagem / Melhoria',560,0,220,100,BL],['rect','Desenvolvimento',840,0,220,100,BL],['rect','Validação final',1120,0,220,100,BL],['sticky','Qual dor real o cliente sente?',30,160,160,160,SY,14],['sticky','Quem já vende? Do que o público reclama?',310,160,160,160,SY,14],['sticky','Como fazer melhor ou diferente?',590,160,160,160,SY,14],['sticky','MVP: primeira versão vendável',870,160,160,160,SY,14],['sticky','Primeiras vendas e feedbacks',1150,160,160,160,SY,14]],l:[[0,1],[1,2],[2,3],[3,4]]},
mind:{n:'Mapa mental',d:'Tema central com 6 ramos',s:'curve',lc:'A',i:[['round','Tema central',0,0,240,90,'A',22,1],['round','Ideia 1',380,-190,190,64,'#ffffff'],['round','Ideia 2',380,-30,190,64,'#ffffff'],['round','Ideia 3',380,130,190,64,'#ffffff'],['round','Ideia 4',-330,-190,190,64,'#ffffff'],['round','Ideia 5',-330,-30,190,64,'#ffffff'],['round','Ideia 6',-330,130,190,64,'#ffffff']],l:[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]]},
kanban:{n:'Kanban',d:'A fazer · Fazendo · Feito',i:[['frame','A fazer',0,0,300,560,'#ffffff'],['frame','Fazendo',330,0,300,560,'#ffffff'],['frame','Feito',660,0,300,560,'#ffffff'],['sticky','Tarefa',70,40,160,160,SY],['sticky','Tarefa',70,230,160,160,SY],['sticky','Em andamento',400,40,160,160,'#a6ccf5'],['sticky','Concluído ✓',730,40,160,160,'#d5f692']]},
swot:{n:'Análise SWOT',d:'Forças, fraquezas, oportunidades e ameaças',i:[['frame','Forças',0,0,440,320,'#ecfdf3'],['frame','Fraquezas',470,0,440,320,'#fff1f2'],['frame','Oportunidades',0,360,440,320,'#eff6ff'],['frame','Ameaças',470,360,440,320,'#fffbeb'],['sticky','',40,40,150,150,'#d5f692'],['sticky','',510,40,150,150,'#ffc1d9'],['sticky','',40,400,150,150,'#a6ccf5'],['sticky','',510,400,150,150,SY]]},
persona:{n:'Persona / Avatar',d:'Quem é o cliente ideal',i:[['frame','Persona / Avatar',0,0,820,520,'#ffffff'],['sticky','Nome, idade e profissão',40,40,220,200,SY],['sticky','Dores e frustrações',300,40,220,200,'#ffc1d9'],['sticky','Desejos e sonhos',560,40,220,200,'#d5f692'],['sticky','Objeções para comprar',40,280,220,200,'#ffcf9f'],['sticky','Onde está (redes, canais)',300,280,220,200,'#a6ccf5'],['sticky','O que já tentou antes',560,280,220,200,'#c9b6ff']]},
lean:{n:'Lean Canvas',d:'Modelo de negócio em uma página',i:[['rect','PROBLEMA',0,0,220,360,'#ffffff',14,1],['rect','SOLUÇÃO',220,0,220,180,'#ffffff',14,1],['rect','MÉTRICAS-CHAVE',220,180,220,180,'#ffffff',14,1],['rect','PROPOSTA ÚNICA DE VALOR',440,0,220,360,SY,14,1],['rect','VANTAGEM INJUSTA',660,0,220,180,'#ffffff',14,1],['rect','CANAIS',660,180,220,180,'#ffffff',14,1],['rect','SEGMENTOS DE CLIENTES',880,0,220,360,'#ffffff',14,1],['rect','ESTRUTURA DE CUSTOS',0,360,550,160,'#ffffff',14,1],['rect','FONTES DE RECEITA',550,360,550,160,'#ffffff',14,1]]},
launch:{n:'Lançamento',d:'Linha do tempo de um lançamento',i:[['round','Pré-lançamento',0,0,200,70,BL],['round','Aquecimento',280,0,200,70,BL],['round','Abertura do carrinho',560,0,200,70,'A',16,1],['round','Fechamento',840,0,200,70,BL],['round','Pós-venda',1120,0,200,70,BL],['sticky','Lista de espera e conteúdo de valor',20,120,160,160,SY,14],['sticky','Aulas, lives e prova social',300,120,160,160,SY,14],['sticky','Oferta, bônus e escassez',580,120,160,160,SY,14],['sticky','Últimas vagas e depoimentos',860,120,160,160,SY,14],['sticky','Onboarding, upsell e feedback',1140,120,160,160,SY,14]],l:[[0,1],[1,2],[2,3],[3,4]]},
reels:{n:'Roteiro de Reels',d:'Gancho → problema → solução → prova → CTA',i:[['round','Gancho (0–3s)',0,0,190,70,'A',16,1],['round','Problema',260,0,190,70,'#1d1f27'],['round','Solução',520,0,190,70,'#1d1f27'],['round','Prova',780,0,190,70,'#1d1f27'],['round','CTA',1040,0,190,70,'A',16,1],['sticky','Frase que para o scroll',15,120,160,160,SY,14],['sticky','Mostre a dor do público',275,120,160,160,SY,14],['sticky','Apresente o método ou produto',535,120,160,160,SY,14],['sticky','Resultado, print ou depoimento',795,120,160,160,SY,14],['sticky','Comente, salve, clique no link',1055,120,160,160,SY,14]],l:[[0,1],[1,2],[2,3],[3,4]]}};
function tplBuild(k,c){const t=TPL[k],ac=(c||C()).color,ids=t.i.map(()=>uid());
 return{items:t.i.map((a,j)=>({id:ids[j],ty:a[0],tx:a[1],x:a[2],y:a[3],w:a[4],h:a[5],f:a[6]==='A'?ac:a[6],fs:a[7]||(a[0]==='frame'?14:16),b:a[8]||0})),
  conns:(t.l||[]).map(l=>({id:uid(),a:ids[l[0]],b:ids[l[1]],st:t.s||'elbow',ar:t.s==='curve'?'none':'end',c:t.lc==='A'?ac:'#3d4150'}))}}

/* ---------- estado ---------- */
const KEY='programa_v2';let S;
const mkCo=(name,color)=>({id:uid(),name,color,boards:[],bid:'',tasks:[],zero:{},products:[],metrics:[],goals:[],notes:[],files:[],posts:[],costs:[]});
function mkBoard(c,name,k){const b={id:uid(),name,items:[],conns:[],view:null};if(k)Object.assign(b,tplBuild(k,c));c.boards.push(b);c.bid=b.id;return b}
function mindBoard(c,br){const b=mkBoard(c,'Mapa mental'),R={id:uid(),ty:'round',tx:c.name,x:-130,y:-45,w:260,h:90,f:c.color,fs:22,b:1},n=Math.ceil(br.length/2);b.items.push(R);
 br.forEach((g,i)=>{const s=i%2?-1:1,y=(Math.floor(i/2)-(n-1)/2)*250,N={id:uid(),ty:'round',tx:g[0],x:s>0?300:-500,y:y-32,w:200,h:64,f:'#ffffff',fs:16,b:1};b.items.push(N);b.conns.push({id:uid(),a:R.id,b:N.id,st:'curve',ar:'none',c:c.color});
  g[1].forEach((t,j)=>{const L={id:uid(),ty:'round',tx:t,x:s>0?600:-790,y:y-28+(j-(g[1].length-1)/2)*72,w:190,h:56,f:'#f7f8fa',fs:14,b:0};b.items.push(L);b.conns.push({id:uid(),a:N.id,b:L.id,st:'curve',ar:'none',c:'#9aa1ae'})})});return b}
function seed(){const hq=mkCo('Haja Quant','#D84807'),vb=mkCo('Verbalis Movies','#2F6FED');
 mindBoard(hq,[['Produtos',['Robô Fimathe','E-book Dominando o SMC','Analisador de mercado']],['Marketing',['Reels e carrosséis','Tráfego pago','Stories']],['Vendas',['Checkout','Atendimento WhatsApp']],['Ideias',['Nova ideia']]]);
 mkBoard(hq,'Estratégia de vendas','miro');
 hq.tasks=[{id:uid(),t:'Criar novo criativo do Robô Fimathe',p:'alta',due:todayS(),st:'todo'},{id:uid(),t:'Responder dúvidas no WhatsApp',p:'media',due:'',st:'doing'}];
 hq.products=[{id:uid(),n:'Robô Fimathe',ph:5,pr:250,nx:'',url:''},{id:uid(),n:'E-book Dominando o SMC',ph:5,pr:'',nx:'',url:''},{id:uid(),n:'Analisador de mercado',ph:3,pr:'',nx:'',url:''}];
 mindBoard(vb,[['Produtos',['Pacote Friends (Anki)','Planilha de frases (upsell)']],['Marketing',['Vídeos UGC','Landing page']],['Vendas',['Cakto','Entrega via Drive']],['Próximas séries',['Nova série']]]);
 vb.products=[{id:uid(),n:'Pacote Friends (Anki)',ph:5,pr:'',nx:'',url:''},{id:uid(),n:'Planilha de frases',ph:0,pr:'',nx:'',url:''}];
 return{v:2,companies:[hq,vb],cur:hq.id,theme:'light',lt:'tasks',rt:'home',lo:1,ro:1,mini:0}}
function migrate(st){let o;try{o=JSON.parse(localStorage.getItem('programa_v1'))}catch(e){}if(!o||!o.companies)return;const OPH=[0,4,3,5,5,6];
 o.companies.forEach(oc=>{let c=st.companies.find(x=>x.name===oc.name);if(!c){c=mkCo(oc.name,oc.color||'#334155');st.companies.push(c)}
  if(oc.nodes&&oc.nodes.length){const b={id:uid(),name:'Mapa mental',items:[],conns:[],view:null};
   oc.nodes.forEach(n=>{const w=n.root?260:190,h=n.root?90:60;b.items.push({id:n.id,ty:n.note?'sticky':'round',tx:n.text,x:Math.round(n.x-w/2),y:Math.round(n.y-h/2),w,h,f:n.root?c.color:n.note?SY:'#ffffff',fs:n.root?22:15,b:n.root?1:0});if(n.parent)b.conns.push({id:uid(),a:n.parent,b:n.id,st:'curve',ar:'none',c:n.color||c.color})});
   const i=c.boards.findIndex(x=>x.name==='Mapa mental');if(i>=0)c.boards[i]=b;else c.boards.push(b);c.bid=c.boards[0].id}
  if(oc.tasks&&oc.tasks.length)c.tasks=oc.tasks.map(t=>({id:t.id||uid(),t:t.text,p:t.prio||'media',due:t.due||'',st:t.done?'done':'todo'}));
  if(oc.metrics&&oc.metrics.length)c.metrics=oc.metrics.map(m=>({m:m.month,fat:m.receita,ads:m.gasto,vendas:m.vendas,leads:m.leads,seg:m.seguidores}));
  if(oc.goals&&oc.goals.length)c.goals=oc.goals.map(g=>({id:g.id||uid(),n:g.name,cur:g.current,tg:g.target,d:g.date}));
  if(oc.notes&&oc.notes.trim())c.notes=[{id:uid(),t:'Notas',b:oc.notes,d:Date.now()}];
  if(oc.files&&oc.files.length)c.files=oc.files;
  if(oc.products&&oc.products.length)c.products=oc.products.map(p=>({id:p.id||uid(),n:p.name,ph:OPH[p.phase]??0,nx:p.note||'',pr:'',url:''}));
  if(oc.zeroCustom)c.zeroCustom=oc.zeroCustom})}
function fixCo(c){['boards','tasks','products','metrics','goals','notes','files','posts','costs'].forEach(k=>{if(!Array.isArray(c[k]))c[k]=[]});c.zero=c.zero||{};if(!c.boards.length)mkBoard(c,'Quadro 1');if(!c.boards.find(b=>b.id===c.bid))c.bid=c.boards[0].id;c.boards.forEach(b=>{b.items=b.items||[];b.conns=b.conns||[]})}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
 if(!S||!S.companies||!S.companies.length){S=seed();try{migrate(S)}catch(e){console.warn(e)}}
 S.companies.forEach(fixCo);if(!S.companies.find(c=>c.id===S.cur))S.cur=S.companies[0].id}
const C=()=>S.companies.find(c=>c.id===S.cur)||S.companies[0];
const B=()=>{const c=C();return c.boards.find(b=>b.id===c.bid)||c.boards[0]};
let _st;function save(){clearTimeout(_st);_st=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S));window.onSaved&&onSaved()}catch(e){toast('⚠️ Armazenamento cheio: exporte um backup')}},250)}

/* ---------- arquivos (IndexedDB) ---------- */
let idb;const idbOk=new Promise(r=>{try{const q=indexedDB.open('programa_files',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{idb=q.result;r()};q.onerror=()=>r()}catch(e){r()}});
const idbPut=(k,v)=>idbOk.then(()=>new Promise(r=>{if(!idb)return r();const t=idb.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=r;t.onerror=r}));
const idbGet=k=>idbOk.then(()=>new Promise(r=>{if(!idb)return r();const q=idb.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}));
const idbDel=k=>idbOk.then(()=>new Promise(r=>{if(!idb)return r();const t=idb.transaction('f','readwrite');t.objectStore('f').delete(k);t.oncomplete=r;t.onerror=r}));
const fsz=b=>b>1e6?(b/1e6).toFixed(1)+' MB':Math.max(1,Math.round(b/1e3))+' KB';

/* ---------- UI comum ---------- */
function toast(m){const d=document.createElement('div');d.className='toast';d.innerHTML=m;$('#toasts').appendChild(d);setTimeout(()=>d.classList.add('out'),2300);setTimeout(()=>d.remove(),2700)}
function modal(h,w,cls){$('#mbox').className=cls||'';$('#mbox').innerHTML=h;$('#mbox').style.width=w?w+'px':'';$('#mbox').onclick=null;$('#modal').classList.add('on');const f=$('#mbox [autofocus]');if(f)setTimeout(()=>{f.focus();f.select&&f.select()},40)}
function closeModal(){$('#modal').classList.remove('on')}
const mhead=(t,i)=>`<div class="mh"><h2>${i?ic(i,20):''}${t}</h2><button class="ib" data-close>${ic('x')}</button></div>`;
function ask(title,val,cb,ph){modal(mhead(title)+`<input id="askI" value="${esc(val||'')}" placeholder="${esc(ph||'')}" autofocus><div class="mf"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="askOk">OK</button></div>`,420);
 const ok=()=>{const v=$('#askI').value;closeModal();cb(v)};$('#askOk').onclick=ok;$('#askI').onkeydown=e=>{if(e.key==='Enter')ok()}}
function pop(a,h,cb){const p=$('#pop');p.innerHTML=h;p.classList.add('on');const r=a.getBoundingClientRect();p.style.left='0px';p.style.top='0px';const w=p.offsetWidth,hh=p.offsetHeight;
 let x=r.left,y=r.bottom+6;if(x+w>innerWidth-8)x=innerWidth-w-8;if(y+hh>innerHeight-8)y=r.top-hh-6;p.style.left=Math.max(8,x)+'px';p.style.top=Math.max(8,y)+'px';
 p.onclick=e=>{const b=e.target.closest('[data-v]');if(b){closePop();cb(b.dataset.v,b)}}}
function closePop(){$('#pop').classList.remove('on')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#pop'))closePop()},true);
const swatches=L=>`<div class="pgrid">${L.map(c=>`<button class="sw" data-v="${c}" title="${c==='transparent'?'Sem cor':c}" style="background:${c==='transparent'?'repeating-conic-gradient(#ccd 0 25%,#fff 0 50%) 0 0/10px 10px':c}"></button>`).join('')}</div>`;
const empty=(a,b)=>`<div class="empty">${ic('spark',26)}<b>${a}</b><small>${b||''}</small></div>`;
const kpi=(l,v,d)=>`<div class="kpi"><small>${l}</small><b>${v}</b>${d||''}</div>`;
const dlt=(a,b)=>{if(!b)return'';const d=(a-b)/Math.abs(b)*100;return`<span class="${d>=0?'up':'dn'}">${d>=0?'▲':'▼'} ${Math.abs(d).toFixed(0)}% vs mês anterior</span>`};
