// Gerado por tools/build.py a partir de demo.js e en.json. Não edite aqui.
import {page,kpis,card,ctl,slider,seg,line,bars,cols,heat,table,say,box,tab,impact,prod,h,num,pct,brl,C,range,sum,clamp} from '../../assets/lab.js';
import {Cascade,SV,KEYS,PROT,FAIL,trial,GOOD} from '../../assets/cascata.js';
page({title:'Cascading failure, live',lead:'One slow partner can take down a whole store. Cause the failure, turn on the protections one by one and see whether the service saves itself.',
tags:['SRE','Resilience','Circuit breaker','Retry budget','Load shedding','Chaos testing'],
how:['Each request is simulated event by event. It occupies a worker and only frees it when the next service answers.','People who wait more than 2 seconds give up, and some of them click again.','The protections are the ones used in production: timeout, budgeted retries, circuit breaker, bulkhead, load shedding and fallback answer.','The comparisons use the same arrivals and the same failure for every protection.'],
limits:['It is a simulation in your browser, with five services and times I chose.','There is no autoscaling and no multiple copies of each service. The other project, the live cluster, covers that.','In a real system, times and people\'s patience have to be measured.']});
const shot=new URLSearchParams(location.search).has('shot'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,CL={loja:1,pedido:7,busca:3,estoque:2,frete:5};
const K=new Cascade({prot:{}});K.run(40000);let speed=1;
const A=card('Live services','Each square is a worker of the service. A service with no free worker starts to queue.',8),EV=card('What happened','Newest first.',4);
const G=[card('Good answers','Answered without error within 1 second.',6),card('Response time','The slowest 1%, on a scale in seconds.',6),card('Busy workers','At 100%, the service cannot serve anyone else.',6),card('Traffic','People who click again add work at the worst time.',6)];
// ---------- controles ----------
const rowF=h('div',{class:'chaos'});A.append(rowF);for(const k in FAIL)rowF.append(h('button',{class:'btn alt',type:'button',onclick:()=>{if(K.fault)K.stop();K.start(k,60);ui=-1e9;}},FAIL[k]));
const cv=h('canvas',{role:'img','aria-label':'Drawing of the five services, the busy workers and the calls between them. The same numbers are in the charts below.'});A.append(cv);const g=cv.getContext('2d');
const lg=box(A,'lg');lg.append(h('span',{},h('i',{style:'background:var(--s1)'}),'working'),h('span',{},h('i',{style:'background:var(--s4)'}),'waiting for another service'),h('span',{},h('i',{style:'background:var(--grid)'}),'free'));
const ph=h('p',{class:'k',style:'margin:14px 0 8px;font-weight:650'},'Protections. Click to turn on or off:');A.append(ph);
const rowP=h('div',{class:'chaos'});A.append(rowP);const pb={};for(const k in PROT)rowP.append(pb[k]=h('button',{class:'btn alt',type:'button','aria-pressed':'false',onclick:()=>{setP({...K.o.prot,[k]:!K.o.prot[k]});}},PROT[k]));
const setP=p=>{for(const k in PROT)if(!!p[k]!==!!K.o.prot[k])K.say(0,`${PROT[k]}: ${p[k]?'on':'off'}`);K.o.prot=p;for(const k in PROT){pb[k].className='btn'+(p[k]?'':' alt');pb[k].setAttribute('aria-pressed',String(!!p[k]));pb[k].textContent=(p[k]?'✓ ':'')+PROT[k];}ui=-1e9;},ALL=Object.fromEntries(Object.keys(PROT).map(k=>[k,1]));
const c1=ctl(A);seg(c1,{label:'Speed',options:[[0,'Pause'],[.25,'¼×'],[1,'1×'],[4,'4×']],value:1,on:v=>{speed=+v;}});seg(c1,{label:'Ready-made sets',options:[['no','None'],['re','Retries only'],['all','All']],value:'no',on:v=>setP(v==='all'?{...ALL}:v==='re'?{timeout:1,retry:1}:{})});slider(c1,{label:'Requests per second',min:60,max:360,step:10,value:200,on:v=>K.o.rps=v});slider(c1,{label:'People who click again',min:0,max:90,step:5,value:50,fmt:v=>v+'%',on:v=>K.o.again=v/100});
// ---------- desenho ----------
let pal={},palK='',W=0,H=0,parts=[];const seen={};
const colors=()=>{const k=document.documentElement.dataset.theme;if(k===palK)return;palK=k;const q=getComputedStyle(document.documentElement),v=n=>q.getPropertyValue(n).trim();pal={ink:v('--ink'),ink2:v('--ink2'),dark:k==='dark',bad:v('--bad'),good:v('--good'),warn:v('--warn'),amber:v('--s4'),s:Object.fromEntries(KEYS.map(n=>[n,v('--s'+CL[n])]))};};
const txt=(t,x,y,c,f=12,al='left',w=600)=>{g.font=`${w} ${f}px "Plus Jakarta Sans",sans-serif`;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y);};
const rr=(x,y,w,hh,r)=>{g.beginPath();g.roundRect(x,y,w,hh,r);};
const cell=(x,y,s,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;rr(x,y,s,s,Math.max(2,s*.22));g.fill();g.globalAlpha=a*.55;g.fillStyle='#fff';rr(x+s*.12,y+s*.1,s*.76,s*.22,s*.1);g.fill();g.globalAlpha=a*.28;g.fillStyle='#000';rr(x+s*.06,y+s*.74,s*.88,s*.2,s*.1);g.fill();g.globalAlpha=1;};
const last=n=>K.sec.slice(-n),rate=()=>{const q=last(4),n=sum(q.map(x=>x.n));return n?Math.min(1,sum(q.map(x=>x.ok))/n):1;};
let BX={};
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
    const y=B.y+B.h-19,mx=S.q.length/300,bw=B.w-104;txt(`queue ${num(S.q.length)}`,B.x+11,y+9,S.q.length>50?pal.bad:pal.ink2,11.5);g.fillStyle=pal.dark?'rgba(255,255,255,.12)':'rgba(16,39,90,.12)';rr(B.x+92,y+2,bw,6,3);g.fill();if(mx>0){g.fillStyle=S.q.length>50?pal.bad:pal.s.loja;rr(B.x+92,y+2,Math.max(4,bw*Math.min(1,mx)),6,3);g.fill();}
    if(hot||k==='frete'&&K.fault?.k==='frete'){const t='failure here',w0=74;g.fillStyle=pal.bad;rr(B.x+B.w-w0-8,B.y-10,w0,18,9);g.fill();txt(t,B.x+B.w-8-w0/2,B.y+3,'#fff',11,'center',700);}}
  const Lf=K.L['pedido>frete'];if(K.o.prot.breaker&&Lf.st!=='closed'){const[x,y]=bz(path('pedido','frete'),.5),t=Lf.st==='open'?'breaker open':'breaker testing',w0=122,X=clamp(x,w0/2+4,W-w0/2-4);g.fillStyle=Lf.st==='open'?pal.bad:pal.warn;rr(X-w0/2,4,w0,20,10);g.fill();txt(t,X,18,Lf.st==='open'?'#fff':'#1b1300',11.5,'center',700);}
  // pessoas
  const u=BX.user,o=rate();g.lineWidth=8;g.strokeStyle=pal.dark?'rgba(255,255,255,.14)':'rgba(16,39,90,.13)';g.beginPath();g.arc(u.x,u.y,u.r-4,0,7);g.stroke();g.save();g.strokeStyle=o>.95?pal.good:o>.7?pal.warn:pal.bad;g.shadowColor=g.strokeStyle;g.shadowBlur=12;g.lineCap='round';g.beginPath();g.arc(u.x,u.y,u.r-4,-Math.PI/2,-Math.PI/2+Math.max(.02,o)*Math.PI*2);g.stroke();g.restore();txt(pct(o,0),u.x,u.y+5,pal.ink,15,'center',800);if(BX.m)txt('good answers',u.x+u.r+10,u.y+4,pal.ink,12);else{txt('good',u.x,u.y+u.r+18,pal.ink,12,'center');txt('answers',u.x,u.y+u.r+33,pal.ink,12,'center');}}
