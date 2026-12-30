import {page,kpis,card,ctl,slider,seg,line,bars,cols,heat,table,say,box,tab,impact,prod,h,num,pct,brl,C,range,sum,clamp,tipArea,ficha,explica,load} from '../../assets/lab.js';
import {Cascade,SV,KEYS,PROT,FAIL,trial,GOOD} from '../../assets/cascata.js';
import {explorar} from './explorar.js';
import {projecoes} from './projecoes.js';
import {teoria} from './teoria.js';
import {textos} from './textos.js';
page({title:'Falha em cascata, ao vivo',lead:'Um parceiro lento pode derrubar uma loja inteira. Provoque a falha, ligue as proteções uma a uma e veja o serviço se salvar, ou não.',
tags:['SRE','Resiliência','Circuit breaker','Retry budget','Load shedding','Teste de caos'],
how:['Cada requisição é simulada por eventos. Ela ocupa um trabalhador e só o libera quando o serviço seguinte responde.','Quem espera mais de 2 segundos desiste, e parte dessas pessoas clica de novo.','As proteções são as mesmas usadas em produção: limite de espera, novas tentativas com cota, disjuntor, compartimento, recusa antecipada e resposta reserva.','As comparações usam as mesmas chegadas e a mesma falha para todas as proteções.'],
limits:['É uma simulação no seu navegador, com cinco serviços e tempos escolhidos por mim.','Não há autoescala nem várias cópias de cada serviço. O outro projeto, o cluster ao vivo, cobre isso.','Em um sistema real, os tempos e a paciência das pessoas precisam ser medidos.']});
explica(textos);
const shot=new URLSearchParams(location.search).has('shot'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,CL={loja:1,pedido:7,busca:3,estoque:2,frete:5};
const K=new Cascade({prot:{}});K.run(40000);let speed=1;
const A=card('Serviços ao vivo','Cada quadrado é um trabalhador do serviço. Um serviço sem trabalhador livre começa a fazer fila.',8),EV=card('O que aconteceu','Os mais novos primeiro.',4);
const G=[card('Respostas boas','Respondidas sem erro em até 1 segundo.',6),card('Tempo de resposta','Os 1% mais lentos, em escala de segundos.',6),card('Trabalhadores ocupados','Em 100%, o serviço não atende mais ninguém.',6),card('Tráfego','Pessoas que clicam de novo somam trabalho na pior hora.',6)];
// ---------- controles ----------
const rowF=h('div',{class:'chaos'});A.append(rowF);for(const k in FAIL)rowF.append(h('button',{class:'btn alt',type:'button',onclick:()=>{if(K.fault)K.stop();K.start(k,60);ui=-1e9;}},FAIL[k]));
const cv=h('canvas',{role:'img','aria-label':'Desenho dos cinco serviços, dos trabalhadores ocupados e das chamadas entre eles. Os mesmos números estão nos gráficos abaixo.'});A.append(cv);const g=cv.getContext('2d');
const lg=box(A,'lg');lg.append(h('span',{},h('i',{style:'background:var(--s1)'}),'trabalhando'),h('span',{},h('i',{style:'background:var(--s4)'}),'esperando outro serviço'),h('span',{},h('i',{style:'background:var(--grid)'}),'livre'));
const ph=h('p',{class:'k',style:'margin:14px 0 8px;font-weight:650'},'Proteções. Clique para ligar ou desligar:');A.append(ph);
const rowP=h('div',{class:'chaos'});A.append(rowP);const pb={};for(const k in PROT)rowP.append(pb[k]=h('button',{class:'btn alt',type:'button','aria-pressed':'false',onclick:()=>{setP({...K.o.prot,[k]:!K.o.prot[k]});}},PROT[k]));
const setP=p=>{for(const k in PROT)if(!!p[k]!==!!K.o.prot[k])K.say(0,`${PROT[k]}: ${p[k]?'ligado':'desligado'}`);K.o.prot=p;for(const k in PROT){pb[k].className='btn'+(p[k]?'':' alt');pb[k].setAttribute('aria-pressed',String(!!p[k]));pb[k].textContent=(p[k]?'✓ ':'')+PROT[k];}ui=-1e9;},ALL=Object.fromEntries(Object.keys(PROT).map(k=>[k,1]));
const c1=ctl(A);seg(c1,{label:'Velocidade',options:[[0,'Pausar'],[.25,'¼×'],[1,'1×'],[4,'4×']],value:1,on:v=>{speed=+v;}});seg(c1,{label:'Conjuntos prontos',options:[['no','Nenhuma'],['re','Só tentativas'],['all','Todas']],value:'no',on:v=>setP(v==='all'?{...ALL}:v==='re'?{timeout:1,retry:1}:{})});slider(c1,{label:'Requisições por segundo',min:60,max:360,step:10,value:200,on:v=>K.o.rps=v});slider(c1,{label:'Pessoas que clicam de novo',min:0,max:90,step:5,value:50,fmt:v=>v+'%',on:v=>K.o.again=v/100});
// ---------- desenho ----------
let pal={},palK='',W=0,H=0,parts=[];const seen={};
const colors=()=>{const k=document.documentElement.dataset.theme;if(k===palK)return;palK=k;const q=getComputedStyle(document.documentElement),v=n=>q.getPropertyValue(n).trim();pal={ink:v('--ink'),ink2:v('--ink2'),dark:k==='dark',bad:v('--bad'),good:v('--good'),warn:v('--warn'),amber:v('--s4'),s:Object.fromEntries(KEYS.map(n=>[n,v('--s'+CL[n])]))};};
const txt=(t,x,y,c,f=12,al='left',w=600)=>{g.font=`${w} ${f}px "Plus Jakarta Sans",sans-serif`;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y);};
const rr=(x,y,w,hh,r)=>{g.beginPath();g.roundRect(x,y,w,hh,r);};
const cell=(x,y,s,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;rr(x,y,s,s,Math.max(2,s*.22));g.fill();g.globalAlpha=a*.55;g.fillStyle='#fff';rr(x+s*.12,y+s*.1,s*.76,s*.22,s*.1);g.fill();g.globalAlpha=a*.28;g.fillStyle='#000';rr(x+s*.06,y+s*.74,s*.88,s*.2,s*.1);g.fill();g.globalAlpha=1;};
const last=n=>K.sec.slice(-n),rate=()=>{const q=last(4),n=sum(q.map(x=>x.n));return n?Math.min(1,sum(q.map(x=>x.ok))/n):1;};
let BX={};
const SRV={loja:'Porta de entrada: recebe todas as visitas.',pedido:'Fecha a compra e consulta estoque e frete.',busca:'Procura produtos e consulta o estoque.',estoque:'Diz quantas unidades há.',frete:'Parceiro de fora que calcula a entrega.'};
tipArea(cv,ev=>{const r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,k=KEYS.find(k=>BX[k]&&x>=BX[k].x&&x<=BX[k].x+BX[k].w&&y>=BX[k].y&&y<=BX[k].y+BX[k].h);if(!k){const u=BX.user;return u&&Math.hypot(x-u.x,y-u.y)<u.r?ficha({nome:'Pessoas na loja',valor:pct(rate(),0),un:'atendidas a tempo nos últimos segundos',parte:rate(),linhas:[['Requisições por segundo',num(K.o.rps*K.mult)]],ler:'É o número que o cliente sente.'}):null;}const s=K.S[k],oc=s.cap?s.busy/s.cap:0;return ficha({nome:SV[k].n[0].toUpperCase()+SV[k].n.slice(1),cor:oc>=1?'var(--bad)':C(CL[k]),valor:`${num(s.busy)} de ${num(s.cap)}`,un:'trabalhadores ocupados',parte:oc,linhas:[['Esperando outro serviço',num(Math.min(s.busy,s.wait))],['Na fila',num(s.q.length)],['Tempo próprio normal',SV[k].ms+' ms']],ler:SRV[k]+(oc>=1?' <b>Lotado:</b> quem chega vai para a fila.':'')});});
function layout(){const m=W<620&&!shot,pw=m?Math.min(W*.46,190):clamp(W*.21,132,200),cs=(pw-22)/10,ht=k=>44+Math.ceil(SV[k].w/10)*cs+24;const P=m?{loja:[.5,150],pedido:[.25,340],busca:[.75,340],frete:[.25,530],estoque:[.75,530]}:{loja:[.285,H/2],pedido:[.57,H*.25],busca:[.57,H*.77],frete:[.885,H*.24],estoque:[.885,H*.76]};BX={m,pw,cs};for(const k of KEYS){const hh=ht(k),x=clamp(P[k][0]*W-pw/2,4,W-pw-4),y=clamp(P[k][1]-hh/2,m?100:8,H-hh-8);BX[k]={x,y,w:pw,h:hh};}BX.user=m?{x:W/2,y:46,r:32}:{x:Math.max(38,W*.07),y:H/2,r:Math.min(42,W*.055)};}
const path=(a,b)=>{const m=BX.m,B=BX[b];let x0,y0;if(a==='user'){const u=BX.user;x0=m?u.x:u.x+u.r+3;y0=m?u.y+u.r+3:u.y;}else{const Q=BX[a];x0=m?Q.x+Q.w/2:Q.x+Q.w;y0=m?Q.y+Q.h:Q.y+Q.h/2;}const x1=m?B.x+B.w/2:B.x,y1=m?B.y:B.y+B.h/2,d=m?(y1-y0)/2:(x1-x0)/2;return m?[x0,y0,x0,y0+d,x1,y1-d,x1,y1]:[x0,y0,x0+d,y0,x1-d,y1,x1,y1];};
const bz=(p,t)=>{const u=1-t,f=i=>u*u*u*p[i]+3*u*u*t*p[2+i]+3*u*t*t*p[4+i]+t*t*t*p[6+i];return[f(0),f(1)];};
function draw(ts){colors();const w=A.clientWidth-(parseFloat(getComputedStyle(A).paddingLeft)||0)*2;if(w<=0)return;const Hn=w<620&&!shot?640:Math.round(clamp(w*.62,400,500)),dp=Math.min(2,devicePixelRatio||1);if(w!==W||Hn!==H){W=w;H=Hn;cv.width=Math.round(w*dp);cv.height=Math.round(H*dp);cv.style.width=w+'px';cv.style.height=H+'px';}layout();
  g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);let q=g.createRadialGradient(W/2,H/2,20,W/2,H/2,W*.62);q.addColorStop(0,pal.dark?'rgba(43,108,240,.24)':'rgba(43,108,240,.13)');q.addColorStop(1,'rgba(43,108,240,0)');g.fillStyle=q;g.fillRect(0,0,W,H);g.strokeStyle=pal.dark?'rgba(143,188,255,.07)':'rgba(16,39,90,.06)';g.lineWidth=1;g.beginPath();for(let x=0;x<W;x+=34){g.moveTo(x,0);g.lineTo(x,H);}for(let y=0;y<H;y+=34){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();
  // ligações
  const EDG=[['user','loja'],...Object.values(K.L).map(l=>[l.a,l.b])];for(const[a,b]of EDG){const p=path(a,b),L=K.L[a+'>'+b],op=L&&K.o.prot.breaker&&L.st!=='closed'&&b==='frete',f=L&&L.win.length>8?sum(L.win)/L.win.length:0;g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(...p.slice(2));g.lineWidth=2.4;g.strokeStyle=op||f>.5?pal.bad:pal.dark?'rgba(120,185,255,.42)':'rgba(20,80,180,.36)';if(op)g.setLineDash([4,7]);g.stroke();g.setLineDash([]);}
  if(!still){for(const[a,b]of EDG){const k=a+'>'+b,L=K.L[k],n=L?L.calls:K.S.loja.in,f=L?L.fail:0,s=seen[k]??={n,f};let d=Math.min(3,Math.ceil((n-s.n)/3)),e=Math.min(2,Math.ceil((f-s.f)/3));s.n=n;s.f=f;while(d-->0&&parts.length<260)parts.push({p:[a,b],t:ts+Math.random()*90});while(e-->0&&parts.length<260)parts.push({p:[a,b],t:ts+Math.random()*90,bad:1});}
    g.save();if(pal.dark)g.globalCompositeOperation='lighter';parts=parts.filter(z=>{const k=(ts-z.t)/620;if(k<0)return true;if(k>1)return false;const p=path(...z.p);for(let j=0;j<5;j++){const f=clamp(k-j*.035,0,1),[x,y]=bz(p,z.bad?1-f:f);g.globalAlpha=(1-j/5)*.9;g.fillStyle=z.bad?pal.bad:pal.dark?'#8ff0ff':'#0b62d6';g.beginPath();g.arc(x,y,2.7*(1-j/7),0,7);g.fill();}return true;});g.restore();}
  // serviços
  for(const k of KEYS){const B=BX[k],S=K.S[k],s=SV[k],full=S.busy>=S.cap,wait=Math.min(S.busy,S.wait),hot=K.fault&&(K.fault.k===k);g.save();g.shadowColor=full?pal.bad:pal.dark?'rgba(62,150,255,.55)':'rgba(16,39,90,.25)';g.shadowBlur=full?22:14;q=g.createLinearGradient(B.x,B.y,B.x+B.w*.5,B.y+B.h);if(pal.dark){q.addColorStop(0,'#24468c');q.addColorStop(.45,'#122a5e');q.addColorStop(1,'#0a1a40');}else{q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#e6eefb');q.addColorStop(1,'#cfdcf4');}g.fillStyle=q;rr(B.x,B.y,B.w,B.h,13);g.fill();g.restore();g.lineWidth=full?2:1.2;g.strokeStyle=full?pal.bad:pal.dark?'rgba(150,195,255,.45)':'rgba(16,39,90,.28)';rr(B.x,B.y,B.w,B.h,13);g.stroke();
    g.fillStyle=pal.s[k];g.beginPath();g.arc(B.x+16,B.y+19,4.5,0,7);g.fill();txt(s.n,B.x+26,B.y+23,pal.ink,13,'left',700);txt(pct(S.busy/S.cap,0),B.x+B.w-11,B.y+23,full?pal.bad:pal.ink,12.5,'right',700);
    for(let i=0;i<s.w;i++){const x=B.x+11+(i%10)*BX.cs+1,y=B.y+36+Math.floor(i/10)*BX.cs+1,z=BX.cs-3;if(i>=S.cap){g.strokeStyle=pal.bad;g.globalAlpha=.8;g.lineWidth=1.2;rr(x,y,z,z,3);g.stroke();g.globalAlpha=1;}else if(i<S.busy-wait)cell(x,y,z,pal.s.loja);else if(i<S.busy)cell(x,y,z,pal.amber);else cell(x,y,z,pal.dark?'#31508f':'#b7c7e6',.55);}
    const y=B.y+B.h-19,mx=S.q.length/300,bw=B.w-104;txt(`fila ${num(S.q.length)}`,B.x+11,y+9,S.q.length>50?pal.bad:pal.ink2,11.5);g.fillStyle=pal.dark?'rgba(255,255,255,.12)':'rgba(16,39,90,.12)';rr(B.x+92,y+2,bw,6,3);g.fill();if(mx>0){g.fillStyle=S.q.length>50?pal.bad:pal.s.loja;rr(B.x+92,y+2,Math.max(4,bw*Math.min(1,mx)),6,3);g.fill();}
    if(hot||k==='frete'&&K.fault?.k==='frete'){const t='falha aqui',w0=74;g.fillStyle=pal.bad;rr(B.x+B.w-w0-8,B.y-10,w0,18,9);g.fill();txt(t,B.x+B.w-8-w0/2,B.y+3,'#fff',11,'center',700);}}
  const Lf=K.L['pedido>frete'];if(K.o.prot.breaker&&Lf.st!=='closed'){const[x,y]=bz(path('pedido','frete'),.5),t=Lf.st==='open'?'disjuntor aberto':'disjuntor testando',w0=122,X=clamp(x,w0/2+4,W-w0/2-4);g.fillStyle=Lf.st==='open'?pal.bad:pal.warn;rr(X-w0/2,4,w0,20,10);g.fill();txt(t,X,18,Lf.st==='open'?'#fff':'#1b1300',11.5,'center',700);}
  // pessoas
  const u=BX.user,o=rate();g.lineWidth=8;g.strokeStyle=pal.dark?'rgba(255,255,255,.14)':'rgba(16,39,90,.13)';g.beginPath();g.arc(u.x,u.y,u.r-4,0,7);g.stroke();g.save();g.strokeStyle=o>.95?pal.good:o>.7?pal.warn:pal.bad;g.shadowColor=g.strokeStyle;g.shadowBlur=12;g.lineCap='round';g.beginPath();g.arc(u.x,u.y,u.r-4,-Math.PI/2,-Math.PI/2+Math.max(.02,o)*Math.PI*2);g.stroke();g.restore();txt(pct(o,0),u.x,u.y+5,pal.ink,15,'center',800);if(BX.m)txt('respostas boas',u.x+u.r+10,u.y+4,pal.ink,12);else{txt('respostas',u.x,u.y+u.r+18,pal.ink,12,'center');txt('boas',u.x,u.y+u.r+33,pal.ink,12,'center');}}
// ---------- painéis ----------
const evt=box(EV,'ev'),st=box(A);let lastE='',ui=-1e9;const secs=t=>{const s=Math.round(t/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
function events(){const e=K.log.at(-1),k=e?e.t+e.msg+K.log.length:'';if(k===lastE&&evt.childNodes.length)return;lastE=k;evt.replaceChildren(...K.log.slice(-40).reverse().map(e=>h('div',{class:'l'+e.lvl},h('time',{},secs(e.t)),h('span',{},e.msg))));if(!e)evt.textContent='Tudo calmo. Clique em uma falha acima do desenho.';}
function golden(){const q=K.sec.slice(-180),x=q.map(z=>-(K.t/1000-z.t)),F=K.fault||K.last,m=F?[{x:-(K.t-F.t0)/1000,label:'falha'},...(F.t1<=K.t?[{x:-(K.t-F.t1)/1000,label:'causa acaba'}]:[])].filter(z=>z.x>=x[0]):[],o={x,fx:v=>num(Math.abs(v)),xLabel:'Segundos atrás',H:215,marks:m,y0:0};
  line(G[0],{...o,series:[{name:'Respostas boas',color:C(3),area:true,y:q.map(z=>Math.min(100,z.ok/Math.max(1,z.n)*100))}],y1:100,yLabel:'% das requisições',ft:v=>num(v)+'%'});
  line(G[1],{...o,series:[{name:'Mediana',color:C(1),y:q.map(z=>(z.p50??2000)/1000)},{name:'1% mais lentos',color:C(2),y:q.map(z=>(z.p99??2000)/1000)}],hlines:[{y:GOOD/1000,label:'meta: 1 s'}],yLabel:'Segundos',ft:v=>num(v,2)+' s',fy:v=>num(v,1)});
  line(G[2],{...o,series:['loja','pedido','estoque','frete'].map(k=>({name:SV[k].n,color:C(CL[k]),y:q.map(z=>z[k]*100)})),y1:100,yLabel:'% ocupados',ft:v=>num(v)+'%'});
  line(G[3],{...o,series:[{name:'Todas as requisições',color:C(1),area:true,y:q.map(z=>z.n)},{name:'Cliques repetidos',color:C(8),y:q.map(z=>z.again)}],yLabel:'Por segundo',ft:v=>num(v)});}
const WHY={frete:'Os pedidos esperam o parceiro e prendem trabalhadores da loja. A busca, que nem usa o frete, cai junto.',estoque:'Todo pedido e toda busca passam pelo estoque. Com menos capacidade, a fila sobe até a loja.',pico:'Chega mais trabalho do que o estoque consegue fazer. Atender todos significa atrasar todos.',erro:'Uma em cada oito chamadas falha, mas a próxima costuma dar certo. É o caso em que tentar de novo ajuda.'};
function status(){const q=last(5),n=Math.max(1,sum(q.map(z=>z.n))),o=rate(),w=KEYS.filter(k=>K.S[k].busy>=K.S[k].cap),l=q.at(-1)||{};kpis([['Respostas boas agora',pct(o,0),'sem erro, em até 1 s'],['1% mais lentos',l.p99==null?'sem resposta':num(l.p99/1000,2)+' s','meta de 1 s'],['Serviços sem trabalhador livre',num(w.length)+' de 5',w.length?w.map(k=>SV[k].n).join(', '):'todos com folga'],['Cliques repetidos',pct(sum(q.map(z=>z.again))/n,0),'das requisições']]);
  say(st,K.fault?`<b>${FAIL[K.fault.k]}.</b> ${WHY[K.fault.k]} Faltam ${num((K.fault.t1-K.t)/1000)} s para a causa acabar.`:o<.8&&K.last?`<b>A causa já acabou, e o serviço continua fora.</b> As filas e os cliques repetidos mantêm a falha viva. Ligue “Recusa antecipada” para sair dela.`:K.last?'<b>Tudo voltou ao normal.</b> Repita a falha com outro conjunto de proteções e compare.':'<b>Tudo saudável.</b> Clique em “Parceiro de frete lento” para começar.');}
const vis=i=>!document.getElementById('p'+i).hidden;let pt0=0;
function loop(ts){const dt=Math.min(60,ts-pt0);pt0=ts;if(!document.hidden&&vis(0)){if(speed)K.run(dt*speed);draw(ts);if(ts-ui>700&&speed||ts-ui>4000){ui=ts;status();golden();events();}}requestAnimationFrame(loop);}
if(shot){K.start('frete',60);K.run(9000);}
status();golden();events();requestAnimationFrame(loop);
// ---------- abas ----------
const calc=(...els)=>{const w=els.map(e=>{const b=box(e);b.textContent='Calculando no seu navegador…';return b;});return()=>w.forEach(b=>b.remove());},jobs=[],pump=()=>{const j=jobs.shift();if(!j)return;j();setTimeout(pump,12);},queue=f=>{jobs.push(f);if(jobs.length===1)setTimeout(pump,30);};
const SET=[['Nenhuma proteção',{},8],['Limite de espera',{timeout:1},2],['Limite e novas tentativas',{timeout:1,retry:1},4],['Tentativas com cota',{timeout:1,retry:1,budget:1},5],['Mais disjuntor e compartimento',{timeout:1,retry:1,budget:1,breaker:1,bulk:1},7],['Mais recusa antecipada',{timeout:1,retry:1,budget:1,breaker:1,bulk:1,shed:1},1],['Todas, com resposta reserva',ALL,3]];
tab('Qual proteção resolve?','A mesma falha de 60 segundos passa por sete conjuntos de proteção, com as mesmas chegadas. Uma delas piora tudo.',()=>{
  const A=card('Respostas boas em cada conjunto','Durante a falha e nos 60 segundos seguintes.',12),B=card('Minuto a minuto','A causa acaba no segundo 90.',7),E=card('Placar','',5),c=ctl(A);let k='frete',R=[],go=0;seg(c,{label:'Falha',options:Object.entries(FAIL).map(([a,b])=>[a,b]),value:k,on:v=>{k=v;up();}});const off=calc(A,B,E),tb=box(E,'tw');
  function up(){R=[];const me=++go,kk=k;SET.forEach(([n,p,cl])=>queue(()=>{if(me!==go)return;R.push({n,cl,...trial(p,{k:kk})});if(R.length===SET.length)show();}));}
  function show(){off();cols(A,{x:R.map(r=>r.n),series:[{name:'Durante a falha',color:C(1),y:R.map(r=>r.during*100)},{name:'Depois que a causa acaba',color:C(3),y:R.map(r=>r.after*100)}],y1:100,yLabel:'% de respostas boas',H:320,ft:v=>num(v)+'%'});const b=[...R].sort((x,y)=>y.all-x.all)[0],a=R[1],t=R[2];say(A,k==='erro'?`<b>Aqui, tentar de novo ajuda:</b> de ${num(a.during*100)}% para ${num(t.during*100)}%. O erro é passageiro, e a segunda chamada costuma dar certo.`:t.all<a.all-.05?`<b>Novas tentativas sem cota pioram a falha:</b> de ${num(a.during*100)}% para ${num(t.during*100)}% durante o problema. Cada tentativa dá mais trabalho a quem já não dá conta. O melhor conjunto chega a ${num(b.during*100)}%.`:`<b>${b.n}:</b> ${num(b.during*100)}% durante a falha e ${num(b.after*100)}% depois. Sem proteção, são ${num(R[0].during*100)}% e ${num(R[0].after*100)}%.`);
    const pk=[0,2,5,6].map(i=>R[i]);line(B,{x:R[0].s.map(z=>z.t),fx:v=>num(v)+' s',series:pk.map(r=>({name:r.n,color:C(r.cl),y:r.s.map((z,i)=>{const q=r.s.slice(Math.max(0,i-2),i+1);return Math.min(100,sum(q.map(v=>v.ok))/sum(q.map(v=>v.n))*100);})})),marks:[{x:30,label:'falha'},{x:90,label:'causa acaba'}],y0:0,y1:100,noend:1,yLabel:'% de respostas boas',H:300,ft:v=>num(v)+'%'});const lost=R.filter(r=>!r.back).length;say(B,lost?`<b>Em ${lost} de 7 conjuntos, o serviço não volta sozinho</b> em um minuto, mesmo com a causa resolvida.`:'<b>Todos voltam sozinhos</b> em até um minuto depois da causa.');
    table(tb,['Conjunto','Demora para voltar','Chamadas por pedido','Com resposta reserva'],R.map(r=>[r.n,r.back?num(r.rec)+' s':'não voltou',num(r.amp,2),pct(r.deg,0)]));say(E,'<b>Chamadas por pedido</b> abaixo de 1 significa que a proteção cortou chamadas inúteis. Acima de 1, são tentativas repetidas.');}up();return()=>{};});
tab('A falha que não passa','Às vezes a causa acaba e o sistema continua fora. O trabalho atrasado e os cliques repetidos bastam para manter a queda. O mapa mostra onde isso acontece.',()=>{
  const A=card('Sem recusa antecipada','Respostas boas 30 segundos depois que a causa acabou.',6),B=card('Com recusa antecipada','O mesmo teste, recusando cedo o que não dá tempo de atender.',6),E=card('Por que o trabalho não ajuda ninguém?','Falha no estoque por 40 segundos, com 240 requisições por segundo e nenhuma proteção.',12),RP=[180,210,240,270],AG=[0,.2,.4,.6,.8],V=[RP.map(()=>[]),RP.map(()=>[])];const off=calc(A,B),offE=calc(E);let left=RP.length*AG.length*2;
  RP.forEach((q,i)=>AG.forEach((a,j)=>[0,1].forEach(z=>queue(()=>{const r=trial(z?{timeout:1,shed:1}:{timeout:1},{k:'estoque',rps:q,again:a,dur:40,tail:35});V[z][i][j]=Math.min(1,sum(r.s.slice(-6).map(x=>x.ok))/sum(r.s.slice(-6).map(x=>x.n)));if(--left)return;off();
    [A,B].forEach((el,z)=>heat(el,{rows:RP.map(v=>`${v} por segundo`),cols:AG.map(v=>pct(v,0)),v:V[z],min:0,max:1,ch:46,fmt:v=>pct(v,0),unit:'Respostas boas'}));const bad=V.map(m=>m.flat().filter(v=>v<.5).length);say(A,`<b>Em ${bad[0]} de 20 combinações, o serviço continua fora.</b> As colunas mostram quantas pessoas clicam de novo, e as linhas, o tráfego.`);say(B,`<b>${bad[1]?`Restam ${bad[1]} combinações ruins.`:'Nenhuma combinação fica fora.'}</b> Recusar cedo uma parte mantém o resto dentro do prazo.`);}))));
  queue(()=>{offE();const r=trial({},{k:'estoque',dur:40,tail:60,rps:240,again:.6}),s=r.s;line(E,{x:s.map(z=>z.t),fx:v=>num(v)+' s',series:[{name:'Trabalho terminado',color:C(2),y:s.map((z,i)=>z.ok+z.late+z.err)},{name:'Respostas em até 1 s',color:C(3),area:true,y:s.map(z=>z.ok)}],marks:[{x:30,label:'falha'},{x:70,label:'causa acaba'}],y0:0,yLabel:'Por segundo',H:270,ft:v=>num(v)});const e=s.slice(-10),d=sum(e.map(z=>z.late+z.err+z.ok));say(E,`<b>No fim, ${pct(1-sum(e.map(z=>z.ok))/d,0)} do esforço chega tarde demais.</b> Os servidores trabalham no máximo para pessoas que já desistiram. Reiniciar tudo ou cortar tráfego são as saídas de quem não preparou a recusa.`);});return()=>{};});
tab('Ajuste fino','Um limite de espera curto demais corta respostas boas. Longo demais, não protege. O mesmo vale para as tentativas.',()=>{
  const A=card('Qual limite de espera?','Parceiro de frete lento, com o limite como única proteção.',6),B=card('Quantas tentativas?','A mesma regra em duas falhas diferentes, sem cota.',6),E=card('Capacidade reservada para o frete','Lugares no compartimento, com o limite de espera ligado.',12),TS=[60,100,150,250,400,700,1000,1500],X=TS.map(()=>({})),Y=range(5,()=>({}));const oA=calc(A),oB=calc(B),oE=calc(E);let a=TS.length,b=5;
  TS.forEach((t,i)=>queue(()=>{const r=trial({timeout:1},{k:'frete',to:t,dur:40,tail:10}),z=r.s.slice(5,29);X[i]={n:Math.min(1,sum(z.map(q=>q.ok))/sum(z.map(q=>q.n)))*100,d:r.during*100};if(--a)return;oA();line(A,{x:range(TS.length),fx:v=>num(TS[Math.round(v)]??0),xt:TS.length,xLabel:'Limite de espera, em milissegundos',series:[{name:'Dia normal',color:C(3),y:X.map(q=>q.n),dots:range(8)},{name:'Durante a falha',color:C(1),y:X.map(q=>q.d),dots:range(8)}],y0:0,y1:100,yLabel:'% de respostas boas',H:300,ft:v=>num(v)+'%'});const s=X.map(q=>q.n*.9+q.d*.1),m=TS.map((_,i)=>i).filter(i=>X[i].n>99.5).sort((p,q)=>X[q].d-X[p].d||p-q)[0]??s.indexOf(Math.max(...s));say(A,`<b>Melhor ponto testado: ${num(TS[m])} ms.</b> Não corta nada no dia normal e mantém ${num(X[m].d)}% na falha. A média do parceiro é de 70 ms, e o limite precisa ficar bem acima dela.`);}));
  range(5).forEach(i=>queue(()=>{const o={tries:i+1,dur:40,tail:10},p={timeout:1,retry:1};Y[i]={e:trial(p,{...o,k:'erro'}).during*100,f:trial(p,{...o,k:'frete'}).during*100};if(--b)return;oB();cols(B,{x:range(5,i=>i?`${i+1} chamadas`:'1 chamada'),series:[{name:'Erros passageiros',color:C(3),y:Y.map(q=>q.e)},{name:'Parceiro lento',color:C(8),y:Y.map(q=>q.f)}],y1:100,yLabel:'% de respostas boas',H:300,ft:v=>num(v)+'%'});say(B,`<b>A mesma regra salva em um caso e derruba no outro.</b> Com 3 chamadas, erros passageiros vão de ${num(Y[0].e)}% para ${num(Y[2].e)}%, e o parceiro lento, de ${num(Y[0].f)}% para ${num(Y[2].f)}%. Por isso as tentativas precisam de cota e de disjuntor.`);}));
  const BK=[2,4,8,14,20,30,40],Z=BK.map(()=>({}));let d=BK.length;BK.forEach((n,i)=>queue(()=>{const r=trial({timeout:1,bulk:1},{k:'frete',lanes:n,dur:40,tail:10}),z=r.s.slice(5,29);Z[i]={n:Math.min(1,sum(z.map(q=>q.ok))/sum(z.map(q=>q.n)))*100,d:r.during*100};if(--d)return;oE();cols(E,{x:BK.map(n=>`${n} lugares`),series:[{name:'Dia normal',color:C(3),y:Z.map(q=>q.n)},{name:'Durante a falha',color:C(1),y:Z.map(q=>q.d)}],y1:100,yLabel:'% de respostas boas',H:270,ft:v=>num(v)+'%'});const m=Z.findIndex(q=>q.n>99);say(E,`<b>Com menos de ${BK[m]} lugares, o dia normal já perde respostas.</b> O compartimento limita quantos trabalhadores um parceiro pode prender ao mesmo tempo.`);}));return()=>{};});
const YAML={'Istio: limite, tentativas e disjuntor':`apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: {name: frete}
spec:
  hosts: [frete]
  http:
    - route: [{destination: {host: frete}}]
      timeout: 1s              # total, com todas as tentativas
      retries:
        attempts: 2            # 3 chamadas no máximo
        perTryTimeout: 400ms   # mesmo limite da simulação
        retryOn: connect-failure,reset,503
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: {name: frete}
spec:
  host: frete
  trafficPolicy:
    connectionPool:            # compartimento: 14 lugares
      http: {http2MaxRequests: 14, http1MaxPendingRequests: 1}
    outlierDetection:          # disjuntor
      consecutive5xxErrors: 10
      interval: 5s
      baseEjectionTime: 5s
      maxEjectionPercent: 100`,'Resilience4j: disjuntor e resposta reserva':`resilience4j:
  circuitbreaker.instances.frete:
    slidingWindowSize: 40
    minimumNumberOfCalls: 20
    failureRateThreshold: 50
    waitDurationInOpenState: 5s
    permittedNumberOfCallsInHalfOpenState: 5
  timelimiter.instances.frete:
    timeoutDuration: 400ms
  bulkhead.instances.frete:
    maxConcurrentCalls: 14
    maxWaitDuration: 0
# No código, o método de reserva devolve o frete da última tabela
# e marca o pedido para conferir depois.`,'Prometheus: alerta para falha em cascata':`groups:
  - name: cascata
    rules:
      - alert: TrabalhadoresEsgotados
        expr: sum by (service) (workers_busy) / sum by (service) (workers_total) > 0.9
        for: 1m
        labels: {severity: page}
        annotations:
          summary: "{{ $labels.service }} sem trabalhador livre"
          acao: "Ver para qual serviço ele espera. Ligar a recusa antecipada."
      - alert: TentativasDemais
        expr: sum(rate(client_retries_total[2m])) / sum(rate(client_requests_total[2m])) > 0.1
        for: 2m
        labels: {severity: ticket}`};
tab('Configuração','Como ligar estas proteções em um ambiente real, com os mesmos números da simulação.',()=>{const A=card('Arquivos','Exemplos para adaptar. Não foram aplicados em um cluster real.',12),k0=Object.keys(YAML)[0],c=ctl(A),pre=h('pre',{class:'code'},YAML[k0]);seg(c,{label:'Arquivo',options:Object.keys(YAML).map(k=>[k,k]),value:k0,on:v=>{pre.textContent=YAML[v];}});A.append(pre);say(A,'<b>Ordem segura para ligar:</b> primeiro o limite de espera, depois a recusa antecipada, o disjuntor e a resposta reserva. Novas tentativas ficam por último e sempre com cota.');return()=>{};});
const DC=await load('../../data/cascata.json');
tab('Explorar os dados','3.456 testes: quatro falhas, três níveis de tráfego, três de insistência e 96 conjuntos de proteção. Filtre e veja tudo responder junto.',()=>explorar(DC));
tab('Teoria completa','Do básico ao avançado, com infográficos e contas feitas com os testes deste projeto. Leia na ordem ou use o índice.',()=>teoria({D:DC}));
tab('Projeções','Quanto as proteções valem em um ano? Diga o que existe hoje e o que você ligaria. O estrago de cada falha foi medido, e a frequência é premissa sua.',()=>projecoes(DC));
impact({intro:'Quanto custa uma queda em cascata? O ganho é a parte do tempo fora do ar que as proteções evitam.',how:'Compara o tempo de queda de hoje com o tempo depois das proteções. Os valores iniciais são exemplos.',inputs:[{k:'n',label:'Quedas em cascata por ano',min:1,max:60,value:6,u:.4},{k:'m',label:'Minutos por queda',min:5,max:600,step:5,value:55,u:.4},{k:'r',label:'Receita por hora',min:500,max:3000000,step:500,value:45000,fmt:v=>brl(v)},{k:'g',label:'Margem',min:5,max:90,value:35,fmt:v=>v+'%',pc:1},{k:'e',label:'Tempo de queda evitado',min:10,max:95,value:60,fmt:v=>v+'%',pc:1,u:.3},{k:'h',label:'Horas da equipe por queda',min:2,max:300,value:40},{k:'c',label:'Custo da hora',min:50,max:400,step:10,value:150,fmt:v=>brl(v)},{k:'t',label:'Manutenção por mês',min:0,max:50000,step:500,value:3000,fmt:v=>brl(v)},{k:'i',label:'Implantação e testes',min:0,max:500000,step:5000,value:60000,fmt:v=>brl(v)}],gain:v=>v.n*v.e/100*(v.m/60*v.r*v.g/100+v.h*v.c),cost:v=>v.t*12,setup:v=>v.i});
prod({stages:[[['Entrada','Balanceador e API gateway','Recusa cedo quando a fila cresce.','Mostra uma página simples e pede para esperar.']],[['Malha de serviços','Istio ou Envoy','Aplica limite, cota de tentativas e disjuntor.','Cada serviço mantém o limite próprio.']],[['Serviços','Resilience4j ou equivalente','Separa trabalhadores por parceiro.','O resto da loja continua.'],['Resposta reserva','Cache e tabela padrão','Mantém a venda com um valor aproximado.','Marca o pedido para conferir.']],[['Sinais','OpenTelemetry e Prometheus','Medem espera, tentativas e trabalhadores.','O alerta avisa que os dados pararam.']],[['Teste de caos','Falha proposital por mês','Mostra se as proteções ainda funcionam.','Sem teste, a proteção envelhece.']]],
  watch:[['Trabalhadores ocupados','até 70%','Ver quem o serviço está esperando'],['Tentativas sobre o total','até 10%','Reduzir a cota'],['Requisições recusadas','zero no dia normal','Aumentar a capacidade'],['Disjuntor aberto','até 1 min','Chamar o parceiro']],choices:[['Recusar cedo uma parte','Aceitar tudo e atrasar todos','Quem é aceito recebe a resposta a tempo'],['Cota de tentativas','Número fixo por chamada','Não multiplica o trabalho durante a queda'],['Resposta reserva','Mostrar erro','A venda continua com um frete estimado']]});
