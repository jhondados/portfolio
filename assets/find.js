// Busca do menu: BM25 simples com prefixos e um erro de digitação, tudo no navegador.
export const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const words=t=>norm(t).split(/[^a-z0-9]+/).filter(w=>w.length>1);
const STOP=new Set('que com por para uma uns dos das nos nas the and for with minha meu meus nossa sua seu como quero preciso want need quiero necesito empresa company os as um de do da em no na ao to of my our we el la los las un en mi se vai ser ou or is are quando where reduzir reduce reducir cortar cut evitar avoid parar stop fazer make hacer usar'.split(' '));
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++;}}return e+(a.length-i)+(b.length-j)<=1;};
export async function catalog(base){const r=await fetch(base+'data/catalog.json');if(!r.ok)throw new Error('catálogo indisponível');const c=await r.json();
  c.items.forEach(p=>{const f=[[3,p.pt[0]+' '+p.es[0]+' '+p.en[0]],[2,p.q],[2,p.k.flatMap(k=>c.links[k]).join(' ')],[1,p.pt[1]+' '+p.es[1]+' '+p.en[1]]];p.w={};f.forEach(([v,t])=>words(t).forEach(w=>p.w[w]=Math.max(p.w[w]||0,v)));});
  // vizinhos: projetos que dividem técnicas raras pesam mais
  const df={};c.items.forEach(p=>p.k.forEach(k=>df[k]=(df[k]||0)+1));c.items.forEach(p=>{p.near=c.items.filter(q=>q!==p).map(q=>({q,by:p.k.filter(k=>q.k.includes(k))})).map(e=>({...e,v:e.by.reduce((s,k)=>s+Math.log(1+c.items.length/df[k]),0)})).filter(e=>e.v>0).sort((a,b)=>b.v-a.v).slice(0,3);});return c;}
export function find(c,text){const ts=[...new Set(words(text).filter(w=>!STOP.has(w)))],N=c.items.length;if(!ts.length)return null;
  const R=c.items.map(p=>({p,v:0,hit:[]}));ts.forEach(t=>{const st=t.length>5?t.slice(0,Math.max(4,t.length-2)):t,m=R.map(r=>{let b=0;for(const w in r.p.w){const v=r.p.w[w];if(w===t)b=Math.max(b,v*1.25);else if(t.length>2&&w.startsWith(st))b=Math.max(b,v);}return b;});
    if(!m.some(Boolean)&&t.length>4)R.forEach((r,i)=>{for(const w in r.p.w)if(near(t,w))m[i]=Math.max(m[i],r.p.w[w]*.7);});
    const n=m.filter(Boolean).length;if(!n)return;const idf=Math.log(1+(N-n+.5)/(n+.5));m.forEach((v,i)=>{if(v){R[i].v+=idf*v;R[i].hit.push(t);}});});
  const o=R.filter(r=>r.v>0).sort((a,b)=>b.v-a.v),mx=o.length?o[0].v:0;return o.filter(r=>r.v>=mx*.34);}
