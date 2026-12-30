// Explicação de cada gráfico e número: título|o que é|para que serve|como se calcula|como ler
export const textos=Object.fromEntries(`Sessão|A lista de mensagens de uma sessão real.|Mostra a ordem da conversa entre cliente e servidor.|Gravada por um cliente que fala direto com o servidor.|Clique em uma etapa para abrir a mensagem.
Mensagem|O conteúdo exato que passou pelo canal.|Permite ver o protocolo por dentro.|É a gravação, sem edição.|Troque entre pedido e resposta. O “id” liga uma à outra.
Ferramentas que o modelo enxerga|Nome, descrição e tipos publicados pelo servidor.|É tudo o que o modelo sabe antes de escolher.|Vem da resposta a tools/list.|Se você não entenderia só com este texto, o modelo também não.
Tempo de cada chamada|Quanto cada pedido demorou.|Mostra se o servidor atrasa a conversa.|Do envio à chegada da resposta, sem contar a abertura.|Vermelho é erro tratado, e não lentidão.
Faça uma chamada|Um campo para escrever os argumentos.|Testa o contrato sem risco.|Compara o que você escreveu com o esquema gravado.|Apague um campo ou troque um tipo e veja a recusa.
Esquema da ferramenta|O contrato em JSON Schema.|Define o que é aceito.|O SDK cria a partir dos tipos do Python.|Procure o que falta: limites, exemplos e campos extras.
Bateria de chamadas erradas|Erros que modelos costumam cometer.|Mostra o que o contrato deixa passar.|Cada erro é gerado para as duas ferramentas e validado aqui.|Vermelho em um erro quer dizer que ele passou.
Contexto gasto só com ferramentas|A parte da memória do modelo ocupada pela lista.|Ajuda a decidir quantos servidores ligar.|Letras do contrato ÷ 4, vezes ferramentas e servidores.|Acima de 10%, separe por tarefa.
Tamanho das mensagens gravadas|Letras de cada pedido com a sua resposta.|Mostra onde está o peso.|Contagem na sessão gravada.|Laranja são as listas, que se repetem em toda conversa.
Revisão das ferramentas|Uma lista de conferência aplicada ao contrato.|Aponta a próxima melhoria.|Regras simples, conferidas por código.|Cada “Falta” é um erro que pode passar.
O que cada servidor fez com os erros|O destino das chamadas erradas em dois servidores.|Mostra o ganho de um contrato melhor.|588 chamadas erradas em cada servidor.|Azul é o ideal: recusou e explicou. Vermelho é o perigo.
Como as chamadas terminaram|Todas as chamadas do recorte, por final.|Dá a visão geral.|Cada resposta é classificada pelo texto que voltou.|A fatia vermelha são pedidos sem sentido que foram executados.
Erros barrados em cada situação|A proteção de cada servidor, erro por erro.|Mostra onde está o buraco.|Recusadas ÷ chamadas erradas daquele tipo.|Quadro claro é erro que passa.
Erros que passaram|A parte das chamadas erradas que foi executada.|Resume o risco em um ponteiro.|Executadas ÷ erradas.|Para ferramentas que alteram dados, só a faixa verde serve.
A mesma chamada, duas respostas|O texto que o modelo recebe de cada servidor.|Mostra a diferença entre recusar e ensinar.|Respostas gravadas no experimento.|Leia como se você fosse o modelo: dá para corrigir com isso?
Tempo de cada resposta|Como os tempos se distribuem.|Mostra se validar mais custa caro.|Conta as chamadas em faixas de meio milissegundo.|Barras à direita são as lentas.
Tamanho e tempo|Cada chamada, pelo peso e pela demora.|Procura relação entre as duas coisas.|Letras da resposta ÷ 4 na horizontal, tempo na vertical.|Os pontos amarelos ficam no alto: um erro não previsto demora mais, porque o servidor grava os detalhes no registro.
Muitas chamadas ao mesmo tempo|O tempo até a última resposta de um grupo.|Mostra se o servidor atende em paralelo.|Mediana de 3 rodadas, com espera de 50 ms em cada chamada.|Barras que dobram a cada passo indicam fila.
O peso da lista de ferramentas|Os tokens da resposta a tools/list.|Ajuda a limitar o número de ferramentas.|Letras da lista ÷ 4, em servidores de 4 a 204 ferramentas.|Cresce em linha reta: cada ferramenta tem o seu preço.
Resposta grande demais|O tamanho de uma lista devolvida ao modelo.|Alerta para respostas sem limite.|Letras ÷ 4, de 1 a 5.000 linhas.|Acima de alguns milhares de tokens, use páginas.
Resumo por situação|Uma linha para cada tipo de chamada.|Permite conferir os números.|Médias das chamadas filtradas.|Erros deveriam ter 0% de executadas.
Chamadas no recorte|Quantas chamadas passam pelos filtros.|Diz a base das conclusões.|Contagem simples.|O experimento inteiro tem 1.428.
Erros barrados|Chamadas erradas que o servidor recusou.|Mede a proteção do contrato.|Recusadas ÷ erradas.|O ideal é 100%.
Erros executados|Chamadas erradas que rodaram mesmo assim.|Mede o risco.|Contagem.|Cada uma é um resultado falso com cara de certo.
Recusas que ensinam|Recusas cuja mensagem ajuda a corrigir.|Mede a qualidade das mensagens.|Com pista ÷ todas as recusas. Pista é citar o campo ou os valores aceitos.|Quanto maior, menos tentativas às cegas.
Chamadas certas atendidas|Pedidos válidos que funcionaram.|Garante que o rigor não atrapalha.|Atendidas ÷ válidas.|Precisa ficar em 100%.
Tempo do meio|O tempo típico de uma chamada.|Mostra a velocidade do servidor.|Mediana, sem rede.|Em produção, some a rede e o sistema consultado.
As 5% mais lentas|O tempo que só 5 em cada 100 chamadas passam.|Mostra os piores casos.|Percentil 95.|Se crescer muito, há fila.
Tamanho da resposta|O peso médio do que volta ao modelo.|Estima o custo de cada chamada.|Letras ÷ 4.|Menor é melhor, desde que não falte informação.
Suas premissas|O que você sabe sobre o seu uso.|Separa o medido do suposto.|Os controles entram direto nas contas.|Comece pelo volume e pela taxa de erro dos seus registros.
Custo dos erros em 12 meses|O gasto acumulado com chamadas erradas e com a lista.|Leva a decisão para o prazo do orçamento.|600 futuros, com volume e erros sorteados.|A distância entre as linhas é a economia.
De onde vem o custo|O gasto anual aberto em quatro partes.|Mostra onde vale a pena mexer.|Custo por erro × erros do ano, mais os tokens da lista.|Ataque a barra azul mais alta.
Qual erro custa mais|O custo de cada tipo de chamada errada.|Diz o que corrigir primeiro.|Parte executada × prejuízo + desistências, com o peso de cada erro.|A barra vermelha é a prioridade.
Quantas ferramentas cabem?|A parte do contexto ocupada pela lista.|Ajuda a planejar o crescimento.|Tokens médios por ferramenta × quantidade.|Fique abaixo da linha de 10%.
Quantas chamadas por segundo?|O ritmo que cada jeito de escrever aguenta.|Mostra o limite do servidor.|64 chamadas ÷ tempo até a última resposta.|Compare com o seu pico, e não com a média.
O melhor e o pior ano|A economia do futuro mais fraco ao mais forte.|Mostra o risco, e não só a média.|Ordena os 600 futuros e lê cinco posições.|Se o ano fraco ainda é positivo, a decisão é segura.
Economia por ano|O que se deixa de gastar com a mudança.|Compara com o trabalho de fazer.|Custo de hoje menos o custo depois, no futuro do meio.|Depende das premissas. Use para comparar opções.
Erros executados por mês, hoje|Pedidos sem sentido que rodam hoje.|Traduz porcentagem em quantidade.|Chamadas erradas × parte executada no experimento.|Cada um é uma resposta falsa.
Erros executados por mês, depois|A mesma conta com o outro servidor.|Mostra o que a mudança resolve.|Igual à anterior.|O ideal é zero.
Lista de ferramentas|Tokens que o modelo recebe antes de começar.|Mostra o peso fixo de cada conversa.|Tokens por ferramenta × ferramentas.|Acima de 10% do contexto, divida por tarefa.`.split('\n').map(l=>{const[t,o,p,c,x]=l.split('|');return[t,{o,p,c,l:x}];}));
