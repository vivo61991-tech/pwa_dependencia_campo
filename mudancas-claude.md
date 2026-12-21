# mudancas-claude.md — migração para React (Vite + JavaScript)

Origem: `pwa_dependencia_campo.zip` (v3.15.3, HTML/CSS/JS vanilla).
Resultado: **v4.0.0** (React 19 + Vite + React Router). Funcionalidade, textos, IDs, classes, regras de negócio, endpoints, formatos e chaves de armazenamento ficaram como estavam.

## Por que 4.0.0

O que muda é a base do projeto (framework, build, organização e forma de publicar), não o funcionamento. Pelo versionamento semântico, mudança de base com a mesma funcionalidade pede versão maior: 3.15.3 → **4.0.0**. O número fica em `src/versao.js` (`APP_VERSION`), em `package.json` e na constante `VERSION` do `public/sw.js`. Para outro número, troque esses três.

## 1. Arquitetura resultante

Cada tela tem a sua pasta, e dentro dela cada cartão é um arquivo. O que é usado por mais de uma tela fica em `components/`. A lógica de dados e regras (a do original) fica em `domain/`, separada do desenho.

```
index.html                  estado inicial (#root), meta tags, proteção "app não iniciou" e scripts clássicos (Leaflet etc.)
public/                     arquivos copiados SEM alteração (exceto sw.js, só a versão)
src/main.jsx                monta <App/> e importa o CSS
src/App.jsx                 HashRouter, as 3 rotas, casca fixa (cabeçalho, seletor, menu, FAB, toast, pop-ups)
src/rotas.js                tabela rota <-> página (S.pg)
src/iniciar.js              liga o painel uma vez (eventos, voltar, compartilhar, service worker, carga de dados)
src/store.js                aviso "o estado mudou, redesenhe" (useSyncExternalStore) + controle da animação
src/eventos.js              tratador de cliques/teclas/toque por data-* (o mesmo do original)
src/compartilhar.js         imagem do painel (html2canvas + menu de compartilhar)
src/toast.js                aviso rápido

src/pages/Tela.jsx          o <main id="main"> das 3 rotas: escolhe a tela por S.pg
src/pages/painel/           TELA /painel
    Painel.jsx                composição da tela
    FaixaDados.jsx            faixa "Dados atualizados"
    CartaoPrincipal.jsx       data, valor, situação, mediana, filtros, gráficos, totais
    CartaoGrupos.jsx          "Dependência por grupo" (abas Rede / Tipo de OS / Produto)
    TabelaPeriodos.jsx        tabela dos dias/semanas/meses
src/pages/localidade/       TELA /localidade
    Localidade.jsx            composição da tela
    CartaoMapa.jsx            cartão do mapa (modo, métrica, siglas, legenda)
    mapa.js                   Leaflet (imperativo, igual ao original)
    cores.js                  paletas por regional/estado
src/pages/pesquisa/         TELA /pesquisa
    Pesquisa.jsx              composição da tela
    CaixaPesquisa.jsx         caixa "Pesquisar" (retrátil)      ResultadosPesquisa.jsx  lista de resultados
    ResumoPesquisa.jsx        anel + situação + quantidades      EvolucaoPesquisa.jsx    linha da evolução
    AnalisePesquisa.jsx       6 cartões de análise               CalorCalendario.jsx     calendário de calor
    analise.js / hierarquia.js / rotulos.js / buscaStore.js       dados da análise, níveis, auxiliares

src/components/             usados por mais de uma tela
    Cabecalho, SeletorPeriodo, NavInferior, BotaoCompartilhar, Toast     casca fixa
    NavPeriodo (‹ data › + menu), FiltrosCartao (Rede/Tipo/Produto), FaixaFiltro,
    ListaRegionais + LinhaRC (lista com abre/fecha), Explica (ícone "i"), Rodape,
    Carregando, SemDados, Html (texto HTML -> elementos React), Ic (ícones)
src/popups/                 Calendario.jsx, PopAnalise.jsx, Popups.jsx (portal no <body>), popups.js (estado), montarAnalise.js
src/graficos/               geometria.js, painel.js (barras + linha), evolucao.js, anel.js  — desenham o <svg> como texto
src/domain/                 estado.js (S, dados, agregações, filtros, medianas), carga.js (data.txt + cópia no aparelho),
                            render.js (acerta data/janela e avisa o React), listas.js (ordenação), navegacao.js (trocar página, voltar do Android)
src/utils/                  regras.js, formatacao.js, icones.js, dados.js (validação do data.txt e IndexedDB)
src/styles/painel.css       o <style> inline do original, linha a linha
```

