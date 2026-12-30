// Explicação de cada gráfico e número: título|o que é|para que serve|como se calcula|como ler
export const textos=Object.fromEntries(`Fluxo entre os agentes|O desenho do grafo, com cada agente e cada ligação possível.|Mostra quem trabalha agora e quem pode vir depois.|Reproduz uma execução real, gravada passo a passo.|O nó laranja é o passo atual. Os apagados ainda não trabalharam.
O que aconteceu|O diário da execução.|Conta o que cada agente fez.|Lê o que cada passo gravou no estado.|De cima para baixo, do mais antigo ao mais novo.
Estado compartilhado|A ficha que todos os agentes leem e completam.|Mostra o que o próximo agente sabe.|Soma as mudanças gravadas até o passo atual.|Compare antes e depois de cada passo. O campo “fatos” só cresce.
Passos por agente|Quantas vezes cada agente trabalhou.|Revela quem concentra o esforço.|Contagem dos passos até aqui.|Um supervisor muito maior que os outros indica muita coordenação.
Passos por agente em cada pedido|O trabalho de cada agente, pedido a pedido.|Compara pedidos simples e complexos.|Contagem dos passos nas execuções gravadas.|Leia por linha. Mais escuro é mais trabalho.
Trabalho ou coordenação?|Passos do supervisor contra passos de quem resolve.|Mede o preço de coordenar.|Separa os passos de cada execução em dois grupos.|A parte azul é o custo da organização.
E com um modelo de linguagem?|O tempo que cada pedido levaria com um LLM.|Prepara a conversa sobre espera.|Chamadas de cada agente × segundos que você escolher.|É projeção, e não medida. Acima de 20 segundos, avise o cliente do progresso.
Checkpoints da execução|As fotos do estado, uma por passo.|Permite voltar e retomar.|Gravadas pelo próprio LangGraph durante a execução.|Clique em uma linha para ver o que mudou ali.
O que mudou neste passo|A diferença entre duas fotos seguidas.|Facilita achar onde algo deu errado.|Compara campo a campo o estado antes e depois.|Verde entrou. Vermelho saiu.
Tamanho do estado|Quantas letras o próximo agente recebe.|Avisa quando a conversa está ficando cara.|Conta as letras do estado em cada foto.|Linha que só sobe pede um resumo dos fatos antigos.
Resultado de cada estrutura|Os quatro finais possíveis, em cada forma de organizar os agentes.|Ajuda a escolher a estrutura.|Cada estrutura recebe os mesmos 189 pedidos e as mesmas falhas sorteadas.|Verde alto é bom. Entre roxo e vermelho, prefira roxo: pedir ajuda é melhor do que errar.
Como os pedidos terminaram|As execuções divididas em quatro finais.|Separa erro de pedido de ajuda.|Cada resposta é comparada com o que o pedido precisava.|A fatia vermelha é a que mais importa reduzir.
Acerto por tipo de pedido|Quanto cada estrutura acerta em cada assunto.|Mostra onde automatizar primeiro.|Pedidos certos ÷ pedidos do tipo.|Leia por linha. Linhas claras são assuntos para melhorar.
Medidor de acerto|O acerto do recorte, em um só ponteiro.|Dá uma leitura rápida.|Certos ÷ total de execuções.|Verde sugere que o time está pronto para atender mais gente.
Quando as ferramentas falham|O acerto conforme sistemas deixam de responder.|Testa a resistência antes da vida real.|O sorteio das falhas é o mesmo para as três estruturas.|Linha plana é time resistente.
Insistir pode pagar duas vezes|Reembolsos registrados mais de uma vez.|Mostra o perigo de repetir uma ação sem proteção.|Reembolsos a mais ÷ pedidos com direito a reembolso, nas execuções com falha.|O ideal é zero. Uma chave única por reembolso resolve.
Esforço e acerto|Cada configuração, pelo que gasta e pelo que acerta.|Mostra se mais trabalho trouxe mais acerto.|Médias dos pedidos de cada configuração.|O melhor lugar é no alto e à esquerda.
O jeito de escrever pesa|O acerto conforme a pessoa escreve.|Mostra a força da compreensão do texto.|Três grupos de frases: diretas, com outras palavras e com erros.|A distância entre as barras é o ganho de entender melhor.
Texto que os agentes leem|O volume de texto repassado entre os agentes.|Antecipa a conta do modelo de linguagem.|Letras do estado em cada decisão ÷ 4, que é uma estimativa comum de tokens.|Menos é mais barato e mais rápido.
Pedidos que mais dão errado|Os textos com pior resultado.|Entrega a lista do que corrigir.|Acerto médio de cada texto em todas as execuções filtradas.|Procure o que eles têm em comum.
Execuções no recorte|Quantas execuções passam pelos filtros.|Diz a base das conclusões.|Contagem simples.|O experimento inteiro tem 7.938.
Resolvidos certo|Pedidos com tudo o que precisavam.|É a medida principal.|Certos ÷ execuções do recorte.|Olhe junto com as respostas erradas.
Passados para uma pessoa|Pedidos em que o time disse que não sabia.|Mede a prudência.|Repasses ÷ execuções.|Alto demais dá trabalho. Zero demais é suspeito.
Respostas erradas|Pedidos respondidos do jeito errado.|Mede o risco.|Erradas ÷ execuções.|É o número que o cliente sente.
Passos por pedido|Nós executados no grafo, em média.|Mede o tamanho do caminho.|Soma dos passos ÷ execuções.|Mais passos trazem mais controle e mais demora.
Chamadas de modelo por pedido|Decisões que usariam um modelo de linguagem.|Estima custo e espera.|Conta cada passo que lê, escolhe, escreve ou revisa.|Aqui as decisões são regras. Em produção, cada uma seria uma chamada paga.
Texto lido por pedido|O estado que passa por todas as decisões.|Estima o consumo de tokens.|Letras lidas ÷ 4.|Não inclui as instruções de cada agente.
Reembolsos em dobro|Vezes em que o dinheiro sairia duas vezes.|Aponta o defeito mais caro.|Registros do mesmo pedido além do primeiro.|Precisa ser zero antes de publicar.
Suas premissas|O que você sabe sobre o seu atendimento.|Separa o medido do suposto.|Os controles entram direto nas contas. As escolhas do alto buscam a configuração medida.|Comece pelo volume e pelo custo humano.
Custo do atendimento em 12 meses|O gasto acumulado, hoje e depois.|Leva a decisão para o prazo do orçamento.|600 futuros, com volume e custo dos erros sorteados.|A distância entre as linhas é a economia.
De onde vem o custo|O gasto anual aberto em seis partes.|Mostra onde vale a pena mexer.|Custo de cada parte por pedido × pedidos do ano.|Ataque a barra azul mais alta.
Qual estrutura custa menos|O custo anual das quatro opções.|Compara sem depender de opinião.|A mesma conta, trocando só a estrutura.|Diferença pequena pede outro critério, como facilidade de auditar.
E se as ferramentas falharem mais?|O custo quando os sistemas da empresa pioram.|Mostra o valor de aguentar falhas.|Usa as execuções com 0%, 10% e 30% de falha.|A linha mais plana é a mais segura.
O melhor e o pior ano|A economia do futuro mais fraco ao mais forte.|Mostra o risco, e não só a média.|Ordena os 600 futuros e lê sete posições.|Se o ano fraco ainda é positivo, a decisão é segura.
Economia por ano|O que se deixa de gastar com a mudança.|Compara com o custo de fazer.|Custo de hoje menos o custo depois, no futuro do meio.|Depende das premissas. Use para comparar opções.
Resolvidos sem repasse|Pedidos resolvidos certo, do começo ao fim.|Mostra o alívio da equipe.|Acerto medido, com o peso dos seus tipos de pedido.|Reembolsos altos ainda passam por aprovação.
Respostas erradas por mês|Quantas pessoas receberiam uma resposta errada.|Traduz porcentagem em gente.|Erro medido × pedidos por mês.|Pergunte se o time consegue corrigir essa quantidade.
Aprovações por mês|Quantas vezes o fluxo para e espera alguém.|Ajuda a dimensionar a equipe.|Pausas medidas × pedidos por mês.|Se for demais, reveja o limite de valor.`.split('\n').map(l=>{const[t,o,p,c,x]=l.split('|');return[t,{o,p,c,l:x}];}));
