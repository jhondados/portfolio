// Menu com todos os projetos, aberto de dentro de qualquer demo.
import {catalog,find} from './find.js';
import {h,tr} from './lab.js';
let C,D,list,inp,here;const L=tr('pt','en'),PG=tr('','en.html'),count=n=>n===1?tr('1 projeto','1 project'):`${n} ${tr('projetos','projects')}`;
const tile=(p,big)=>h('li',{},h('a',{href:p.u?p.u+tr('','en/'):`../${p.s}/${PG}`,'aria-current':p.s===here?'page':null},h('img',{src:`../../assets/previews/${p.s}${big&&!p.u?tr('','-en'):'-s'}.webp`,alt:'',loading:'lazy',width:480,height:300}),h('b',{},p[L][0]),h('small',{},p[L][1])));
function draw(){const r=find(C,inp.value);if(inp.value.trim()&&r&&r.length)return list.replaceChildren(h('section',{},h('h3',{},count(r.length)),h('ul',{class:'mini'},r.map(x=>tile(x.p)))));
  list.replaceChildren(...(inp.value.trim()&&r?[h('p',{},tr('Nenhum projeto com essas palavras. Veja todos abaixo.','No project with those words. See all of them below.'))]:[]),...C.areas.map((a,i)=>h('section',{},h('h3',{},a[L]),h('ul',{class:'mini'},C.items.filter(p=>p.a===i).map(p=>tile(p))))));}
export async function start(slug,more){here=slug;C=await catalog('../../');const me=C.items.find(p=>p.s===slug);
  if(me)more.append(h('h2',{},tr('Projetos ligados a este','Related projects')),h('ul',{class:'mini'},me.near.map(e=>tile(e.q,true))));
  inp=h('input',{type:'text',placeholder:tr('Qual problema você quer resolver?','What problem do you want to solve?'),'aria-label':tr('Buscar projeto','Search projects'),oninput:draw});list=h('div',{class:'ml'});
  D=h('dialog',{class:'menu','aria-label':tr('Todos os projetos','All projects'),onclick:e=>{if(e.target===D)D.close();}},h('div',{class:'mt'},inp,h('button',{class:'btn alt',type:'button',onclick:()=>D.close()},tr('Fechar','Close'))),list);document.body.append(D);
  inp.onkeydown=e=>{if(e.key==='Enter'){const a=list.querySelector('a');if(a&&inp.value.trim())a.click();}};
  addEventListener('keydown',e=>{if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))){e.preventDefault();open();}});}
export function open(){if(!D||D.open)return;inp.value='';draw();D.showModal();inp.focus();}