// ---------- painéis ----------
const evt=box(EV,'ev'),st=box(A);let lastE='',ui=-1e9;const secs=t=>{const s=Math.round(t/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
function events(){const e=K.log.at(-1),k=e?e.t+e.msg+K.log.length:'';if(k===lastE&&evt.childNodes.length)return;lastE=k;evt.replaceChildren(...K.log.slice(-40).reverse().map(e=>h('div',{class:'l'+e.lvl},h('time',{},secs(e.t)),h('span',{},e.msg))));if(!e)evt.textContent='All calm. Click a failure above the drawing.';}
function golden(){const q=K.sec.slice(-180),x=q.map(z=>-(K.t/1000-z.t)),F=K.fault||K.last,m=F?[{x:-(K.t-F.t0)/1000,label:'failure'},...(F.t1<=K.t?[{x:-(K.t-F.t1)/1000,label:'cause ends'}]:[])].filter(z=>z.x>=x[0]):[],o={x,fx:v=>num(Math.abs(v)),xLabel:'Seconds ago',H:215,marks:m,y0:0};
  line(G[0],{...o,series:[{name:'Good answers',color:C(3),area:true,y:q.map(z=>Math.min(100,z.ok/Math.max(1,z.n)*100))}],y1:100,yLabel:'% of requests',ft:v=>num(v)+'%'});
  line(G[1],{...o,series:[{name:'Median',color:C(1),y:q.map(z=>(z.p50??2000)/1000)},{name:'Slowest 1%',color:C(2),y:q.map(z=>(z.p99??2000)/1000)}],hlines:[{y:GOOD/1000,label:'target: 1 s'}],yLabel:'Seconds',ft:v=>num(v,2)+' s',fy:v=>num(v,1)});
  line(G[2],{...o,series:['loja','pedido','estoque','frete'].map(k=>({name:SV[k].n,color:C(CL[k]),y:q.map(z=>z[k]*100)})),y1:100,yLabel:'% busy',ft:v=>num(v)+'%'});
  line(G[3],{...o,series:[{name:'All requests',color:C(1),area:true,y:q.map(z=>z.n)},{name:'Repeated clicks',color:C(8),y:q.map(z=>z.again)}],yLabel:'Per second',ft:v=>num(v)});}
const WHY={frete:'Orders wait for the partner and tie up storefront workers. Search, which does not even use shipping, goes down with them.',estoque:'Every order and every search goes through inventory. With less capacity, the queue climbs up to the storefront.',pico:'More work arrives than inventory can handle. Serving everyone means delaying everyone.',erro:'One in eight calls fails, but the next one usually works. This is the case in which trying again helps.'};
function status(){const q=last(5),n=Math.max(1,sum(q.map(z=>z.n))),o=rate(),w=KEYS.filter(k=>K.S[k].busy>=K.S[k].cap),l=q.at(-1)||{};kpis([['Good answers now',pct(o,0),'no error, within 1 s'],['Slowest 1%',l.p99==null?'no answer':num(l.p99/1000,2)+' s','target of 1 s'],['Services with no free worker',num(w.length)+' of 5',w.length?w.map(k=>SV[k].n).join(', '):'all with slack'],['Repeated clicks',pct(sum(q.map(z=>z.again))/n,0),'of requests']]);
  say(st,K.fault?`<b>${FAIL[K.fault.k]}.</b> ${WHY[K.fault.k]} ${num((K.fault.t1-K.t)/1000)} s left until the cause ends.`:o<.8&&K.last?`<b>The cause is over, and the service is still down.</b> Queues and repeated clicks keep the failure alive. Turn on “Load shedding” to get out of it.`:K.last?'<b>Everything is back to normal.</b> Repeat the failure with another set of protections and compare.':'<b>All healthy.</b> Click “Slow shipping partner” to start.');}
const vis=i=>!document.getElementById('p'+i).hidden;let pt0=0;
function loop(ts){const dt=Math.min(60,ts-pt0);pt0=ts;if(!document.hidden&&vis(0)){if(speed)K.run(dt*speed);draw(ts);if(ts-ui>700&&speed||ts-ui>4000){ui=ts;status();golden();events();}}requestAnimationFrame(loop);}
if(shot){K.start('frete',60);K.run(9000);}
status();golden();events();requestAnimationFrame(loop);
// ---------- abas ----------
const calc=(...els)=>{const w=els.map(e=>{const b=box(e);b.textContent='Computing in your browser…';return b;});return()=>w.forEach(b=>b.remove());},jobs=[],pump=()=>{const j=jobs.shift();if(!j)return;j();setTimeout(pump,12);},queue=f=>{jobs.push(f);if(jobs.length===1)setTimeout(pump,30);};
const SET=[['No protection',{},8],['Timeout',{timeout:1},2],['Timeout and retries',{timeout:1,retry:1},4],['Budgeted retries',{timeout:1,retry:1,budget:1},5],['Plus breaker and bulkhead',{timeout:1,retry:1,budget:1,breaker:1,bulk:1},7],['Plus load shedding',{timeout:1,retry:1,budget:1,breaker:1,bulk:1,shed:1},1],['All, with fallback answer',ALL,3]];
tab('Which protection works?','The same 60-second failure goes through seven sets of protections, with the same arrivals. One of them makes everything worse.',()=>{
  const A=card('Good answers in each set','During the failure and in the following 60 seconds.',12),B=card('Moment by moment','The cause ends at second 90.',7),E=card('Scoreboard','',5),c=ctl(A);let k='frete',R=[],go=0;seg(c,{label:'Failure',options:Object.entries(FAIL).map(([a,b])=>[a,b]),value:k,on:v=>{k=v;up();}});const off=calc(A,B,E),tb=box(E,'tw');
  function up(){R=[];const me=++go,kk=k;SET.forEach(([n,p,cl])=>queue(()=>{if(me!==go)return;R.push({n,cl,...trial(p,{k:kk})});if(R.length===SET.length)show();}));}
  function show(){off();cols(A,{x:R.map(r=>r.n),series:[{name:'During the failure',color:C(1),y:R.map(r=>r.during*100)},{name:'After the cause ends',color:C(3),y:R.map(r=>r.after*100)}],y1:100,yLabel:'% of good answers',H:320,ft:v=>num(v)+'%'});const b=[...R].sort((x,y)=>y.all-x.all)[0],a=R[1],t=R[2];say(A,k==='error'?`<b>Here, trying again helps:</b> from ${num(a.during*100)}% to ${num(t.during*100)}%. The error is transient, and the second call usually works.`:t.all<a.all-.05?`<b>Unbudgeted retries make the failure worse:</b> from ${num(a.during*100)}% to ${num(t.during*100)}% during the problem. Each retry gives more work to a service that is already overwhelmed. The best set reaches ${num(b.during*100)}%.`:`<b>${b.n}:</b> ${num(b.during*100)}% during the failure and ${num(b.after*100)}% afterwards. With no protection, it is ${num(R[0].during*100)}% and ${num(R[0].after*100)}%.`);
    const pk=[0,2,5,6].map(i=>R[i]);line(B,{x:R[0].s.map(z=>z.t),fx:v=>num(v)+' s',series:pk.map(r=>({name:r.n,color:C(r.cl),y:r.s.map((z,i)=>{const q=r.s.slice(Math.max(0,i-2),i+1);return Math.min(100,sum(q.map(v=>v.ok))/sum(q.map(v=>v.n))*100);})})),marks:[{x:30,label:'failure'},{x:90,label:'cause ends'}],y0:0,y1:100,noend:1,yLabel:'% of good answers',H:300,ft:v=>num(v)+'%'});const lost=R.filter(r=>!r.back).length;say(B,lost?`<b>In ${lost} of 7 sets, the service does not recover by itself</b> within a minute, even with the cause gone.`:'<b>All of them recover by themselves</b> within a minute of the cause ending.');
    table(tb,['Set','Time to recover','Calls per order','With fallback answer'],R.map(r=>[r.n,r.back?num(r.rec)+' s':'did not recover',num(r.amp,2),pct(r.deg,0)]));say(E,'<b>Calls per order</b> below 1 mean the protection cut useless calls. Above 1, they are retries.');}up();return()=>{};});
tab('The failure that stays','Sometimes the cause ends and the system stays down. The backlog and the repeated clicks are enough to keep the outage going. The map shows where that happens.',()=>{
  const A=card('Without load shedding','Good answers 30 seconds after the cause ended.',6),B=card('With load shedding','The same test, rejecting early what cannot be served in time.',6),E=card('Why does the work help no one?','Inventory failure for 40 seconds, at 240 requests per second and with no protection.',12),RP=[180,210,240,270],AG=[0,.2,.4,.6,.8],V=[RP.map(()=>[]),RP.map(()=>[])];const off=calc(A,B),offE=calc(E);let left=RP.length*AG.length*2;
  RP.forEach((q,i)=>AG.forEach((a,j)=>[0,1].forEach(z=>queue(()=>{const r=trial(z?{timeout:1,shed:1}:{timeout:1},{k:'estoque',rps:q,again:a,dur:40,tail:35});V[z][i][j]=Math.min(1,sum(r.s.slice(-6).map(x=>x.ok))/sum(r.s.slice(-6).map(x=>x.n)));if(--left)return;off();
    [A,B].forEach((el,z)=>heat(el,{rows:RP.map(v=>`${v} per second`),cols:AG.map(v=>pct(v,0)),v:V[z],min:0,max:1,ch:46,fmt:v=>pct(v,0),unit:'Good answers'}));const bad=V.map(m=>m.flat().filter(v=>v<.5).length);say(A,`<b>In ${bad[0]} of 20 combinations, the service stays down.</b> Columns show how many people click again, and rows show traffic.`);say(B,`<b>${bad[1]?`${bad[1]} bad combinations remain.`:'No combination stays down.'}</b> Rejecting a part early keeps the rest on time.`);}))));
  queue(()=>{offE();const r=trial({},{k:'estoque',dur:40,tail:60,rps:240,again:.6}),s=r.s;line(E,{x:s.map(z=>z.t),fx:v=>num(v)+' s',series:[{name:'Work completed',color:C(2),y:s.map((z,i)=>z.ok+z.late+z.err)},{name:'Answers within 1 s',color:C(3),area:true,y:s.map(z=>z.ok)}],marks:[{x:30,label:'failure'},{x:70,label:'cause ends'}],y0:0,yLabel:'Per second',H:270,ft:v=>num(v)});const e=s.slice(-10),d=sum(e.map(z=>z.late+z.err+z.ok));say(E,`<b>In the end, ${pct(1-sum(e.map(z=>z.ok))/d,0)} of the effort arrives too late.</b> Servers work at full capacity for people who have already given up. Restarting everything or cutting traffic are the ways out for those who did not prepare load shedding.`);});return()=>{};});
tab('Fine-tuning','A timeout that is too short cuts good answers. Too long, and it does not protect. The same goes for retries.',()=>{
  const A=card('Which timeout?','Slow shipping partner, with the timeout as the only protection.',6),B=card('How many attempts?','The same rule in two different failures, with no budget.',6),E=card('Capacity reserved for shipping','Slots in the bulkhead, with the timeout on.',12),TS=[60,100,150,250,400,700,1000,1500],X=TS.map(()=>({})),Y=range(5,()=>({}));const oA=calc(A),oB=calc(B),oE=calc(E);let a=TS.length,b=5;
  TS.forEach((t,i)=>queue(()=>{const r=trial({timeout:1},{k:'frete',to:t,dur:40,tail:10}),z=r.s.slice(5,29);X[i]={n:Math.min(1,sum(z.map(q=>q.ok))/sum(z.map(q=>q.n)))*100,d:r.during*100};if(--a)return;oA();line(A,{x:range(TS.length),fx:v=>num(TS[Math.round(v)]??0),xt:TS.length,xLabel:'Timeout, in milliseconds',series:[{name:'Normal day',color:C(3),y:X.map(q=>q.n),dots:range(8)},{name:'During the failure',color:C(1),y:X.map(q=>q.d),dots:range(8)}],y0:0,y1:100,yLabel:'% of good answers',H:300,ft:v=>num(v)+'%'});const s=X.map(q=>q.n*.9+q.d*.1),m=TS.map((_,i)=>i).filter(i=>X[i].n>99.5).sort((p,q)=>X[q].d-X[p].d||p-q)[0]??s.indexOf(Math.max(...s));say(A,`<b>Best point tested: ${num(TS[m])} ms.</b> It cuts nothing on a normal day and keeps ${num(X[m].d)}% during the failure. The partner's average is 70 ms, and the timeout has to sit well above it.`);}));
  range(5).forEach(i=>queue(()=>{const o={tries:i+1,dur:40,tail:10},p={timeout:1,retry:1};Y[i]={e:trial(p,{...o,k:'error'}).during*100,f:trial(p,{...o,k:'frete'}).during*100};if(--b)return;oB();cols(B,{x:range(5,i=>i?`${i+1} calls`:'1 call'),series:[{name:'Transient errors',color:C(3),y:Y.map(q=>q.e)},{name:'Slow partner',color:C(8),y:Y.map(q=>q.f)}],y1:100,yLabel:'% of good answers',H:300,ft:v=>num(v)+'%'});say(B,`<b>The same rule saves one case and sinks the other.</b> With 3 calls, transient errors go from ${num(Y[0].e)}% to ${num(Y[2].e)}%, and the slow partner from ${num(Y[0].f)}% to ${num(Y[2].f)}%. That is why retries need a budget and a circuit breaker.`);}));
  const BK=[2,4,8,14,20,30,40],Z=BK.map(()=>({}));let d=BK.length;BK.forEach((n,i)=>queue(()=>{const r=trial({timeout:1,bulk:1},{k:'frete',lanes:n,dur:40,tail:10}),z=r.s.slice(5,29);Z[i]={n:Math.min(1,sum(z.map(q=>q.ok))/sum(z.map(q=>q.n)))*100,d:r.during*100};if(--d)return;oE();cols(E,{x:BK.map(n=>`${n} slots`),series:[{name:'Normal day',color:C(3),y:Z.map(q=>q.n)},{name:'During the failure',color:C(1),y:Z.map(q=>q.d)}],y1:100,yLabel:'% of good answers',H:270,ft:v=>num(v)+'%'});const m=Z.findIndex(q=>q.n>99);say(E,`<b>With fewer than ${BK[m]} slots, even a normal day loses answers.</b> The bulkhead limits how many workers one partner can tie up at once.`);}));return()=>{};});
const YAML={'Istio: timeout, retries and breaker':`apiVersion: networking.istio.io/v1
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
      maxEjectionPercent: 100`,'Resilience4j: breaker and fallback answer':`resilience4j:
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
# e marca o pedido para conferir depois.`,'Prometheus: cascading failure alert':`groups:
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
tab('Configuration','How to turn these protections on in a real environment, with the same numbers as the simulation.',()=>{const A=card('Files','Examples to adapt. They were not applied to a real cluster.',12),k0=Object.keys(YAML)[0],c=ctl(A),pre=h('pre',{class:'code'},YAML[k0]);seg(c,{label:'File',options:Object.keys(YAML).map(k=>[k,k]),value:k0,on:v=>{pre.textContent=YAML[v];}});A.append(pre);say(A,'<b>Safe order to turn them on:</b> first the timeout, then load shedding, the circuit breaker and the fallback answer. Retries come last and always with a budget.');return()=>{};});
impact({intro:'What does a cascading outage cost? The gain is the share of downtime that the protections avoid.',how:'Compares today\'s downtime with the time after the protections. The starting values are examples.',inputs:[{k:'n',label:'Cascading outages per year',min:1,max:60,value:6,u:.4},{k:'m',label:'Minutes per outage',min:5,max:600,step:5,value:55,u:.4},{k:'r',label:'Revenue per hour',min:500,max:3000000,step:500,value:45000,fmt:v=>brl(v)},{k:'g',label:'Margin',min:5,max:90,value:35,fmt:v=>v+'%',pc:1},{k:'e',label:'Downtime avoided',min:10,max:95,value:60,fmt:v=>v+'%',pc:1,u:.3},{k:'h',label:'Team hours per outage',min:2,max:300,value:40},{k:'c',label:'Hourly cost',min:50,max:400,step:10,value:150,fmt:v=>brl(v)},{k:'t',label:'Maintenance per month',min:0,max:50000,step:500,value:3000,fmt:v=>brl(v)},{k:'i',label:'Setup and testing',min:0,max:500000,step:5000,value:60000,fmt:v=>brl(v)}],gain:v=>v.n*v.e/100*(v.m/60*v.r*v.g/100+v.h*v.c),cost:v=>v.t*12,setup:v=>v.i});
prod({stages:[[['Entry','Load balancer and API gateway','Rejects early when the queue grows.','Shows a simple page and asks people to wait.']],[['Service mesh','Istio or Envoy','Applies timeout, retry budget and breaker.','Each service keeps its own timeout.']],[['Services','Resilience4j or equivalent','Separates workers by partner.','The rest of the store continues.'],['Fallback answer','Cache and default table','Keeps the sale going with an approximate value.','Flags the order to be checked.']],[['Signals','OpenTelemetry and Prometheus','Measure waiting, retries and workers.','An alert warns that the data stopped.']],[['Chaos testing','Deliberate failure every month','Shows whether the protections still work.','Without testing, protection ages.']]],
  watch:[['Busy workers','up to 70%','See which service it is waiting for'],['Retries over the total','up to 10%','Reduce the budget'],['Rejected requests','zero on a normal day','Increase capacity'],['Breaker open','up to 1 min','Call the partner']],choices:[['Rejecting a part early','Accepting everything and delaying everyone','Whoever is accepted gets the answer on time'],['Retry budget','Fixed number per call','Does not multiply work during the outage'],['Fallback answer','Showing an error','The sale goes on with an estimated shipping cost']]});