### Mapeamento original → novo

| Original | Novo |
|---|---|
| `index.html` `<header>` / `.sub` / `<nav>` / `#fabShare` / `#toast` | `components/Cabecalho`, `SeletorPeriodo`, `NavInferior`, `BotaoCompartilhar`, `Toast` (agora com estado: `on`, `disabled`, `hidden` saem do React) |
| `index.html` `<main id="main">` | `pages/Tela.jsx` |
| `index.html` `<style>` | `styles/painel.css` |
| `app.js` l.4–47 (versão, regras, formatação, ícones) | `versao.js`, `utils/regras.js`, `utils/formatacao.js`, `utils/icones.js` |
| `app.js` l.49–212 (leitura, validação, IndexedDB) | `utils/dados.js` |
| `app.js` l.214–449 (estado, agregações, filtros, medianas, rótulos) | `domain/estado.js` |
| `app.js` l.450–481 (`iniciar`, `buscar`) | `domain/carga.js` |
| `app.js` l.482–593 (geometria e gráficos do Painel) | `graficos/geometria.js`, `graficos/painel.js` |
| `app.js` l.594–633 (`abrirCal`) | `popups/Calendario.jsx` + `popups/popups.js` |
| `app.js` l.634–673 (`faixa`, `navBar`, `faixaFiltro`) | `FaixaDados.jsx`, `components/NavPeriodo.jsx`, `components/FaixaFiltro.jsx` |
| `app.js` l.674–693 (`filtrosCartao`) | `components/FiltrosCartao.jsx` |
| `app.js` l.694–739 (`cardGrupos`) | `pages/painel/CartaoGrupos.jsx` |
| `app.js` l.741–773 (`cardPrincipal`) | `pages/painel/CartaoPrincipal.jsx` |
| `app.js` l.775–829 (`ordenar`, `linhaRC`, `cardLista`) | `domain/listas.js`, `components/LinhaRC.jsx`, `components/ListaRegionais.jsx` |
| `app.js` l.831–847 (`cardTabela`) | `pages/painel/TabelaPeriodos.jsx` |
| `app.js` l.849–1020 (Localidade) | `pages/localidade/cores.js`, `mapa.js`, `CartaoMapa.jsx` |
| `app.js` l.1029–1065 (`resultados`, `cardPesquisa`) | `pages/pesquisa/ResultadosPesquisa.jsx`, `CaixaPesquisa.jsx`, `rotulos.js` |
| `app.js` l.1066–1187 (resumo, evolução, `explica`, calor) | `ResumoPesquisa.jsx` + `graficos/anel.js`, `EvolucaoPesquisa.jsx` + `graficos/evolucao.js`, `components/Explica.jsx`, `CalorCalendario.jsx` |
| `app.js` l.1188–1284 (hierarquia, `cardsAnalise`) | `pages/pesquisa/hierarquia.js`, `analise.js`, `AnalisePesquisa.jsx` |
| `app.js` l.1285–1378 (compartilhar) | `compartilhar.js` |
| `app.js` l.1379–1414 (`irPara`, voltar) | `domain/navegacao.js` |
| `app.js` l.1415–1545 (pop-up de análise) | `popups/montarAnalise.js`, `popups/PopAnalise.jsx` |
| `app.js` l.1546–1597 (`render`) | `domain/render.js` (acerto de data/janela) + `pages/Tela.jsx` + `store.js` |
| `app.js` l.1598–1700 (eventos, `DCPainel`, service worker) | `eventos.js`, `iniciar.js`, `CaixaPesquisa.jsx` (digitar, Enter, Esc) |

### Telas e rotas

| Rota | Tela | `S.pg` |
|---|---|---|
| `#/painel` (também `/` e qualquer rota desconhecida) | `pages/painel/Painel.jsx` | `painel` |
| `#/localidade` | `pages/localidade/Localidade.jsx` | `mapa` |
| `#/pesquisa` | `pages/pesquisa/Pesquisa.jsx` | `pesq` |

