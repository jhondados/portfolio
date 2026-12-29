// Base comum das demos: gráficos em SVG, controles e formatação. Sem dependências.
const NS='http://www.w3.org/2000/svg',$root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=(tag,at={},...kids)=>{const e=document.createElement(tag);for(const k in at){if(k==='html')e.innerHTML=at[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),at[k]);else if(at[k]!=null&&at[k]!==false)e.setAttribute(k,at[k]===true&&!k.startsWith('aria')?'':at[k]);}
  kids.flat().forEach(c=>c!=null&&e.append(c));return e;};
const s=(tag,at={},text)=>{const e=document.createElementNS(NS,tag);for(const k in at)if(at[k]!=null)e.setAttribute(k,at[k]);if(text!=null)e.textContent=text;return e;};
export {esc,h};
export const C=i=>`var(--s${i})`;
export const num=(v,d=0)=>Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
export const pct=(v,d=1)=>num(v*100,d)+'%';
export const brl=(v,d=0)=>(v<0?'−':'')+'R$ '+num(Math.abs(v),d);
export const short=v=>Math.abs(v)>=1e6?num(v/1e6,1)+' mi':Math.abs(v)>=1e4?num(v/1e3,0)+' mil':num(v,Math.abs(v)<10&&v%1?1:0);
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>a.length?sum(a)/a.length:0;
export const sd=a=>{const m=mean(a);return Math.sqrt(sum(a.map(v=>(v-m)**2))/Math.max(1,a.length-1));};
export const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
export const quant=(a,q)=>{const b=[...a].sort((x,y)=>x-y),p=(b.length-1)*q,i=Math.floor(p);return b[i]+(b[Math.min(i+1,b.length-1)]-b[i])*(p-i);};
export const sig=z=>1/(1+Math.exp(-z));
export function rng(seed=1){let a=seed>>>0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  r.n=(m=0,d=1)=>m+d*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());r.int=n=>Math.floor(r()*n);r.pick=a=>a[r.int(a.length)];
  r.gamma=k=>{if(k<1)return r.gamma(k+1)*Math.pow(r()||1e-9,1/k);const d=k-1/3,c=1/Math.sqrt(9*d);for(;;){const x=r.n(),v=(1+c*x)**3;if(v>0&&Math.log(r()||1e-9)<.5*x*x+d-d*v+d*Math.log(v))return d*v;}};
  r.beta=(a1,b1)=>{const x=r.gamma(a1),y=r.gamma(b1);return x/(x+y);};return r;}
export const load=async p=>{const r=await fetch(p);if(!r.ok)throw new Error('Não foi possível carregar '+p);return r.json();};
export const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

// ---------- página ----------
const tip=h('div',{id:'tip',role:'status'});let grid,kbox;
export function page({title,lead,tags=[],how=[],limits=[],code}){
  const q=new URLSearchParams(location.search);if(q.has('shot'))document.body.classList.add('shot');
  let th=q.get('theme');try{th=th||localStorage.getItem('jem_theme');}catch{}$root.dataset.theme=th||'dark';
  document.title=title+' · Jhon Martinez';
  const main=h('main'),tb=h('button',{class:'link',type:'button',onclick:()=>{const n=$root.dataset.theme==='dark'?'light':'dark';$root.dataset.theme=n;tb.textContent=n==='dark'?'Tema claro':'Tema escuro';try{localStorage.setItem('jem_theme',n);}catch{}}},$root.dataset.theme==='dark'?'Tema claro':'Tema escuro');
  const src='https://github.com/jhondados/portfolio/tree/main/';
  const slug=location.pathname.split('/').filter(p=>p&&p!=='index.html').pop(),mb=h('button',{class:'all',type:'button','aria-haspopup':'dialog',onclick:()=>menu.then(m=>m.open())},'Todos os projetos'),more=h('section',{class:'more'}),menu=import('./menu.js');
  document.body.append(h('div',{class:'bar'},h('div',{},h('div',{class:'home'},h('a',{href:'../../'},'Jhon Martinez'),mb),h('nav',{},h('a',{class:'opt',href:src+(code||'demos/'+slug)},'Código'),tb))),main,tip);
  main.append(h('div',{class:'top'},h('h1',{},title),h('p',{class:'lead'},lead),h('ul',{class:'tags'},tags.map(t=>h('li',{},t)))));
  kbox=h('div',{class:'kpis'});grid=h('div',{class:'grid'});main.append(kbox,grid);
  main.append(h('section',{class:'about'},h('div',{},h('h3',{},'Como funciona'),h('ul',{},how.map(t=>h('li',{},t)))),h('div',{},h('h3',{},'Limites'),h('ul',{},limits.map(t=>h('li',{},t))))),more);
  if(!q.has('shot'))menu.then(m=>m.start(slug,more)).catch(()=>{mb.onclick=()=>{location.href='../../';};});
}
export const kpis=list=>kbox.replaceChildren(...list.map(k=>h('div',{class:'kpi'},h('span',{},k[0]),h('b',{},k[1]),k[2]?h('small',{},k[2]):null)));
export function card(title,sub,span=6){const body=h('div',{class:'body'}),btn=h('button',{class:'link',type:'button',hidden:true},'Ver tabela'),p=h('p',{},sub||''),t=h('div',{class:'tw scroll',hidden:true});
  const el=h('section',{class:'card',style:`--span:${span}`},h('header',{},h('div',{},h('h2',{},title),p),btn),body,t);grid.append(el);
  btn.onclick=()=>{const on=t.hidden;t.hidden=!on;body.hidden=on;btn.textContent=on?'Ver gráfico':'Ver tabela';if(on&&body._table)table(t,...body._table);};
  body._btn=btn;body._t=t;body.sub=x=>p.textContent=x;return body;}
