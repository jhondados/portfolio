// Simulador de chamadas entre serviços, por eventos. Cada requisição ocupa um trabalhador enquanto espera a resposta do serviço seguinte.
// É determinístico: mesma semente, mesmas chegadas. Assim, cada proteção é testada no mesmo dia ruim.
import {rng,tr} from './lab.js';
// n: trabalhadores; ms: tempo próprio médio; sd: variação; q: fila máxima; dep: chamadas em sequência
export const SV={
 loja:{n:tr('loja','storefront'),w:60,ms:8,sd:.35,q:1500},
 pedido:{n:tr('pedidos','orders'),w:40,ms:18,sd:.4,q:300,dep:['estoque','frete']},
 busca:{n:tr('busca','search'),w:24,ms:22,sd:.4,q:300,dep:['estoque']},
 estoque:{n:tr('estoque','inventory'),w:16,ms:42,sd:.4,q:300},
 frete:{n:tr('frete','shipping'),w:30,ms:70,sd:.45,q:200}};
export const KEYS=Object.keys(SV),MIX=[['pedido',.4],['busca',.6]],PATIENCE=2000,GOOD=1000;
export const PROT={timeout:tr('Limite de espera','Timeout'),retry:tr('Novas tentativas','Retries'),budget:tr('Cota de tentativas','Retry budget'),breaker:tr('Disjuntor no parceiro','Circuit breaker on the partner'),bulk:tr('Compartimento (bulkhead)','Bulkhead'),shed:tr('Recusa antecipada','Load shedding'),fallback:tr('Resposta reserva','Fallback')};
export const FAIL={frete:tr('Parceiro de frete lento','Slow shipping partner'),estoque:tr('Estoque sem metade da capacidade','Inventory at half capacity'),pico:tr('Tráfego dobrado','Double traffic'),erro:tr('Erros passageiros em 12% das chamadas','Brief errors in 12% of calls')};
class Heap{constructor(){this.a=[];this.n=0;}push(t,f){const a=this.a,e=[t,this.n++,f];let i=a.length;a.push(e);while(i){const p=(i-1)>>1;if(a[p][0]<t||a[p][0]===t&&a[p][1]<e[1])break;a[i]=a[p];i=p;}a[i]=e;}
  pop(){const a=this.a,r=a[0],e=a.pop();if(a.length){let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&(a[c+1][0]<a[c][0]||a[c+1][0]===a[c][0]&&a[c+1][1]<a[c][1]))c++;if(e[0]<a[c][0]||e[0]===a[c][0]&&e[1]<a[c][1])break;a[i]=a[c];i=c;}a[i]=e;}return r;}get top(){return this.a.length?this.a[0][0]:1e18;}}
