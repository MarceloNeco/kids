# Ficha: a criança entende sozinha (etapa 1 das melhorias da Peluqueria)

App: kids (Bolinho de Chuva) · Unidade: `peluqueria-crianca-sozinha` · Versão base: Peluqueria 0.8.1 (24/Dez/2026) · Estado: **aprovada pelo
dono em 24/Dez/2026** (à pergunta "Quer que eu faça a etapa 1 na Peluqueria e publique?" ele respondeu "Sim")
Arquivos: só a pasta `peluqueria/`, mais a linha `atualizado` do jogo no `catalogo.js` da raiz e a versão da estante ·
Origem: o dono pediu melhorias de jogabilidade e aparência; uma rodada inteira foi jogada em tamanho de celular e os achados
foram mostrados a ele · Pendência: Peluqueria #29

## 1. Para que serve
Uma criança que ainda não lê precisa pegar o celular e jogar sem ninguém explicar. Hoje a aba "Tela inteira" tapa escolhas da
tela de início, a contagem esconde o personagem, o erro não mostra onde era o lugar certo, o andamento é um "4/10" e o jeito de
jogar está num texto. Esta ficha troca cada um desses pontos por algo que se entende olhando.

## 2. Regras de negócio
- RN-1. **Nada embaixo da aba "Tela inteira".** A aba é peça da estante (borda esquerda, no meio da altura) e não muda; quem
  abre espaço é o jogo. Nas telas de entrada e de início há uma faixa livre de 64 px no meio da altura: nome, níveis e
  "Quem aparece?" ficam na metade de cima; Jogar, TV e créditos, na de baixo. Vale com a aba larga (os primeiros 5 segundos)
  e com a pequena, em PT, EN e ES. A rodada já estava livre e o fim também, com a aba pequena (no fim de uma rodada ela já
  encolheu faz tempo); os dois passam a ser conferidos.
  Com o celular deitado e a barra do navegador à vista (menos de 360 px de altura) não cabem o nome, os níveis e as escolhas
  acima da aba: ali o nome do jogo sai da tela de início e fica só na de entrada.
- RN-2. **Tela de início limpa.** Saem os itens que flutuavam (passavam por trás dos textos) e o botão ❓ com o texto de
  ajuda. As quatro escolhas de "Quem aparece?" ficam em duas colunas, com o nome ao lado das carinhas e letra de 15 px ou
  mais (13 px no celular de 320 px; era 12 px). Com o celular deitado continuam numa fileira só, com letra de 14 px. As
  luzes, os brilhos e o nome pulsando continuam.
- RN-3. **Contagem por cima do personagem.** Ao tocar em Jogar, a tela da rodada aparece na hora: fundo, personagem e o lugar
  do primeiro item já brilhando. O 3, 2, 1 é desenhado acima da cabeça, onde ficam as palavras do resultado, e nunca em cima
  do rosto. Se o lugar que brilha chega até ali (um chapéu alto, o celular deitado), o número vai para o lado, quando há espaço. Durante a contagem não há item caindo, o toque não faz nada e o botão de pausa não aparece. A voz e o som da
  contagem não mudam.
- RN-4. **O item escorrega para o lugar.** Depois de qualquer parada (toque, ou item que passou direto), o item fica 0,3 s onde
  parou e desliza em 0,45 s até o lugar certo, onde fica até a próxima queda. Os pontos e a palavra são os do momento da
  parada e não mudam. Com "reduzir movimento" o item pula para o lugar depois dos 0,3 s. Vale no celular e na TV (o desenho
  é o mesmo).
- RN-5. **Bolinhas no lugar do "4/10".** Dez bolinhas numa coluna na borda direita, no meio da altura: cada queda feita fica na
  cor do seu resultado (ouro perfeito, verde bom, azul quase, vermelho longe), a da vez fica branca e maior, as que faltam
  ficam apagadas. Para leitor de tela: "Queda 4 de 10". Na TV o "4/10" continua.
- RN-6. **Mãozinha no lugar do texto de ajuda.** Uma mão desenhada no canto de baixo, à esquerda, aperta na hora em que o item
  chega ao lugar. Aparece na primeira queda da rodada enquanto este aparelho ainda não viu um toque que pontua, e na queda
  seguinte a uma que passou direto sem toque. Depois do primeiro toque que vale Perfeito, Bom ou Quase, não aparece mais na
  primeira queda. Não aparece na TV. Nunca fica em cima dos olhos, da boca nem do centro do lugar.
