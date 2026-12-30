# Mão na Massa — os comandos sempre na tela, em qualquer tamanho

Ficha da segunda fatia do "nada tapa nada" (PENDENCIAS #156; pendência 45 do jogo). A primeira fatia
(`mao-na-massa-nada-tapa-nada.md`, 0.19.0) cuidou do cozinheiro nos passos da receita e da família à mesa.

## Pedido do dono (30/Dez/2026)

"Otimiza isso para celular, tablet, televisão, sei lá, né, para widescreen, celular em pé, deitado, tá? Para não sumir os
comandos da tela, uma coisa não tampar a outra. Você consegue simular isso, tá? E pode colocar no ar. Não vou conseguir
testar agora."

## O que foi visto antes de mexer (fato, medido em 12 tamanhos de tela, com o 3D ligado)

1. Cardápio no tablet (em pé e deitado) e no computador pequeno: o botão verde "Cozinhar" flutua em cima dos cartões das
   receitas. No álbum, no cardápio e no fim da receita, a bolinha da música fica em cima de cartões e de texto.
2. Cozinha no celular em pé: o nome da receita é cortado ("Bolo de ...") e encosta no botão de ouvir o passo.
3. Celular deitado: dentro dos lugares, o nome do lugar fica em cima da frase "Daqui ainda falta".
4. Ficha da receita: o botão "Vamos buscar!" fica em cima da lista de ingredientes em alguns tamanhos.
5. Fim da receita, depois de rolar a página: os botões passam por baixo da barra 🏠 🚪.
6. Entrada no celular e no tablet em pé: a aba "Tela inteira" (grande nos primeiros 5 segundos) fica em cima do nome do jogo.
   No celular deitado, a dica do volume fica em cima da linha da versão.
7. Televisão e tela larga (1920 × 1080, 2560 × 1080): tudo fica miúdo. O cardápio ocupa um quarto da tela e as letras dos
   nomes dentro dos lugares mal se leem.
8. Lavar as mãos (desenho simples, sem 3D) no tablet deitado: o botão "Esfregar" fica escondido atrás da prateleira dos
   utensílios.

## Regras

- **R1. Tamanhos.** O jogo é conferido em: celular em pé (360 × 640 e 390 × 844), celular deitado (640 × 360 e 844 × 390),
  tablet em pé (601 × 962 e 768 × 1024), tablet deitado (962 × 601 e 1024 × 768), computador e televisão (1280 × 720,
  1920 × 1080) e tela larga (2560 × 1080).
- **R2. Comando inteiro e livre.** Todo botão de uma tela está inteiro dentro da tela, ou dentro de uma lista que rola e
  deixa chegar nele. Nenhum botão fica debaixo de outra coisa.
- **R3. O que fica parado sobre uma página que rola é uma faixa.** Só uma faixa inteira, de lado a lado, em cima ou
  embaixo, pode ficar parada enquanto a página rola (a barra 🏠 🚪, o botão "Cozinhar", a bolinha da música moram nela).
  Botão ou bolinha solta por cima de cartão ou de texto, não.
- **R4. Texto inteiro.** Nenhum texto é cortado pela caixa dele nem trocado por "...". Nenhum texto fica em cima de outro
  texto ou de um botão. (As áreas de toque invisíveis da cena 3D e a mãozinha de dica, que é passageira, não contam.)
- **R5. Sem rolar de lado.** Nenhuma tela rola para o lado.
- **R6. Tela grande, coisas grandes.** Acima de 1280 × 720 tudo cresce junto com a tela (a medida de base das letras, que
  é 16 pontos, passa a ser 1,25 % da largura ou 2,22 % da altura, a menor das duas, até 48). Em 1920 × 1080 isso dá 24.
  Abaixo de 1280 × 720 nada muda.
- **R7. Letra mínima.** Nenhum texto tem menos de 9 pontos; em tela de 1920 × 1080 ou maior, menos de 13.
- **R8. Os três idiomas.** Vale em português, inglês e espanhol (o espanhol tem as frases mais compridas).
- **R9. Nada some.** Nenhum botão, texto ou função de hoje é tirado para caber. O que não cabe muda de lugar ou de tamanho.
- **R10. Sem 3D.** No desenho simples (aparelho sem 3D) valem R2 e R5 na cozinha (escolher o utensílio, lavar as mãos e cortar):
  nenhum botão fora da tela nem debaixo de outra coisa. A página dele continua rolando como antes.

## Critérios de aceite

Todos medidos por `cozinha/teste/layout.js` (o medidor anda pelo jogo inteiro: entrada, cardápio, ajuda, prêmios, álbum,
ficha da receita, cidade, os 9 lugares, escolher o utensílio, lavar as mãos, todos os passos do bolo de cenoura, a mesa e o
fim da página), nos arquivos `cozinha/teste/layout-*.test.js`.

- **CA-1.** Dado o jogo em cada tamanho de R1, com o 3D ligado, em português. Quando a criança passa por todas as telas.
  Então nenhum botão está fora da tela nem debaixo de outra coisa (R2), em nenhuma tela, com a página no começo, no meio
  e no fim.
- **CA-2.** Dado o mesmo. Então nada parado fica sobre a página que rola, a não ser faixas inteiras (R3).
- **CA-3.** Dado o mesmo. Então nenhum texto está cortado, nem em cima de outro texto ou botão (R4).
- **CA-4.** Dado o mesmo. Então nenhuma tela rola de lado (R5).
- **CA-5.** Dado o jogo em 1920 × 1080 e em 2560 × 1080. Então a medida de base das letras é 24, e o botão "Cozinhar" tem
  pelo menos 5 % da altura da tela. Dado o jogo em 1280 × 720 ou menor. Então a medida de base é 16 (R6).
- **CA-6.** Dado cada tamanho de R1. Então nenhum texto à vista tem menos de 9 pontos, e em 1920 × 1080 ou maior, menos
  de 13 (R7).
- **CA-7.** Dado o jogo em espanhol no celular em pé (360 × 640) e em inglês no tablet deitado (962 × 601). Então valem
  CA-1 a CA-4 (R8).
- **CA-8.** Dado o jogo sem 3D (desenho simples) em 962 × 601 e em 390 × 844. Quando a criança escolhe o utensílio e lava
  as mãos. Então valem CA-1 e CA-4 nessas telas (R10).
- **CA-9.** Dado o que existia na 0.19.0. Então todos os testes de antes continuam passando sem mudança que os afrouxe (R9).
- **CA-10 (testar o teste).** Dado um erro plantado (o botão "Cozinhar" volta a flutuar; um título volta a ser cortado; a
  medida de base não cresce). Então o medidor acusa cada um.

## Desempenho desde o desenho

Nada novo é buscado nem guardado. As faixas são dois enfeites de página; a medida de base é uma linha de estilo. Nenhum
desenho a mais por quadro nas cenas 3D.

## Fora desta versão

- A cidade vista de perto e o que acontece dentro dos lugares em 3D (nomes sobre o espantalho, as galinhas e a vaca;
  carros sobre o cozinheiro; cozinheiro na frente do ninho, da parreira e dos canteiros): terceira fatia.
- Telas com menos de 360 pontos de largura.
- As outras telas do desenho simples (cidade e lugares desenhados), e as faixas e os textos (R3 e R4) no desenho simples.
- As peças comuns da estante (barra 🏠 🚪, bolinha da música, aba "Tela inteira") não mudam: o jogo é que abre espaço.
- Controle remoto da televisão (andar pelos botões com as setas).

## Histórico

- 30/Dez/2026: ficha escrita depois do pedido do dono e de uma varredura em 12 tamanhos de tela.
- 30/Dez/2026: testes gravados vermelhos (15 testes, 1.529 achados de 253 tipos). Antes do código o medidor foi corrigido
  em três pontos, porque acusava o que não é defeito: o que um quadro com rolagem esconde, as áreas de toque invisíveis
  sobre a cena 3D e os títulos só para leitor de tela. R10 foi estreitada: no desenho simples valem os botões (R2) e a
  rolagem de lado (R5); a página dele continua rolando.
- 30/Dez/2026: construído na Mão na Massa 0.20.0 (estante 238), em `cozinha/estilo.css`, `cozinha/index.html` e três
  linhas de código (`passos.js`: a classe `lavando`; `places3d.js`: a área de toque de uma coisa à vista fica inteira
  dentro da cena; `app.js`: quantas coisas faltam, `--n`). O que mudou: faixas inteiras em cima e embaixo nas páginas
  que rolam (cardápio de tablet e computador, ficha da receita, álbum), com o "Cozinhar" e o "Vamos buscar" dentro da
  faixa de baixo; a base das letras cresce com a tela acima de 1280 × 720 (24 em 1920 × 1080); nome da receita e do
  lugar em duas linhas em vez de "..."; a entrada, em pé, deixa uma faixa livre para a aba "Tela inteira" e, deitada,
  o nome do jogo cabe numa linha nos três idiomas; lavar as mãos em 3D cabe na tela sem rolar; o fim da receita não
  rola a página (as palavras, os botões e o cartão rolam na própria caixa); nomes dos produtos em duas linhas.
  Duas frutas iguais encostadas no pomar ficaram aceitas pelo medidor (tocar em qualquer uma colhe a mesma fruta).
- 30/Dez/2026: erros plantados (CA-10), um de cada vez numa cópia: sem a base maior nas telas grandes, `layout-wide` falha;
  com a faixa do "Cozinhar" sem tinta, `layout-tablet` falha; com os nomes dos produtos de volta ao "...", `layout-phone`
  falha. Dois erros plantados antes não mudavam nada na tela e por isso não provavam nada: foram trocados.
- 30/Dez/2026: **uma revisão independente** (outro modelo, sem contexto): "pode publicar", nada crítico nem alto, 8 achados
  reproduzidos (2 médios, mais velhos que esta entrega; 6 baixos). Passa do limite de 5 do método, então a entrega foi
  repartida: cinco consertados aqui, cada um com teste vermelho antes (`cozinha/teste/layout-edges.test.js`), três ficaram
  anotados (`cozinha/PENDENCIAS.md` 48).
  - **CA-11** Dado que estou na cozinha escolhendo o utensílio, Quando toco na seta de voltar, Então a cozinha sai da
    página e a página não fica mais alta que a tela (a cozinha ficava inteira debaixo da vila; uma tela que não é a da
    vez nunca fica na página: `.tela:not(.ativa)`).
  - **CA-12** Dado as animações desligadas e uma tela larga, Quando entro no rio, Então a pescaria tem o tamanho da água
    (era medida cedo demais, com altura 1: sem menino, sem peixe, sem anzol).
  - **CA-13** Dado o celular deitado em espanhol ou inglês, Quando abro o jogo, Então o nome do jogo não fica debaixo da
    aba "Tela inteira", mesmo larga como nos primeiros segundos.
  - **CA-14** Dado o álbum rolado, Quando toco na faixa de baixo, Então nada atrás dela recebe o toque.
  - A foto da família nunca sai com alguém de olhos fechados (a piscada é nova): ficha `mao-na-massa-bonecos.md`.
  - Um teste a mais, que a revisão não pediu: nome comprido de receita em 360 × 640, nos três idiomas (`layout-more`).
