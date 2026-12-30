# Nana Neném — mapa do jogo

Jogo de cuidar de um bebê que cresce (Bolinho de Chuva). Na estante desde 30/Dez/2026, **ainda no começo**: por enquanto, o primeiro
dia de um recém-nascido. Quadro do projeto: `docs/quadro-de-projeto/cuidar-do-bebe/`. Fichas: `docs/specs/bebe-fatia-1.md` (o dia, o
guardar, a tela) e `docs/specs/bebe-fatia-2.md` (a manta que dobra, o nome, a estante, as músicas). Pendências: `PENDENCIAS.md`
desta pasta e o item 153 do `PENDENCIAS.md` da raiz.

| Arquivo | O que faz |
|---|---|
| `lists.js` | As listas do jogo: bebês, mantas, idades, cuidados, ajudas. Uma linha nova sobe `format` |
| `day.js` | As regras do dia, sem tela, relógio nem sorteio próprios |
| `keep.js` | O bebê guardado no aparelho (banco `bolinho-baby-trial`: o nome é do tempo da prova e **não muda**, ou os bebês guardados se perdem) |
| `alive.js` | O que ele faz sozinho: respira, pisca, olha, ri |
| `baby.js` | Ele acordado: uma pintura dobrada por uma malha (WebGL; sem ela, a pintura parada no tom de pele certo) |
| `scene.js` | Pinturas inteiras que respiram (colo, ombro, berço); `dye` muda uma cor |
| `app.js` | As telas, a gaveta, o dedo, a manta que dobra, a música. `LOOK` diz como cada cuidado aparece |
| `estilo.css`, `index.html` | A página |
| `sw.js` | Guarda o jogo no aparelho pela peça comum `../sw-comum.js` (as cópias PNG ficam de fora) |
| `*.webp` / `*.png` | As pinturas; recortadas por `make.py` no repositório `frentes`, `passagens/materiais/cuidar-do-bebe/` |
| `musicas/` | As nove músicas próprias; origem em `musicas/LICENCAS.md` |
| `teste/` | `node --test nana-nenem/teste/<arquivo>.test.js`, um de cada vez, da raiz |

Regras que não podem quebrar: bebê sempre vestido e coberto na troca; mama só no colo; dorme de barriga para cima, sem touca, em
berço vazio; um adulto sempre por perto; nunca morre nem é abandonado; nada sai do aparelho.

Versão: `APP_VERSION` em `app.js` = `VERSAO` em `sw.js` = primeira entrada de `versoes.json`. Arquivo novo entra em `ARQUIVOS` do `sw.js`.
