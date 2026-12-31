# Nana Neném · a boca abre para o leite que vem chegando

Ficha de mudança (SDD). Jogo: `nana-nenem/`. Versão: 0.4.1. Pendência 23 do jogo, item (a), e o CA-130 do item (b). Achado da revisão
independente da 0.4.0 (30/Dez/2026). O dono mandou seguir sem esperar o teste dele (30/Dez/2026: "já pode fazer tudo e a gente vai
testando e construindo").

## Como é hoje (medido em 31/Dez/2026, na 0.4.0, nas duas idades)

Com fome, no tapete, ele deveria abrir a boca quando o leite vem (RN da fatia 1; CA-130 da fatia 5). A boca só abre quando a coisa está
a menos de 135 pontos da boca (ou 420 pontos do desenho dele) **e nenhum cuidado começou**. Desde a 0.3.1 o cuidado começa assim que a
coisa toca nele inteiro (RN-96). Arrastando o leite da gaveta até a boca, em 24 passos:

| Tela | A boca abriu? |
|---|---|
| 320 × 568 (celular em pé) | não, nenhuma vez |
| 390 × 844 (celular em pé) | não, nenhuma vez |
| 844 × 390 (celular deitado) | sim, em 2 dos 24 passos |
| 1024 × 600 (tablet) | não, nenhuma vez |

O teste CA-130 não pegou porque só conferia a boca "se o cuidado ainda não tinha começado".

## Regras novas

- **RN-112.** Com fome, ele abre a boca quando o leite **vem chegando**: a coisa já saiu da gaveta e está perto dele, numa forma redonda
  uma vez e meia maior que ele (o número mora em `COMING`, no `app.js`), ou perto da boca como antes. Vale em pé e deitado, nas duas idades.
- **RN-113.** A boca **continua aberta** depois que o cuidado começa, enquanto o leite está na mão e ele ainda está no tapete. Fecha
  quando a mamãe o pega, ou quando a mão solta.
- **RN-114.** Dentro da gaveta, ou longe dele, a coisa não abre a boca dele.
- **RN-115.** Não muda: onde a coisa vale e quando o cuidado começa (RN-96 e RN-101), o que ele recusa (vira o rosto, nada começa; agora
  ele vira o rosto também quando o leite que não quer vem chegando, e não só perto da boca), a fralda e as outras coisas (só o que é de
  mamar abre a boca), o toque e o teclado, as regras do dia (`day.js` não é tocado), o que fica guardado.

## Quem vê o quê

Nada muda: o jogo não tem conta nem banco, e nada sai do aparelho.

## Desempenho

Uma conta a mais por quadro (uma distância e uma forma redonda), só enquanto uma coisa de mamar está na mão. Sem pintura nova, sem
arquivo novo.

## Critérios de aceite

Testes em `nana-nenem/teste/mouth.test.js`, escritos antes do código. Cada um roda nas duas idades e nos quatro tamanhos de tela
(320 × 568, 390 × 844, 844 × 390, 1024 × 600).

- **CA-162.** Dado ele com fome no tapete, quando o leite é arrastado da gaveta em direção à boca, devagar, então a boca dele está aberta
  **antes** de o cuidado começar. *Não pode:* o cuidado começar sem que a boca tenha aberto.
- **CA-163.** Dado o mesmo arrasto, quando o cuidado começa e o leite segue na mão, então a boca fica aberta enquanto ele está no
  tapete. *Não pode:* a boca fechar no instante em que o cuidado começa.
- **CA-164.** Dado ele com fome, quando o leite é só levantado dentro da gaveta, então a boca não abre e nenhum cuidado começa.
- **CA-165.** Dado ele querendo a fralda, quando o leite vem chegando, então ele vira o rosto, a boca não abre e nenhum cuidado começa.
- **CA-166.** Dado ele com fome, quando o leite vem chegando, a boca abre e a mão volta com ele para a gaveta e solta, então a boca
  fecha e nenhum cuidado começou.
- **CA-130** (fatia 5, conserto do teste): o trecho da boca aberta passa a valer sempre, sem o "se o cuidado ainda não começou".

## Fora desta versão

- Os outros testes fracos do item (b) da pendência 23 (CA-119, CA-121, CA-132, CA-133) e os itens (c) e (d).
- A boca abrir no colo da mamãe ou no trocador (hoje só no tapete; não foi pedido).
- Som de qualquer tipo (é do SonarONE).

## Como desfazer

Reverter o commit da junção na `main` do `kids`. Nada fica guardado no aparelho em formato novo.

## Histórico

- 31/Dez/2026: ficha escrita; medição da 0.4.0 acima.
- 31/Dez/2026: testes vermelhos (12 de 32 falhando, pelos CA-162, CA-163 e CA-166); conserto no `app.js` (`round`, `COMING`); 32 de 32.
- 31/Dez/2026: revisão independente, uma rodada: "pode publicar", nenhum defeito no código. Três testes fortalecidos por ela: o CA-164 não
  levantava o leite de verdade (menos de 10 pontos); o CA-165 chegava perto da boca, onde a regra antiga já valia (agora para antes);
  os quadros passam a contar só depois de o dedo descer. No código antigo, 20 de 32 falham; com o conserto, 32 de 32. Bateria do jogo:
  age 4, baby 7, day 12, keep 8, grow 22, help 17, moves 18, game 56, mouth 32, files 9, drop 19; nenhuma falha.
- Notas da revisão que ficam para ver no aparelho: em pé ele ocupa quase a tela toda, então a boca abre assim que o leite sai da gaveta
  (ajuste: `COMING`); a boca fica aberta até a mamãe terminar de pegá-lo; o primeiro dia do recém-nascido (leite sozinho na gaveta) não
  tem teste próprio.
