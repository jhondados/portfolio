// Explicação de cada gráfico e número: título|o que é|para que serve|como se calcula|como ler
export const textos=Object.fromEntries(`Pergunte|O campo para falar com a central de ajuda.|Testa o agente com as suas palavras.|Cada pergunta passa pela busca, pelo corte e, se preciso, pela reescrita.|As palavras marcadas no trecho são as que pesaram na escolha.
Raciocínio do agente|O diário das decisões.|Mostra por que ele respondeu ou recusou.|Cada passo escreve uma linha, com a nota e o corte.|Azul seguiu em frente. Laranja não bastou.
Notas dos trechos|Os seis artigos mais próximos da pergunta.|Mostra se havia dúvida na escolha.|Nota BM25: soma o peso das palavras em comum. Palavra rara vale mais.|Quando a primeira barra se destaca, a evidência é boa.
Teste com 24 perguntas|O primeiro teste do projeto, escrito junto com o agente.|Confere se uma mudança quebrou algo.|Cada pergunta tem o artigo certo anotado.|É um teste otimista. Compare com as 215 perguntas novas em Explorar os dados.
Resultado em cada corte|Certas, erradas e recusas em cada valor de corte.|Mostra o que se ganha e o que se perde.|As 24 perguntas rodam de novo em 37 valores.|Procure onde o vermelho já caiu e o amarelo ainda não subiu.
Quanto custa cada erro?|O custo somado dos erros, com pesos seus.|Transforma a escolha do corte em decisão de negócio.|Erradas × peso + recusas × peso.|O ponto mais baixo é o melhor corte para os seus pesos.
Desligar uma parte por vez|O acerto quando se tira uma peça do agente.|Mostra quanto cada peça vale.|Roda o mesmo teste sem a reescrita, sem o corte e sem as duas.|A queda da barra é o valor da peça.
Se a lista de sinônimos fosse menor|O acerto com parte da lista apagada.|Mede a dependência da lista.|40 sorteios em cada ponto. A faixa vai do pior ao melhor.|Linha que cai rápido mostra uma peça frágil.
Perguntas em que o agente ainda erra|Os erros que sobraram no primeiro teste.|Aponta a próxima melhoria.|Compara a resposta com a anotação.|Clique para abrir a pergunta no Painel.
Resultado de cada modo|Os cinco finais possíveis, em três modos de busca.|Mostra o que o agente acrescenta.|As mesmas 215 perguntas passam pelos três modos.|Verde e azul são bons. Vermelho é invenção, o pior dos erros.
Como as perguntas terminaram|Os testes do recorte, por final.|Separa erro de cautela.|Compara o artigo trazido com o artigo certo.|Roxo e vermelho são respostas ruins. Amarelo é excesso de cuidado.
Acerto por jeito de perguntar|O resultado em cinco formas de escrever a mesma dúvida.|Mostra onde a busca por palavras para de funcionar.|Certas mais recusas corretas ÷ perguntas.|Linha clara é um jeito de falar que o sistema não entende.
Dá para confiar na resposta?|De tudo o que foi respondido, quanto estava certo.|É o número que decide se o cliente pode ver.|Certas ÷ respostas dadas. Recusas não entram.|Os limites de 60% e 85% são uma sugestão. Ajuste ao risco do assunto.
A nota separa o que sabemos do que não sabemos?|As notas das perguntas que a base responde e das que ela não responde.|Mostra por que escolher o corte é difícil.|Melhor nota na primeira busca, em faixas de 1,7.|Quanto mais as cores se misturam, mais erros qualquer corte vai causar.
Nota alta é resposta certa?|O acerto em cada faixa de nota.|Diz se a nota serve como sinal de certeza.|Certas ÷ respostas dadas, em cada faixa.|Barras que sobem são um bom sinal.
Nota e distância para o segundo|Cada resposta, pela nota e pela folga.|Procura um segundo sinal de certeza.|Folga é a nota do primeiro artigo menos a do segundo.|No alto e à direita, as respostas mais seguras.
Troca entre assuntos|Para onde foram as perguntas de cada assunto.|Revela artigos parecidos demais.|Porcentagem de cada linha.|A diagonal é o assunto certo. Fora dela, confusão.
Acerto por assunto|O resultado em cada tema da central.|Mostra qual parte da base melhorar.|Certas mais recusas corretas ÷ perguntas do tema.|A menor barra é onde reescrever artigos.
Perguntas do recorte|A lista dos testes filtrados.|Permite ler os erros um a um.|As erradas aparecem primeiro.|Clique para ver o raciocínio completo no Painel.
Testes no recorte|Quantos testes passam pelos filtros.|Diz a base das conclusões.|Perguntas × modos.|Com menos de 30, trate como indício.
Resultado correto|Respostas certas e recusas corretas.|É a medida geral.|As duas somadas ÷ testes.|Recusar o que não se sabe também é acertar.
Confiança na resposta|Das respostas dadas, quantas estavam certas.|Mede o risco para quem lê.|Certas ÷ respondidas.|Sobe quando o corte sobe.
Respostas inventadas|Perguntas fora do assunto que receberam resposta.|Mede o pior tipo de erro.|Respondidas ÷ perguntas fora do assunto.|O ideal é zero.
Recusas sem precisar|Perguntas que a base responde e o agente recusou.|Mede o excesso de cuidado.|Recusadas ÷ perguntas dentro do assunto.|Vira trabalho para a equipe.
Buscas por pergunta|Quantas vezes o agente procurou.|Mede o esforço extra.|Total de buscas ÷ testes.|Uma basta nas fáceis. As difíceis usam até três.
Nota do meio|A melhor nota típica das perguntas.|Compara com o corte.|Mediana da melhor nota na primeira busca.|Se estiver perto do corte, muita pergunta fica no limite.
Jeito mais difícil|A forma de perguntar com menor acerto.|Mostra a prioridade de melhoria.|Compara os cinco jeitos no recorte.|Costuma ser quem usa outras palavras.
Suas premissas|O que você sabe sobre o seu atendimento.|Separa o medido do suposto.|Os controles entram direto nas contas. O corte busca o resultado medido.|Comece pelo volume e pela forma como as pessoas perguntam.
Custo do atendimento em 12 meses|O gasto acumulado, hoje e depois.|Leva a decisão para o prazo do orçamento.|600 futuros, com volume e custo dos erros sorteados.|A distância entre as linhas é a economia.
O melhor corte para o seu bolso|O custo anual para cada corte.|Escolhe o corte com base em dinheiro.|37 cortes, cada um com acertos e erros medidos.|O ponto marcado é o mais barato de cada modo.
Qual modo custa menos|O custo anual das quatro opções.|Compara sem depender de opinião.|A mesma conta, trocando só o modo.|Diferença pequena pede o modo mais simples.
E se as pessoas perguntarem de outro jeito?|O custo quando menos gente usa as palavras da base.|Testa a parte mais incerta da conta.|Muda o peso de cada jeito de perguntar.|Linha que sobe forte avisa que é preciso buscar por sentido.
De onde vem o custo|O gasto anual aberto em quatro partes.|Mostra onde vale a pena mexer.|Custo por pergunta × perguntas do ano.|Ataque a barra azul mais alta.
O melhor e o pior ano|A economia do futuro mais fraco ao mais forte.|Mostra o risco, e não só a média.|Ordena os 600 futuros e lê sete posições.|Se o ano fraco ainda é positivo, a decisão é segura.
Economia por ano|O que se deixa de gastar com a mudança.|Compara com o custo de fazer.|Custo de hoje menos o custo depois, no futuro do meio.|Depende das premissas. Use para comparar opções.
Perguntas respondidas|Parte das perguntas que recebe uma resposta.|Mede o alcance.|Respostas certas, erradas e inventadas ÷ total.|Sozinha, engana. Leia junto com a confiança.
Confiança prevista|Das respostas dadas, quantas estariam certas.|Mede o risco para o cliente.|Medida no teste, com o peso dos seus tipos de pergunta.|Abaixo de 85%, comece pela equipe interna.
Respostas ruins por mês|Quantas pessoas receberiam algo errado.|Traduz porcentagem em gente.|Taxa medida × perguntas por mês.|Compare com o que a equipe consegue corrigir.`.split('\n').map(l=>{const[t,o,p,c,x]=l.split('|');return[t,{o,p,c,l:x}];}));
