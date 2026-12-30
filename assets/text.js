// Funções de texto em português e inglês: termos, BM25, TF-IDF, LSA e regressão logística, tudo no navegador.
import {norm,rng,sig,sum,EN} from './lab.js';
export const lang={en:EN};
const STOP=new Set('a o as os um uma uns umas de do da dos das em no na nos nas por para pra com sem e ou que se ao aos eu voce me meu minha meus minhas seu sua seus suas ele ela isso este esta esse essa foi ser sao era tem ter ja mais muito como quando qual quais onde quem sobre ate entre depois antes pelo pela pelos pelas esta estou so nao'.split(' '));
const stem=w=>{if(w.length<5)return w;for(const[a,b]of[['coes','c'],['cao','c'],['mentos',''],['mento',''],['ados','a'],['adas','a'],['ado','a'],['ada','a'],['ando','a'],['aram','a'],['ido','i'],['ida','i'],['ar','a'],['er','e'],['ir','i'],['ns','m'],['es',''],['s',''],['ei','a'],['ou','a']])if(w.endsWith(a)&&w.length-a.length>=3)return(w.slice(0,-a.length)+b).replace(/[aeio]$/,'');return w.replace(/[aeio]$/,'');};
const STOPE=new Set('a an the of to in on at for from by with without and or if is are was were be been am i me my mine we our us you your it its this that these those do does did done can could will would should have has had how what when where which who why not no but so than then there here about after before until up down out'.split(' '));
const stemE=w=>{if(w.length<4)return w;for(const[a,b]of[['ies','y'],['sses','ss'],['ments',''],['ment',''],['ations',''],['ation',''],['ings',''],['ing',''],['ers','er'],['ed',''],['es',''],['ly',''],['s','']])if(w.endsWith(a)&&w.length-a.length>=3&&!w.endsWith('ss')){w=w.slice(0,-a.length)+b;break;}return w.replace(/e$/,'').replace(/([bdgmnprt])\1$/,'$1');};
export const terms=t=>(norm(t).match(/[a-z0-9]+/g)||[]).filter(w=>!(lang.en?STOPE:STOP).has(w)&&w.length>1).map(lang.en?stemE:stem);
export const grams=(t,n=3)=>{const q=' '+(norm(t).match(/[a-z0-9]+/g)||[]).join(' ')+' ',o=[];for(let i=0;i+n<=q.length;i++)o.push(q.slice(i,i+n));return o;};
export const count=a=>{const m=new Map();a.forEach(x=>m.set(x,(m.get(x)||0)+1));return m;};
export function bm25(docs,tok=terms,k1=1.2,b=.75){const T=docs.map(d=>count(tok(d))),L=T.map(m=>sum([...m.values()])),avg=sum(L)/L.length,df=new Map();T.forEach(m=>m.forEach((_,k)=>df.set(k,(df.get(k)||0)+1)));
  const idf=t=>Math.log(1+(docs.length-(df.get(t)||0)+.5)/((df.get(t)||0)+.5));
  return q=>{const ts=[...new Set(tok(q))];return T.map((m,i)=>{const why=ts.filter(t=>m.has(t)).map(t=>[t,idf(t)*m.get(t)*(k1+1)/(m.get(t)+k1*(1-b+b*L[i]/avg))]);return{i,s:sum(why.map(w=>w[1])),why};}).sort((a,b)=>b.s-a.s||a.i-b.i);};}
export function tfidf(docs,tok=terms){const T=docs.map(d=>count(tok(d))),df=new Map();T.forEach(m=>m.forEach((_,k)=>df.set(k,(df.get(k)||0)+1)));const vocab=[...df.keys()],ix=new Map(vocab.map((v,i)=>[v,i])),idf=vocab.map(v=>Math.log((1+docs.length)/(1+df.get(v)))+1);
  const vec=t=>{const m=t instanceof Map?t:count(tok(t)),v=new Map();let n=0;m.forEach((c,k)=>{const i=ix.get(k);if(i!=null){const x=(1+Math.log(c))*idf[i];v.set(i,x);n+=x*x;}});n=Math.sqrt(n)||1;v.forEach((x,i)=>v.set(i,x/n));return v;};return{vocab,ix,vec,M:T.map(vec)};}
export const cosSparse=(a,b)=>{let z=0;a.forEach((x,i)=>{const y=b.get(i);if(y)z+=x*y;});return z;};
export const cos=(a,b)=>{let z=0,p=0,q=0;for(let i=0;i<a.length;i++){z+=a[i]*b[i];p+=a[i]*a[i];q+=b[i]*b[i];}return z/(Math.sqrt(p*q)||1);};
// LSA: SVD truncada por iteração ortogonal
export function lsa(M,V,k=12,it=40,seed=5){const r=rng(seed);let Q=Array.from({length:k},()=>Float64Array.from({length:V},()=>r.n()));const mul=q=>M.map(v=>{let z=0;v.forEach((x,i)=>z+=x*q[i]);return z;});
  const orth=()=>{for(let a=0;a<k;a++){for(let b=0;b<a;b++){let d=0;for(let i=0;i<V;i++)d+=Q[a][i]*Q[b][i];for(let i=0;i<V;i++)Q[a][i]-=d*Q[b][i];}const n=Math.hypot(...Q[a])||1;for(let i=0;i<V;i++)Q[a][i]/=n;}};
  orth();for(let t=0;t<it;t++){Q=Q.map(q=>{const y=mul(q),z=new Float64Array(V);M.forEach((v,d)=>v.forEach((x,i)=>z[i]+=x*y[d]));return z;});orth();}
  const proj=v=>Q.map(q=>{let z=0;v.forEach((x,i)=>z+=x*q[i]);return z;});return{proj,D:M.map(proj),Q};}
// regressão logística multiclasse com vetores esparsos
export function softreg(M,y,K,V,{ep=120,lr=1.2,l2=2e-4,seed=1}={}){const W=Array.from({length:K},()=>new Float64Array(V+1)),r=rng(seed),o=M.map((_,i)=>i);
  const p=v=>{const z=W.map(w=>{let a=w[V];v.forEach((x,i)=>a+=x*w[i]);return a;}),m=Math.max(...z),e=z.map(q=>Math.exp(q-m)),S=sum(e);return e.map(q=>q/S);};
  for(let t=0;t<ep;t++){o.sort(()=>r()-.5);const a=lr/(1+t/40);o.forEach(d=>{const q=p(M[d]);for(let c=0;c<K;c++){const g=q[c]-(y[d]===c?1:0);M[d].forEach((x,i)=>{W[c][i]-=a*(g*x+l2*W[c][i]);});W[c][V]-=a*g*.3;}});}return{W,p};}
export{sig};