const setTable=(el,cols,rows)=>{const b=el.closest('.body');if(!b)return;b._table=[cols,rows];b._btn.hidden=false;if(!b._t.hidden)table(b._t,cols,rows);};
export const box=(el,cls='')=>{const d=h('div',{class:cls});el.append(d);return d;};
export function say(el,html){let d=el.querySelector(':scope>.say');if(!d){d=h('div',{class:'say'});el.append(d);}d.innerHTML=html;}
export function table(el,cols,rows,go){const isN=v=>typeof v==='number'||/^[−-]?(R\$ )?[\d.,]+( ?(%|ms|mi|mil|s|h|km|pts|dias))?$/.test(v);
  const n=cols.map((_,i)=>rows.length>0&&rows.every(r=>r[i]==null||r[i]===''||isN(r[i])));
  el.replaceChildren(h('table',{},h('thead',{},h('tr',{},cols.map((c,i)=>h('th',{class:n[i]?'n':null,scope:'col'},c)))),h('tbody',{},rows.map((r,ri)=>{const tr=h('tr',{class:go?'go':null,tabindex:go?0:null},r.map((v,i)=>v instanceof Node?h('td',{},v):h('td',{class:n[i]?'n':null},v==null?'':typeof v==='number'?num(v,v%1?2:0):v)));
    if(go){const f=()=>{el.querySelectorAll('tr.on').forEach(x=>x.classList.remove('on'));tr.classList.add('on');go(ri);};tr.onclick=f;tr.onkeydown=e=>{if(e.key==='Enter')f();};}return tr;}))));}

// ---------- controles ----------
export const ctl=el=>box(el,'ctl');
export function slider(el,{label,min,max,step=1,value,fmt=num,on}){const o=h('output',{},fmt(value)),i=h('input',{type:'range',min,max,step,value,'aria-label':label});i.oninput=()=>{o.textContent=fmt(+i.value);on&&on(+i.value);};el.append(h('label',{class:'f'},h('span',{},label,o),i));return{get v(){return +i.value;},set v(q){i.value=q;o.textContent=fmt(+i.value);}};}
export function select(el,{label,options,value,on}){const x=h('select',{'aria-label':label},options.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return h('option',{value:v,selected:String(v)===String(value)},t);}));x.onchange=()=>on&&on(x.value);el.append(h('label',{class:'f'},h('span',{},label),x));return{get v(){return x.value;},set v(q){x.value=q;}};}
export function seg(el,{options,value,on,label}){const d=h('div',{class:'seg',role:'group','aria-label':label});let cur=value;const bs=options.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];const b=h('button',{type:'button','aria-pressed':String(v===cur)},t);b.onclick=()=>{set(v);on&&on(v);};b._v=v;return b;});const set=v=>{cur=v;bs.forEach(b=>b.setAttribute('aria-pressed',b._v===v));};d.append(...bs);el.append(d);return{get v(){return cur;},set};}
export function btn(el,t,on,alt){const b=h('button',{class:'btn'+(alt?' alt':''),type:'button'},t);b.onclick=on;el.append(b);return b;}

// ---------- tooltip ----------
export function showTip(ev,html){tip.innerHTML=html;tip.style.opacity=1;const r=tip.getBoundingClientRect();let x=ev.clientX+14,y=ev.clientY+14;if(x+r.width>innerWidth-8)x=ev.clientX-r.width-14;if(y+r.height>innerHeight-8)y=ev.clientY-r.height-14;tip.style.left=Math.max(6,x)+'px';tip.style.top=Math.max(6,y)+'px';}
export const hideTip=()=>{tip.style.opacity=0;};
export const row=(k,v,c)=>`<div class="r"><span>${c?`<i style="background:${c}"></i>`:''}${esc(k)}</span><b>${esc(v)}</b></div>`;
export function tipOn(e,html){e.addEventListener('pointermove',ev=>showTip(ev,typeof html==='function'?html():html));e.addEventListener('pointerleave',hideTip);e.classList.add('hit');return e;}

