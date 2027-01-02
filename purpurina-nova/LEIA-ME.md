# Purpurina Nova Era (Purpurina New Age)

> **É esta que evolui (dono, 23/Dez/2026).** As novidades da Purpurina entram aqui; a Purpurina 80's (`purpurina-80s/`) é a
> versão antiga e não muda.
>
> **Só coisas novas (dono, 24/Dez/2026: "Coloca o Nova Era com as coisas novas só").** Desde a 0.11.0 não existe mais aqui a
> boneca desenhada em código. Acessórios e maquiagem voltaram pintados na 0.12.0; o menino e as 4 idades, na 0.13.0; a volta de costas, na 0.14.0.
> Formato de rosto continua só na 80's; o que ainda falta está na ficha `docs/specs/purpurina-personagem-pintada.md` (fatia 5).

## Regras do dono: não desfazer

Leia antes de mexer no jogo, qualquer que seja a conversa, a conta ou a ferramenta. São decisões do dono já no ar; só ele muda.
Se um pedido novo bater de frente com uma delas, pergunte a ele antes.

**Antes de começar:** parta do `main` mais novo do GitHub, nunca de uma cópia antiga. **Antes de publicar:** rode todos os testes
do jogo (`node ferramentas/testar.js purpurina-nova/teste teste`); o robô do GitHub só roda os rápidos. Teste vermelho é sinal de que
algo foi desfeito: conserte o jogo, não o teste.

1. **Só esta pasta evolui.** `purpurina-80s/` e `purpurina/` estão congeladas: não mexer.
2. **Somar, não trocar.** Passo de dança novo entra ao lado dos que existem (hoje 26); nenhum sai nem é substituído. Não quebrar o que já funciona.
3. **Beijinho é só de menina**, em qualquer tela, pose ou lugar. O menino pisca.
4. **Roupa de homem em homem, roupa de mulher em mulher.** O menino tem cara e jeito de menino, sem batom, sombra ou blush; na Baladinha, nunca de super-herói.
5. **Pose do menino:** nunca uma mão só na cintura nem pernas cruzadas parado; braços cruzados ou as duas mãos na cintura.
6. **Dança:** o shuffle e a sequência do Astronomia só entram com música rápida (122 batidas por minuto ou mais). Nome de passo não aparece em tela nem em novidade. A palma é só movimento, sem som.
7. **Música:** o jogo abre sempre com "Purpurina" (menos para quem escolheu só instrumentais ou a desligou). A Baladinha tem a lista dela, só eletrônica, com "Pé de Neon" por último.
8. **Corpo:** braços, mãos e pés em tamanho normal e proporcionais a cada idade; mãos, pés e joelhos em posição natural.
9. **Movimento:** toda troca de pose é suave; nada pisca, some ou pula, nem o cabelo na volta.
10. **Selfie:** o braço vai para a frente, nunca para o alto; todos olham para o celular; o rosto não entorta.
11. **Tela:** o menor número de botões possível e mais espaço para as roupas; bom no celular, no tablet e no computador.
12. **Desenhos do dono:** quando ele manda a figura, recorte e use a dele em vez de imitar. Foto de criança e folha de referência inteira nunca entram no repositório, que é público.
13. **Celular na mão** (30/Dez/2026): o lado acompanha a mão. Mão para cima mostra a parte de trás (capinha e adesivos); mão para baixo, ou o tchau, mostra a tela. Para trocar de lado ele gira de verdade, afinando no meio; nunca troca de um quadro para o outro e nunca vira um risco.
14. **Nome na capinha** (30/Dez/2026): a criança escreve um nome atrás do celular, na letra Dancing Script (a letra "A" que o dono escolheu), e mexe nele dos dois jeitos: arrasta e inclina com a bolinha ↻, e vira o celular. O nome fica só no aparelho (passa pela sala só com a TV ligada) e aparece na foto e no GIF. Nenhum nome de criança entra no repositório: testes e exemplos usam palavra inventada.
15. **Cabeça de lado na volta** (30/Dez/2026): de perfil o rosto não pode ficar espremido. Cada cabeça tem a sua pintura de lado (`painted/side-<cabelo>.webp`); cabeça nova precisa da dela. Desde a 0.32.0 chapéu, laço, tiara, óculos, batom, sombra, blush e pintura de rosto também aparecem de lado, pintados dentro da própria pintura de lado da cabeça (`painted/acc-head-<id>-side.webp`, `acc-glasses-<id>-side.webp`, `side-makeup.webp`; lugares em `SIDE_GEAR` de `painted-stage.js`, escritos pelo roteiro que recorta). **Enfeite de cabeça ou óculos novo precisa do seu desenho de lado** (os testes CB-1 e CL-1 falham sem ele). A pintura de rosto fica numa bochecha só e de lado aparece só quando ela olha para a esquerda da tela.
16. **Celular: onde ela leva e como segura** (30/Dez/2026): no **desfile ela não leva o celular** ("só na baladinha"); no estúdio, no menu e na Baladinha ele continua na mão. Com o **braço para baixo ele fica deitado nos dedos**, com os dedos passando na frente, nunca pendurado embaixo da mão fechada. O que prende é a **borda de baixo, no limite dos dedos, em todos os modelos** (a mão nunca "fura" o aparelho): modelo novo tem de passar no teste do encaixe (CA-66). Os que **dobram ou deslizam ficam fechados enquanto ela carrega** e abrem quando ela olha, mostra ou tira a selfie.
17. **Na Baladinha o pé de apoio fica no chão** (02/Jan/2027: "os pés deslizam (...) o chão fica imóvel"): nos passos de luz nos pés (11 a 25) quem se desloca é o corpo; a do meio anda o caminho inteiro, as amigas até onde o palco deixa. Numa dança a cabeça vira no máximo 18 graus (o rosto é pintura de frente e apertava). Passo novo precisa passar em `teste/balada-chao.test.js`. Ficha: seção 26.
18. **Meio de lado na volta** (01/Jan/2027: "faça o giro do rosto bom"): cada cabeça tem a pintura de três quartos (`painted/quarter-<cabelo>.webp`); cabeça nova precisa da dela, com os laços inteiros, e o pescoço dela se ajusta ao do corpo (`neck` em `QUARTERS`).
19. **O desfile tem plateia** (02/Jan/2027: "que desfile é esse que não tem ninguém assistindo?"): doze crianças com as cabeças do jogo, vivas, cada uma no seu tempo, nunca na frente de quem desfila (`painted-crowd.js`, `painted/crowd-<cabelo>.webp`). Não deixar cadeira vazia.
20. **Selfie sempre à vista na Baladinha** (02/Jan/2027: "pode deixar sempre visível, só que daí quando não tem o celular, ela tira o celular do bolso e faz a selfie"): o botão nunca some. Sem celular no look ela (ou ele) tira do bolso de trás um verde clarinho, e guarda no fim; o aparelho só aparece na mão escondido atrás do corpo, nunca do nada. O look continua sem celular.

