# Peluqueria, cortar cabelo — fatia 12: trança da cor da tinta, e água na trança

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #50.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, itens 9 e 20).
De onde vem: o dono, em 28/Dez/2026, sobre uma trança laranja com castanho: "esse laranja misturado com castanho, isso não
faz sentido. O cabelo pronto de uma cor só tá legal". E os achados da revisão da fatia 8 que ficaram para depois.

Esta ficha troca as regras RN-5 (o que fica na gaveta), RN-7 (a trança tinha sempre as cores da pintura) e RN-8 da
fatia 8, e os critérios CA-6 e CA-9 de lá. O resto da trança (fatias 8, 10 e 11) continua igual.

## 1. O que é

A criança pinta o cabelo de rosa e faz a trança: a trança sai rosa, inteira, da raiz às pontas, também o cabelinho
entre as tranças e junto da testa. Os anéis continuam dourados e a pele fica limpa. Com trança no cabelo, o
borrifador e o secador continuam na gaveta.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Cor da trança | uma só: a que a maior parte do cabelo à vista tem quando a trança começa, contando "sem tinta" como uma cor |
| Como a cor é feita | igual à tinta do cabelo solto: a luz da cor, depois o tom |
| `spare` (novo, na linha do cliente) | pintura só do que não leva tinta: 9 anéis e uma dobra da orelha (`braids-spare`, 16 KB) |
| `scalp` (novo, na linha do cliente) | pintura só do cabelo curtinho dela, recortada do corpo (`girl-scalp`, 25 KB): pega a tinta por baixo das tranças |
| Quando a cor é feita | uma vez, ao pegar a trança; de novo só se a cor mudar; menos de 100 ms, e 400 ms com o processador 4 vezes mais lento |
| Gaveta com trança | pente, borrifador, secador, trança, desfazer e pronto |

## 4. Regras

- **RN-22. Uma cor só.** A trança tem uma cor só, da raiz às pontas. É a da maior parte do cabelo à vista. Uma mecha
  colorida pequena não muda a trança; o pente devolve o cabelo solto com as cores que tinha.
- **RN-23. Raiz também.** Em cabelo pintado, o cabelo curtinho entre as tranças e junto da testa tem a cor da trança.
- **RN-24. Pele e anéis.** Os anéis dourados, a orelha e o rosto ficam como na trança sem tinta.
- **RN-25. A cor acompanha o cabelo.** Desfeita a trança e mudada a tinta, a trança seguinte tem a cor nova; sem tinta,
  volta a ser a da pintura. Desfazer devolve a trança com a cor que ela tinha.
- **RN-26. Sem furinhos.** A pintura da trança não tem furos no meio das tranças (o recorte tinha deixado uns 530
  pontinhos, que apareciam claros ou castanhos na trança pintada).
- **RN-26a. Sem borda recortada.** A beirada da trança junto da testa e das têmporas é suave, também pintada, e isso
  não encurta nem parte a trança que passa ao lado da orelha (as regras da fatia 11 continuam valendo).
- **RN-27. Água na trança.** O borrifador molha quando o dedo passa no cabelo à vista, na trança também, até as pontas,
  e o secador seca do mesmo jeito. Onde só há parede ou camiseta não molham.
- **RN-28. Sem uma das pinturas.** Se `spare` ou `scalp` não chegar, a trança funciona do mesmo jeito: os anéis pegam a
  tinta ou a raiz fica natural. O motor e a tela não têm nome de pintura nenhuma.

## 5. Desempenho desde o desenho

Uma folha a mais (1040 x 1400) só para a cliente com trança e tinta. A cor é feita uma vez ao pegar a ferramenta, não
embaixo do dedo. O quadro em que a mecha cresce custa o mesmo com e sem tinta: só muda de qual folha ela é copiada.

## 6. Critérios de aceite

- **CA-54.** Dado o cabelo todo pintado (rosa, verde, azul), quando a trança se completa, então ao menos 97 % dos
  pontos da trança à vista, fora dos anéis, têm o tom da tinta, e no alto da cabeça não sobra castanho entre as tranças.