// ---------- gráficos ----------
const ro=new ResizeObserver(es=>es.forEach(e=>{const t=e.target,w=Math.round(e.contentRect.width);if(w&&t._w!==w){t._w=w;t._draw&&t._draw(w);}}));
function plot(el,draw){let d=el._plot;if(!d||!d.isConnected){d=h('div');el._plot=d;const sy=el.querySelector(':scope>.say');sy?el.insertBefore(d,sy):el.append(d);ro.observe(d);}d._draw=draw;const w=d.clientWidth;if(w){d._w=w;draw(w);}return d;}
export function nice(a,b,n=5){if(!(b>a))b=a+1;const st=(b-a)/n,p=10**Math.floor(Math.log10(st)),f=st/p,k=(f<1.5?1:f<3?2:f<7?5:10)*p,lo=Math.floor(a/k+1e-9)*k,hi=Math.ceil(b/k-1e-9)*k,t=[];for(let v=lo;v<=hi+k/2;v+=k)t.push(+v.toFixed(10));return t;}
const legend=(items,ln)=>h('div',{class:'legend'},items.map(i=>h('span',{},h('i',{class:ln?'ln':null,style:`background:${i.color}`}),i.name)));
function frame(w,H,m,yt,fy,yLabel,xLabel,label){const g=s('svg',{viewBox:`0 0 ${w} ${H}`,height:H,role:'img','aria-label':label||yLabel||'gráfico'}),y0=yt[0],y1=yt[yt.length-1],Y=v=>H-m.b-(v-y0)/(y1-y0)*(H-m.t-m.b);
  yt.forEach(v=>{g.append(s('line',{x1:m.l,x2:w-m.r,y1:Y(v),y2:Y(v),stroke:v===0?'var(--mute)':'var(--grid)'}),s('text',{x:m.l-8,y:Y(v)+4,'text-anchor':'end'},fy(v)));});
  if(yLabel)g.append(s('text',{x:0,y:11},yLabel));if(xLabel)g.append(s('text',{x:w-m.r,y:H-3,'text-anchor':'end'},xLabel));return[g,Y];}
const left=(yt,fy)=>Math.max(26,...yt.map(v=>String(fy(v)).length*6.7+12));