O porquê e os testes de cada uma: `docs/specs/purpurina-personagem-pintada.md`, `purpurina-celular.md` e `purpurina-musicas-pop.md`.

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
| `phone.js` | o celular: listas (modelos, cores, capinhas, adesivos, fundos, toques), o nome na capinha (limpeza do texto, lugar e inclinação) e o desenho dele |
| `phone-screen.js` | a tela do celular: girar, abrir, enfeitar, escrever o nome, tocar nas teclas |
| `fontes/` | a letra do nome na capinha (Dancing Script, com a licença ao lado); a letra do resto do jogo é a comum, `../fontes/` |
| `painted-look.js` | **só regras**: listas de roupas, cabelos, peles, cores, cenários e desafios; confere um look, traduz o look antigo, conta estrelas, pinta as cores nas peças |
| `painted-rig.js` | as medidas do corpo por idade (`body`) e o esqueleto de 15 ossos em WebGL: corta a pintura em partes, dobra e desenha; andar, parar, dançar; de que lado o celular aparece e a virada dele (`facing`) |
| `painted-crowd.js` | a plateia do desfile: quem é, onde senta (`seats`), o que faz a cada instante (`doing`) e o desenho; sem relógio nem sorteio próprio |
| `painted-stage.js` | o palco de cada tela: cenário, sombra, câmera, troca de roupa, foto parada; um motor só para todas as telas |
| `dances.js` | só números: o movimento do shuffle e das variações da Baladinha (gerado no repositório `frentes`, nunca à mão) |
| `painted/` | as pinturas em WebP (`top-`, `legs-`, `skirt-`, `head-`, `back-`, `eyes-`; `side-` = a cabeça vista de lado, uma por cabelo, com as duas máscaras de cor ao lado; `side-makeup.webp` = boca e pálpebra de cada cabeça de menina vista de lado), os acessórios e as pinturas de rosto (`acc-`; `acc-head-…-side` e `acc-glasses-…-side` = os de cabeça e os óculos vistos de lado), as máscaras de cor (`mask-`, `makeup.webp`) e `thumbs.webp` |
| `app.js` | telas, botões, desfazer, looks, foto, GIF, instalar. `APP_VERSION` aqui |
| `gif.js` · `viajar.js` | gera o GIF · leva a personagem para os outros jogos |
| `tv.js`, `sala.js`, `musica.js`, `som.js` | TV e celular-controle, sala, YouTube/Spotify, música e efeitos |
| `fundos/`, `icones/` | cenários pintados e ícones 3D das abas e dos produtos de maquiagem |
| `sw.js`, `versoes.json` | guarda o jogo no aparelho (`VERSAO`) · novidades de cada versão |
| `teste/` | `node --test purpurina-nova/teste/<arquivo>.test.js`, da raiz do repositório |

A cada versão: `APP_VERSION`, `VERSAO` e a entrada nova do `versoes.json` iguais; arquivo novo entra no `ARQUIVOS` do `sw.js`.
As músicas pop novas (0.15.0) ficam em `musicas/`; as outras são as de `../purpurina/musicas/` (sem copiar). As cantadas têm `voz: true` no `som.js`; `PurpurinaSom.tipo` guarda a escolha da tela 🎵 (todas, cantadas, instrumentais). Regras: `docs/specs/purpurina-musicas-pop.md`. A gaveta do `sw.js` começa com `purpurinanova-`.
Como as pinturas foram cortadas: repositório `frentes`, `passagens/materiais/purpurina-pintada/`.