- As rotas usam **hash** (`https://seu-site/#/pesquisa`) porque o app é publicado como arquivos estáticos; um caminho puro daria 404 ao recarregar, a não ser que o servidor redirecione para o `index.html`. Se o seu host tiver essa regra, trocar `HashRouter` por `BrowserRouter` em `App.jsx` (e `base` no `vite.config.js`) é pequeno.
- As 3 rotas usam o mesmo componente `Tela` (o `<main>` não é recriado ao trocar de tela). Quem decide o que aparece é `S.pg`, como no original; a rota diz qual tela deve estar aberta. Rota nova (link, `#` digitado) → `mostrarPagina()` → `irPara()`. Troca feita pelo menu de baixo ou pelo voltar → a rota acompanha com `replace`, sem criar entradas no histórico. Assim o botão voltar fica igual ao original.

## 2. Como o desenho funciona agora

- O estado continua sendo o objeto mutável `S` (e `D`, `P`, `FIL`…) de `domain/estado.js`, com a mesma lógica do original. Os eventos mudam o `S` e chamam `render()`/`manter()` como antes; `render()` acerta data/janela e avisa o React (`store.js`), que redesenha a tela. Em vez de `innerHTML`, cada cartão é um componente que lê o `S` na hora de desenhar.
- **Animação:** `render(true)` recria o conteúdo da página (a `key` muda), com a classe `anima` no `<main>`: as animações de CSS recomeçam, como no original. `render(false)` mantém os elementos.
- **Recorte (`ESC`):** o original ligava `ESC = e` durante um cálculo e depois `ESC = null`. Agora isso é `comEsc(e, () => ...)` (`domain/estado.js`), que restaura o valor anterior. A conta é a mesma.
- **Pedaços que continuam sendo texto HTML, transformados em elementos React por `components/Html.jsx`:** os `<svg>` dos gráficos (`graficos/*.js`, `popups/montarAnalise.js`), os ícones, as variações (▲/▼ vindas de `varDC`/`varQ`) e os textos explicativos. A estrutura (cartões, listas, filtros, tabelas, menus, pop-ups) é JSX escrito à mão.
- Textos explicativos do ícone "i" (`Explica`) entram por `dangerouslySetInnerHTML`, porque o texto do original tem `<b>` e `<br>`; os dados vêm do próprio app (e passam por `esc()` onde o original passava).
- `eventos.js` mantém o tratador único por `data-*` (`data-act`, `data-i`, `data-t`…). Os elementos continuam com os mesmos `data-*`. Trocar cada um por `onClick` é um passo futuro, não feito de propósito (ver 4).

## 3. Alterações de CSS e escopo

- O CSS foi movido sem alterar regra, classe ou ID para `styles/painel.css` (445 linhas) e é importado em `main.jsx`. Segue global. Nenhuma classe foi renomeada e não houve conflito entre telas, então não há CSS Modules nem prefixos. `leaflet.css` continua como `<link>` do `index.html`.
- `class` → `className` e atributos de SVG em camelCase nos componentes (mesmo atributo final no DOM).
- `<StrictMode>` fora de propósito: duplicaria os ouvintes de `document` em desenvolvimento.

## 4. Não alterados / Dúvidas de fluxo (precisam de validação humana)

1. **Mapa (Leaflet)**: criado uma vez e movido entre desenhos (`#mapSlot`), com trava de toque (segurar 500 ms), `ResizeObserver` e tiles Esri. O código está em `pages/localidade/mapa.js`, igual ao original. Comparado no jsdom: mesmo número de marcadores (56), mesmo conteúdo do pop-up, mesmo zoom ao filtrar. Desenho real, gesto de toque e trava precisam ser vistos num aparelho.
2. **Compartilhar imagem** (`compartilhar.js`): `html2canvas` sobre `#cPrin`, `navigator.share` e a prévia `.prev-bg` continuam imperativos (criados no `<body>`). Dependem de "fotografar" o DOM e de um aparelho real. Não exercitado.
3. **Botão voltar do Android** (`domain/navegacao.js`): `pushState` + `popstate` iguais ao original; no jsdom, o voltar fecha calendário e análise, depois volta de página. Em aparelho real a URL pode ficar uma tela atrás/à frente em casos de borda (fechar pop-up e voltar muito rápido).
4. **Eventos por `data-*`** (`eventos.js`): mantidos para não mudar a ordem e as regras de cada clique (por exemplo, fechar menu antes de qualquer outra ação, `manter()` guardando o scroll). Já são React: digitar/Enter/Esc na pesquisa (`CaixaPesquisa`), calendário e pop-up de análise.
5. **Comportamentos do original que foram mantidos de propósito (pareciam falhas, mas eram o que existia):**
   - `aria-pressed="null"` nas siglas do mapa quando nada está filtrado (o original escreve o valor sem converter).
   - O ícone "i" da pesquisa só aparece/some quando a página inteira é redesenhada, não enquanto se digita.