export function line(el,o){const{x,series,band,yLabel,xLabel,marks=[],hlines=[],fx=v=>v,fy=short,H=270,y0,y1,step}=o;
  const vals=[...series.flatMap(q=>q.y),...(band?[...band.lo,...band.hi]:[]),...hlines.map(q=>q.y)].filter(v=>v!=null&&isFinite(v));
  const yt=nice(y0??Math.min(...vals),y1??Math.max(...vals)),numeric=typeof x[0]==='number',xs=numeric?x:x.map((_,i)=>i),a=xs[0],b=xs[xs.length-1];
  plot(el,w=>{const m={l:left(yt,fy),r:14,t:yLabel?26:12,b:xLabel?42:26},[g,Y]=frame(w,H,m,yt,fy,yLabel,xLabel,o.label),X=v=>m.l+(v-a)/((b-a)||1)*(w-m.l-m.r);
    const k=Math.max(1,Math.round(x.length/Math.max(2,Math.floor((w-m.l)/85))));
    if(numeric)nice(a,b,Math.max(3,Math.floor(w/110))).filter(v=>v>=a&&v<=b&&(v%1===0||!xs.every(q=>q%1===0))).forEach(v=>g.append(s('text',{x:X(v),y:H-m.b+17,'text-anchor':'middle'},fx(v))));else x.forEach((v,i)=>i%k===0&&g.append(s('text',{x:X(i),y:H-m.b+17,'text-anchor':'middle'},fx(v))));
    g.querySelectorAll('text[text-anchor=middle]').forEach(e=>{const hw=e.textContent.length*3.4,cx=+e.getAttribute('x');if(cx-hw<0){e.setAttribute('x',0);e.setAttribute('text-anchor','start');}else if(cx+hw>w){e.setAttribute('x',w);e.setAttribute('text-anchor','end');}});
    const cid='c'+Math.random().toString(36).slice(2,8),cp=s('clipPath',{id:cid}),lay=s('g',{'clip-path':`url(#${cid})`});cp.append(s('rect',{x:m.l-6,y:m.t-6,width:w-m.l-m.r+12,height:H-m.t-m.b+12}));g.append(cp,lay);
    if(band){const u=band.hi.map((v,i)=>v==null?null:`${X(xs[i])},${Y(v)}`).filter(Boolean),d=band.lo.map((v,i)=>v==null?null:`${X(xs[i])},${Y(v)}`).filter(Boolean).reverse();lay.append(s('polygon',{points:[...u,...d].join(' '),fill:band.color||C(1),opacity:.18}));}
    hlines.forEach(q=>g.append(s('line',{x1:m.l,x2:w-m.r,y1:Y(q.y),y2:Y(q.y),stroke:q.color||'var(--ink2)','stroke-dasharray':'5 4'}),s('text',marks.some(z=>X(z.x)>w*.6)?{x:m.l+6,y:Y(q.y)-6,class:'k'}:{x:w-m.r,y:Y(q.y)-6,'text-anchor':'end',class:'k'},q.label||'')));
    marks.forEach(q=>g.append(s('line',{x1:X(q.x),x2:X(q.x),y1:m.t,y2:H-m.b,stroke:q.color||'var(--ink2)','stroke-dasharray':'3 4'}),s('text',{x:X(q.x)+(X(q.x)>w*.7?-6:6),y:m.t+10,'text-anchor':X(q.x)>w*.7?'end':'start',class:'k'},q.label||'')));
    series.forEach(q=>{let d='',pen=false,last=null;q.y.forEach((v,i)=>{if(v==null||!isFinite(v)){pen=false;return;}d+=pen?(step?`H${X(xs[i])}V${Y(v)}`:`L${X(xs[i])},${Y(v)}`):`M${X(xs[i])},${Y(v)}`;pen=true;last=i;});
      if(q.area)lay.append(s('path',{d:d+`V${Y(Math.max(yt[0],0))}H${X(xs[q.y.findIndex(v=>v!=null)])}Z`,fill:q.color,opacity:.13}));
      lay.append(s('path',{d,fill:'none',stroke:q.color,'stroke-width':q.w||2,'stroke-dasharray':q.dash?'6 5':null,'stroke-linejoin':'round','stroke-linecap':'round'}));
      (q.dots||[]).forEach(i=>q.y[i]!=null&&lay.append(s('circle',{cx:X(xs[i]),cy:Y(q.y[i]),r:5,fill:q.dotColor||q.color,stroke:'var(--surface)','stroke-width':2})));});
    const cross=s('line',{y1:m.t,y2:H-m.b,stroke:'var(--ink2)',opacity:0}),dots=series.map(q=>s('circle',{r:4.5,fill:q.color,stroke:'var(--surface)','stroke-width':2,opacity:0})),pad=s('rect',{x:m.l,y:m.t,width:w-m.l-m.r,height:H-m.t-m.b,fill:'transparent',tabindex:0});
    let cur=0;const at=(i,ev)=>{cur=i;cross.setAttribute('x1',X(xs[i]));cross.setAttribute('x2',X(xs[i]));cross.setAttribute('opacity',.6);dots.forEach((c,j)=>{const v=series[j].y[i];if(v==null)return c.setAttribute('opacity',0);c.setAttribute('cx',X(xs[i]));c.setAttribute('cy',Y(v));c.setAttribute('opacity',1);});
      const f=o.ft||(v=>num(v,Math.abs(v)<10?2:0));showTip(ev,`<b>${esc(fx(x[i]))}</b>`+series.filter(q=>q.y[i]!=null).map(q=>row(q.name,f(q.y[i]),q.color)).join('')+(band&&band.lo[i]!=null?row(band.name||'Intervalo',f(band.lo[i])+' a '+f(band.hi[i])):''));};
    const off=()=>{hideTip();cross.setAttribute('opacity',0);dots.forEach(c=>c.setAttribute('opacity',0));};
    pad.addEventListener('pointermove',ev=>{const r=g.getBoundingClientRect(),px=(ev.clientX-r.left)*w/r.width;let bi=0,bd=1e9;xs.forEach((v,i)=>{const q=Math.abs(X(v)-px);if(q<bd){bd=q;bi=i;}});at(bi,ev);});pad.addEventListener('pointerleave',off);pad.addEventListener('blur',off);
    pad.addEventListener('keydown',ev=>{const q={ArrowRight:1,ArrowLeft:-1}[ev.key];if(!q)return;ev.preventDefault();const i=clamp(cur+q,0,xs.length-1),r=g.getBoundingClientRect();at(i,{clientX:r.left+X(xs[i])*r.width/w,clientY:r.top+40});});
    if(o.click)pad.addEventListener('click',()=>o.click(cur));
    g.append(cross,...dots,pad);const all=[...series,...(band&&band.name?[{name:band.name,color:band.color||C(1)}]:[])];el._plot.replaceChildren(...(all.length>1?[legend(all,1)]:[]),g);});
  const st=Math.ceil(x.length/60);setTable(el,[xLabel||'x',...series.map(q=>q.name)],x.map((v,i)=>[String(fx(v)),...series.map(q=>q.y[i]==null?'':(o.ft||(z=>num(z,Math.abs(z)<10?2:0)))(q.y[i]))]).filter((_,i)=>i%st===0));}

