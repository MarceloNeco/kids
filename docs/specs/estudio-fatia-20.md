# Módulo de corte da Peluqueria, fatia 20: as costas na revelação

Item: PENDENCIAS #145 (raiz), pendência 62 do jogo. Quadro: `docs/quadro-de-projeto/estudio-de-corte/0-para-que-serve.md`,
seção 11, item 7 (dono, 27/Dez/2026: "mostrar de frente, de um lado, de outro, de trás") e item 24 (30/Dez/2026:
"Revelar de vários lados"; na figura da proposta, "Pode sim, seguir em frente."; depois, "Pode consertar tudo.").
É a segunda entrega da revelação de vários lados; a primeira é a ficha `estudio-fatia-19.md`, que continua valendo
no que esta não muda.

## 1. O que é

Hoje, no "pronto", a menina aparece de frente, de um lado, do outro lado e de frente de novo. Passa a dar a **volta
inteira**: de frente, de um lado, **de costas**, do outro lado, e termina de frente. De costas aparece o cabelo todo
visto por trás, com o corte, a tinta e a água que a criança fez. As costas também viram uma fotinho.

## 2. Quem vê o quê

Igual à ficha 19: criança a partir de 4 anos, nada depende de leitura, só celular e tablet. Um cliente sem pintura de
costas (hoje o menino) tem a revelação que tinha.

## 3. Números

| O quê | Valor | Onde mora |
|---|---|---|
| Ordem dos lados | frente, lado, costas, outro lado, frente | ordem das linhas de `views` em `clients.js` |
| Tempo de cada lado na tela | 1,6 s, como antes | `clients.js` (`reveal.hold`) |
| Fotinhos quando são quatro | no mínimo 44 pontos de largura na tela (com três ou menos, 56, como antes) | `studio.css` |
| Encaixe das colunas | de costas, da coluna 271 à 773; valem pelas colunas 745 a 295 da frente (ao contrário) | `clients.js` (`fits`) |
| Encaixe das alturas | de costas 113, 329, 530 e 1042 valem por 114, 320, 505 e 674 da frente | `clients.js` (`fits`) |
| Pinturas novas | 2 (corpo de costas com cabelo curtinho; cabelo comprido de costas), cerca de 180 KB as duas | `peluqueria/estudio/` |
| Preparar as costas | nenhuma tarefa da página passa de 400 ms aqui | medido no teste |

## 4. Regras

- **RN-86. As costas entram na volta.** No "pronto" os lados passam nesta ordem: frente, um lado, costas, o outro
  lado, e a frente de novo, onde fica. É a ordem de quem dá a volta na cadeira.
- **RN-87. As costas mostram o cabelo como ele está.** O corte, a tinta e a água aparecem de costas. Visto por trás, o
  lado esquerdo dela fica à esquerda da tela: o que de frente está na metade direita da tela, de costas está na metade
  esquerda, e vice-versa. A revelação não muda o cabelo.
- **RN-88. De costas não há rosto.** Não há sorriso, piscada nem susto de costas, e nada disso é desenhado por cima.
- **RN-89. As costas viram fotinho.** A fotinho das costas é pregada na ordem em que os lados passam. Com quatro
  fotinhos elas ficam um pouco menores e continuam sem cobrir o rosto, os botões, a barra do alto e a foto de "como
  chegou", e sem sair da tela, em pé e deitado, até o menor celular.
- **RN-90. As costas são só da revelação.** No salão, a roda continua virando só para o lado e de volta. Se a pintura
  de lado não chegar, a roda não vira para as costas.
- **RN-91. A pele e a cor de cabelo escolhidas valem de costas.** Orelhas, nuca e braços ficam com a pele escolhida; o
  cabelo curtinho e o comprido, com a cor escolhida; a camiseta continua branca.
- **RN-92. Quando as costas ficam de fora.** Se a pintura das costas não chegar, ou se o cabelo estiver com tranças (a
  pintura das tranças de costas não está no jogo), a volta é a de antes, sem as costas, sem erro. Se só a pintura de lado
  não chegar, a volta é frente, costas e frente, com duas fotinhos.
- **RN-93. Tocar na fotinho das costas mostra as costas**, como nas outras (RN-80 da ficha 19).

## 5. Critérios de aceite

Testes em `peluqueria/teste/estudio-costas.test.js`.

- **CA-184 (RN-86).** Dada a menina arrumada, quando toco em "pronto", então passam, nesta ordem, a frente, o lado, as
  costas, o outro lado e a frente, e no fim há quatro fotinhos nessa ordem.