- RN-7. Pontos, níveis, velocidade, músicas, vozes, TV, controle e "Minhas imagens" não mudam.

## 3. Critérios de aceite
Tamanhos de toque: em pé 320×640, 360×640, 360×800, 390×844, 412×915 e 800×1280; deitado 844×390 e 640×360.

| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | um aparelho de toque nos 12 tamanhos (8 em tela cheia e 4 com o celular deitado e a barra do navegador à vista: 667×300, 568×320, 640×300, 640×280), em PT, EN e ES | aparece a tela de entrada ou a de início, com a aba larga e com a pequena | nenhum botão e nenhum texto do jogo fica embaixo da aba; o nome do jogo não encosta na barra 🏠 | `peluqueria/teste/pagina.test.js` |
| CA-2 | os mesmos 12 tamanhos e 3 idiomas | a tela de início aparece | Jogar está inteiro à vista e a tela não rola; as quatro escolhas têm 44 px ou mais de altura, nenhum nome cortado e letra de 15 px ou mais (13 px em 320 px; 14 px deitado) | `pagina.test.js` |
| CA-3 | a tela de início | é lida | não há imagem flutuando, botão de ajuda nem texto de ajuda; as luzes continuam | `pagina.test.js` |
| CA-4 | a rodada e o fim, em 360×640 e 640×360 de toque | aparecem | na rodada, nenhum botão, texto, bolinha ou mãozinha fica embaixo da aba, larga ou pequena; no fim, nada fica embaixo da aba pequena | `pagina.test.js` |
| CA-5 | a tela de início | toco em Jogar | a rodada aparece na hora, com o lugar do primeiro item brilhando e sem item; o número está desenhado e vai de 3 a 1; o botão de pausa não aparece e tocar não para nada; depois de 2,1 s o item cai e o botão de pausa volta; virar o celular durante a contagem refaz o desenho no tamanho da tela nova | `pagina.test.js` |
| CA-6 | os 22 personagens, em 360×640, 390×844, 844×390 e 640×360 | o número da contagem é desenhado | fica abaixo da barra do topo, acima dos olhos e fora do lugar que brilha quando há espaço ao lado | `pagina.test.js` |
| CA-7 | uma posição de parada e um lugar | o tempo passa | até 0,3 s o item está onde parou; de 0,3 a 0,75 s chega cada vez mais perto; de 0,75 s em diante está no lugar, com o giro do lugar; sem movimento, pula aos 0,3 s | `peluqueria/teste/jogo.test.js` |
| CA-8 | uma queda parada cedo demais (Longe) e outra que passou direto, no celular e na TV | passa 0,8 s | no primeiro quadro o item ainda está onde parou; depois está desenhado no lugar certo; pontos, categoria e multiplicador são os do momento da parada; com "reduzir movimento" não há quadro no meio do caminho | `pagina.test.js` |
| CA-9 | a rodada no celular | começa e avança | há 10 bolinhas no lugar do "4/10"; a da vez está marcada; cada queda feita tem a cor do seu resultado; o nome é "Queda N de 10" (EN "Drop N of 10", ES "Caída N de 10"); as bolinhas não encostam no botão de pausa, no ▶, nas palavras do resultado, na barra 🏠 nem nos olhos de nenhum personagem (360×640, 390×844 e 640×360) | `pagina.test.js` |
| CA-10 | a regra da mãozinha | é perguntada | aparece na 1ª queda sem ter aprendido; não aparece na 1ª queda depois de aprender; aparece na queda seguinte a uma sem toque; não aparece depois de um erro com toque nem com o item parado. A mão está solta antes, apertada na hora do alvo e solta depois | `jogo.test.js` |
| CA-11 | um aparelho que nunca jogou | joga | a mão está no canto de baixo à esquerda na 1ª queda e apertada na hora do alvo; depois de um toque que pontua o aparelho guarda que aprendeu, e a mão não volta na rodada seguinte nem depois de recarregar; um primeiro toque que cai longe não conta como aprendido; depois de uma queda sem toque ela volta na queda seguinte; na TV não há mão | `pagina.test.js` |
| CA-12 | cada par de personagem e item, em 320×640, 360×640, 390×844 e 640×360 | a mão é desenhada | cabe inteira na tela e não fica em cima dos olhos, da boca nem do centro do lugar | `pagina.test.js` |
| CA-13 | a contagem, a queda com a mão e o deslize | passam os quadros | nenhum degradê e nenhuma sombra borrada por quadro | `pagina.test.js` |
| CA-14 | a versão 0.9.0 | é publicada | versão igual nos três lugares; novidade da estante com a data do dia | `peluqueria/teste/arquivos.test.js`, `peluqueria/teste/sw.test.js`, `teste/novidades.test.js` |