export function bars(el,o){const{items,fmt=short,color=C(1),max}=o,rh=o.rh||30;
  plot(el,w=>{const lab=Math.min(w*.42,Math.max(...items.map(i=>i.label.length))*7+14),neg=Math.min(0,...items.map(i=>i.value)),pos=Math.max(0,max??-1e99,...items.map(i=>i.err?i.err[1]:i.value)),vw=Math.max(...items.map(i=>fmt(i.value).length))*7.4+10,a=lab+(neg<0?vw:0),b=w-vw,X=v=>a+(v-neg)/((pos-neg)||1)*(b-a),H=items.length*rh+6,g=s('svg',{viewBox:`0 0 ${w} ${H}`,height:H,role:'img','aria-label':o.label||'barras'});
    items.forEach((it,i)=>{const y=i*rh+4,x0=X(0),x1=X(it.value),col=it.color||(neg<0&&it.value<0?C(8):color),gr=s('g',{});const mx=Math.floor((lab-10)/6.8),t=it.label.length>mx?it.label.slice(0,mx-1)+'…':it.label;
      gr.append(s('rect',{x:0,y,width:w,height:rh-2,fill:'transparent'}),s('text',{x:0,y:y+rh/2+2,class:'k'},t),s('rect',{x:Math.min(x0,x1),y:y+4,width:Math.max(2,Math.abs(x1-x0)),height:rh-12,rx:3,fill:col}),s('text',{x:it.value<0?x1-6:(it.err?Math.max(x1,X(it.err[1])):x1)+6,y:y+rh/2+2,'text-anchor':it.value<0?'end':'start',class:'k b'},fmt(it.value)));
      if(it.err)gr.append(s('line',{x1:X(it.err[0]),x2:X(it.err[1]),y1:y+rh/2-2,y2:y+rh/2-2,stroke:'var(--ink)','stroke-width':1.5}));
      tipOn(gr,`<b>${esc(it.label)}</b>${row(o.unit||'Valor',fmt(it.value))}${it.note?`<div>${esc(it.note)}</div>`:''}`);if(o.click){gr.style.cursor='pointer';gr.addEventListener('click',()=>o.click(i));}g.append(gr);});
    if(neg<0)g.append(s('line',{x1:X(0),x2:X(0),y1:0,y2:H,stroke:'var(--mute)'}));el._plot.replaceChildren(...(o.legend?[legend(o.legend)]:[]),g);});
  setTable(el,['Item',o.unit||'Valor'],items.map(i=>[i.label,fmt(i.value)]));}

export function cols(el,o){const{x,series,stacked,yLabel,xLabel,fy=short,fx=v=>v,H=250,marks=[]}=o,tot=stacked?x.map((_,i)=>sum(series.map(q=>q.y[i]))):series.flatMap(q=>q.y),yt=nice(Math.min(0,...tot),o.y1??Math.max(...tot,1e-9));
  plot(el,w=>{const m={l:left(yt,fy),r:8,t:yLabel?26:12,b:xLabel?42:26},[g,Y0]=frame(w,H,m,yt,fy,yLabel,xLabel,o.label),Y=v=>Y0(Math.min(v,yt[yt.length-1])),bw=(w-m.l-m.r)/x.length,k=Math.max(1,Math.ceil(x.length/Math.max(2,Math.floor((w-m.l)/(o.lw||62)))));
    x.forEach((v,i)=>{const X0=m.l+i*bw,gr=s('g',{});gr.append(s('rect',{x:X0,y:m.t,width:bw,height:H-m.t-m.b,fill:'transparent'}));const gap=x.length>30?1:Math.min(8,bw*.16);
      if(stacked){let a=0;series.forEach(q=>{const z=q.y[i];if(!z)return;gr.append(s('rect',{x:X0+gap,y:Y(a+z)+(a?0:0),width:Math.max(1,bw-2*gap),height:Math.max(1,Y(a)-Y(a+z)-(a+z<tot[i]?2:0)),rx:2,fill:q.color}));a+=z;});}
      else{const n=series.length,ww=(bw-2*gap)/n;series.forEach((q,j)=>{const z=q.y[i];gr.append(s('rect',{x:X0+gap+j*ww+(n>1?1:0),y:Math.min(Y(z),Y(0)),width:Math.max(1,ww-(n>1?2:0)),height:Math.max(1,Math.abs(Y(z)-Y(0))),rx:Math.min(4,ww/3),fill:q.colors?q.colors[i]:q.color}));});}
      tipOn(gr,`<b>${esc(fx(v))}</b>`+series.map(q=>row(q.name,(o.ft||fy)(q.y[i]),q.colors?q.colors[i]:q.color)).join(''));if(o.click){gr.style.cursor='pointer';gr.addEventListener('click',()=>o.click(i));}g.append(gr);if(i%k===0)g.append(s('text',{x:X0+bw/2,y:H-m.b+17,'text-anchor':'middle'},fx(v)));});
    marks.forEach(q=>{const px=m.l+q.at*(w-m.l-m.r);g.append(s('line',{x1:px,x2:px,y1:m.t,y2:H-m.b,stroke:'var(--ink)','stroke-dasharray':'4 4'}),s('text',{x:px+(q.at>.7?-6:6),y:m.t+10,'text-anchor':q.at>.7?'end':'start',class:'k'},q.label));});
    el._plot.replaceChildren(...(series.length>1?[legend(series)]:[]),g);});
  setTable(el,[xLabel||'Grupo',...series.map(q=>q.name)],x.map((v,i)=>[String(fx(v)),...series.map(q=>(o.ft||fy)(q.y[i]))]));}
