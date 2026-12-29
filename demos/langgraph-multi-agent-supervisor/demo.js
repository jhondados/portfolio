import {page,kpis,card,ctl,select,btn,slider,net,bars,box,say,load,h,esc,num,C} from '../../assets/lab.js';
page({title:'Time de agentes com LangGraph',lead:'Um supervisor divide o pedido entre agentes especializados. Veja cada passo, o estado que eles compartilham e o momento em que uma pessoa decide.',
tags:['LangGraph','Python','Checkpoints','Aprovação humana'],
how:['O grafo foi executado em Python com o LangGraph 1.3. Esta página reproduz a gravação passo a passo.','Reembolsos acima de R$ 500 param o grafo com interrupt() e só seguem após a decisão de uma pessoa.','O revisor devolve a resposta quando ela não cita a política.','Uma falha da base de vendas foi simulada para mostrar a nova tentativa.'],
limits:['Os agentes seguem regras fixas, sem modelo de linguagem, para que a execução se repita igual.','Por isso os tempos medem só o grafo, não o custo de um LLM.','Clientes, pedidos e vendas são fictícios.'],code:'models/agent_graph.py'});
const D=await load('../../data/agentes.json');
const POS={supervisor:[.42,.12],pedidos:[.02,.5],politicas:[.26,.62],vendas:[.5,.62],financeiro:[.74,.5],redator:[.98,.3],revisor:[.9,.86],humano:[.5,.98]};
const NAME={supervisor:'Supervisor',pedidos:'Pedidos',politicas:'Políticas',vendas:'Vendas',financeiro:'Financeiro',redator:'Redator',revisor:'Revisor',humano:'Pessoa'};
let cs=D.cases[0],branch='aprovar',k=5,timer;const g=card('Fluxo entre os agentes','O caminho destacado é o passo atual.',8),st=card('O que aconteceu','',4),state=card('Estado compartilhado','O que o LangGraph guarda em cada checkpoint.',5),tm=card('Passos por agente','Quantas vezes cada agente trabalhou neste pedido.',7);
const c=ctl(g),sel=select(c,{label:'Pedido do cliente',options:D.cases.map(x=>[x.id,x.pedido]),value:cs.id,on:v=>{cs=D.cases.find(x=>x.id===v);k=0;stop();draw();}});
const play=btn(c,'Executar',()=>{if(timer)return stop(),draw();if(k>=run().steps.length-1)k=0;timer=setInterval(()=>{k++;if(k>=run().steps.length-1||run().steps[k].pause)stop();draw();},700);draw();}),nx=btn(c,'Próximo passo',()=>{stop();k=Math.min(k+1,run().steps.length-1);draw();},true);
const graph=box(g),ap=box(g),log=box(st),pre=h('pre');state.append(pre);
const run=()=>cs.run||cs[branch];function stop(){clearInterval(timer);timer=null;}
const txt=q=>q.pause?q.pause:q.update?.resposta??(q.update?.fatos?q.update.fatos.join(' '):q.update?.plano?'Plano: '+q.update.plano.map(x=>NAME[x]||x).join(', '):q.update?.revisao==='refazer'?'Falta citar a política. Refazer.':q.update?.revisao==='ok'?'Resposta aprovada.':q.update?.revisao===''?'Plano: Redator':'Segue o plano.');
function draw(){const R=run(),S=R.steps,cur=S[k],prev=S[k-1],used=new Set(S.slice(0,k+1).map(x=>x.node));play.textContent=timer?'Pausar':'Executar';
  const ed=[...D.edges.filter(e=>POS[e[0]]&&POS[e[1]]),['financeiro','humano'],['humano','financeiro']];
  net(graph,{H:380,nodes:Object.entries(POS).map(([id,[x,y]])=>({id,x,y,label:NAME[id],r:id==='supervisor'?17:13,color:id==='humano'?C(2):id==='supervisor'?C(1):C(3),on:cur.node===id,o:used.has(id)?1:.45,tip:`<b>${NAME[id]}</b><br>${S.filter(z=>z.node===id).length} passo(s) neste pedido`})),
    edges:ed.map(e=>({a:e[0],b:e[1],bend:22,on:!!prev&&prev.node===e[0]&&cur.node===e[1]}))});
  log.innerHTML='<ol class="steps">'+S.slice(Math.max(0,k-5),k+1).map(q=>`<li style="--c:${q.node==='humano'?C(2):q.node==='supervisor'?C(1):C(3)}"><b>${NAME[q.node]}</b><br><small>${esc(txt(q))}</small></li>`).join('')+'</ol>';
  ap.replaceChildren();if(cur.pause){say(ap,`<b>O grafo está parado.</b> ${esc(cur.pause)}`);const r=ctl(ap);r.style.marginTop='12px';[['aprovar','Aprovar'],['recusar','Recusar']].forEach(([v,t],i)=>btn(r,t,()=>{branch=v;k++;timer=setInterval(()=>{k++;if(k>=run().steps.length-1)stop();draw();},700);draw();},i));nx.disabled=play.disabled=true;}else{nx.disabled=k>=S.length-1;play.disabled=false;}
  const acc={pedido:cs.pedido};S.slice(0,k+1).forEach(q=>{for(const f in q.update||{})acc[f]=f==='fatos'?[...(acc.fatos||[]),...q.update.fatos]:q.update[f];});pre.textContent=JSON.stringify(acc,null,2);
  const n={};S.slice(0,k+1).forEach(q=>n[q.node]=(n[q.node]||0)+1);bars(tm,{items:Object.entries(n).map(([a,v])=>({label:NAME[a],value:v,color:a==='humano'?C(2):a==='supervisor'?C(1):C(3)})),fmt:v=>num(v),unit:'Passos',max:6});
  if(k===S.length-1)say(tm,`<b>Resposta final:</b> ${esc(R.final.resposta)}`);else tm.querySelector(':scope>.say')?.remove();
  kpis([['Passo',`${k+1} de ${S.length}`],['Checkpoints gravados',num(R.checkpoints),'dá para voltar a qualquer um'],['Decisões humanas',num(S.filter(x=>x.pause).length)],['Novas tentativas',num(S.filter(x=>x.update?.tentativas).length+S.filter(x=>x.update?.revisao==='refazer').length)]]);}
draw();
