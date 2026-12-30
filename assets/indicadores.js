// Explicação de cada indicador: nome | o que é | para que serve | como se calcula | como ler. "*" vale para todos os projetos.
const TX=`# *
Ganho por ano|O que o projeto traz de volta em um ano.|Comparar com o custo antes de aprovar a verba.|Sai das premissas desta página. Mude os controles e ele muda junto.|É uma estimativa de exemplo. Coloque os números da sua empresa.
Custo por ano|Quanto custa manter o projeto rodando.|Evitar a surpresa depois do piloto.|Soma pessoas, nuvem e serviços das premissas. O valor para começar aparece logo abaixo.|Compare com o ganho: a diferença é o que sobra por ano.
Resultado no 1º ano|O que sobra depois de pagar tudo no primeiro ano.|Dizer se o projeto se paga logo.|Ganho, menos o custo do ano, menos o valor para começar.|Negativo no primeiro ano não condena: veja em quanto tempo o investimento volta.
Investimento volta em|Tempo até recuperar o valor gasto para começar.|Comparar projetos com tamanhos diferentes.|Valor para começar, dividido pelo que sobra por mês.|Até 12 meses é rápido. Acima de 24, vale rever as premissas.
Chance de lucro no 1º ano|Em quantos cenários o primeiro ano termina no azul.|Mostrar o risco, e não só o valor médio.|A página sorteia as premissas 3.000 vezes, para mais e para menos.|Acima de 80%, a decisão resiste a erros nas premissas. Perto de 50%, é cara ou coroa.
Premissas|Os números que alimentam a conta desta página.|Separa o que é fato do que é suposição.|São exemplos. Cada controle entra direto no resultado ao lado.|Troque pelos números da sua empresa e veja se a decisão muda.
Resultado em um ano|O que o projeto ganha, o que custa e o que sobra.|Resume a decisão em uma tela.|Ganho anual, menos o custo anual, menos o valor para começar.|Olhe também a chance de lucro, que mostra o risco.
Caixa acumulado|O dinheiro do projeto mês a mês, desde o começo.|Mostra quando o investimento volta.|Começa negativo, pelo valor inicial, e soma o que sobra a cada mês.|Onde a linha cruza o zero, o projeto se pagou.
O que mais muda o resultado|O efeito de cada premissa sobre o resultado.|Mostra o que medir com mais cuidado.|Varia uma premissa por vez, 20% para mais e para menos.|A barra maior é a premissa que mais importa.
Arquitetura|As peças do projeto rodando em uma empresa.|Ajuda a planejar equipe e ferramentas.|É um desenho proposto. Nesta página, tudo roda no navegador.|Siga as setas e clique em uma etapa para ver detalhes.
Etapa|Os detalhes da etapa escolhida no desenho.|Explica o papel de cada peça.|Texto escrito para este projeto.|Clique em outra etapa para comparar.
O que vigiar|Os sinais que avisam quando algo sai do normal.|Evita descobrir o problema pelo cliente.|Lista proposta, com limites iniciais.|Ajuste os limites depois de algumas semanas de uso.
Escolhas de projeto|As decisões técnicas e o motivo de cada uma.|Mostra o que foi trocado pelo quê.|Escritas para este projeto.|Toda escolha tem um custo. Ele também está descrito.
# ab-test-bayesiano
Chance de B ser melhor|Probabilidade de a versão B converter mais que a A.|Decidir sem depender do valor-p.|São sorteados 20 mil pares de taxas possíveis, e conta-se em quantos B vence.|Acima de 95%, a troca é segura para a maioria dos casos.
Ganho mais provável|Quanto B melhora a conversão em relação a A.|Saber se a melhora compensa o trabalho.|É o valor do meio entre os 20 mil sorteios.|É relativo: +10% leva uma taxa de 4,0% para 4,4%.
Perda esperada com B|Quanto se perde, em média, se B for escolhida e for pior.|Medir o custo de errar.|Média das perdas nos sorteios em que A vence.|Perto de zero, errar sai barato, e dá para encerrar o teste.
Conversões|Quantas pessoas converteram em cada versão.|Conferir se há dados suficientes.|Visitantes de cada versão vezes a taxa medida.|Com poucas dezenas, qualquer diferença pode ser sorte.
# agentic-rag-system
Acertos do agente|Perguntas que o agente resolveu como o gabarito pede.|Comparar com a busca simples.|24 perguntas rotuladas, rodadas de novo toda vez que a página abre.|Conta tanto achar o trecho certo quanto recusar o que não tem resposta.
Acertos da busca simples|O mesmo teste, sem o agente.|Servir de ponto de partida.|Responde sempre com o primeiro trecho encontrado.|A diferença para o agente é o que a conferência acrescenta.
Perguntas reescritas|Vezes em que o agente trocou as palavras e buscou de novo.|Mostrar o esforço extra do agente.|Conta as perguntas com nota abaixo do corte na primeira busca.|Muitas reescritas pedem mais sinônimos ou textos melhores.
Recusas corretas|Perguntas fora do assunto que o agente não tentou responder.|Evitar resposta inventada.|Perguntas sem resposta na base, comparadas com o que o agente fez.|Recusar é o certo quando não há fonte.
# ai-customer-churn-predictor
Clientes a contatar|Quantos clientes entram na campanha.|Definir o tamanho da ação.|Ordena por valor esperado e para no limite que você escolheu.|Mais contatos só valem enquanto cada um traz mais do que custa.
Retorno esperado|O que a campanha deve trazer, já sem o custo.|Escolher a melhor lista.|Risco vezes chance de reter vezes receita de 12 meses, menos o custo de cada contato.|É uma média esperada. O valor real varia em torno dela.
Custo da campanha|Quanto se gasta com os contatos.|Pedir a verba certa.|Número de clientes vezes o custo por contato.|Compare com o retorno esperado.
Área sob a curva ROC|O quanto o modelo separa quem sai de quem fica.|Comparar modelos sem escolher um corte.|Chance de um cliente que saiu ter risco maior que um que ficou, em contratos nunca vistos.|0,5 é sorte e 1,0 é perfeito. Perto de 0,8 já serve para priorizar.
# aml-graph-detection
Esquemas encontrados|Esquemas de lavagem que as regras acharam.|Medir se algo escapou.|Compara os alertas com os 5 esquemas escondidos na simulação.|Na vida real não há gabarito, por isso o teste simulado importa.
Alertas para investigar|Casos que chegam ao analista.|Dimensionar a equipe.|Soma os círculos e as divisões de depósitos encontrados.|Muitos alertas cansam a equipe. Poucos podem esconder casos.
Alertas sem esquema|Alarmes falsos.|Medir o tempo perdido.|Alertas que não batem com nenhum esquema escondido.|Zero é ótimo, desde que nenhum esquema tenha escapado.
Valor sob suspeita|Dinheiro que passou pelos caminhos com alerta.|Priorizar pela relevância.|Soma os valores dos alertas abertos.|Valor alto em poucos dias merece vir primeiro.
# causal-ml-platform
Conta simples|Diferença de compra entre quem recebeu e quem não recebeu o cupom.|Mostrar o erro mais comum.|Média de um grupo menos a média do outro, sem correção.|Engana, porque clientes fiéis recebem mais cupons.
Estimativa corrigida|O efeito do cupom depois de equilibrar os grupos.|Saber o que a campanha causou de verdade.|Método duplamente robusto: pesa pela chance de receber o cupom e usa um modelo de compra.|A faixa ao lado é o intervalo de 95%, com 120 reamostragens.
Efeito verdadeiro|O efeito real, conhecido porque os dados são simulados.|Conferir se o método acerta.|Diferença entre comprar com e sem cupom para o mesmo cliente.|Em dados reais, este número não existe. Por isso o teste é feito aqui.
Exagero da conta simples|Quanto a conta simples passa do efeito real.|Mostrar o tamanho do engano.|Conta simples dividida pelo efeito verdadeiro, menos 1.|100% quer dizer o dobro do efeito real.
# computer-vision-quality-control
Defeitos encontrados|Parte dos defeitos reais que o detector achou.|Saber o que chega ao cliente.|Achados divididos pelos defeitos existentes em 80 peças novas.|O que falta para 100% é defeito que passou.
Alarmes corretos|Parte dos alarmes que era defeito de verdade.|Evitar descartar peça boa.|Alarmes certos divididos por todos os alarmes.|O que falta para 100% é alarme falso.
Tipo certo|Defeitos com o tipo identificado corretamente.|Mandar a peça ao reparo certo.|Só entre os defeitos encontrados.|Compare com a tabela de tipos para ver o que se confunde.
Peças de teste|Peças que o detector nunca tinha visto.|Dar confiança à medida.|Imagens geradas, com a posição de cada defeito conhecida.|Mais peças, medida mais firme.
# credit-score-explicavel
Área sob a curva ROC|O quanto o modelo separa quem atrasa de quem paga.|Comparar modelos sem escolher um corte.|Chance de um pedido que atrasou ter risco maior que um que pagou, em pedidos nunca vistos.|0,5 é sorte e 1,0 é perfeito. Em crédito, 0,7 a 0,8 é comum.
Pedidos aprovados|Parte dos pedidos que passa no corte de risco.|Equilibrar venda e risco.|Pedidos com risco abaixo do corte, divididos pelo total.|Subir a aprovação costuma subir o atraso. Veja os dois juntos.
Atraso entre aprovados|Parte dos aprovados que atrasou.|Medir o custo da política.|Atrasos divididos pelos aprovados, no teste.|Compare com o atraso sem filtro, logo abaixo.
Razão entre regiões|Compara a aprovação entre as regiões.|Ver se algum grupo é tratado de forma diferente.|Menor taxa de aprovação dividida pela maior. A região não entra no modelo.|1,0 é igualdade. Abaixo de 0,8, investigue.
# graphrag-enterprise
Entidades|Pessoas, times, sistemas e fornecedores encontrados.|Dar os nós do mapa.|Extraídas das frases por padrões de texto.|Nome escrito de dois jeitos vira duas entidades. Vale revisar.
Relações extraídas|Ligações entre as entidades.|Permitir perguntas que passam por vários documentos.|Uma relação por frase reconhecida.|Se for menor que o número de frases, algo não foi lido.
Frases por resposta|Quantas frases diferentes provam uma resposta.|Mostrar por que a busca comum falha.|Média de frases necessárias por pergunta de teste.|Quanto maior, mais o grafo ajuda.
Provas achadas por texto|O que a busca por palavras encontra das provas.|Comparar com o grafo.|Provas entre as 5 frases mais próximas, divididas pelas necessárias.|Valor baixo quer dizer resposta incompleta sem o grafo.
# langgraph-multi-agent-supervisor
Passo|Onde a execução está agora.|Acompanhar o fluxo sem adivinhar.|Posição no registro real da execução.|Use os botões para avançar ou voltar.
Checkpoints gravados|Fotos do estado salvas a cada passo.|Voltar no tempo ou retomar depois de uma queda.|Contados na execução gravada do LangGraph.|Sem eles, uma falha obriga a começar do zero.
Decisões humanas|Pausas que esperam uma pessoa.|Segurar ações de risco, como reembolso.|Conta os passos em que o fluxo parou para aprovação.|Poucas e bem escolhidas. Pausa demais vira fila.
Novas tentativas|Passos refeitos depois de um erro ou de uma revisão.|Mostrar que o fluxo se recupera.|Soma as falhas repetidas e os textos devolvidos.|Se crescer, olhe a ferramenta que falha.
# llm-document-intelligence
Documentos|Modelos de fatura disponíveis no teste.|Cobrir casos bons e com defeito.|Três dos quatro têm um defeito de propósito.|Troque no seletor para ver cada um.
Campos certos sem ruído|Leitura correta em um documento limpo.|Dar o teto do método.|Campos iguais ao gabarito, divididos pelo total.|Abaixo de 100%, o problema é a regra, e não a imagem.
Campos certos com 4% de ruído|Leitura correta com 4 letras trocadas em cada 100.|Simular uma digitalização ruim.|160 leituras com erros sorteados.|A queda mostra quanto a qualidade da imagem pesa.
Enviados à revisão|Documentos que vão para uma pessoa.|Impedir que erro vire pagamento.|Soma, CNPJ ou datas que não conferem.|Aqui é alto porque os defeitos são de propósito.
# llm-observability-platform
Requisições|Chamadas ao sistema no período.|Dar a escala do problema.|Soma de 576 janelas de 5 minutos simuladas.|Queda brusca também é sinal de falha.
Sucesso|Parte das chamadas sem erro.|Comparar com a meta combinada.|1 menos erros divididos pelas chamadas.|Abaixo da meta, a margem de erro está sendo gasta.
Margem de erro do mês usada|Quanto do erro permitido no mês já foi gasto.|Decidir entre lançar novidade e estabilizar.|Erros do período divididos pelos erros permitidos em 30 dias.|Dois dias são 7% do mês. Acima disso, o ritmo é insustentável.
Custo total|Gasto com o modelo no período.|Achar desperdício cedo.|Texto enviado e recebido vezes o preço de cada um.|Custo que sobe sem mais chamadas indica texto longo demais.
# llm-router-gateway
Respostas certas|Parte dos pedidos bem respondidos.|Garantir a qualidade ao economizar.|3.000 pedidos simulados, com dificuldade conhecida.|Deve ficar acima da meta que você escolheu.
Custo por mil pedidos|Gasto médio para mil respostas.|Comparar estratégias na mesma escala.|Soma do custo dos modelos usados, dividida pelos pedidos.|Suba a meta de acerto e veja o custo subir junto.
Economia contra o maior|Quanto se deixa de gastar.|Justificar o roteador.|Compara com mandar tudo para o modelo mais caro.|Só vale se os acertos continuarem acima da meta.
Pedidos no modelo pequeno|Parte dos pedidos resolvida pelo modelo mais barato.|Mostrar de onde vem a economia.|Pedidos enviados ao modelo A, divididos pelo total.|Meta mais alta diminui essa parte.
# llm-security-red-teaming
Área sob a curva ROC|O quanto o filtro separa ataque de mensagem normal.|Comparar filtros sem escolher um corte.|Chance de um ataque ter nota maior que uma mensagem normal, em 40 mensagens de teste.|0,5 é sorte e 1,0 é perfeito.
Ataques barrados|Ataques que o filtro impediu.|Medir a proteção.|Ataques com nota acima do corte, em 20.|Um ataque que passa pode bastar. Use outras camadas também.
Clientes bloqueados|Pessoas comuns barradas por engano.|Medir o incômodo.|Mensagens normais com nota acima do corte, em 20.|Subir o corte diminui o incômodo, mas deixa passar mais ataques.
Mensagens de treino|Exemplos usados para ensinar o filtro.|Dar noção do tamanho do teste.|Escritas à mão e separadas das mensagens de teste.|É pouco. Em produção, some os ataques que aparecerem.
# manutencao-preditiva-frota
Parar nesta semana|Caminhões com falha prevista para menos de 12 dias.|Montar a agenda da oficina.|A tendência do índice de saúde estima os dias até o nível de falha.|São os primeiros da fila.
Agendar neste mês|Caminhões com 12 a 30 dias restantes.|Pedir peças com antecedência.|Mesma estimativa, com prazo maior.|Dá tempo de escolher o melhor dia.
Economia contra o calendário|Quanto custa a menos do que parar em datas fixas.|Justificar a mudança de política.|300 ciclos de vida simulados com cada política.|Vem de trocar menos peça boa e de quebrar menos.
Quebras com a preditiva|Falhas que ainda acontecem.|Mostrar o risco que sobra.|Ciclos em que a falha veio antes da parada, em 300.|Zero quebras sairia caro: exigiria parar cedo demais.
# mcp-server-inspector
Mensagens na sessão|Tudo o que cliente e servidor trocaram.|Entender o protocolo por dentro.|Contadas em uma sessão real gravada.|Clique em cada uma para ver o conteúdo.
Chamadas de ferramenta|Vezes em que uma ferramenta foi usada.|Ver o que a IA pediu.|Mensagens do tipo tools/call.|Cada uma deve ter um motivo claro.
Erros tratados|Pedidos inválidos que receberam resposta clara.|Garantir que o servidor não cai.|Respostas de erro na sessão gravada.|Erro bem explicado ajuda a IA a corrigir o pedido.
Tempo mediano|Metade das respostas foi mais rápida que isto.|Saber se a ferramenta atrasa a conversa.|Mediana dos tempos medidos, sem contar a abertura.|A abertura demora mais, porque o servidor precisa ligar.
# media-mix-modeling
Erro no teste|Distância média entre previsão e venda real.|Dizer se dá para confiar no modelo.|Erro percentual médio em 26 semanas que ele não viu.|Abaixo de 5% é ótimo. Aqui os dados são simulados, então é mais fácil.
Vendas vindas de mídia|Parte das vendas atribuída aos anúncios.|Separar o que já viria sozinho.|Contribuição dos canais dividida pelas vendas estimadas.|O resto é base: marca, época do ano e hábito.
Melhor retorno|O canal que mais devolve por real investido.|Orientar a próxima verba.|Venda atribuída ao canal dividida pelo gasto.|Retorno alto em canal pequeno pode saturar logo.
Ganho com a nova divisão|Venda a mais com a mesma verba.|Decidir se vale mudar.|Leva a verba, aos poucos, para o canal com maior retorno na próxima fatia.|É uma estimativa. Confirme com um teste em uma região.
# mlops-platform-gcp
Maior PSI agora|A maior mudança entre os dados de hoje e os do treino.|Avisar antes de o modelo errar.|O PSI compara a distribuição de cada variável com a do treino.|Até 0,1 é normal. Acima de 0,2, a mudança é grande.
Desempenho agora|Área sob a curva ROC das últimas semanas.|Ver se o modelo ainda acerta.|Média das três últimas semanas com resultado conhecido.|Compare com o teste inicial, logo abaixo.
Alerta de dados|Semana em que a mudança passou do limite.|Medir a antecedência do aviso.|Primeira semana com PSI acima do limite.|O alerta vem antes da queda, porque o resultado real demora 4 semanas.
Novo modelo|Decisão sobre o substituto.|Evitar trocar por algo pior.|Recebe parte do tráfego e precisa passar em todos os critérios.|“Retido” não é falha: é a trava funcionando.
# neural-search-engine
Vizinhos do mesmo tema|Qualidade da busca por significado.|Escolher quantas dimensões usar.|Esconde cada artigo e vê se os 5 mais próximos são do mesmo tema.|Ao acaso seria bem menos. Compare com a busca por palavras.
Com palavras exatas|O mesmo teste com a busca por palavras.|Servir de referência.|BM25, com os mesmos 36 artigos.|Se empata, as duas juntas costumam ganhar.
Dimensões usadas|Tamanho do vetor de cada texto.|Resumir muitas palavras em poucos números.|SVD truncada sobre os vetores TF-IDF.|Pouco demais mistura assuntos. Demais guarda ruído.
Artigos no mapa|Textos que podem ser encontrados.|Dar a escala do teste.|Central de ajuda fictícia.|Com mais textos, a busca por significado rende mais.
# nlp-portuguese-enterprise
Acerto no teste|Mensagens enviadas ao assunto certo.|Decidir se dá para automatizar.|48 mensagens que o modelo nunca viu.|Mande as de baixa certeza para uma pessoa, e o erro cai.
Assuntos|Destinos possíveis para cada mensagem.|Definir as filas da equipe.|Escolhidos na rotulagem.|Assuntos parecidos se confundem mais.
Tempo de treino|Quanto o modelo levou para aprender.|Mostrar que dá para refazer sempre.|Medido agora, neste aparelho.|Muda conforme o seu computador ou celular.
Termos aprendidos|Palavras e pedaços de palavra que o modelo conhece.|Lidar com erro de digitação.|Palavras e trechos de 4 letras das mensagens de treino.|Termo novo não conta até o próximo treino.
# otimizacao-last-mile
Distância economizada|Quanto o caminho diminuiu.|Medir o ganho da otimização.|Compara as rotas novas com a regra de ir sempre ao ponto mais próximo.|Menos quilômetros são menos combustível e mais entregas no prazo.
Entregas|Paradas do dia.|Dar o tamanho do problema.|Pontos no mapa, sem contar o centro.|Clique no mapa para criar outra.
Veículos|Quantos veículos saem.|Planejar a frota.|Depende da capacidade de cada um.|Um veículo a menos economiza mais do que alguns quilômetros.
Economia por mês|O ganho em dinheiro.|Levar a conta para a decisão.|Quilômetros a menos vezes o custo por quilômetro vezes 22 dias úteis.|Mude o custo por quilômetro para o da sua empresa.
# previsao-demanda-estoque
Próximas 8 semanas|Venda prevista para o produto escolhido.|Planejar a compra.|Soma da previsão do método com menor erro.|Olhe também a faixa: ela mostra o que pode variar.
Erro no passado|Quanto o melhor método errou quando foi testado.|Dizer o quanto confiar.|Erro percentual em 12 datas do passado, sem ver o futuro.|Até 15% é bom para a maioria dos produtos.
Ponto de pedido|Nível de estoque em que é hora de comprar.|Não faltar nem sobrar.|Venda prevista durante a entrega, mais o estoque de segurança.|Chegou a este número, faça o pedido.
Vendas perdidas evitadas|Unidades que deixariam de ser vendidas por falta.|Mostrar o valor do estoque de segurança.|60 semanas simuladas, com e sem ele.|Zero quer dizer que não faltaria produto nem sem a segurança neste cenário.
# rag-evaluation-framework
Melhor resultado|Perguntas respondidas com o dado certo.|Escolher a configuração.|Perguntas em que o trecho trouxe o dado que a resposta precisa.|Diferenças pequenas podem ser empate. Veja o intervalo.
Configurações testadas|Combinações de corte e busca.|Decidir com medida, e não por palpite.|5 tamanhos de trecho vezes 3 tipos de busca.|Todas responderam às mesmas perguntas.
Perguntas rotuladas|Perguntas com a resposta certa conhecida.|Permitir a comparação.|Marcadas com a seção correta e o dado esperado.|Com poucas dezenas, só diferenças grandes são confiáveis.
Texto enviado|Letras que vão ao modelo em cada pergunta.|Controlar custo e demora.|Média da melhor configuração.|Menos texto com o mesmo acerto é sempre melhor.
# recomendacao-produtos
Acerto com 5 sugestões|Vezes em que o livro certo aparece entre as 5.|Medir se a sugestão serve.|Esconde um livro de cada leitor e verifica se ele volta.|Compare com os mais lidos: a diferença é o ganho do modelo.
Mais lidos|O mesmo teste, sugerindo os campeões de leitura.|Servir de referência simples.|Mesmos leitores e mesma medida.|Se o modelo não ganha disto, não vale usar.
Leituras usadas|Pares de leitor e livro usados no treino.|Dar o tamanho da base.|Soma dos livros de cada leitor, simulados.|Leitor com poucos livros recebe sugestões piores.
Números por livro|Tamanho do vetor que descreve cada livro.|Comparar livros por semelhança.|Fatoração de matrizes, calculada no seu navegador.|Cada número é um gosto que o modelo descobriu sozinho.
# rede-neural-digitos
Acerto no teste|Dígitos lidos corretamente.|Dizer se a rede aprendeu de verdade.|540 imagens que ela não viu no treino.|O que falta para 100% está em “Os erros do teste”.
Dígitos de treino|Imagens usadas para ensinar.|Dar o tamanho do aprendizado.|Conjunto público de dígitos escritos à mão.|São separadas das imagens do teste.
Pesos da rede|Números ajustados durante o treino.|Mostrar o tamanho do modelo.|Ligações entre as camadas, mais um ajuste por neurônio.|É minúscula. Modelos de linguagem têm bilhões.
Erros|Imagens que a rede leu errado.|Descobrir onde melhorar.|Diferença entre o dígito real e o previsto.|Clique em um erro para ver a decisão.
# retrieval-augmented-sql
Vendas na base|Linhas que as perguntas consultam.|Dar o tamanho do teste.|Base simulada, criada no navegador.|Recortes com menos de 30 vendas são pouco confiáveis.
Perguntas de teste corretas|Perguntas que viraram a consulta certa.|Confiar na resposta.|Compara o plano gerado com o plano esperado.|São perguntas conhecidas. Frases novas podem falhar.
Métricas definidas|Contas com um único significado combinado.|Evitar que cada área calcule de um jeito.|Escritas uma vez, usadas em todas as perguntas.|Pergunta fora delas é recusada, e não inventada.
Receita total|Soma de todas as vendas da base.|Conferir se os recortes fecham.|Quantidade vezes preço de cada venda simulada.|A soma das categorias deve dar este valor.
# saude-deteccao-doencas-imagem
Exames reais|Exames públicos e anônimos.|Mostrar que não são dados inventados.|Conjunto Breast Cancer Wisconsin.|É um estudo. Não substitui um médico.
Área sob a curva ROC|O quanto o modelo separa tumor maligno de benigno.|Comparar modelos sem escolher um corte.|Chance de um maligno ter risco maior que um benigno, em validação cruzada de 10 partes.|0,5 é sorte e 1,0 é perfeito.
Tumores encontrados|Malignos que o modelo apontou.|Medir o erro mais grave: deixar passar.|Malignos acima do corte, divididos por todos os malignos.|Em saúde, este número vem antes dos outros.
Benignos poupados|Benignos que não receberam alarme.|Evitar susto e exame à toa.|Benignos abaixo do corte, divididos por todos os benignos.|Baixar o corte acha mais tumores, mas assusta mais gente.
# segmentacao-rfm
Clientes|Pessoas agrupadas.|Dar o tamanho da base.|Simulados com recência, compras e valor.|Passe pelos pontos para ver cada um.
Grupos|Em quantas partes a base foi dividida.|Criar uma ação para cada parte.|Você escolhe. A silhueta ajuda a decidir.|Grupos demais viram ações que ninguém executa.
Silhueta|O quanto os grupos estão separados.|Escolher o número de grupos.|Compara a distância ao próprio grupo com a distância ao vizinho.|Perto de 1, bem separados. Perto de 0, misturados.
Passos até parar|Voltas até os grupos ficarem estáveis.|Mostrar que o método terminou.|O k-means move os centros até nada mudar.|Muitas voltas indicam grupos pouco claros.
# sre-cluster-ao-vivo
Disponibilidade, 5 minutos|Parte das requisições boas nos últimos 5 minutos.|Ver o que o cliente sente agora.|1 menos a parte das requisições ruins no período.|Abaixo da meta, a margem de erro está sendo gasta.
Latência p99|O tempo das requisições mais lentas.|A média esconde quem sofre. O p99 mostra.|99 em cada 100 respondem mais rápido do que isto.|Longe da mediana, há fila em algum serviço.
Pods prontos|Pods que já recebem tráfego.|Saber se há capacidade.|Pods com a sonda de prontidão aprovada, contra os desejados.|Diferença por poucos segundos é normal em uma publicação.
Margem de erro do mês gasta|Quanto do erro permitido no mês já se foi.|Decidir entre lançar e estabilizar.|Requisições ruins divididas pelo total permitido no mês.|Perto de 100%, pare de lançar novidades.
# sre-falha-em-cascata
Respostas boas agora|Requisições sem erro e em até 1 segundo.|Ver a falha pelo lado do cliente.|Média dos últimos segundos da simulação.|Resposta certa que demora demais também conta como ruim.
1% mais lentos|O tempo que só 1 em cada 100 ultrapassa.|Perceber a fila antes da queda.|Percentil 99 dos últimos segundos.|Quando passa de 1 segundo, a pessoa clica de novo.
Serviços sem trabalhador livre|Serviços totalmente ocupados.|Achar onde a fila começa.|Conta os serviços com todos os trabalhadores em uso.|Um basta para travar os que dependem dele.
Cliques repetidos|Parte do tráfego que é gente tentando de novo.|Mostrar como a falha se alimenta.|Requisições repetidas divididas pelo total.|Se cresce, a loja recebe mais carga justo quando está pior.
# varejo-precificacao-dinamica
Melhor preço|O preço que rende mais por cliente.|Conferir se o algoritmo chega lá.|Margem vezes chance de compra, conhecidas na simulação.|O algoritmo não sabe este valor. Ele precisa descobrir.
Margem por cliente|Quanto sobra, em média, por visitante.|Comparar preços de forma justa.|Preço menos custo, vezes a chance de compra.|Preço alto com pouca venda pode render menos.
Margem perdida aprendendo|O custo de testar preços ruins.|Saber quanto custa descobrir.|Diferença para quem usasse o melhor preço desde o início, em 60 simulações.|Quanto menor, mais rápido ele aprendeu.
Economia contra duas fases|Margem a mais do que no método comum.|Justificar o algoritmo.|O outro método testa todos por igual em 20% dos clientes e depois fixa o melhor.|É a diferença média de 60 simulações.
# vector-database-benchmark
Vetores|Itens guardados no índice.|Dar a escala do teste.|Criados no seu navegador.|Com milhões, a diferença entre os métodos cresce muito.
Recall do IVF|Vizinhos certos que o índice por células achou.|Medir a qualidade da busca rápida.|Compara com os 10 vizinhos exatos, em 100 buscas.|Visite mais células para subir o recall, com mais comparações.
Recall do grafo|Vizinhos certos que o índice em grafo achou.|Comparar com o IVF.|Mesmas 100 buscas e mesmos 10 vizinhos.|Costuma precisar de menos comparações para um recall parecido.
Comparações evitadas|Contas que o índice deixou de fazer.|Traduzir em velocidade e custo.|1 menos as comparações feitas divididas pelo total de vetores.|95% quer dizer olhar 1 item em cada 20.`;
export const indicadores=slug=>{const o={};let on=false;for(const l of TX.split('\n')){if(l.startsWith('# ')){const s=l.slice(2);on=s==='*'||s===slug;continue;}if(on){const[k,a,p,c,r]=l.split('|');o[k]={o:a,p,c,l:r};}}return o;};