export function hist(vals,n,a,b){a=a??Math.min(...vals);b=b??Math.max(...vals);const c=Array(n).fill(0);vals.forEach(v=>c[clamp(Math.floor((v-a)/((b-a)||1)*n),0,n-1)]++);return{c,x:range(n,i=>a+(i+.5)*(b-a)/n),a,b};}

export function scatter(el,o){const{pts,groups,xLabel,yLabel,fx=short,fy=short,H=340,lines=[],curves=[]}=o,ax=pts.map(p=>p.x),ay=pts.map(p=>p.y),xt=nice(o.x0??Math.min(...ax),o.x1??Math.max(...ax),6),yt=nice(o.y0??Math.min(...ay),o.y1??Math.max(...ay));
  plot(el,w=>{const m={l:o.bare?6:left(yt,fy),r:12,t:yLabel?26:12,b:o.bare?8:xLabel?42:26};let g,Y;if(o.bare){g=s('svg',{viewBox:`0 0 ${w} ${H}`,height:H,role:'img','aria-label':o.label||'mapa'});Y=v=>H-m.b-(v-yt[0])/(yt.at(-1)-yt[0])*(H-m.t-m.b);}else[g,Y]=frame(w,H,m,yt,fy,yLabel,xLabel,o.label);
    const X=v=>m.l+(v-xt[0])/(xt.at(-1)-xt[0])*(w-m.l-m.r);if(!o.bare)xt.forEach((v,i)=>(w>420||i%2===0)&&g.append(s('text',{x:X(v),y:H-m.b+17,'text-anchor':'middle'},fx(v))));
    curves.forEach(q=>g.append(s('path',{d:'M'+q.pts.map(p=>`${X(p[0])},${Y(p[1])}`).join('L'),fill:'none',stroke:q.color||'var(--ink2)','stroke-width':q.w||2,'stroke-dasharray':q.dash?'6 5':null,opacity:q.o||1})));
    lines.forEach(q=>g.append(s('line',{x1:X(q[0]),y1:Y(q[1]),x2:X(q[2]),y2:Y(q[3]),stroke:q[4]||'var(--mute)','stroke-width':q[5]||1})));
    pts.forEach((p,i)=>{const c=s('circle',{cx:X(p.x),cy:Y(p.y),r:p.r||4,fill:p.color||C((p.g||0)+1),opacity:p.o??.78,stroke:p.ring?'var(--ink)':'var(--surface)','stroke-width':p.ring?2.5:.8});tipOn(c,()=>p.tip||`<b>${esc(groups?groups[p.g]:'')}</b>${row(xLabel||'x',fx(p.x))}${row(yLabel||'y',fy(p.y))}`);if(o.click){c.style.cursor='pointer';c.addEventListener('click',()=>o.click(i,p));}g.append(c);if(p.text)g.append(s('text',{x:X(p.x)+(X(p.x)>w*.75?-(p.r||4)-5:(p.r||4)+5),y:Y(p.y)+4,'text-anchor':X(p.x)>w*.75?'end':'start',class:'k b','pointer-events':'none',style:'paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round'},p.text));});
    if(o.pad)o.pad(g,X,Y,w,H);el._plot.replaceChildren(...(groups&&groups.length>1?[legend(groups.map((n,i)=>({name:n,color:o.colors?o.colors[i]:C(i+1)})))]:[]),g);});
  if(!o.bare)setTable(el,[...(groups?['Grupo']:[]),xLabel||'x',yLabel||'y'],pts.slice(0,60).map(p=>[...(groups?[groups[p.g]||'']:[]),fx(p.x),fy(p.y)]));}