- **CA-185 (RN-87).** Dado um corte curto feito só na metade esquerda da tela (de frente), então de costas o cabelo
  está curto na metade direita da tela e inteiro na esquerda.
- **CA-186 (RN-87).** Dada tinta rosa só na metade direita da tela (de frente), então de costas há rosa na metade
  esquerda e nenhum na direita.
- **CA-187 (RN-87).** Dado o cabelo molhado, então de costas o cabelo aparece molhado na tela e na fotinho (mais escuro
  que seco).
- **CA-188 (RN-87).** Dada uma revelação inteira, quando toco em "Cortar mais", então o cabelo de frente está igual ao
  de antes do "pronto", ponto por ponto, e o desfazer tem os mesmos passos.
- **CA-189 (RN-88).** De costas, a tela mostra o corpo de costas e nenhuma peça de rosto; a fotinho das costas é
  diferente da da frente e não tem o rosto (no lugar dos olhos há cabelo).
- **CA-190 (RN-89).** Em 320 x 480, 360 x 640, 390 x 844, 568 x 320, 844 x 390 e 820 x 1180, com as quatro fotinhos
  pregadas: cada uma tem 44 pontos de largura ou mais, está inteira dentro da tela e não cobre o rosto de quem está na
  tela, os botões, a barra do alto, a foto de "como chegou" nem outra fotinho.
- **CA-191 (RN-90).** No salão, a roda vai para o lado e volta para a frente, nunca para as costas; quando a pintura
  de lado não chega, a roda não aparece.
- **CA-192 (RN-91).** Com pele escura e cabelo preto escolhidos, de costas: um ponto da orelha, um da nuca e um do
  braço são escuros como a pele escolhida; o cabelo comprido é preto; com o cabelo cortado curto, o curtinho da cabeça
  é preto; a camiseta é clara.
- **CA-193 (RN-92).** Quando a pintura das costas não chega, a volta é frente, lado, outro lado, frente, com três
  fotinhos e sem erro. Com tranças, a mesma coisa. Quando só a pintura de lado não chega, a volta é frente, costas, frente, com
  duas fotinhos.
- **CA-194 (RN-93).** Um toque na fotinho das costas mostra as costas, e a fotinho fica marcada.
- **CA-195.** Preparar as costas não trava a página: nenhuma tarefa passa de 400 ms.
- **CA-196 (RN-87).** O cabelo inteiro de costas fica inteiro: sem corte nenhum, a vista de costas mostra a pintura do
  cabelo comprido inteira (nenhuma coluna cortada pelo encaixe).

Os arquivos (pinturas com cópia PNG, lista do `sw.js`, nomes que não se repetem) já são conferidos por
`estudio-arquivos.test.js`.

Depois da revisão independente e dos erros plantados (cada um falhou antes do conserto ou do aperto):

- **CA-197 (RN-87).** As pinturas das vistas chegam com um cliente já sentado (a menina ou o menino): em nenhum quadro
  da tela o cabelo de quem está sentado vira o cabelo de uma vista.
- **CA-198 (RN-91).** De costas, com o cabelo cortado curtinho e a pele escolhida, não sobra faixa clara entre o cabelo
  curtinho e o pescoço, em quatro combinações de pele e cor; e o cabelo dos lados da cabeça, bem acima das orelhas, tem
  o tom do meio da cabeça.
- **CA-199 (RN-92).** A pintura das costas foi pedida e nunca chega: a roda de virar aparece assim que o lado chega, e a
  volta é a de antes, com três fotinhos.
- **CA-200 (RN-89).** Com três fotinhos (com tranças, ou sem a pintura das costas), elas têm o tamanho de três desde a
  primeira, também depois de um toque no meio da volta.
- **CA-201 (RN-88).** A fotinho das costas mostra do alto da cabeça até abaixo dos ombros: cabelo e camiseta.
- **CA-192, mais um caso (RN-91).** Pele clara com cabelo preto e pele escura com cabelo loiro: o cabelo curtinho tem a
  cor do cabelo e as duas orelhas a cor da pele.

## 6. Critérios antigos que mudam

- Ficha 19, CA-162, CA-163, CA-169 a CA-172, CA-176, CA-180 e CA-181 (a ordem e o número de fotinhos): a volta passa
  a ter as costas entre os dois lados, e as fotinhos da menina passam a ser quatro. O que cada um exige além disso não
  muda.
- Ficha 19, RN-79 e CA-168 (o tamanho das fotinhos): com quatro fotinhos o mínimo passa de 56 para 44 pontos.
- Ficha 14 (`looks.js`): um corpo que não é de cabelo crespo pode dizer onde está o cabelo curtinho por contorno
  (`cap`), como o do menino; ali dentro é cabelo, fora é pele ou roupa. Os corpos que já existiam não mudam.
