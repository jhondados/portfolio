// Menu com todos os projetos, aberto de dentro de qualquer demo.
import {catalog,find} from './find.js';
import {h} from './lab.js';
let C,D,list,inp,here;
const tile=(p,big)=>h('li',{},h('a',{href:`../${p.s}/`,'aria-current':p.s===here?'page':null},h('img',{src:`../../assets/previews/${p.s}${big?'':'-s'}.webp`,alt:'',loading:'lazy',width:480,height:300}),h('b',{},p.pt[0]),h('small',{},p.pt[1])));
function draw(){const r=find(C,inp.value);if(inp.value.trim()&&r&&r.length)return list.replaceChildren(h('section',{},h('h3',{},r.length===1?'1 projeto':`${r.length} projetos`),h('ul',{class:'mini'},r.map(x=>tile(x.p)))));
  list.replaceChildren(...(inp.value.trim()&&r?[h('p',{},'Nenhum projeto com essas palavras. Veja todos abaixo.')]:[]),...C.areas.map((a,i)=>h('section',{},h('h3',{},a.pt),h('ul',{class:'mini'},C.items.filter(p=>p.a===i).map(p=>tile(p))))));}
export async function start(slug,more){here=slug;C=await catalog('../../');const me=C.items.find(p=>p.s===slug);
  if(me)more.append(h('h2',{},'Projetos ligados a este'),h('ul',{class:'mini'},me.near.map(e=>tile(e.q,true))));
  inp=h('input',{type:'text',placeholder:'Qual problema você quer resolver?','aria-label':'Buscar projeto',oninput:draw});list=h('div',{class:'ml'});
  D=h('dialog',{class:'menu','aria-label':'Todos os projetos',onclick:e=>{if(e.target===D)D.close();}},h('div',{class:'mt'},inp,h('button',{class:'btn alt',type:'button',onclick:()=>D.close()},'Fechar')),list);document.body.append(D);
  inp.onkeydown=e=>{if(e.key==='Enter'){const a=list.querySelector('a');if(a&&inp.value.trim())a.click();}};
  addEventListener('keydown',e=>{if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))){e.preventDefault();open();}});}
export function open(){if(!D||D.open)return;inp.value='';draw();D.showModal();inp.focus();}