const RAMP=['#cce3fd','#9dc8f7','#6aabf1','#338ced','#2370cd','#1757ac','#0e3d7e'];
export const ramp=t=>RAMP[clamp(Math.round(t*(RAMP.length-1)),0,RAMP.length-1)];
export function heat(el,o){const{rows,cols:cs,v,fmt=q=>num(q,2),div}=o,fl=v.flat().filter(q=>q!=null),mx=o.max??Math.max(...fl.map(Math.abs)),mn=div?0:o.min??Math.min(...fl);
  plot(el,w=>{const lab=o.lab??Math.min(w*.32,Math.max(...rows.map(r=>r.length))*6.9+12),cw=(w-lab)/cs.length,ch=o.ch||Math.max(26,Math.min(46,cw*.6)),H=rows.length*ch+24,g=s('svg',{viewBox:`0 0 ${w} ${H}`,height:H,role:'img','aria-label':o.label||'mapa de calor'});
    cs.forEach((c,j)=>{const k=Math.max(1,Math.ceil(String(c).length*6.8/cw));if(j%k===0)g.append(s('text',{x:lab+j*cw+cw/2,y:12,'text-anchor':'middle'},c));});
    rows.forEach((r,i)=>{g.append(s('text',{x:0,y:20+i*ch+ch/2+4,class:'k'},r));cs.forEach((c,j)=>{const q=v[i][j];if(q==null)return;const t=div?Math.abs(q)/(mx||1):(q-mn)/((mx-mn)||1);
      const e=s('rect',{x:lab+j*cw+1,y:20+i*ch+1,width:Math.max(1,cw-2),height:ch-2,rx:3,fill:div?`color-mix(in srgb,${q>0?C(1):C(8)} ${Math.round(clamp(t,0,1)*100)}%,var(--mid))`:ramp(t)});if(o.on&&o.on(i,j))e.setAttribute('stroke','var(--ink)'),e.setAttribute('stroke-width',2.5);tipOn(e,`<b>${esc(r)} × ${esc(c)}</b>${row(o.unit||'Valor',fmt(q))}${o.note?o.note(i,j):''}`);if(o.click){e.style.cursor='pointer';e.addEventListener('click',()=>o.click(i,j));}g.append(e);
      if(cw>fmt(q).length*7.2+6&&!o.quiet){const tx=s('text',{x:lab+j*cw+cw/2,y:20+i*ch+ch/2+4,'text-anchor':'middle','pointer-events':'none'},fmt(q));tx.style.fill=div?'var(--ink)':t<.42?'#10243d':'#fff';g.append(tx);}});});
    el._plot.replaceChildren(g);});
  setTable(el,['',...cs.map(String)],rows.map((r,i)=>[r,...v[i].map(q=>q==null?'':fmt(q))]));}

