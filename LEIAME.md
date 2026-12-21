# Painel - Dependência de Campo (v4.0.1 · React + Vite; texto abaixo é o da v3.15.3, veja mudancas-claude.md para a publicação)

Atividades com e sem chamada e a **Dependência de Campo** (atividades com chamada ÷ atividades) por **Dia** e **Mês**, por regional e cluster. É alimentado pelo `data.txt`, o TXT do SELECT `select_atividades_chamadas_dia_mes.sql`.

## Atualizar os dados
1. Rode o SELECT e exporte o resultado em TXT, com as colunas separadas por **tabulação** e o cabeçalho na 1ª linha.
2. No repositório, substitua o `data.txt` (mesma pasta do `index.html`).
3. Quem abrir o app recebe os dados novos. Se o arquivo tiver erro, o app **ignora o arquivo** e continua mostrando os últimos dados válidos, que ficam guardados no aparelho e também servem para abrir o app sem internet.

## Colunas usadas
- **Obrigatórias:** `PERIODO` (DATA ou MES), `DATA`, `QUANTIDADE_DIAS`, `REGIONAL`, `CLUSTER_`, `QTD_ATIVIDADES`, `QTD_ATIVIDADES_COM_CHAMADA`.
- **Usadas na conferência:** `CNL` e `AT_`.
- As demais colunas são aceitas e ficam para uso futuro (mapa etc.).
- Linha sem regional aparece como **"Não identificado"**.

## O que é conferido antes de aceitar o arquivo
- **Formato:** colunas obrigatórias, datas válidas, números inteiros e, no MES, a DATA no dia 1.
- **Contagens:** com chamada ≤ atividades. QUANTIDADE_DIAS = 1 no dia e cabe dentro do mês.
- **Sem duplicidade:** a mesma CNL/AT não pode se repetir no mesmo período, porque a atividade seria contada duas vezes.
- **Soma:** a soma dos dias bate com a linha do mês, quando todos os dias do mês estão no arquivo.
- **Só avisos, sem recusar o arquivo:** dia faltando no meio da faixa, ou um mês incompleto que não é o último.

## Situação (cores)
A referência é a **mediana dos demais períodos** da série, sem contar o próprio período. Na visão por dia são os outros dias. Com o filtro de dia da semana, são os outros dias da mesma semana (segunda com segunda, por exemplo). Na visão por mês são os outros meses. A mediana é calculada para o escopo da tela: todas as regionais, uma regional ou um cluster.
- **Normal:** na mediana ou abaixo.
- **Em atenção:** até 10% acima da mediana.
- **Crítico:** mais de 10% acima da mediana.

Dependência que sobe é ruim: ▲ aparece em vermelho e ▼ em verde.

## Telas (modelo da Repaginação do Nível de Serviço)
- **Topo:** botões Dia, Semana e Mês e o botão de limpar filtros, que volta para a data mais recente, com todos os dias e todas as regionais.
- **Semana:** vai de segunda a domingo e é montada a partir dos dias do arquivo. Semanas com menos de 7 dias aparecem hachuradas, como parciais.
- **Faixa dos dados:** mostra "dados até". Ao tocar, abre o detalhe: Dados até, Linhas, Total de atividades (base inteira), Intervalo da base (com o período da visão por dia) e os avisos ou erros. Os dados são lidos sozinhos toda vez que o app abre.
- **Clusters:** aparecem num fundo um pouco mais escuro que o das regionais.
- **Card principal:**
  - ‹ data ›: no modo Dia aparece só a data, em letra maior. Tocar nela abre um calendário só com os dias que existem no arquivo. Domingo aparece em vermelho. O dia esperado na base (ontem, pelo relógio do aparelho) aparece em verde forte quando já está no arquivo; se a base estiver atrasada, a data fica na cor normal.
  - Filtro de regional/cluster: aparece numa faixa larga logo abaixo de "Dependência de Campo" (REGIONAL Sul / CLUSTER Curitiba · Regional Sul), com o ✕ sempre visível para tirar o filtro. Assim um print deixa claro o que está sendo mostrado.
  - Menu "Todos os dias / Só segundas…" (modo Dia): compara segunda com segunda, terça com terça… Com ele ligado, o calendário só deixa escolher os dias daquele dia da semana.
  - Dependência em destaque, com a situação, a variação e a distância da mediana, e a régua com a marca da mediana.
  - Gráfico de atividades: com chamada embaixo, sem chamada em cima, linha da Dependência no eixo direito e etiquetas na cor da situação.
  - Gráfico da Dependência, com a mediana tracejada.
  - Atividades, com chamada e sem chamada, com variação.
