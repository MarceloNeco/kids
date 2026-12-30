# Módulo de corte da Peluqueria, fatia 19: a revelação de vários lados (primeira entrega: frente e os dois lados)

Item: PENDENCIAS #145 (raiz), pendência 61 do jogo. Quadro: `docs/quadro-de-projeto/estudio-de-corte/0-para-que-serve.md`,
seção 11, itens 13 ("cortar de outros ângulos, sem 3D") e 24 (a tela que o dono aprovou em 30/Dez/2026: "Pode sim,
seguir em frente."). A figura aprovada está em `frentes/passagens/materiais/estudio-revelacao/proposta-revelacao.jpg`.

Esta ficha vale para a primeira entrega. A segunda (as costas) tem ficha própria.

## 1. O que é

Hoje, no "pronto", a menina aparece só de frente. Passa a aparecer **um lado de cada vez, grande, passando sozinho**:
de frente, de um lado, do outro lado, e termina de frente, sorrindo. Cada lado vira uma **fotinho pregada no alto**, ao
lado da foto de "como chegou". Tocar numa fotinho mostra aquele lado de novo. Corte, tinta e trança aparecem em todos os
lados. Não há giro em 3D: é uma pintura por lado, como no salão.

## 2. Quem vê o quê

Quem brinca: criança a partir de 4 anos. Nada depende de leitura: as fotinhos são desenhos, sem palavra.
Só no celular e no tablet, como o resto do módulo. Um cliente que não tem pintura de lado (hoje o menino e os outros)
tem a revelação de antes: só de frente, com a foto de "como chegou".

## 3. Números

| O quê | Valor | Onde mora |
|---|---|---|
| Ordem dos lados | frente, lado, outro lado, frente | ordem das linhas de `views` em `clients.js` |
| Tempo de cada lado na tela | 1,6 s | `clients.js` (`reveal.hold`) |
| Fotinho | no mínimo 56 pontos de largura na tela; a de "como chegou" continua a maior | `studio.css` |
| Onde ficam as fotinhos | celular alto em pé (largura até 10/18 da altura): no alto, ao lado da foto de "como chegou"; nas outras telas: embaixo, à esquerda | `studio.css` |
| O outro lado | montado no primeiro "pronto" e jogado fora quando um cliente senta | `hair.js` |
| Preparar o outro lado | nenhuma tarefa da página passa de 400 ms aqui | medido no teste |

## 4. Regras

- **RN-76. Os lados passam sozinhos.** No "pronto", a menina aparece de frente sorrindo; depois de 1,6 s, de um lado;
  depois, do outro lado; e volta para a frente, onde fica. O som de "pronto" toca uma vez, no começo, como hoje.
- **RN-77. Cada lado mostra o cabelo como ele está.** O corte, a tinta, a água e a trança de cada lado são os que a
  criança fez: o lado que ela via no salão aparece como ela deixou, e o outro lado mostra a outra metade do cabelo (um
  corte feito só de um lado aparece só nesse lado). O outro lado é a mesma pintura de lado, espelhada. A revelação não
  muda o cabelo de nenhum lado.
- **RN-78. Ela sorri de lado.** De lado, quando ela sorri, a pintura do corpo é trocada inteira pela pintura dela
  sorrindo (a boca aberta muda o perfil: uma peça por cima deixaria a boca calma aparecendo na frente). Fora do rosto
  as duas pinturas são iguais. A pintura do sorriso acompanha a cor de pele e de cabelo escolhida.
- **RN-79. Cada lado vira uma fotinho.** Quando um lado sai da tela, uma fotinho dele é pregada, na ordem em que
  passaram. No fim há três fotinhos (frente, lado, outro lado), cada uma com o rosto sorrindo. As fotinhos não cobrem o
  rosto, nem os botões, nem a barra do alto, nem a foto de "como chegou", em pé e deitado, até o menor celular: em
  celular alto, em pé, ficam no alto, ao lado da foto de "como chegou"; nas outras telas, embaixo, à esquerda.
- **RN-80. Tocar numa fotinho mostra aquele lado.** O passeio para, o lado tocado aparece grande e fica. A fotinho do
  lado que está grande fica marcada. Se o passeio ainda não tinha terminado, as fotinhos que faltavam são pregadas na
  hora. Tocar na de "como chegou" não faz nada.
  Uma fotinho que ainda não podia ser feita (o outro lado ainda não estava pronto) é pregada quando o lado fica pronto,
  sem mudar o lado que está grande.
- **RN-81. Os botões valem o tempo todo.** "Cortar mais" e "Outro cliente" estão na tela desde o começo do passeio.
  "Cortar mais" volta ao salão de frente, com o cabelo como estava e com o que dava para desfazer; a revelação seguinte
  começa de novo, com fotinhos novas. Nada é guardado no aparelho.
- **RN-82. Com menos movimento.** Para quem pediu menos movimento, as fotinhos aparecem sem animação; o passeio e as
  fotinhos são os mesmos.
- **RN-83. Quem não tem lado.** Um cliente sem pintura de lado, ou cuja pintura de lado não chegou, tem a revelação de
  frente, sem fotinhos e sem erro. Um lado que não pode mostrar o cabelo como está (trança num lado sem a pintura das
  tranças) fica de fora do passeio.
- **RN-84. O salão não muda.** O botão de virar a cabeça continua mostrando um lado só. O outro lado existe só na
  revelação.
- **RN-85. Leve.** O outro lado usa as mesmas pinturas do lado que já existe: não baixa arquivo a mais além da pintura
  do sorriso. É montado só no primeiro "pronto" de um cliente que tem lado e jogado fora quando um cliente senta.

## 5. Critérios de aceite

- **CA-162 (RN-76).** Dada a menina arrumada, quando se toca em "pronto", então a tela mostra, nesta ordem: a frente, o
  lado, o outro lado e a frente; cada um dos três primeiros fica na tela entre 1,2 s e 2,4 s; no fim a vista é a da
  frente, ela sorri e o passeio parou.
- **CA-163 (RN-76).** O som de "pronto" toca uma vez em toda a revelação.
- **CA-164 (RN-77).** Dado um corte curto feito só na metade direita da tela (de frente), então, na revelação, o lado
  mostra bem menos cabelo abaixo do queixo que o outro lado; com o corte na metade esquerda, é o contrário.
- **CA-165 (RN-77).** Dado o cabelo pintado só numa metade, então só o lado dessa metade aparece com a cor. Dadas
  tranças no cabelo, então os dois lados aparecem com trança.
- **CA-166 (RN-77).** O outro lado é desenhado espelhado: com o cabelo inteiro, a tela do outro lado é a tela do lado
  virada da esquerda para a direita.
- **CA-167 (RN-78).** De lado, na revelação, a pintura do sorriso está na tela e a do rosto calmo não; do pescoço para
  baixo e atrás da orelha as duas pinturas são iguais; com outra cor de pele, a pintura do sorriso tem a cor escolhida.
  No salão, de lado, sem sorriso, a pintura do sorriso não aparece.
- **CA-168 (RN-79).** No fim do passeio há a foto de "como chegou" e três fotinhos, cada uma com tinta de cabelo e de
  pele, diferentes entre si; com cada um dos três lados na tela, nenhuma fotinho cobre o rosto, nem os botões, nem a
  barra do alto, nem a foto de "como chegou"; todas inteiras na tela, com 56 pontos de largura ou mais; em 320 x 480,
  390 x 844, 844 x 390, 568 x 320 e 1024 x 768.
- **CA-169 (RN-80).** Dado o passeio no primeiro lado, quando se toca na fotinho da frente, então a frente aparece e
  fica (depois de 3 s a vista é a mesma), as três fotinhos estão pregadas e só a da frente está marcada. Quando se toca
  na de um lado, então aquele lado aparece, fica, e só a fotinho dele está marcada.
- **CA-170 (RN-81).** Dado o passeio no meio, quando se toca em "Cortar mais", então o salão volta de frente, com a
  mesma contagem de cabelo e os mesmos passos de desfazer de antes do "pronto", sem fotinhos na tela; um novo "pronto"
  faz o passeio de novo, com três fotinhos no fim. "Outro cliente" no meio do passeio leva à escolha, e o cliente
  seguinte não herda fotinhos.
- **CA-171 (RN-82).** Com menos movimento pedido, o passeio acontece e as fotinhos não têm animação.
- **CA-172 (RN-83).** O menino tem a revelação de frente, sem fotinhos, sem erro. Sem as pinturas de lado da menina
  (não chegaram), a revelação dela é de frente, sem fotinhos, sem erro.
- **CA-173 (RN-84).** No salão, antes e depois de uma revelação, virar a cabeça duas vezes volta para a frente, e a
  vista do meio é sempre o lado (o outro lado não entra na roda).
- **CA-174 (RN-85).** Antes do primeiro "pronto" o outro lado não existe; durante a revelação existe; depois que um
  cliente senta, não existe mais. Durante a revelação nenhuma tarefa da página passa de 400 ms. A página não pede nada
  de fora.
- **CA-175.** Todo arquivo novo de `estudio/` está na lista do `sw.js` do jogo, com cópia PNG ao lado de cada WebP.
- **CA-176 (RN-77).** Dado um corte feito de lado, no salão, quando se faz a revelação, "Cortar mais" e se vira a
  cabeça, então o lado tem a mesma contagem de cabelo de antes (a revelação não muda o cabelo de nenhum lado).

- **CA-177 (RN-77).** Com pele ou cor de cabelo escolhida, no outro lado tudo é desenhado espelhado junto: corpo, rosto
  e cabelo; de lado e de frente nada está espelhado.
- **CA-178 (RN-78).** De lado, os dentes dela continuam brancos em toda pele (no máximo 5 % dos pontos dos dentes mudam),
  e a pele em volta da boca muda de cor.
- **CA-179 (RN-79).** Com o cabelo molhado, o cabelo de cada fotinho é mais escuro que o da fotinho com o cabelo seco
  (pelo menos 15 %).
- **CA-180 (RN-80).** Dado o outro lado ainda não pronto, quando se toca numa fotinho, então o passeio para, e a
  fotinho do outro lado é pregada quando ele fica pronto, sem mudar o lado que está grande.
- **CA-181 (RN-85).** Dado o outro lado que leva um segundo para ficar pronto, o passeio espera por ele e o mostra.
- **CA-182 (RN-83).** Com tranças e sem a pintura das tranças de lado, a revelação é de frente, sem fotinhos, sem erro.
- **CA-183 (RN-79).** Cada fotinho mostra o rosto sorrindo (é diferente da mesma fotinho feita com o rosto calmo).

## 6. Critérios antigos que mudam

- Fatia 16, RN-52 e o critério que diz "Pronto, de lado, revela de frente": continua começando e terminando de frente;
  passa pelos lados no meio.
- Fatia 16, CA-109: uma vista que copia outra (`like`) tem as pinturas da linha que copia.
- Fatia 17, CA-132: a bochecha é medida com o rosto calmo, porque agora ela sorri de lado quando a trança fica
  pronta.
- Fatia 16: "uma vista não tem peça de rosto": a vista de lado da menina passa a ter o sorriso (RN-78). Susto e
  piscar de lado continuam fora.
- Fatia 6 (a foto de antes): a foto continua igual e no mesmo canto; ganha as fotinhos ao lado.

## 7. Fora desta versão

As costas (segunda entrega: pinturas novas já feitas, em `frentes/passagens/materiais/estudio-costas/`); virar a
cabeça para o outro lado no salão; o menino e os outros clientes de lado; susto e piscar de lado; uma passagem suave
entre um lado e o outro; guardar ou
compartilhar as fotos; uma música própria da revelação (é do SonarONE; o som de "pronto" é o de hoje).
A trança feita de frente aparece nos lados como hoje ao virar a cabeça (quanto de trança, não qual mecha).

- Conhecido e deixado: num aparelho quatro vezes mais lento, montar o outro lado com pele e cabelo escolhidos trava
  a página por cerca de 0,9 s (medido pela revisão; no computador do teste, até 0,24 s). Em tela com menos de 320 pontos
  de largura a terceira fotinho passa da borda. Se só a pintura do sorriso de lado não chegar, a menina fica calma de
  lado e o outro lado fica de fora.

## 8. Notas técnicas

- O outro lado é uma linha de `views` com `flip: true` e `like` (a linha que ela copia), que casa com as colunas da
  outra metade do cabelo (`fits.of` ao contrário: de 520 para 295). O motor aceita colunas ao contrário (`carry`) e a
  tela desenha espelhado (`#client.flip`).
- O motor aceita mais de uma vista por cliente: a roda do salão usa a primeira que não é espelhada (`mate`); a
  revelação pede cada uma pelo nome (`hair.sides()`, `hair.toward(id)`); de uma vista para outra o cabelo passa pela
  frente, sem mostrar (`turnTo`, `lend`).
- O sorriso de corpo inteiro: `whole: true` na linha da vista; a tela esconde o corpo enquanto ele aparece
  (`#client.whole`), e a troca de cor o trata como um corpo. A pintura `side-girl-short-smile` foi feita por programa
  (`frentes/passagens/materiais/estudio-lado/smile.py`), sem crédito.
- A fotinho de cada vista é feita por `hair.shot`, com o enquadramento da linha (`snap`).

## Histórico

- 30/Dez/2026: primeira versão, depois do "pode" do dono na figura da proposta.
- 30/Dez/2026 (segunda): antes dos testes, um rascunho do código numa cópia à parte mostrou três coisas, e a ficha mudou
  primeiro. (1) O sorriso de lado não pode ser uma peça por cima do rosto: a boca aberta muda o perfil e a boca calma
  aparecia na frente; passou a ser a pintura do corpo inteira, trocada (RN-78, CA-167). (2) No alto, as fotinhos cobriam
  o rosto em tela baixa ou deitada: ficam no alto só em celular alto, em pé; nas outras telas, embaixo, à esquerda
  (RN-79, CA-168, agora também em 568 x 320). (3) Com dois lados, corte, tinta e trança só chegavam ao primeiro lado
  visitado, porque a memória da última virada era uma só por cliente: cada lado guarda a sua (CA-164, CA-165). Os
  critérios foram numerados de novo (CA-162 a CA-176), porque a fatia 18 usou até o CA-161.
- 30/Dez/2026, depois da revisão independente ("não pode publicar", 5 achados reproduzidos: 1 alto, 1 médio, 3 baixos),
  cada um com teste vermelho antes do conserto. (1) Alto: com pele ou cor de cabelo escolhida, o corpo do outro lado era
  espelhado duas vezes (ficava ao contrário sob o cabelo espelhado), porque o corpo colorido é uma tela dentro de
  `#figure`: o espelho vale só para o que está direto em `#client` (CA-177). (2) De lado, os dentes pegavam a cor da pele
  nas peles escuras: a linha do lado ganhou `teeth`, o contorno dos dentes na pintura do sorriso, e o que tem pouca cor ali
  dentro não é pele (CA-178). (3) As fotinhos mostravam o cabelo seco: a fotinho usa o mesmo estilo de cabelo molhado da
  tela (CA-179). (4) Um toque numa fotinho antes de o outro lado ficar pronto deixava esse lado de fora para sempre
  (CA-180). (5) Regras sem teste: a espera pelo outro lado (CA-181), tranças sem a pintura de lado (CA-182), o sorriso
  nas fotinhos (CA-183); o CA-174 mede também com pele e cabelo escolhidos. **Um teste que atrasa pinturas já vistas
  precisa desligar o cache do navegador: sem isso a página nem pede o arquivo.**