// nós: {id,x,y (0..1),label,color,r,tip}; arestas: {a,b,label,on,color,w}
export function net(el,o){const{nodes,edges,H=360,arrow=true,click}=o,by=Object.fromEntries(nodes.map(n=>[n.id,n]));
  plot(el,w=>{const pad=o.padX??56,X=n=>pad+n.x*(w-2*pad),Y=n=>28+n.y*(H-60),g=s('svg',{viewBox:`0 0 ${w} ${H}`,height:H,role:'img','aria-label':o.label||'grafo'}),id='a'+Math.random().toString(36).slice(2,7),df=s('defs');
    [['n','var(--mute)'],['h','var(--accent)']].forEach(([k,c])=>{const mk=s('marker',{id:id+k,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});mk.append(s('path',{d:'M0,0L8,4L0,8Z',fill:c}));df.append(mk);});g.append(df);
    edges.forEach(e=>{const a=by[e.a],b=by[e.b],x1=X(a),y1=Y(a),x2=X(b),y2=Y(b),L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L,ra=(a.r||9)+2,rb=(b.r||9)+(arrow?5:2),bend=e.bend||0,mx=(x1+x2)/2-uy*bend,my=(y1+y2)/2+ux*bend;
      const p=s('path',{d:`M${x1+ux*ra},${y1+uy*ra}Q${mx},${my} ${x2-ux*rb},${y2-uy*rb}`,fill:'none',stroke:e.color||(e.on?'var(--accent)':'var(--mute)'),'stroke-width':e.w||(e.on?3:1.4),opacity:e.o??(e.on===false?.35:.95),'marker-end':arrow?`url(#${id}${e.on?'h':'n'})`:null});if(e.tip)tipOn(p,e.tip);g.append(p);
      if(e.label&&(e.on||!o.labelsOn))g.append(s('text',{x:(x1+x2)/2-uy*bend/2,y:(y1+y2)/2+ux*bend/2-5,'text-anchor':'middle',style:'font-size:11.5px;paint-order:stroke;stroke:var(--surface);stroke-width:4px'},e.label));});
    nodes.forEach(n=>{const c=s('circle',{cx:X(n),cy:Y(n),r:n.r||9,fill:n.color||C(1),stroke:n.on?'var(--ink)':'var(--surface)','stroke-width':n.on?3:1.5,opacity:n.o??1});if(n.tip)tipOn(c,n.tip);if(click){c.style.cursor='pointer';c.addEventListener('click',()=>click(n));}g.append(c);
      if(n.side)g.append(s('text',{x:X(n)+(n.r||9)+7,y:Y(n)+4,class:'k'+(n.on?' b':'')},n.side));
      if(n.label)g.append(s('text',{x:X(n),y:Y(n)+(n.r||9)+15,'text-anchor':'middle',class:'k'+(n.on?' b':''),style:'paint-order:stroke;stroke:var(--surface);stroke-width:4px',opacity:n.o??1,'pointer-events':'none'},n.label));});
    el._plot.replaceChildren(...(o.legend?[legend(o.legend)]:[]),g);});}
// posições por forças, determinístico
export function force(nodes,edges,{it=260,k=.12,seed=3}={}){const r=rng(seed),P=nodes.map(()=>[r(),r()]),ix=Object.fromEntries(nodes.map((n,i)=>[n.id,i]));for(let t=0;t<it;t++){const D=P.map(()=>[0,0]),T=.06*(1-t/it);for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],d=Math.hypot(dx,dy)||1e-3,f=k*k/d/d;D[i][0]+=dx*f;D[i][1]+=dy*f;D[j][0]-=dx*f;D[j][1]-=dy*f;}
    edges.forEach(e=>{const i=ix[e.a],j=ix[e.b],dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],d=Math.hypot(dx,dy)||1e-3,f=d/k*.6;D[i][0]-=dx*f;D[i][1]-=dy*f;D[j][0]+=dx*f;D[j][1]+=dy*f;});
    P.forEach((p,i)=>{D[i][0]+=(.5-p[0])*.5;D[i][1]+=(.5-p[1])*.5;const d=Math.hypot(...D[i])||1;p[0]+=D[i][0]/d*Math.min(d,T);p[1]+=D[i][1]/d*Math.min(d,T);});}
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);nodes.forEach((n,i)=>{n.x=(P[i][0]-a)/((b-a)||1);n.y=(P[i][1]-c)/((d-c)||1);});return nodes;}

// ---------- métricas ----------
export function roc(p,y){const ix=range(p.length).sort((a,b)=>p[b]-p[a]),P=sum(y),N=y.length-P;let tp=0,fp=0,auc=0,lx=0,ly=0;const pts=[[0,0]];ix.forEach((i,k)=>{y[i]?tp++:fp++;if(k===ix.length-1||p[i]!==p[ix[k+1]]){const X=fp/N,Yy=tp/P;auc+=(X-lx)*(Yy+ly)/2;lx=X;ly=Yy;pts.push([X,Yy]);}});return{pts,auc};}
export function conf(p,y,t){let tp=0,fp=0,fn=0,tn=0;p.forEach((v,i)=>v>=t?(y[i]?tp++:fp++):(y[i]?fn++:tn++));return{tp,fp,fn,tn,prec:tp/(tp+fp)||0,rec:tp/(tp+fn)||0};}
// árvores exportadas do scikit-learn: [variável, corte, esquerda, direita] ou [valor]
export function gbm(m,x){let z=m.init;for(const t of m.trees){let n=0;while(t[n].length>1)n=x[t[n][0]]<=t[n][1]?t[n][2]:t[n][3];z+=m.lr*t[n][0];}return z;}
// contribuição por variável: diferença do valor médio do nó ao descer cada árvore (método de Saabas)
export function gbmWhy(m,x){const c=Array(m.features.length).fill(0);let b=m.init;m.trees.forEach((t,k)=>{const V=m.vals[k];let n=0;b+=m.lr*V[0];while(t[n].length>1){const f=t[n][0],q=x[f]<=t[n][1]?t[n][2]:t[n][3];c[f]+=m.lr*(V[q]-V[n]);n=q;}});return{base:b,c};}