- **Regionais:**
  - Ordenação (ícone ↓↑, com Atividades / Com chamada / Dependência) fica fora da lista e ordena as regionais e os clusters. Tocar de novo na opção ligada inverte a ordem (↓ maior primeiro / ↑ menor primeiro).
  - "Não identificado" fica sempre no fim.
  - A barrinha horizontal de cada linha acompanha a ordenação. Em Atividades, mostra com chamada e sem chamada. Em Com chamada, só as com chamada. Em Dependência, mostra o valor na cor da situação. A escala é contra o maior da mesma lista.
  - A Dependência fica na coluna da direita, alinhada em todas as linhas, com a variação em p.p. embaixo.
  - Tocar no nome filtra o painel inteiro. A seta abre todos os clusters da regional.
- **Tabela:** Dias ou Meses, com "Ver todos".
- **Trocar o período:** tocar numa coluna ou numa linha, usar ‹ ›, as setas do teclado ou arrastar o card principal para o lado.

## Ordenação das listas
O botão com as setas, à esquerda de "Atividades · Com chamada · Dependência", inverte a ordem (maior primeiro ↔ menor primeiro) sem trocar o item escolhido. Vale no Painel e na Localidade.

## Páginas (menu de baixo)
O período (Dia, Semana ou Mês, a data escolhida e o filtro "Só segundas…") é o mesmo nas três páginas: trocar numa vale para todas. A barra Dia/Semana/Mês fica fixa no topo só no Painel; na Localidade e na Pesquisa ela sobe junto com a página, para sobrar mais espaço.

- **Painel:** a página principal, com o cartão da Dependência, as Regionais (que abrem os clusters) e a tabela de dias.
- **Localidade** (ícone de marcador):
  - Mapa próprio (Leaflet, o mesmo do PWA da Bíblia): mar roxinho, estados em branco com divisa roxa e países vizinhos em lilás claro. Os contornos vêm do arquivo `mapa-base.js` (IBGE), então o mapa aparece mesmo sem internet. Com internet, os nomes das cidades (Esri) aparecem por cima.
  - Bolinhas sem borda branca: o contorno é fino, na própria cor da bolinha, um pouco mais escura.
  - A faixa "Dados atualizados" aparece só no Painel.
  - Legenda em siglas (SPC, SPI, SUL… / SP, RJ, MG…). Tocar numa sigla **filtra** o mapa: só aparecem os clusters ou as cidades dela e o mapa se aproxima. A sigla escolhida abre o nome inteiro (RJ → Rio de Janeiro), empurrando as outras. Tocar de novo, ou em **Ver tudo**, volta a mostrar tudo.
  - **Mapa e lista filtram um ao outro (como no Power BI):**
    - Escolher uma regional ou um estado (sigla, linha da lista) deixa na lista só ela, já aberta com todos os clusters ou cidades.
    - Escolher um cluster ou uma cidade (círculo do mapa ou linha da lista) deixa no mapa só ele, com os números abertos, e na lista só o grupo dele aberto com ele dentro.
    - A lista mostra "Filtrado pelo mapa: …" com o botão **Ver tudo ✕**.
  - **O mapa mostra:** Atividades, Chamadas (com chamada) ou Dependência mudam o tamanho dos círculos, que ficam na cor da regional ou do estado. **Var. dep.** pinta cada círculo com a cor da situação (verde normal, laranja atenção, rosa crítico) contra a mediana dele mesmo; o tamanho fica pelas atividades. Trocando a data, dá para ver a situação mudando.
  - Escolher o que o mapa mostra também ordena a lista de baixo (Var. dep. ordena pela Dependência). A ordenação da lista continua livre e só mexe na lista. A ordem da lista da Localidade é separada da do Painel.
  - Círculos menores que antes, para não cobrir o estado quando o mapa se aproxima.
  - Dois modos: **Regionais › Clusters** (cada cluster é um círculo na cor da sua regional) ou **Estados › Cidades** (cada cidade é um círculo na cor do seu estado). O tamanho do círculo acompanha as atividades do período.
  - Tocar num círculo filtra e abre os números. Na última linha do balão, ao lado da data, fica a variação da Dependência contra o período anterior (em p.p.), na cor da situação. **Ver tudo** volta ao Brasil inteiro.
  - Embaixo fica a lista (Regionais ou Estados, conforme o modo), com a mesma ordenação do Painel.
  - **Posição das cidades:** o app usa a posição oficial dos municípios do IBGE (arquivo `municipios.js`) quando o nome bate; quando não acha (regiões administrativas do DF, distritos), usa a posição do arquivo se ela cair dentro do próprio estado, senão a cidade fica só na lista.
  - Na visão por estado, estados vizinhos nunca têm a mesma cor.