6. **Pequenas diferenças técnicas sem efeito visível:** o original recriava todo o `#main` a cada mudança; agora, sem animação, os elementos são reaproveitados (o scroll continua guardado por `manter()`). Texto do pop-up do mapa (HTML do Leaflet) ganhou 2 espaços a menos de indentação.
7. **Publicação mudou.** O que se publica é o conteúdo de `dist/` (`npm run build`). `data.txt` fica em `public/` e é copiado para a raiz do `dist/`; para atualizar só os dados, substitua o `data.txt` publicado.
8. **`sw.js`**: a lista `CORE` ainda cita `app.js?v=…`, que não existe mais (os arquivos agora têm hash em `assets/`). O próprio `sw.js` ignora arquivo que falhar ao baixar, então não quebra; o offline completo só vale depois da primeira visita com internet. Só a versão foi mexida.
9. **Texto visível alterado:** só o rodapé ("v4.0.0"), o título do `LEIAME.md` e a entrada 4.0.0 no `ALTERACOES.md`.
10. `window.DCPainel` foi mantido (agora vem de `iniciar.js`). Sem suíte de testes no projeto; a conferência abaixo foi feita fora dele.

## 5. Como foi conferido

- `npm run build` passa; ESLint com `no-undef` em `src/` sem erros; arquivos de `public/` iguais ao original (só `sw.js` difere, na versão).
- Original e React abertos em jsdom com o `data.txt` (13 MB), cliques disparados nos dois e o DOM comparado em forma canônica (atributos ordenados, estilo normalizado, texto vizinho juntado, espaço só onde aparece na tela). **59 estados iguais, 0 diferentes**: Painel (Dia/Semana/Mês, "i", faixa de dados, menu "só segundas", menus de Rede/Tipo/Produto e escolha, abas e abertura do grupo, abrir cluster, ordenação, "Ver todos", linha da tabela, coluna do gráfico), calendário (abrir, mês anterior, escolher dia, fechar), data anterior, Localidade (modos, métricas, sigla, lista, "Ver tudo", "i"), Pesquisa (fechada, aberta, digitar, tipo, escolher, 30 dias, 6 pop-ups de análise, "pesquisar" a partir do pop-up, tirar filtro, fechar), filtros de Painel e "limpar". Nenhum erro de JavaScript.
- Rotas: sem hash, links diretos nas 3 telas, rota desconhecida, clique no menu, `#` digitado e voltar: tudo igual ao original e sem erro.
- Mapa/teclado/voltar/toque: 56 marcadores, círculos por métrica, filtro por sigla e zoom, setas ← →, Esc, voltar fechando calendário e análise, deslizar o cartão: iguais ao original.
- Limite: o jsdom não desenha, não tem toque real nem `history` do Android (itens 1–3), e não roda `<script type="module">`; o teste usou um pacote IIFE do mesmo código. O `dist/` em si precisa ser aberto num navegador (`npm run preview`).

## 6. Como usar

```
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ (é o que se publica)
npm run preview  # testa o dist/ localmente
```

## 7. v4.0.1 (desempenho)

Veja a entrada 4.0.1 do `ALTERACOES.md`. Resumo: `data.txt` com ETag (pula leitura/processamento/gravação quando igual), `salvar()` com conferência leve, Leaflet/mapa-base/municípios carregados só ao abrir o mapa (`utils/libsMapa.js`, `posicionar()` em `domain/estado.js`) e `sw.js` reescrito. O item 8 da seção 4 (`app.js` no `CORE`) está resolvido. Pontos de atenção: o aviso "Não foi possível carregar o mapa. Tente de novo." é texto novo; `recebidoEm` da cópia só é atualizado quando o `data.txt` muda de verdade.