Os testes que já existiam passam sem mudança, fora o que pedia itens flutuando na abertura: ele passa a pedir que não haja.

## 4. Telas e fluxo
Entrada → início (em cima: nome, níveis, "Quem aparece?"; faixa livre; embaixo: Jogar, TV, créditos) → Jogar → rodada, com a
contagem desenhada → dez quedas → fim. Nenhum botão novo. Saem um botão (❓) e uma tela (a da contagem, que virou desenho na
rodada). Quem vê o quê: o jogo é igual para todos, não há conta; a mãozinha depende só do que o aparelho guardou.

## 5. Dados
`peluqueria-pref`, guardado só no aparelho, ganha `aprendeu` (verdadeiro ou falso). Nada vai para fora.

Destino do que sai: os **itens flutuando** eram enfeite e saem; o **botão ❓ e o texto "Como jogar"** dão lugar à mãozinha, as
palavras e os pontos aparecem a cada queda e as regras continuam no `LEIA-ME.md` do jogo; a **tela da contagem** vira desenho
na tela da rodada; o **"4/10"** vira as bolinhas no celular e continua na TV.

## 6. Desempenho desde o desenho
- Volume: nenhuma imagem nova e nenhuma leitura nova da internet; o conjunto que o aparelho guarda não muda.
- A mão é desenhada uma vez num desenho escondido; cada quadro só a copia e traça um anel. O número é uma palavra por quadro,
  durante 2,1 s. O deslize só muda a posição do item, que já era uma cópia. As bolinhas são 10 elementos da página, trocados
  só quando a queda muda. Nenhum degradê e nenhuma sombra borrada por quadro (CA-13); orçamento igual ao da ficha
  `peluqueria-visual-novo.md` (CA-16 de lá).

## 7. Segurança, LGPD e diretrizes
Nenhum dado pessoal, nenhuma chamada nova para fora, nenhuma imagem nova. Som não muda (é do SonarONE). O único texto novo, o
nome das bolinhas para leitor de tela, sai em PT, EN e ES.

## 8. Fora desta versão
Mural no fim da rodada (etapa 2) e fantasia completa, que o dono não aprovou; som novo; as telas da TV e do controle (a TV
ficou para depois, dono em 23/Dez/2026); escolher "Quem aparece?" pela TV (Peluqueria #20). Vistos ao medir e não mexidos: a
tela do fim rola com o celular deitado (Peluqueria #30) e, em 320 px, os pontos com multiplicador encostam no botão de pausa
(Peluqueria #31). Vistos na revisão e não mexidos (Peluqueria #34): em 320×480 em pé a aba ainda cobre uma escolha, e em tela em pé
com menos de 600 px de altura o nome do jogo encosta no botão Saída, como já acontecia antes.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.9.0 | Ficha criada e aprovada ("Sim") | Dono |
| 24/Dez/2026 | 0.9.0 | Ao construir: o número da contagem vai para o lado quando o lugar que brilha chega até ele (RN-3, CA-6); o fim da rodada é conferido com a aba pequena (CA-4) | Construção |
| 24/Dez/2026 | 0.9.0 | Revisão independente: CA-1 e CA-2 passam a valer também com o celular deitado e a barra do navegador à vista (4 tamanhos); ali, com menos de 360 px de altura, o nome do jogo sai da tela de início e fica só na de entrada (RN-1); CA-5 confere virar o celular na contagem e CA-11 confere o primeiro toque que cai longe | Revisão |
