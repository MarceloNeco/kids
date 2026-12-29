# Peluqueria, cortar cabelo — fatia 13: tinta até a borda do rosto, e pontas da trança limpas

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #45 (item 2).
De onde vem: a revisão independente da 0.14.0. O dono, em 28/Dez/2026: "O cabelo
pronto de uma cor só tá legal".

## 1. O que é

Pintado o cabelo todo, não sobra faixa castanha junto do rosto da menina: nem entre a orelha e o queixo, nem nas
têmporas.

E as pontas da trança ficam limpas: hoje duas têm risquinhos claros, uma tem uma mancha escura e um anel dourado está
rasgado (restos da pintura gerada, vistos na foto da 0.21.0).

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Contorno da pele na pintura do cabelo (`plain`) | segue a orelha, o queixo e a têmpora a até 3 pontos (antes, passava a até 12) |

## 4. Regras

- **RN-29. Tinta até a borda.** Com tudo pintado, o cabelo abaixo das orelhas, junto do queixo e nas têmporas tem a
  cor da tinta. Orelhas, rosto e pescoço ficam como eram.
- **RN-30. Pontas limpas.** Nenhuma trança tem risco claro nem mancha, e todo anel é inteiro. Fora o
  anel que estava rasgado, a forma da trança não muda.

## 5. Desempenho desde o desenho

Só muda um dado (os pontos do contorno); nenhuma conta nova. As pinturas têm o mesmo tamanho.

## 6. Critérios de aceite

- **CA-67.** Dado tudo pintado de azul, então entre a orelha e o queixo e nas têmporas, dos dois lados, menos de 3 %
  dos pontos são castanhos; e as orelhas e o rosto são os de antes.
- **CA-68.** Dada a pintura da trança, então nas duas pontas que tinham riscos não há ponto claro de cordão, a ponta que
  tinha a mancha tem a cor de trança, e o anel que estava rasgado é inteiro e continua
  dourado no cabelo pintado.
- **CA-69.** Dado tudo pintado de azul, então a pele do queixo, dos dois lados, e a do pescoço é a de antes.

## 7. Fora desta versão

Tinta no cabelo curtinho depois de raspar. O risquinho acima da orelha no cabelo pintado e molhado (pendência 45, item
5). O toque na camiseta que faz trança (pendência 55): o cabelo ali fica atrás do corpo, e as regras da fatia 11 contam
com o dedo descendo por cima da camiseta; tirar isso deixaria a trança curta.

## 8. Histórico

- 29/Dez/2026: ficha escrita depois de provas em rascunho com fotos em azul e rosa. O contorno foi medido na pintura; as
  pontas foram limpas por programa, sem gastar crédito (`frentes/passagens/materiais/estudio-tranca/scraps.py`).
- 29/Dez/2026, revisão independente: "pode publicar". Um achado médio: nada testava que a tinta não pega no queixo (CA-69,
  novo). Um baixo: um filete da cor da tinta na beirada direita do queixo; o contorno foi afastado dali. Outro baixo: a
  linha #145 do `PENDENCIAS.md` da raiz, atualizada.
