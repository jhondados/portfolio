// Simulador de um cluster Kubernetes: agendador, HPA, sondas, falhas, filas e alertas. Um passo é um segundo.
// É determinístico (mesma semente, mesmo resultado) e roda sem tela, para comparar políticas nas mesmas condições.
import {rng,clamp,mean,tr} from './lab.js';
// cpu e base em ms por requisição; req em milésimos de núcleo; mem em MiB
export const SVC=[
 {k:'gateway',n:'gateway',cpu:6,base:3,req:500,mem:256,min:2,max:14},
 {k:'catalogo',n:tr('catalogo','catalog'),cpu:14,base:9,req:500,mem:512,min:2,max:18},
 {k:'recomenda',n:tr('recomenda','recommend'),cpu:32,base:16,req:1000,mem:1024,min:2,max:14},
 {k:'carrinho',n:tr('carrinho','cart'),cpu:10,base:6,req:500,mem:256,min:2,max:10},
 {k:'pagamento',n:tr('pagamento','payment'),cpu:26,base:70,req:500,mem:512,min:2,max:10},
 {k:'estoque',n:tr('estoque','inventory'),cpu:9,base:11,req:500,mem:512,min:2,max:12}];
const [GW,CT,RC,CR,PG,ES]=[0,1,2,3,4,5];
export const ROUTES=[{n:tr('GET /vitrine','GET /storefront'),p:.55,s:[GW,CT,RC]},{n:tr('GET /busca','GET /search'),p:.2,s:[GW,CT,ES]},{n:tr('POST /carrinho','POST /cart'),p:.15,s:[GW,CR,ES]},{n:tr('POST /pagar','POST /checkout'),p:.1,s:[GW,CR,ES,PG]}];
const SHARE=SVC.map((_,i)=>ROUTES.reduce((a,r)=>a+(r.s.includes(i)?r.p:0),0));
export const SLOW=600,LIMIT=1.6,TIMEOUT=2.5,CORE=4000,NMEM=16384;
export const FAULTS={pod:tr('Matar um pod','Kill a pod'),no:tr('Derrubar um nó','Take down a node'),pico:tr('Triplicar o tráfego','Triple the traffic'),versao:tr('Publicar versão com defeito','Ship a broken version'),banco:tr('Deixar o banco lento','Slow down the database'),memoria:tr('Vazar memória','Leak memory')};
const ZONES=['a','b','c'];
export class Cluster{
  constructor(o={}){this.o={rps:240,target:.65,hpa:true,auto:true,seed:7,samples:40,nodes:6,maxNodes:12,human:900,wave:.22,...o};this.r=rng(this.o.seed);this.t=0;this.nid=0;this.pid=0;this.nodes=[];this.pods=[];this.events=[];this.traces=[];this.mult=1;this.spikes=[];this.db=null;this.leak=null;this.inc=[];this.alert=null;
    this.S=SVC.map((s,i)=>({...s,i,want:Math.max(s.min,Math.ceil(this.o.rps*SHARE[i]*s.cpu/(s.req*this.o.target))+(i===RC?1:0)),ver:1,bad:0,back:0,cpuH:[],rec:[],use:0,q:0,fail:0,roll:null}));
    this.h={rps:[],bad:[],err:[],p50:[],p95:[],p99:[],cpu:[],pods:[],nodes:[],want:[]};this.win=[];this.cb=[0];
    for(let i=0;i<this.o.nodes;i++)this.addNode(true);this.S.forEach(s=>{for(let i=0;i<s.want;i++){const p=this.addPod(s);p.age=600+i;if(this.schedule(p)){p.st='Running';p.ready=true;}}});this.events=[];}
  log(lvl,reason,obj,msg){this.events.push({t:this.t,lvl,reason,obj,msg});if(this.events.length>400)this.events.shift();}
  addNode(ready){const i=this.nid++,n={id:i,name:`${tr('no','node')}-${ZONES[i%3]}${Math.floor(i/3)+1}`,zone:i%3,st:ready?'Ready':'Provisioning',t0:this.t,slots:Array(8).fill(null),idle:0};let k=0;while(this.nodes.some(x=>x.pos===k))k++;n.pos=k;this.nodes.push(n);return n;}
  addPod(s,ver=s.ver){const p={id:++this.pid,s:s.i,ver,st:'Pending',ready:false,node:null,slot:-1,t0:this.t,age:0,cpu:0,mem:s.mem*.45,rst:0,w:1+(this.r()-.5)*.14,name:`${s.n}-${(this.pid*7919+1296).toString(36).slice(-4)}`};this.pods.push(p);return p;}
  used(n){let c=0,m=0;for(const p of n.slots)if(p){c+=SVC[p.s].req;m+=SVC[p.s].mem;}return[c,m];}
  // agendador: nó com mais folga, evitando juntar pods do mesmo serviço
  schedule(p){const s=SVC[p.s];let best=null,bs=-1e9;for(const n of this.nodes){if(n.st!=='Ready'||n.drain)continue;const f=n.slots.indexOf(null);if(f<0)continue;const[c,m]=this.used(n);if(c+s.req>CORE-150||m+s.mem>NMEM)continue;const same=n.slots.filter(q=>q&&q.s===p.s).length,sc=(CORE-c)/CORE-same*.45-n.pos*.001;if(sc>bs){bs=sc;best=n;}}
    if(!best)return false;p.node=best;p.slot=best.slots.indexOf(null);best.slots[p.slot]=p;p.st='ContainerCreating';p.t0=this.t;return true;}
  drop(p){if(p.node)p.node.slots[p.slot]=null;const i=this.pods.indexOf(p);if(i>=0)this.pods.splice(i,1);}
  kill(p,why){if(!p||p.st==='Terminating')return;p.st='Terminating';p.ready=false;p.t0=this.t;if(why)this.log(1,'Killing',p.name,why);}
  fault(k){const r=this.r,S=this.S;let msg='';
    if(k==='pod'){const c=this.pods.filter(p=>p.ready),p=c[r.int(c.length)];if(!p)return;this.kill(p,tr('Encerrado de propósito pelo teste de caos','Ended on purpose by the chaos test'));msg=p.name;}
    if(k==='no'){const c=this.nodes.filter(n=>n.st==='Ready');if(c.length<2)return;const n=c.reduce((a,b)=>a.slots.filter(Boolean).length>=b.slots.filter(Boolean).length?a:b);n.st='NotReady';n.t0=this.t;msg=n.name;}
    if(k==='pico'){this.spikes.push({t0:this.t,d:300,x:3});msg=tr('5 minutos com 3 vezes o tráfego','5 minutes at 3 times the traffic');}
    if(k==='versao'){const s=S[CT];if(s.roll)return;s.back=s.ver;s.ver++;s.bad=s.ver;s.roll=this.t;this.log(0,'ScalingReplicaSet',s.n,tr(`Versão v${s.ver} em publicação gradual`,`Version v${s.ver} rolling out`));msg=`${s.n} v${s.ver}`;}
    if(k==='banco'){this.db={t0:this.t,d:420};msg=tr('consultas de estoque 900 ms mais lentas','inventory queries 900 ms slower');}
    if(k==='memoria'){this.leak={t0:this.t,d:900};msg=S[RC].n;}
    this.inc.push({k,t0:this.t,msg,det:null,end:null,calm:0,b0:this.cb.at(-1)});this.log(2,'Chaos',msg,FAULTS[k]);}
  rate(){let x=1+this.o.wave*Math.sin(this.t/2400*2*Math.PI);for(const s of this.spikes){const a=this.t-s.t0;if(a<s.d)x*=1+(s.x-1)*clamp(Math.min(a/20,(s.d-a)/20),0,1);}return this.o.rps*this.mult*x*(1+this.r.n()*.03);}
  step(){const r=this.r,S=this.S,t=++this.t;this.spikes=this.spikes.filter(s=>t-s.t0<s.d);if(this.db&&t-this.db.t0>this.db.d){this.db=null;this.log(0,'Recovered','postgres',tr('O banco voltou ao normal','The database is back to normal'));}
    const rps=this.rate();
    // nós
    for(const n of [...this.nodes]){if(n.st==='Provisioning'&&t-n.t0>=60){n.st='Ready';this.log(0,'NodeReady',n.name,tr('Nó novo pronto para receber pods','New node ready for pods'));}
      if(n.st==='NotReady'){for(const p of n.slots)if(p&&p.ready&&t-n.t0>=15){p.ready=false;}if(t-n.t0===15)this.log(2,'NodeNotReady',n.name,tr('O nó parou de responder','The node stopped responding'));if(t-n.t0===45){n.slots.forEach(p=>p&&this.drop(p));this.log(1,'TaintManagerEviction',n.name,tr('Pods recriados em outros nós','Pods recreated on other nodes'));}if(t-n.t0>=150){this.nodes.splice(this.nodes.indexOf(n),1);this.log(0,'RemovingNode',n.name,tr('Nó com falha substituído','Failed node replaced'));if(this.nodes.length<this.o.nodes)this.addNode(false);}}
      if(n.st==='Ready'&&this.nodes.length>this.o.nodes){n.idle=this.used(n)[0]<CORE*.3?n.idle+1:0;if(n.idle>420&&!n.drain){n.drain=true;n.slots.forEach(p=>p&&this.kill(p));this.log(0,'ScaleDown',n.name,tr('Nó ocioso esvaziado para reduzir custo','Idle node drained to cut cost'));}if(n.drain&&!n.slots.some(Boolean))this.nodes.splice(this.nodes.indexOf(n),1);}}
    // pods
    let stuck=0;const wait=[];for(const p of [...this.pods]){p.age++;const a=t-p.t0,s=S[p.s];
      if(p.st==='Pending'){if(!this.schedule(p)){stuck=Math.max(stuck,a);wait.push(p);if(a===3)wait.new=(wait.new||0)+1;}}
      else if(p.st==='ContainerCreating'){if(a>=(p.pull??=4+r.int(5))){p.st='Running';p.t0=t;p.mem=s.mem*.4;}}
      else if(p.st==='Running'){if(!p.ready&&p.node.st==='Ready'&&a>=(p.warm??=6+r.int(6))){p.ready=true;p.warm=null;}
        if(this.leak&&p.s===RC&&t-this.leak.t0<this.leak.d&&p.ready)p.mem+=s.mem*.6/(95+(p.id%6)*16);else p.mem+=(s.mem*(.42+.2*Math.min(1,p.cpu/1.6))-p.mem)*.03;
        if(p.mem>s.mem){p.rst++;p.st='CrashLoopBackOff';p.ready=false;p.t0=t;p.wait=Math.min(120,10*2**(p.rst-1));p.mem=s.mem*.3;this.log(2,'OOMKilled',p.name,tr(`Passou do limite de ${s.mem} MiB. Reinício ${p.rst}`,`Went over the ${s.mem} MiB limit. Restart ${p.rst}`));this.oom=(this.oom||[]).filter(x=>t-x<600).concat(t);if(this.oom.length===4){this.log(2,tr('Chamado','Ticket'),s.n,tr('Quatro pods sem memória em 10 minutos. Suspeita de vazamento','Four pods out of memory in 10 minutes. Suspected leak'));for(const i of this.inc)if(i.k==='memoria'&&!i.det)i.det=t;if(this.o.auto)this.fixLeak(tr('Configuração anterior restaurada','Previous configuration restored'));}}}
      else if(p.st==='CrashLoopBackOff'){if(a>=p.wait){p.st='Running';p.t0=t;p.warm=null;}}
      else if(p.st==='Terminating'&&a>=5)this.drop(p);}
    this.fs=(this.fs||0)+(wait.new||0);if(this.fs&&t-(this.fsT??-99)>=20){this.fsT=t;const n=this.fs;this.fs=0;this.log(1,'FailedScheduling',n===1?'1 pod':`${n} pods`,tr('Nenhum nó com CPU livre','No node with free CPU'));}
    if(stuck>10&&!this.nodes.some(n=>n.st==='Provisioning'))for(let q=clamp(Math.ceil(wait.reduce((x,p)=>x+SVC[p.s].req,0)/3500),1,3);q>0&&this.nodes.length<this.o.maxNodes;q--){const n=this.addNode(false);this.log(0,'TriggeredScaleUp',n.name,tr('Nó pedido ao provedor. Leva cerca de 1 minuto','Node requested from the provider. Takes about 1 minute'));}
    // carga, filas e versão
    let cu=0,cr=0;const live=S.map(()=>[]);for(const p of this.pods)if(p.ready)live[p.s].push(p);
    S.forEach((s,i)=>{const L=live[i],dead=L.filter(p=>p.node.st!=='Ready').length,W=L.reduce((a,p)=>a+p.w,0),need=rps*SHARE[i]*s.cpu,slow=i===ES&&this.db?.9:0,cap=(L.length-dead)*s.req*LIMIT;s.L=L;s.ok=L.length;s.dead=L.length?dead/L.length:1;
      const back=s.q*1000;s.rho=cap?need/cap:9;s.q=cap?clamp(s.q+(need-cap)/cap,0,TIMEOUT*1.4):0;s.wait=s.q;s.over=s.q>=TIMEOUT*1.3?Math.max(0,1-1/Math.max(1,s.rho)):0;s.lag=slow;
      for(const p of L){const v=W?Math.min(LIMIT*1.0,(need*p.w/W+(back?cap*.2/Math.max(1,L.length):0))/s.req):0;p.cpu+=(v-p.cpu)*.35;cu+=p.cpu*s.req;}for(const p of this.pods)if(p.s===i&&p.st!=='Pending')cr+=s.req;
      s.use=L.length?mean(L.map(p=>p.cpu)):0;s.cpuH.push(s.use);if(s.cpuH.length>15)s.cpuH.shift();s.badShare=s.bad&&L.length?L.filter(p=>p.ver===s.bad).length/L.length:0;});
    // amostra de requisições reais do simulador, com o caminho completo
    const n=this.o.samples;let bad=0,err=0;const lat=[];for(let k=0;k<n;k++){let u=r(),ri=0;while(u>ROUTES[ri].p&&ri<3){u-=ROUTES[ri].p;ri++;}const R=ROUTES[ri];let at=0,ok=r()>.0002;const sp=[];
      for(const i of R.s){const s=S[i];if(!s.L.length){sp.push([i,null,at,1,0,1]);at+=1;ok=false;break;}const p=s.L[r.int(s.L.length)],w=s.wait*1000*(.7+r()*.6),d=s.base*Math.exp(r.n()*.28)+s.lag*1000*(.6+r()*.8)+s.cpu*(-Math.log(1-r()*.999))/Math.max(.06,1-Math.min(.94,p.cpu/LIMIT));let e=0;
        if(p.node.st!=='Ready'||w>TIMEOUT*1000||(s.over&&r()<s.over)||(s.bad&&p.ver===s.bad&&r()<.3))e=1;const dd=p.node.st!=='Ready'?TIMEOUT*1000:Math.min(w,TIMEOUT*1000)+(e&&s.bad?d*.4:d);sp.push([i,p.name,at,dd,Math.min(w,TIMEOUT*1000),e]);at+=dd+1.2;if(e){ok=false;break;}}
      lat.push(at);const b=!ok||at>SLOW;bad+=b;err+=!ok;if(this.o.keep){this.traces.push({t,ri,sp,lat:at,ok});}}
    if(this.traces.length>1600)this.traces.splice(0,this.traces.length-1600);
    this.win.push(lat);if(this.win.length>60)this.win.shift();const H=this.h;if(t%5===0||!H.p99.length){const all=this.win.flat().sort((a,b)=>a-b),q=f=>all[Math.min(all.length-1,Math.floor(all.length*f))];this.lq=[q(.5),q(.95),q(.99)];}
    H.rps.push(rps);H.bad.push(bad/n);H.err.push(err/n);H.p50.push(this.lq[0]);H.p95.push(this.lq[1]);H.p99.push(this.lq[2]);H.cpu.push(cr?cu/cr:0);H.pods.push(this.pods.filter(p=>p.st!=='Pending').length);H.nodes.push(this.nodes.length);H.want.push(S.map(s=>s.want));this.cb.push(this.cb.at(-1)+bad/n);
    if(this.leak&&t-this.leak.t0>this.leak.d){this.leak=null;}
    this.control();this.watch();}
  bad(w){const a=this.cb,i=a.length-1,j=Math.max(0,i-w);return i>j?(a[i]-a[j])/(i-j):0;}
  burn(w){return this.bad(w)/.005;}
  control(){const t=this.t,S=this.S;
    S.forEach(s=>{const mine=this.pods.filter(p=>p.s===s.i&&p.st!=='Terminating');
      if(this.o.hpa&&t%15===0&&s.L.length){const m=mean(s.cpuH),cur=mine.length,ratio=m/this.o.target;let d=Math.abs(ratio-1)<.1?cur:Math.ceil(s.L.length*ratio);if(s.q>.05)d=Math.max(d,Math.ceil(cur*1.5));d=clamp(d,s.min,s.max);d=Math.min(d,Math.max(cur*2,cur+4));s.rec.push([t,d]);s.rec=s.rec.filter(x=>t-x[0]<=300);const dn=Math.max(...s.rec.map(x=>x[1])),nw=d>s.want?d:Math.min(s.want,dn);if(nw!==s.want){this.log(nw>s.want?1:0,'SuccessfulRescale',s.n,tr(`HPA mudou de ${s.want} para ${nw} pods. CPU em ${Math.round(m*100)}% do pedido`,`HPA went from ${s.want} to ${nw} pods. CPU at ${Math.round(m*100)}% of request`));s.want=nw;}}
      const old=mine.filter(p=>p.ver!==s.ver);if(s.roll!=null){const surge=Math.max(1,Math.ceil(s.want*.25));if(old.length&&mine.length<s.want+surge)this.addPod(s);else if(old.length&&mine.filter(p=>p.ready).length>s.want)this.kill(old[0]);if(!old.length&&mine.length<=s.want){s.roll=null;if(!s.bad||s.bad!==s.ver)s.bad=0;}}
      else if(mine.length<s.want)for(let i=mine.length;i<s.want;i++)this.addPod(s);else if(mine.length>s.want){const c=mine.filter(p=>p.st==='Pending').concat(mine.filter(p=>p.st!=='Pending'&&!p.ready),mine.filter(p=>p.ready).sort((a,b)=>a.age-b.age));for(let i=0;i<mine.length-s.want;i++)c[i].st==='Pending'?this.drop(c[i]):this.kill(c[i]);}});}
  rollback(why){const s=this.S[CT];if(!s.bad||s.ver!==s.bad)return false;s.ver=++s.ver;s.roll=this.t;this.log(1,'DeploymentRollback',s.n,why);return true;}
  fixLeak(why){if(!this.leak)return false;this.leak=null;this.log(1,'ConfigUpdated',this.S[RC].n,why);return true;}
  // alerta por consumo da margem de erro em duas janelas, como no livro de SRE do Google
  watch(){const t=this.t,fast=this.burn(300)>14.4&&this.burn(60)>14.4,slow=this.burn(1800)>6&&this.burn(300)>6,a=fast?2:slow?1:0,was=this.alert?this.alert.lvl:0;
    if(a&&!was){this.alert={lvl:a,t0:t};this.log(2,tr('Alerta','Alert'),'SLO',a===2?tr('Margem de erro queimando 14 vezes mais rápido que o permitido','Error budget burning 14 times faster than allowed'):tr('Margem de erro queimando 6 vezes mais rápido que o permitido','Error budget burning 6 times faster than allowed'));}
    else if(a){this.alert.lvl=Math.max(this.alert.lvl,a);this.alert.last=t;}
    else if(was&&t-(this.alert.last||this.alert.t0)>120&&this.bad(60)<.01){this.log(0,tr('Resolvido','Resolved'),'SLO',tr(`Alerta encerrado depois de ${Math.round((t-this.alert.t0)/60)} min`,`Alert closed after ${Math.round((t-this.alert.t0)/60)} min`));this.alert=null;}
    const calm=this.bad(30)<.01&&!this.pods.some(p=>p.st==='Pending'||p.st==='CrashLoopBackOff');
    for(const i of this.inc){if(i.end)continue;if(this.alert&&!i.det&&t>i.t0)i.det=t;if(t-i.t0>60){i.calm=calm?i.calm+1:0;if(i.calm>=60&&!(i.k==='versao'&&this.S[CT].bad===this.S[CT].ver)&&!(i.k==='memoria'&&this.leak)&&!(i.k==='banco'&&this.db)&&!(i.k==='pico'&&this.spikes.length)){i.end=t-60;i.cost=this.cb.at(-1)-i.b0;this.log(0,tr('Recuperado','Recovered'),i.msg,FAULTS[i.k]);}}}
    if(this.o.auto&&this.alert&&t-this.alert.t0>=30){this.rollback(tr('Volta automática para a versão anterior','Automatic rollback to the previous version'));this.fixLeak(tr('Configuração anterior restaurada','Previous configuration restored'));}
    if(!this.o.auto&&this.alert&&t-this.alert.t0>=this.o.human||!this.o.auto&&this.leak&&this.inc.at(-1)?.det&&t-this.inc.at(-1).det>=this.o.human){this.rollback(tr('Volta feita por uma pessoa','Rollback done by a person'));this.fixLeak(tr('Correção feita por uma pessoa','Fix applied by a person'));}}
  run(n,at={}){for(let i=0;i<n;i++){if(at[i])this.fault(at[i]);this.step();}return this;}
}