- **Pesquisa** (ícone de lupa):
  - A caixa de pesquisa é retrátil: fechada, fica só o cabeçalho "Pesquisar" com a lupa à direita. Tocar abre a caixa (a lupa some). Ao escolher um resultado, ela fecha sozinha para sobrar tela; tocar no cabeçalho aberto também fecha.
  - Escolha o tipo (Regional, Cluster, Estado, Cidade, Escritório ou AT) e digite. A lista filtra enquanto você digita, sem diferenciar acento nem maiúscula. Quem começa com o texto aparece primeiro.
  - Sem nada escolhido, a página mostra todas as regionais. Ao escolher um item, a página toda passa a ser dele; o ✕ da faixa volta para "todas".
  - **Resumo:** anel da Dependência (a marca preta é a mediana), situação, mediana, distância e variação; atividades, com chamada e sem chamada.
  - **Evolução:** linha com área de todos os dias (ou semanas/meses) do arquivo, pontos na cor da situação e a mediana tracejada. Tocar num ponto escolhe a data.
  - **Análise** (o período analisado aparece à direita do título, por exemplo "10/out a 8/dez": vai do primeiro dia do arquivo até a data escolhida; tocar noutro ponto da evolução muda o fim) (6 cartões compridos, um por linha, sempre os mesmos, na cor da situação): maior pico, menor dependência, tendência dos últimos 7 períodos, alertas recentes, sequência acima da mediana e onde olhar (a regional, o cluster ou a cidade mais crítica com volume; para cluster, cidade, escritório e AT, a comparação com o total).
  - **Calendário da dependência:** cada quadradinho é um período na cor da situação; tocar escolhe a data. Na visão por dia vem no padrão calendário: um bloco por mês, com mês e ano em cima e os dias da semana (seg a dom) repetidos em cada mês.

## Colunas usadas pelas páginas novas
`CNL`, `AT_`, `AT_NOME`, `ES_`, `ES_NOME`, `UF_`, `ESTADO_`, `CIDADE_`, `CLUSTER_LATITUDE`/`LONGITUDE` (posição do cluster) e `CIDADE_LATITUDE`/`LONGITUDE` (posição da cidade). Linha sem regional, estado ou cidade aparece como "Não identificado" nas listas e fica fora do mapa.

