# Painel - Dependência de Campo (v1.0.0)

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

## Telas
- **Cards:** Dependência de Campo, Atividades, Distância da mediana e Período.
- **Filtro de dia da semana:** só no modo Dia. Funciona igual ao do Nível de Serviço.
- **Gráfico 1:** barras empilhadas, com as atividades com chamada embaixo e as sem chamada em cima, e a linha da Dependência no eixo direito.
- **Gráfico 2:** a Dependência na cor da situação, com a mediana tracejada.
- **Regionais:**
  - Tocar numa regional filtra os cards, os gráficos e a tabela. A seta abre os clusters.
  - Os clusters vêm ordenados por atividades ou por dependência, 20 por vez, com o botão "Exibir + N clusters".
  - Tocar num cluster filtra o painel por ele.
- **Tabela:** os períodos com variação.
- **Seleção e troca de modo:** tocar numa coluna ou linha seleciona o período. Arrastar para o lado troca entre Dia e Mês.