export class Cascade{
  constructor(o={}){this.o={rps:200,seed:5,to:400,tries:3,again:.5,prot:{},...o};this.t=0;this.H=new Heap();this.ra=rng(this.o.seed);this.r=rng(this.o.seed+99);this.S={};this.mult=1;this.slow=1;this.flaky=0;
    for(const k of KEYS)this.S[k]={k,cap:SV[k].w,busy:0,wait:0,q:[],in:0,done:0,rej:0};
    this.L={};for(const[a,b]of[['loja','pedido'],['loja','busca'],['pedido','estoque'],['pedido','frete'],['busca','estoque']])this.L[a+'>'+b]={a,b,st:'closed',win:[],open:0,fly:0,calls:0,first:0,fail:0,cut:0,fb:0,half:0};
    this.log=[];this.sec=[];this.cur=this.blank();this.trace=[];this.fault=null;this.H.push(0,()=>this.arrive());this.H.push(1000,()=>this.tick());}
  get p(){return this.o.prot;}
  blank(){return{n:0,ok:0,deg:0,err:0,late:0,again:0,lat:[],calls:0,first:0};}
  say(lvl,msg){this.log.push({t:this.t,lvl,msg});if(this.log.length>300)this.log.shift();}
  after(ms,f){this.H.push(this.t+ms,f);}
  dur(k){const s=SV[k],z=Math.exp(this.r.n(0,s.sd)-s.sd*s.sd/2);return s.ms*z*(k==='frete'?this.slow:1);}
  start(k,dur=90){const t=this.t;this.fault={k,t0:t,t1:t+dur*1000};this.say(2,tr(`Falha: ${FAIL[k].toLowerCase()}, por ${dur} s`,`Fault: ${FAIL[k].toLowerCase()}, for ${dur} s`));
    if(k==='frete')this.slow=35;if(k==='estoque')this.S.estoque.cap=Math.round(SV.estoque.w*.5);if(k==='pico')this.mult=2;if(k==='erro')this.flaky=.12;
    const f=this.fault;this.after(dur*1000,()=>{if(this.fault!==f)return;this.stop();});}
  stop(){this.slow=1;this.flaky=0;this.mult=1;this.S.estoque.cap=SV.estoque.w;if(this.fault){this.fault.t1=this.t;this.say(0,tr('A causa da falha acabou','The cause of the failure is gone'));}this.last=this.fault;this.fault=null;for(let i=0;i<8;i++)this.next('estoque');}
  arrive(){this.after(-Math.log(1-this.ra())*1000/(this.o.rps*this.mult),()=>this.arrive());this.request(this.ra()<MIX[0][1]?'pedido':'busca',0);}
  // quem desiste de esperar costuma clicar de novo, e a página recebe mais trabalho justo quando está pior
  request(to,k){const t0=this.t,c=this.cur;c.n++;if(k)c.again++;const again=()=>{if(k<3&&this.r()<this.o.again)this.after(300+700*this.r(),()=>this.request(to,k+1));};const R={t0,to,left:false,ev:this.sp?[]:null,deg:false};let over=false;
    this.after(PATIENCE,()=>{if(!over){over=true;R.left=true;this.cur.late++;again();}});
    this.serve('loja',R,R0=>this.client('loja',to,R,R0),ok=>{if(over)return;over=true;const d=this.t-t0,q=this.cur;if(ok)q.lat.push(d);if(ok&&d<=GOOD){q.ok++;if(R.deg)q.deg++;}else if(ok)q.late++;else{q.err++;again();}});}
  // servidor: pega um trabalhador ou espera na fila
  serve(k,R,work,cb){const s=this.S[k];s.in++;const job={t:this.t,R,go:()=>{s.busy++;this.after(this.dur(k),()=>{const end=ok=>{s.busy--;s.done++;cb(ok);this.next(k);};work?work(end):end(!(this.flaky&&this.r()<this.flaky));});},cb};
    const lim=this.p.shed?Math.max(4,Math.round(s.cap*1.2)):SV[k].q;
    if(s.busy<s.cap&&!s.q.length)job.go();else if(s.q.length<lim)s.q.push(job);else{s.rej++;this.after(1,()=>cb(false));}}
  next(k){const s=this.S[k];while(s.busy<s.cap&&s.q.length){const j=s.q.shift();if(this.p.shed&&(j.R.left||this.t-j.t>(this.p.timeout?this.o.to:PATIENCE))){s.rej++;j.cb(false);continue;}j.go();}}
  // cliente: espera, tentativas, disjuntor, compartimento e resposta reserva
  client(a,b,R,cb){const L=this.L[a+'>'+b],S=this.S[a],p=this.p,ext=b==='frete'||b==='estoque',max=p.retry&&ext?this.o.tries:1,BR=this.br(b);let n=0;S.wait++;const end=ok=>{if(!ok&&p.fallback&&b==='frete'){L.fb++;R.deg=true;ok=true;}S.wait--;cb(ok);};L.first++;this.cur.first++;
    const go=()=>{n++;if(BR&&L.st==='open'){if(this.t-L.open>5000){L.st='half';L.half=0;}else{L.cut++;return this.after(1,()=>end(false));}}
      if(BR&&L.st==='half'){if(L.half>=5){L.cut++;return this.after(1,()=>end(false));}L.half++;}
      if(p.bulk&&b==='frete'&&L.fly>=(this.o.lanes??14)){L.cut++;return this.after(1,()=>end(false));}
      L.fly++;L.calls++;this.cur.calls++;let open=true;const done=(ok,late)=>{if(!open)return;open=false;L.fly--;this.vote(L,ok);if(ok)return end(true);L.fail++;const can=n<max&&!(p.budget&&L.calls>L.first*1.1+20&&L.first>50);if(can)this.after((60*2**(n-1))*(.5+this.r()),go);else end(false);};
      if(p.timeout&&ext)this.after(b==='frete'?this.o.to:this.o.to*.75,()=>done(false,true));
      const nx=SV[b].dep,work=nx?f=>{let i=0;const st=ok=>{if(!ok)return f(false);if(i>=nx.length)return f(true);this.client(b,nx[i++],R,st);};st(true);}:null;
      this.after(1,()=>this.serve(b,R,work,ok=>this.after(1,()=>done(ok))));};go();}
  br(b){return this.p.breaker&&(b==='frete'||this.p.breaker==='all'&&b==='estoque');}
  vote(L,ok){const w=L.win;w.push(ok?0:1);if(w.length>40)w.shift();if(!this.br(L.b))return;const nm=`${SV[L.a].n} → ${SV[L.b].n}`;if(L.st==='half'){if(!ok){L.st='open';L.open=this.t;w.length=0;}else if(++L.good>=5||L.half>=5&&w.every(v=>!v)){L.st='closed';w.length=0;this.say(0,tr(`Disjuntor fechado: ${nm}`,`Breaker closed: ${nm}`));}}
    else if(L.st==='closed'&&w.length>=20&&w.reduce((x,y)=>x+y,0)/w.length>.5){L.st='open';L.open=this.t;L.good=0;w.length=0;this.say(1,tr(`Disjuntor aberto: ${nm}`,`Breaker open: ${nm}`));}}
  tick(){const c=this.cur,l=c.lat.sort((x,y)=>x-y),q=p=>l.length?l[Math.min(l.length-1,Math.floor(p*l.length))]:null,S=this.S,x={t:this.t/1000,n:c.n,ok:c.ok,deg:c.deg,err:c.err,late:c.late,again:c.again,p50:q(.5),p99:q(.99),calls:c.calls,first:c.first};for(const k of KEYS){x[k]=S[k].busy/S[k].cap;x['q_'+k]=S[k].q.length;}this.sec.push(x);if(this.sec.length>900)this.sec.shift();
    if(!this.bad&&x.n>50&&x.ok/x.n<.8){this.bad=this.t;this.say(2,tr(`Alerta: só ${Math.round(x.ok/x.n*100)}% das respostas em até 1 s`,`Alert: only ${Math.round(x.ok/x.n*100)}% of responses within 1 s`));}
    else if(this.bad&&this.sec.slice(-8).every(z=>z.ok/z.n>.95)){this.say(0,tr(`Serviço recuperado depois de ${Math.round((this.t-this.bad)/1000)} s`,`Service recovered after ${Math.round((this.t-this.bad)/1000)} s`));this.bad=0;}
    this.cur=this.blank();this.after(1000,()=>this.tick());}
  run(ms){const e=this.t+ms;let g=0;while(this.H.top<=e){const x=this.H.pop();this.t=x[0];x[2]();if(++g>4e6)break;}this.t=e;}
}
// mesmo dia ruim para qualquer política: 30 s normais, falha, e o que vem depois
export const trial=(prot,o={})=>{const c=new Cascade({...o,prot}),d=o.dur??60;c.run(30000);c.start(o.k??'frete',d);c.run((d+(o.tail??60))*1000);const s=c.sec,z=(a,b)=>{const q=s.filter(x=>x.t>a&&x.t<=b),n=q.reduce((u,x)=>u+x.n,0);return Math.min(1,q.reduce((u,x)=>u+x.ok,0)/n);},l=s.filter(x=>x.t>30&&x.t<=30+d);
  let rec=null;for(let i=s.length-1;i>=0&&s[i].t>30+d;i--){if(s[i].ok/s[i].n<.9){rec=s[i].t-30-d;break;}}
  return{c,s,all:z(30,30+d+(o.tail??60)),during:z(30,30+d),after:z(30+d,1e9),rec:rec??0,back:s.at(-1).ok/s.at(-1).n>.9,amp:l.reduce((u,x)=>u+x.calls,0)/Math.max(1,l.reduce((u,x)=>u+x.first,0)),load:l.reduce((u,x)=>u+x.n,0)/l.length/(o.rps??200),deg:l.reduce((u,x)=>u+x.deg,0)/Math.max(1,l.reduce((u,x)=>u+x.ok,0))};};