## Publicação
Todos os arquivos ficam soltos na raiz do repositório, sem pastas, para o "Upload files" do GitHub funcionar direto: `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, `leaflet.js`, `leaflet.css`, `municipios.js`, `mapa-base.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `html2canvas.min.js`, `tipos-os.js`, `ALTERACOES.md`, `LEIAME.md` e o `data.txt`.

Se algum aparelho ficar parado ao abrir, depois de 20 segundos o app mostra o botão **Recarregar o app**. Ele limpa a versão antiga guardada no aparelho, mas não apaga os dados.

## Novidades da 3.8.0
- Pesquisa: os valores dos cartões de análise ficam na cor da situação (verde, laranja ou rosa), mais escura que o título.
- Em todas as páginas, os textos explicativos ficam atrás do ícone **i** (bolinha roxa), no mesmo lugar onde o texto ficava (embaixo do gráfico, da lista ou do mapa). Tocar abre o texto ali do lado do i; tocar de novo fecha.
- Pesquisa: a Evolução tem a cápsula **7 · 15 · 30 · 60 dias** (começa em 60). Se a data escolhida ficar antes da janela, a janela anda até ela.
- Localidade: com uma regional ou estado filtrado, a linha roxa da esquerda vai da regional/estado até o último cluster/cidade, como um bloco só. O Painel fica como estava.
- Ícone novo: o desenho de sempre com a bolinha laranja de % na quina da última barra. Arquivos: icon-192.png, icon-512.png e icon-maskable-512.png (versão para o Android redondo).

## Novidades da 3.8.1
- Localidade, no celular: arrastar o dedo em cima do mapa rola a página normalmente. Para mexer no mapa (arrastar e dar zoom com dois dedos), segure o dedo nele por meio segundo. Ao pôr o dedo aparece a cápsula laranja "Segure para ativar o mapa"; ao ativar, ela fica verde ("Mapa ativo · toque fora para sair"), a borda do mapa fica roxa e a cápsula some sozinha. Segurar o dedo não seleciona texto. Tocar fora do mapa (ou trocar de página) desativa e a página volta a rolar.
- O toque de segurar não filtra o círculo que estava embaixo do dedo. Tocar rápido num círculo, nos botões + e − ou em "Ver tudo" funciona com o mapa travado ou ativo.
- No computador nada muda: o mapa continua livre para o mouse.

## Novidades da 3.9.0
- Pesquisa › Análise: cada cartão agora é tocável (tem a setinha › à direita) e abre um pop-up com gráfico e explicação:
  - **Maior pico / Menor dependência:** a série inteira com a mediana, o ponto destacado, as atividades e chamadas daquele dia e a distância da mediana.
  - **Tendência:** os últimos 7 períodos com a reta de tendência (laranja tracejada) e quanto ela sobe ou cai por dia.
  - **Alertas recentes:** 7 barras na cor da situação e a lista dia a dia com a mediana de cada um.
  - **Acima da mediana:** a sequência destacada em rosa no gráfico.
  - **Regional/Cluster/Cidade mais crítica:** barras dos maiores, com a mediana própria de cada um e a linha do total; botão para pesquisar o mais crítico.
  - **Frente ao total:** a linha do item escolhido contra a linha do total.
  - Cada pop-up traz a regra de classificação. Fecha no ✕, tocando fora ou com Esc.

## Novidades da 3.9.1
- Botão voltar do Android (e do navegador) não fecha mais o app de cara. Ele fecha primeiro o que estiver aberto, nesta ordem: pop-up da Análise ou calendário, menu "Só segundas…", mapa ativo, balão do mapa, caixa de pesquisa. Depois volta para a página anterior (Pesquisa → Localidade → Painel).
- No Painel, sem nada aberto, o primeiro voltar mostra "Toque em voltar de novo para sair"; um segundo voltar em até 2,5 s fecha o app.