- **CA-55.** Dada essa trança, então os anéis continuam dourados e o rosto e as orelhas são os mesmos da trança sem tinta.
- **CA-56.** Dado só um pedaço do cabelo pintado, então a trança tem a cor natural; dada a maior parte rosa e um pedaço
  azul, então é toda rosa.
- **CA-57.** Dado o cabelo pintado, quando se toca uma vez, então a primeira mecha já nasce da cor da tinta.
- **CA-58.** Dada a trança pintada, quando o pente a desfaz, então o cabelo solto é o de antes, com as tintas que tinha.
- **CA-59.** Dada uma trança rosa desfeita e o cabelo pintado de azul, então a trança nova é azul; tirada a tinta com o
  desfazer, então é natural; dado o pente que levou a trança rosa, então o desfazer a devolve rosa.
- **CA-60.** A pintura da trança não tem furo de até 40 pontos.
- **CA-61.** Dada trança no cabelo, então a gaveta tem pente, borrifador, secador, trança, desfazer e pronto, inteiros nos
  celulares pequenos, nas três línguas, sem cobrir o rosto (é o CA-6 da fatia 8, com a lista nova).
- **CA-62.** Dado o borrifador na ponta de uma trança, abaixo de onde o cabelo solto acabava, então o cabelo molha e
  escurece; na camiseta entre as tranças, não. Dado o secador ali, então seca.
- **CA-63.** A cor da trança leva menos de 100 ms, e menos de 400 ms com o processador 4 vezes mais lento; pegar a trança
  de novo com a mesma tinta não a refaz; e o quadro em que a trança cresce custa no máximo 3 ms a mais com tinta.
- **CA-64.** Sem a pintura `spare`, ou sem `scalp`, a cliente aparece e a trança pintada se faz sem erro.
- **CA-65.** As pinturas novas estão na linha da cliente, no aparelho (`sw.js`) e em nenhum outro programa.
- **CA-66.** Ao longo da testa, e nas têmporas de lado a lado, a pintura da trança acaba aos poucos: em quase todas as colunas (95 %) ela leva ao menos 3
  pontos para sumir.

## 7. Fora desta versão

Trança com mechas de cores diferentes (o dono prefere uma cor só). A faixa castanha junto do rosto e abaixo da orelha no
cabelo **solto** pintado (pendência 45, itens 2, 4 e 5): é a próxima. O toque na camiseta que faz trança (pendência 55).
Tinta no cabelo curtinho depois de raspar.

## 8. Histórico

- 29/Dez/2026: ficha escrita depois de uma prova em rascunho com fotos em rosa, laranja, azul e verde. A primeira prova,
  só com a cor, mostrou de perto as raízes castanhas entre as tranças e os furinhos: entraram a RN-23 e a RN-26. Os
  recortes foram feitos por programa, sem gastar crédito (`frentes/passagens/materiais/estudio-tranca/`: `spare.py`,
  `scalp.py`, `fill.py`).
- 29/Dez/2026, código: um erro plantado no desfazer não era pego e mostrou um caso real (tinta desfeita com a trança na
  mão: a mecha seguinte saía da cor velha); entrou no CA-59, com o teste antes do conserto. O teste da água achou que o
  motor molhava a parede no lugar de onde o cabelo solto tinha saído (RN-27).
- 29/Dez/2026, bateria: a borda suave tinha apagado a tirinha de trança ao lado da orelha, e a trança dos lados se partia
  (CA-40, 41, 49 e 51 da fatia 11 ficaram vermelhos). A borda da testa agora para na têmpora, e dali para baixo o recorte
  é só alisado, meio para fora e meio para dentro; o CA-66 passou a olhar também as têmporas.
- 29/Dez/2026, revisão independente: "pode publicar". Um achado baixo: a cópia `.png` da trança tinha ficado com 319 KB
  (as outras têm até 47 KB); voltou a 28 KB e ganhou teste (toda cópia `.png` até 60 KB). E um aviso para o dono: quem pinta menos da
  metade do cabelo e faz trança vê a trança na cor natural, porque vale a cor da maioria (RN-22).
