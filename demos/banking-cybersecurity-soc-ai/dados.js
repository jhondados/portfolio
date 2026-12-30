// Lê o arquivo gerado pelo motor em Python e prepara os índices que todas as abas usam.
import {load,C,num,sum,esc} from '../../assets/lab.js';
export const D=await load('../../data/soc.json');
export const S=Object.fromEntries(D.sinais.map((s,i)=>[s,i])),NT=D.nomes,CT=[8,7,5,4,1,2,6,3].map(i=>C(i));
export const TIPO=['Funcionário','Administrador','Sistema','Fornecedor','Acesso pelo app'],SN=['Senhas erradas','MFA negado','País novo','Aparelho novo','Máquinas acessadas','Registros consultados','MB enviados para fora','Comandos de administrador','Pix, em R$ mil','Destinos novos de Pix','Chave do Pix fora do cofre','Programa raro','Arquivos alterados','Pedidos à API','Contas em sequência','Ordem suspeita ao assistente'];
export const TATICA={'Initial Access':'Entrada','Discovery':'Reconhecimento interno','Credential Access':'Roubo de credencial','Persistence':'Permanência','Impact':'Estrago','Execution':'Execução','Lateral Movement':'Movimento na rede','Defense Impairment':'Ataque às defesas','Collection':'Coleta','Exfiltration':'Saída de dados'};
export const TEC={T1199:'Relação de confiança',T1046:'Busca de serviços na rede','T1552.004':'Chaves privadas mal guardadas',T1098:'Alteração de contas',T1657:'Roubo de dinheiro',T1566:'E-mail falso',T1059:'Comandos e scripts',T1003:'Roubo de senhas do sistema',T1021:'Acesso remoto',T1685:'Defesas desligadas',T1486:'Dados cifrados para extorsão',T1190:'Falha em sistema exposto',T1213:'Coleta em bases internas',T1567:'Saída por serviço da web',T1078:'Conta legítima','T1110.004':'Senhas vazadas em massa',T1621:'Excesso de pedidos de MFA',T1530:'Dados na nuvem',T1699:'Ordem direta ao modelo',T1498:'Negação de serviço'};
export const linkT=t=>`https://attack.mitre.org/techniques/${t.replace('.','/')}/`;
// aviso: [identidade, hora, nota, camadas (1 modelo, 2 normal, 4 regra), incidente, ataque, exceção, agenda, sinais]
export const AV=D.avisos.map((a,i)=>({i,e:a[0],t:a[1],nota:a[2],cam:a[3],inc:a[4],at:a[5],ex:a[6],ag:a[7],s:a[8],dia:Math.floor(a[1]/24)+1,h:a[1]%24,tp:D.identidades[a[0]][1],uf:D.identidades[a[0]][2],quem:D.identidades[a[0]][0]}));
export const IN=D.incidentes.map((x,i)=>({i,pr:x[0],real:x[1],ok:x[2],tp:x[3],conf:x[4],mot:x[5],av:AV.filter(a=>a.inc===i)}));
const PC=Object.fromEntries(D.ataques.map((a,i)=>[a.c,i]));
export const AT=D.ataques.map((a,i)=>{const L=[...a.linhas].sort((p,q)=>p[0]-q[0]),ini=L[0][0],fim=L.at(-1)[0],p=L.find(l=>l[2]),u=a.etapas.length-1,est=L.filter(l=>l[1]===u)[0];return{...a,i,k:D.tipos.indexOf(a.tipo),L,ini,fim,visto:p?p[0]:null,antes:!!p&&p[1]<u,estrago:est?est[0]:fim,inc:IN.filter(x=>x.real===a.c).map(x=>x.i)};});
export const doInc=x=>x.real<0?null:AT[PC[x.real]];
export const quando=t=>`dia ${Math.floor(t/24)+1}, ${String(t%24).padStart(2,'0')}h`,CAM=[[4,'Regra'],[1,'Modelo treinado'],[2,'Modelo do normal']],camadas=c=>CAM.filter(([b])=>c&b).map(x=>baixa(x[1])).join(', ').replace(/, ([^,]*)$/,' e $1')||'nenhuma';
export const M=D.medidas,somaM=f=>sum(M.map(f)),horas=v=>v<1?'menos de 1 hora':num(v,v%1?1:0)+(v===1?' hora':' horas');
export const sinal=(j,v)=>j===2||j===3?SN[j]:`${SN[j]}: ${j===14?num(v*100)+'%':num(v,v<10&&v%1?1:0)}`,forte=a=>a.s.filter(([j,v])=>![0,4,5,6,8,9,12,13].includes(j)||v>30).map(([j,v])=>sinal(j,v)).slice(0,4).join('; ')||'sem sinal isolado forte';
export const baixa=s=>/^[A-ZÀ-Ú]{2}/.test(s)?s:s[0].toLowerCase()+s.slice(1);
export {esc};
