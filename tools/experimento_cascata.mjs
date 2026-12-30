// Roda o experimento completo da falha em cascata e grava data/cascata.json.
// 4 falhas x 3 tráfegos x 3 níveis de cliques repetidos x 96 conjuntos de proteção = 3.456 testes. Uso: node tools/experimento_cascata.mjs
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
const FAL=['frete','estoque','pico','erro'],RPS=[140,200,260],DEN=[.2,.5,.8],PRO=['timeout','retry','budget','breaker','bulk','shed','fallback'];
// a cota só existe junto com as novas tentativas
const SETS=Array.from({length:128},(_,m)=>m).filter(m=>!(m&4)||(m&2)),prot=m=>Object.fromEntries(PRO.filter((_,i)=>m>>i&1).map(k=>[k,1]));
const JOBS=FAL.flatMap((_,f)=>RPS.flatMap((_,r)=>DEN.flatMap((_,a)=>SETS.map(m=>[f,r,a,m]))));
if(isMainThread){
  const root=join(dirname(fileURLToPath(import.meta.url)),'..'),tmp=mkdtempSync(join(tmpdir(),'cascata-')),lab=readFileSync(join(root,'assets/lab.js'),'utf8'),rng=lab.match(/^export function rng[\s\S]*?\n(?=export|\/\/|const)/m)[0];
  writeFileSync(join(tmp,'lab.mjs'),rng+'\nexport const tr=p=>p;\n');writeFileSync(join(tmp,'cascata.mjs'),readFileSync(join(root,'assets/cascata.js'),'utf8').replace("'./lab.js'","'./lab.mjs'"));
  const N=Math.max(1,+(process.argv[2]||4)),lim=+(process.argv[3]||JOBS.length),t0=Date.now(),out=Array(lim);
  await Promise.all(Array.from({length:N},(_,w)=>new Promise((ok,no)=>{const k=new Worker(fileURLToPath(import.meta.url),{workerData:{w,N,lim,mod:pathToFileURL(join(tmp,'cascata.mjs')).href}});k.on('message',([i,v])=>out[i]=v);k.on('error',no);k.on('exit',ok);})));
  rmSync(tmp,{recursive:true});
  if(lim===JOBS.length)writeFileSync(join(root,'data/cascata.json'),JSON.stringify({falhas:FAL,rps:RPS,de_novo:DEN,protecoes:PRO,campos:['falha','trafego','de_novo','conjunto','durante','depois','volta_s','chamadas','reserva'],linhas:JOBS.map((j,i)=>[...j,...out[i]])}).replaceAll('],[','],\n[')+'\n');
  console.log(`${lim} testes em ${((Date.now()-t0)/1000).toFixed(1)} s`);
}else{
  const {trial}=await import(workerData.mod);
  for(let i=workerData.w;i<workerData.lim;i+=workerData.N){const[f,r,a,m]=JOBS[i],x=trial(prot(m),{k:FAL[f],rps:RPS[r],again:DEN[a]});parentPort.postMessage([i,[+(x.during*100).toFixed(1),+(x.after*100).toFixed(1),x.back?Math.round(x.rec):-1,+x.amp.toFixed(2),+(x.deg*100).toFixed(1)]]);}
}
