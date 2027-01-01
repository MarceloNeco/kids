# Cortar cabelo, fatia 22: as tranças vistas de costas na revelação

Item: PENDENCIAS #145 (raiz); pendência 62 do jogo, o resto ("tranças vistas de costas"). Pedido do dono: "Pode
consertar tudo" (30/Dez/2026) e a ordem de trabalho de 31/Dez/2026 (parte 1).
Fichas de que esta depende: `estudio-fatia-20.md` (as costas na revelação), `estudio-fatia-17.md` (a trança de lado:
a trança é da cabeça inteira, uma cor só), `estudio-fatia-12.md` (a trança leva a cor da tinta; anéis não levam).
Testes: `peluqueria/teste/estudio-costas.test.js`, bloco "slice 22".

## 1. O que é

Até a 0.28.1, com trança no cabelo a volta do "pronto" deixava as costas de fora (frente, um lado, o outro lado). Agora,
com trança, a menina dá a volta inteira: de costas aparecem as tranças rentes na cabeça e soltas pelas costas, com os
anéis dourados, e a camiseta aparece entre as tranças soltas. As costas viram fotinho, como sem trança.

## 2. Quem vê o quê

Igual à ficha 20. Só a menina tem pintura de costas e de trança. No salão a roda continua sem ir para as costas: de
costas não se faz nem se desfaz trança.

## 3. Números

| O quê | Valor | Onde mora |
|---|---|---|
| Pinturas novas | 3: o cabelo curtinho sozinho (linha de baixo), as tranças de costas (até 130 KB) e os anéis dourados delas (até 10 KB), cada uma em WebP e PNG | `peluqueria/estudio/back-girl-braids*` |
| Uma parte de trança, de costas | trança do alto da cabeça até uma linha reta e macia (72 pontos de esfumado), cabelo solto inteiro por baixo | `hair.js` (`even`, vista `only: 'reveal'`) |
| Cabelo curtinho de costas, sozinho | 1 pintura (até 40 KB), para a trança de cabelo pintado levar junto | `back-girl-scalp`, `scalp` na linha |
| Onde acabam as pontas | 1034, a 15 pontos ou menos das tranças de lado (1030) e do cabelo solto de costas (1042) | a pintura |
| Quanto de trança as costas têm | a mesma parte da frente, com folga de 2 pontos percentuais | regra da ficha 17 |
| Preparar as costas com tranças e revelar | nenhuma tarefa da página passa de 400 ms aqui | medido no teste |

## 4. Regras

- **RN-100. Com trança, as costas entram na volta.** Frente, um lado, costas, o outro lado, frente; quatro fotinhos.
  (Muda a RN-92 da ficha 20, que deixava as costas de fora com trança.)
- **RN-101. De costas a trança inteira é trança.** Tranças rentes na cabeça toda, tranças soltas pelas costas com a
  camiseta aparecendo entre elas, anéis dourados, nenhum cabelo solto.
- **RN-102. A trança é da cabeça inteira.** Uma parte de trança feita de frente (ou de lado) aparece de costas na mesma
  proporção: trança do alto da cabeça até uma linha reta e macia, e o cabelo solto inteiro por baixo. Ninguém trança de
  costas, então ali não há mecha nem raiz: sem remendo de cabelo liso no meio da trança, sem pedaço de trança solto
  abaixo da linha. Qual mecha foi feita não passa: passa quanto.
- **RN-103. Uma cor só.** De costas a trança tem a cor que tem de frente: a da tinta, ou a cor de cabelo escolhida. Os
  anéis dourados continuam dourados. Orelhas, nuca e braços têm a pele escolhida.
- **RN-104. Trança molhada escurece de costas** como de frente.
- **RN-105. A revelação não muda a trança.** Depois da volta, "Cortar mais" devolve a trança da frente como estava,
  com os mesmos passos de desfazer.
- **RN-106. Sem a pintura, a volta de antes.** Se a pintura das tranças de costas não chegar, com trança a volta é
  frente, lado, outro lado, sem erro; sem trança, a volta inteira.
- **RN-107. As pontas acabam na mesma altura** das tranças de lado e do cabelo solto de costas.
- **RN-109. O cabelo curtinho acompanha a cor da trança.** Com cabelo pintado, o cabelo curtinho da cabeça que aparece
  ao lado e entre as tranças, de costas, tem a cor da trança (a vista tem a pintura `scalp`, como a frente).
- **RN-110. A pintura não tem furinho** dentro de uma trança solta (a camiseta aparecia por eles).
- **RN-108. Uma vista sem contorno de rosto** (de costas) não tem pele na pintura dos anéis: `looks.js` não pede o
  contorno `face` a quem não tem. (Antes dava erro ao escolher pele ou cor de cabelo com trança de costas.)

## 5. Desempenho desde o desenho

Os caminhos da trança de costas são achados uma vez, quando a pintura chega (como de lado). Nada novo roda sob o dedo.
Limite: nenhuma tarefa da página acima de 400 ms ao montar as vistas e ao revelar com trança (CA-217).

## 6. Critérios de aceite

- **CA-208 (RN-100).** Dada a menina com a trança inteira, quando toco em "pronto", então passam frente, lado, costas,
  outro lado e frente, e ficam quatro fotinhos nessa ordem. Não pode: três fotinhos.
