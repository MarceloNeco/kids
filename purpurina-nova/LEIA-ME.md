# Purpurina Nova Era (Purpurina New Age)

> **É esta que evolui (dono, 23/Dez/2026).** As novidades da Purpurina entram aqui; a Purpurina 80's (`purpurina-80s/`) é a
> versão antiga e não muda.
>
> **Só coisas novas (dono, 24/Dez/2026: "Coloca o Nova Era com as coisas novas só").** Desde a 0.11.0 não existe mais aqui a
> boneca desenhada em código. Acessórios e maquiagem voltaram pintados na 0.12.0; o menino e as 4 idades, na 0.13.0; a volta de costas, na 0.14.0.
> Formato de rosto continua só na 80's; o que ainda falta está na ficha `docs/specs/purpurina-personagem-pintada.md` (fatia 5).

Jogo de vestir da família **Bolinho de Chuva**, para meninas de uns 10 anos. Celular em pé ou deitado, tablet, computador e
TV; sem login; sem internet depois de aberto uma vez. Endereço: https://solverone.com.br/kids/purpurina-nova/

## Como brincar

- **Capa**: ela anda na passarela; toque em **✨ Toque para brilhar!** (o navegador só deixa tocar som depois de um toque).
- **🎨 Brincar livre**: o estúdio. Oito abas: **Quem é** (menina ou menino, 4 idades e 6 tons de pele), **Conjuntos** (12 dela e 6 dele), **Blusas** (17 ao todo; cada um vê as suas),
  **De baixo** (17 saias, calças e bermudas), **Cabelo** (6 dela e 6 dele), **Acessórios** (33: cabeça, óculos, brincos, colar, costas e bolsa), **Maquiagem** (batom, sombra e blush em 6 cores e
  6 pinturas de rosto; para o menino, só as pinturas) e **Cenário** (13 lugares pintados). Tocou, ela veste na hora (acessório e maquiagem: tocar de novo tira; com várias peças postas, o primeiro toque escolhe). Em Acessórios, a barra muda o tamanho da peça escolhida. Bolinhas de cor em cima
  das opções trocam a cor da peça ou do cabelo. **↩** desfaz, **🎲** sorteia, **💖** guarda.
- **✨ Desfilar!**: ela vem do fundo da passarela com a roupa que a criança montou, para, faz pose e dá tchau.
- **💃 Baladinha**: quem está no palco dança com uma menina e um menino da mesma idade, cada um com roupa sua (o menino nunca de super-herói); tocar faz um passo.
- **⭐ Desafios**: 3 dicas por tema, que ganham ✅ na hora; cada uma vale uma estrela (sempre pelo menos 1 ⭐).
- **📸 Foto** e **🎞️ GIF**: prontos no aparelho, para salvar ou compartilhar (estúdio, desfile e Baladinha).
- **💖 Meus looks**: até 30, só neste aparelho. Look guardado na versão antiga abre com as roupas novas mais parecidas.
- **📺 Na TV**: abra o jogo na TV com `?tv=sim`, digite no celular o código que aparece; até 4 celulares.

## O que fica guardado (só neste aparelho)

Chaves `purpurinaNova.*` do navegador (visual atual, looks, estrelas, som). Nada vai para a internet. A TV e o celular trocam
pela sala só o visual, os comandos e o nome que a criança digita, sempre conferidos ao chegar.

## Mapa dos arquivos

| Arquivo | O que faz |
|---|---|
| `index.html`, `estilo.css` | telas e aparência (a capa e a tela "Carregando" rosa também; `loading.webp`) |
| `phone.js` | o celular: listas (modelos, cores, capinhas, adesivos, fundos, toques) e o desenho dele |
| `phone-screen.js` | a tela do celular: girar, abrir, enfeitar, tocar nas teclas |
| `painted-look.js` | **só regras**: listas de roupas, cabelos, peles, cores, cenários e desafios; confere um look, traduz o look antigo, conta estrelas, pinta as cores nas peças |
| `painted-rig.js` | as medidas do corpo por idade (`body`) e o esqueleto de 15 ossos em WebGL: corta a pintura em partes, dobra e desenha; andar, parar, dançar |
| `painted-stage.js` | o palco de cada tela: cenário, sombra, câmera, troca de roupa, foto parada; um motor só para todas as telas |
| `dances.js` | só números: o movimento do shuffle e das variações da Baladinha (gerado no repositório `frentes`, nunca à mão) |
| `painted/` | as pinturas em WebP (`top-`, `legs-`, `skirt-`, `head-`, `back-`, `eyes-`), os acessórios e as pinturas de rosto (`acc-`), as máscaras de cor (`mask-`, `makeup.webp`) e `thumbs.webp` |
| `app.js` | telas, botões, desfazer, looks, foto, GIF, instalar. `APP_VERSION` aqui |
| `gif.js` · `viajar.js` | gera o GIF · leva a personagem para os outros jogos |
| `tv.js`, `sala.js`, `musica.js`, `som.js` | TV e celular-controle, sala, YouTube/Spotify, música e efeitos |
| `fundos/`, `icones/` | cenários pintados e ícones 3D das abas e dos produtos de maquiagem |
| `sw.js`, `versoes.json` | guarda o jogo no aparelho (`VERSAO`) · novidades de cada versão |
| `teste/` | `node --test purpurina-nova/teste/<arquivo>.test.js`, da raiz do repositório |

A cada versão: `APP_VERSION`, `VERSAO` e a entrada nova do `versoes.json` iguais; arquivo novo entra no `ARQUIVOS` do `sw.js`.
As músicas pop novas (0.15.0) ficam em `musicas/`; as outras são as de `../purpurina/musicas/` (sem copiar). As cantadas têm `voz: true` no `som.js`; `PurpurinaSom.tipo` guarda a escolha da tela 🎵 (todas, cantadas, instrumentais). Regras: `docs/specs/purpurina-musicas-pop.md`. A gaveta do `sw.js` começa com `purpurinanova-`.
Como as pinturas foram cortadas: repositório `frentes`, `passagens/materiais/purpurina-pintada/`.