## Novidades da 3.10.0
- Painel: botão flutuante redondo (canto inferior direito) para **compartilhar a imagem do painel**: o cartão principal, da data até os totais de atividades (com chamada e sem chamada), com o filtro e a visão (Dia/Semana/Mês) escolhidos. A imagem leva o título, a visão e "Gerado em dd/mm/aaaa hh:mm"; os ícones de explicação ficam de fora.
- No celular abre o menu de compartilhar do aparelho (WhatsApp, Teams, e-mail…). Onde o navegador não deixa compartilhar arquivo, aparece a imagem com o botão "Baixar imagem".
- Novo arquivo: `html2canvas.min.js` (biblioteca html2canvas 1.4.1, licença MIT), carregado só na hora de gerar a imagem e guardado para funcionar sem internet.

## Novidades da 3.11.0
- Pesquisa: a caixa aberta tem um ✕ no canto superior direito para fechar sem mudar nada.
- Pesquisa: na faixa do filtro, o ✕ só tira o filtro; tocar no nome abre a caixa para escolher outro.
- Análise: o cartão "mais crítico" desce um nível na hierarquia: todas → regional → cluster → (SP) escritório ES → área telefônica AT; estado → cidade → (SP) AT; cluster fora de SP → cidade (nível mínimo da VIVO2). Um nível com um item só (por exemplo, cluster com um único escritório) é pulado. ES e AT aparecem com sigla e nome. No último nível o cartão compara com o total.
- Análise: as linhas dos gráficos dos pop-ups ficaram suaves.
- Evolução: a cápsula 7 · 15 · 30 · 60 dias ficou maior.

## Novidades da 3.11.1
- Pesquisa: os cartões da Análise ficaram todos no mesmo desenho (título, valor e detalhe em linhas inteiras), sem quebras de linha com nomes longos.
- Novo arquivo `ALTERACOES.md`: histórico acumulado de todas as alterações, para quem replica as mudanças em outro repositório.

## Novidades da 3.12.0
- Painel: seletor discreto de rede à direita do percentual (Vivo 1 / Vivo 2 / Vivo 1 + 2). Vivo 1 = SP com AT ou escritório preenchido; o resto é Vivo 2. Vale para o cartão principal e a tabela de períodos; abre em Vivo 1 + 2.

## Novidades da 3.13.0
- Painel: 3 cápsulas de filtro no cartão principal (Rede · Tipo de OS · Produto), entre a barra da mediana e o gráfico. Produto em dois níveis: Banda / Voz / TV em cima e as combinações embaixo.
- data.txt: coluna nova opcional TIPOS_OS (SELECT v3), conferida contra os totais de cada linha.
- Arquivo novo: `tipos-os.js` (tabela de acrônimos: tipo de OS e produto).

## Novidades da 3.13.1
- Painel: as 3 cápsulas de filtro com a mesma largura, ocupando a linha toda.
- As combinações de produto que não existem no tipo de OS escolhido ficam apagadas (ex.: no Reparo só há produto sozinho).

## Novidades da 3.14.0
- Os filtros de Rede, Tipo de OS e Produto valem para o app inteiro (Painel, Localidade, Pesquisa, Análise, pop-ups, mapa e listas), com as mesmas cápsulas nas 3 páginas.

## Novidades da 3.14.1
- Painel: os títulos dos dois gráficos de barras mostram, à direita, o total de atividades e a dependência média (com chamada ÷ atividades) das barras que estão na tela.

## Novidades da 3.15.0
- Painel: cartão "Dependência por grupo" acima das Regionais, com abas Rede · Tipo de OS · Produto, barras de dependência, linha de referência e combinações dentro de cada produto.

## Novidades da 3.15.1
- Painel: no cartão "Dependência por grupo", os produtos (Banda, Voz e TV) abrem sempre retraídos.

## Novidades da 3.15.2
- Painel: no cartão "Dependência por grupo", cada item mostra "com chamada de atividades" em números inteiros (ex.: 36.230 de 328.130).

## Novidades da 3.15.3
- Painel: explicação do cartão "Dependência por grupo" no ícone (i); barras das combinações em tom mais claro.