- **CA-209 (RN-101).** Dada a trança inteira, de costas: há anéis dourados (40 pontos ou mais); entre as tranças soltas
  a camiseta ocupa de 8 % a 50 % da faixa das costas (sem trança, menos de 2 %); a cabeça é toda trança (97 %); a
  fotinho das costas tem trança. Não pode: cabelo solto cobrindo as costas.
- **CA-210 (RN-102).** Dada uma parte de trança feita de frente (entre 3 % e 60 %), de costas a parte é a mesma, com
  folga de 2 pontos percentuais, e o cabelo solto cobre as costas.
- **CA-211 (RN-103).** Dado o cabelo todo azul e a trança inteira, de costas as tranças da cabeça e as soltas são azuis
  e os anéis continuam dourados.
- **CA-212 (RN-103, RN-108).** Dadas pele escura e cabelo preto escolhidos e a trança inteira, de costas as tranças são
  pretas, a orelha e o braço têm a pele escura, os anéis estão lá e não há erro na página.
- **CA-213 (RN-104).** Dada a trança inteira e o cabelo molhado, de costas a trança é pelo menos 20 % mais escura.
- **CA-214 (RN-105).** Dada uma parte de trança e uma volta inteira, "Cortar mais" deixa a trança da frente igual,
  ponto por ponto, e os mesmos passos de desfazer.
- **CA-215 (RN-107).** As pontas da pintura das tranças de costas acabam a 15 pontos ou menos das de lado e do cabelo
  solto de costas.
- **CA-216.** As pinturas estão na lista que o aparelho guarda, em WebP com cópia PNG, dentro do peso; a linha da
  vista diz `braid`, `spare`, `scalp` e continua `only: 'reveal'`.
- **CA-219 (RN-102).** Dada cerca de metade da trança (quatro passadas de frente), de costas a parte é a mesma e, em
  cada coluna da cabeça, a trança que acaba não volta mais abaixo.
- **CA-220 (RN-109).** Dado o cabelo todo azul e a trança inteira, de costas a cabeça tem menos de 150 pontos castanhos
  (antes do conserto: 1.168).
- **CA-221 (RN-110).** A pintura das tranças de costas não tem furo fechado por trança de todos os lados.
- **CA-217.** Montar as costas com tranças e revelar com trança: nenhuma tarefa acima de 400 ms.
- **CA-165 e CA-182 da ficha 19 mudam:** com trança as costas também são pregadas e mostram a trança (CA-165); a
  revelação só de frente, sem fotinhos, acontece quando falta a pintura das tranças de lado **e** de costas; faltando só
  a de lado, a volta é frente, costas, frente, com duas fotinhos (CA-182, dois testes).
- **CA-193 e CA-200 da ficha 20 mudam:** o caso "com trança" passa a ser "com trança e sem a pintura das tranças de
  costas" (RN-106).

## 7. Fora desta versão

- Fazer, desfazer ou pentear trança de costas no salão (a roda não vai para as costas).
- O menino de costas e de trança (pinturas novas).
- De costas a parte de trança começa no alto da cabeça dos dois lados, mesmo quando de frente a mecha foi feita de um
  lado só (é a regra da ficha 17: passa quanto, não qual).
- Se só a pintura dos anéis (`back-girl-braids-spare`) não chegar, as costas entram na volta e os anéis tomam a cor do
  cabelo escolhido (revisão, achado 5, baixo): saída aceitável, sem erro.
- Com o cabelo loiro escolhido os anéis dourados quase somem na trança (mesma família de cor), como de frente.

## 8. Como a pintura foi feita

Nenhum crédito gasto: `girl-back-braids.png` já estava paga (30/Dez/2026). Recortada por programa
(`frentes/passagens/materiais/estudio-costas/braids.py`): fica o que não é pano branco nem pele lisa; os vãos entre as
tranças soltas, que na pintura mostram a camiseta na sombra, ficam vazios (no jogo o corpo está por baixo); restos de
orelha e de pescoço na borda saem; o tom vai para o das tranças de lado; abaixo da nuca as tranças são encurtadas para
acabar em 1034; o brilho no meio de cada anel, que saía vazado, toma o dourado do lado.

## 9. Histórico

- 31/Dez/2026: primeira versão.
- 31/Dez/2026 (segunda): bateria do jogo, 3 acertos (cópias PNG na lista do `sw.js`; CA-165 e CA-182 da ficha 19, que
  esta fatia muda). Revisão independente, uma rodada: "pode publicar", 5 achados reproduzidos (2 médios, 3 baixos), cada
  conserto com teste vermelho antes. (1) Metade da trança, de costas, tinha remendos quadrados de cabelo liso e pontas
  em degraus: de costas a parte de trança passou a ser "do alto até uma linha reta" (RN-102, CA-219), e a linha da vista
  deixou de dizer `roots`, `hangs` e `pays`, que os erros plantados da revisão mostraram que nenhum teste media (achado
  3). (2) Com tinta, sobrava uma faixa castanha do cabelo curtinho ao lado das tranças: pintura `scalp` (RN-109, CA-220).
  (4) 26 furinhos na pintura: preenchidos no recorte (RN-110, CA-221; a primeira versão do teste parava a busca no meio
  e contava área aberta como furo: corrigida e conferida contra a pintura antiga). (5) Sem a pintura dos anéis: anotado
  em "Fora desta versão".