- Ficha 19, CA-165 e CA-168: com tranças as costas ficam de fora (três fotinhos, como antes); o CA-168 mede as três
  fotinhos sem a pintura das costas, e as quatro são medidas no CA-190 desta ficha. CA-172: a volta sem fotinhos é a de
  quem não recebe nem a pintura de lado nem a de costas. CA-174: as vistas montadas passam a incluir a de costas.
- Ficha 16, CA-108 (as pinturas de lado nunca chegam): a vista de costas existe mesmo assim, porque tem as pinturas
  dela, mas a roda de virar continua sem aparecer.
- Ficha 4 (água), CA-6, e ficha 2, CA-26 e CA-32: a medida do pedaço solto passa a contar como ligação a tinta acima de
  40 (era 60). Está explicado na ficha 2, "Como se mede o pedaço solto".

## 7. Fora desta versão

- Tranças vistas de costas (a pintura existe em `frentes/passagens/materiais/estudio-costas/gerado/`, falta recortar
  as tranças e dizer de onde nascem).
- Cortar, pintar ou pentear de costas no salão.
- O menino de lado e de costas.
- Música ou som próprio da volta (é do SonarONE).

## 8. Notas técnicas

- As costas são mais uma linha de `views` (`girl-back`), entre o lado e o outro lado; `only: 'reveal'` diz que a roda
  do salão não vai até ela. O encaixe das colunas é ao contrário (`fits.of` de 745 para 295), como o do outro lado, mas
  a pintura não é espelhada.
- As duas pinturas foram recortadas por programa das que já estavam pagas (`back.py` em
  `frentes/passagens/materiais/estudio-costas/`): cabeça do tamanho da de frente, tom do cabelo e da pele acertado pelo
  da vista de lado, comprimento do cabelo encurtado para terminar onde termina de lado. Nenhum crédito gasto.
- De costas não há contorno de rosto: a linha diz `cap`, o contorno do cabelo curtinho, e `looks.js` troca a cor do
  cabelo ali dentro e a da pele fora.
- Na nuca e junto das orelhas o cabelo curtinho da pintura vai sumindo na pele aos poucos. Da altura `nape` para baixo,
  perto da borda do contorno, só os pontos escuros contam como cabelo; os claros são pele e tomam a pele escolhida. No
  alto da cabeça não há pele: ali tudo dentro do contorno é cabelo.
- A tela pede cada vista sozinha (`studio.js`, uma chamada de `hair.views` por vista): cada uma espera só as pinturas
  dela, e a roda do salão não espera a pintura das costas. Montar uma vista pinta nas folhas da tela: quem está sentado
  é pintado de novo na mesma vez, antes de a tela ser desenhada (`views` em `hair.js`).
- Montar as duas vistas para a página por cerca de 190 ms de cada vez nesta máquina (limite do CA-195: 400 ms). Uma
  primeira tentativa de montar uma vista por vez dentro do motor foi tirada: ela é que causava a falha 1 da revisão, e
  nenhum teste provava que era precisa.
- As fotinhos são menores quando são quatro: contam os lados da volta que dá para mostrar e o outro lado enquanto ele
  ainda está sendo montado (`sized` em `studio.js`).

## Histórico

- 30/Dez/2026: primeira versão.
- 30/Dez/2026 (segunda): revisão independente, uma rodada: "não pode publicar", 4 falhas reproduzidas (2 altas, 1 média,
  1 baixa), cada uma com teste vermelho antes do conserto (CA-197 a CA-200). (1) Enquanto as vistas eram montadas, o
  cabelo da vista de lado aparecia por um instante em quem estava sentado, até no menino: vinha de montar uma vista por
  vez sem pintar de novo quem está sentado em cada vez. (2) De costas, com pele escura e cabelo curtinho, ficava uma
  faixa clara na nuca. O primeiro conserto, olhado na tela antes de seguir, deixou os lados do alto da cabeça com cor
  de pele: a regra da borda passou a valer só da orelha para baixo (`nape`), e o teste ganhou a medida dos lados.
  (3) A roda de virar e o lado esperavam a pintura das costas. (4) Três fotinhos ficavam do tamanho de quatro depois de
  um toque. Erros plantados, um de cada vez: dos 16 da primeira rodada 13 pegos; os três que escaparam ganharam teste
  (cabelo curtinho sem cor e contorno que engole as orelhas: mais um caso em CA-192; fotinho das costas com o quadro da
  frente: CA-201).
