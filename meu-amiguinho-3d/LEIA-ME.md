# Meu Pequeno Amiguinho 3D

A oficina do Meu Pequeno Amiguinho com os bichinhos feitos como pelúcia de loja, em **solverone.com.br/kids/meu-amiguinho-3d/**.
Ficha: `docs/specs/amiguinho-3d.md`. Pendências: `PENDENCIAS.md` desta pasta.

## Como funciona
- As telas, as regras, as vozes e a coleção são as de `../meu-amiguinho/`. Aqui mora só o desenho.
- Cada peça (cabeça, corpo, roupa, acessório) foi modelada em 3D no estúdio `ferramentas/amiguinho-3d/` e guardada como imagem.
  No aparelho não há 3D: o jogo pinta as imagens com as cores escolhidas. Por isso roda em tablet fraco.
- O corpo é um só para os 26 bichinhos, então cada roupa é modelada uma vez e serve em todos. Todos ficam em pé.
- Encher (`plump` e `stuffing` no `art3d.js`): o bichinho inteiro cresce de 66% (vazio) até o tamanho dele (45 de fofura), igual para os dois
  lados, para o rosto não mudar de forma; de 70 em diante só o corpo engorda. Segurando o botão nada é desenhado de novo: só mudam os
  grupos `.ma-enche`. Ficha `docs/specs/amiguinho-balao-e-tamanho.md`.
- O balão da frase tem um lugar só dele no palco (`room` no `../meu-amiguinho/app.js`): nunca em cima do bichinho.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | Gerado por `node ferramentas/amiguinho-3d/page.js`. Não edite aqui |
| `config.js` | Diz às telas do Amiguinho qual jogo é este |
| `looks.js` | Cores de cada bichinho |
| `wardrobe.js` | Que peças, cores e estampas formam cada roupa |
| `extras.js` | Que peças formam cada acessório |
| `art3d.js` | Monta o bichinho com as imagens |
| `tint.js` | Pinta uma imagem com as cores |
| `ready.js` | Mostra só o que já está pronto em 3D |
| `pack-*.bin`, `layers.js` | As imagens e o mapa delas. Gerados pelo estúdio |

## Mudou alguma coisa?
1. Peça nova ou mudada: edite em `ferramentas/amiguinho-3d/` (`heads.js`, `herd.js`, `wear.js`, `acc.js`) e rode
   `node ferramentas/amiguinho-3d/bake.mjs <nome da peça>` (`--draft` só para olhar; nunca publique rascunho). Precisa da cópia do `motor-pixel` na raiz.
2. Suba a versão em `versoes.json` e rode `node ferramentas/amiguinho-3d/page.js`. Isso vale também quando algo muda em `meu-amiguinho/`.
3. Testes, da raiz, um arquivo por vez: `node --test meu-amiguinho-3d/teste/<arquivo>.test.js`.
