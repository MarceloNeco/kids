# Mão na Massa — bonecos mais bonitos (personagens em 3D)

Pedido do dono (30/Dez/2026): "os bonecos estão extremamente rudimentares e simples. Deveria deixar eles mais bonitinhos
e tal, né? Enfim, não tem como melhorar isso, não?" Tem: só com código, sem imagem gerada, sem crédito, sem áudio.

Vale para as pessoas em 3D do jogo: o cozinheirinho (com todos os aventais e chapéus dos prêmios), a família (mamãe,
papai, vovó, vovô, irmão, irmã, bebê), a Dona Cida e os três donos de loja. Arquivos: `cozinha/characters3d.js` e
`cozinha/family3d.js`. Quem não tem 3D continua com o desenho simples de antes, sem mudança.

## Regras

- **R1 · Formas lisas e redondas.** Cabeça, cabelo, corpo, braços, pernas e sapatos deixam de ser cilindro, caixa e bola
  de poucos lados: corpo torneado (ombro e barra arredondados), manga com ombro, mão com polegar, perna que afina até o
  tornozelo, sapato redondo com sola. Brinquedo simpático para criança de 4 anos em diante, nunca realista, nunca
  parecido com personagem ou marca de alguém.
- **R2 · Rosto com expressão.** Olhos grandes (pelo menos um quinto da altura da cabeça) com brilho, sobrancelhas,
  nariz pequeno, bochecha rosada, orelha, boca sorrindo. Cílios em quem é menina ou mulher.
- **R3 · Piscar.** De tempos em tempos (a cada 3 a 6 segundos, cada pessoa no seu tempo) os olhos fecham por um
  instante (menos de 0,35 s). Com as animações desligadas (botão 🎬 ou aparelho que pede menos movimento) ninguém
  pisca. Quem está longe (cabeça menor que 3 % da altura da tela, como na cidade vista inteira) também não pisca.
- **R4 · Boca aberta de alegria.** Com os braços para cima (comemorar, acenar), a boca abre num sorriso. À mesa quem
  manda na boca é a cena da mesa (ela já abre a boca para comer): aí o sorriso do boneco não aparece por cima.
- **R5 · Cada um com seu jeito.** Cabelo com volume por pessoa (cozinheiro de cachos e chapéu de cozinheiro, mamãe de
  cabelo comprido, papai de cabelo curto e bigode, vovó de coque e óculos, vovô careca de óculos e bigode, irmão de
  boné, irmã de chiquinhas, bebê de um cachinho), roupa com detalhe (avental com peito, bolso e laço atrás, lenço no
  pescoço, gola, botões, barra do vestido).
- **R6 · Ninguém encolhe.** Altura e largura de cada pessoa não ficam menores que antes. O lugar do ombro, da mão
  (onde ficam cesta, garfo e copo) e da cabeça é o mesmo, para as cenas que já existem.
- **R7 · Peso.** Parada, cada pessoa custa no máximo 7 desenhos por quadro (eram 8: o brilho dos olhos deixou de ser
  um desenho à parte); piscando e sorrindo, no máximo 9. No máximo 12.000 triângulos por pessoa. Os limites das cenas
  continuam os mesmos (cidade 120, cada lugar 90, mesa 90).
- **R8 · O que já vale continua valendo.** Teste de alinhamento em todas as combinações de avental e chapéu
  (`prizes.test.js`), personagens em uma peça só, no chão, sem corte (`personagens3d.test.js`), "nada tapa nada"
  (`sight-*.test.js`), mesa, lugares e cidade. Nenhum desses testes é afrouxado.

## Critérios de aceite

- **CA-1** · Dado cada uma das 12 pessoas vista de frente, Quando se mede a foto, Então há dois olhos escuros, cada um
  com pelo menos 20 % da altura da cabeça, cada um com um ponto de brilho claro. Teste: `characters-look.test.js`.
- **CA-2** · Dado o rosto de cada pessoa, Quando as pálpebras aparecem, Então no lugar do meio de cada olho a foto
  mostra a cor da pele, e sobra um risco escuro (o olho fechado). Teste: idem.
- **CA-3** · Dado o cozinheiro de perto com as animações ligadas, Quando passam 8 segundos, Então ele piscou pelo
  menos uma vez, cada piscada durou menos de 0,35 s e os olhos ficaram abertos mais de 85 % do tempo. Teste: idem.
- **CA-4** · Dado o mesmo com as animações desligadas (classe `parado` na página), Quando passam 7 segundos, Então
  ele não piscou. Dado o cozinheiro de longe, Então também não. Teste: idem.
- **CA-5** · Dado o cozinheiro, Quando os dois braços sobem, Então a boca aberta aparece (a foto fica vermelho-escura
  no lugar da boca); Quando os braços descem, Então some. Dado que outra cena pôs a sua própria boca na cabeça (a
  mesa), Então a boca do boneco não aparece. Teste: idem.
- **CA-6** · Dado cada pessoa, Quando se mede, Então altura e largura não são menores que as de antes (tabela no
  teste, medida na versão 0.19.0). Teste: idem.
- **CA-7** · Dado cada pessoa parada, Então no máximo 7 peças desenhadas; com pálpebras e boca aberta, no máximo 9;
  no máximo 12.000 triângulos. Teste: idem.
- **CA-8** · Dado cada pessoa com as pálpebras e a boca aberta à mostra, de frente e de lado, Então continua uma peça
  só e nada cortado. Teste: idem.
- **CA-9** · Os testes que já existem (R8) passam sem mudança. Teste: a bateria de `cozinha/teste/`.
- **CA-10** · Bonito de ver: formas lisas, cabelo, mãos, sapatos, roupas. Sem teste: conferido nas fotos de antes e
  depois (cozinheiro de perto, família, mesa, um passo da receita, prêmios).

## Desempenho desde o desenho

Sem servidor e sem dado. O que pesa é o desenho: peças paradas de cada parte do corpo viram uma malha só (como já era);
pálpebras e boca aberta são malhas que ficam escondidas (não custam desenho) e só aparecem durante a piscada ou a
alegria. Medido antes e depois com `Stage3D.stats` nas cenas (cidade, lugar, passo, mesa, prêmios).

## Fora desta versão

Bichos (galinha, vaca, peixe) e carros; olhos que seguem o dedo; expressão de triste ou de susto; roupa nova nos
prêmios; pessoas diferentes para escolher (tom de pele, cabelo); o desenho simples de quem não tem 3D.

## Histórico

- 30/Dez/2026 — ficha criada a pedido do dono; testes gravados vermelhos antes do código.
- 30/Dez/2026 — construído em `cozinha/characters3d.js` e `cozinha/family3d.js` (nenhum arquivo novo no jogo). Medido
  antes e depois, com as mesmas telas: cidade 97 → 92 desenhos por quadro, feira 29 → 27, um passo de receita 15 → 14,
  mesa com 6 pessoas 55 → 49, prêmios 23 → 22. Cada pessoa parada passou de 8 para 7 desenhos (9 piscando e sorrindo)
  e de 5 a 8 mil triângulos para 7,6 a 12 mil (o teto da ficha). Ninguém ficou menor: alturas iguais ou maiores.
  Na mesa a boca de quem come continua a do `dinner3d.js` (não foi mexido): a boca aberta de alegria só aparece quando
  nada de outro arquivo está preso na cabeça.
- 30/Dez/2026 — a revisão independente da 0.20.0 achou que a foto da família podia sair com alguém de olhos fechados
  (8 de 60 fotos, com 6 pessoas). Teste vermelho antes (`cozinha/teste/layout-edges.test.js`, "foto da família"); conserto:
  `posing(true)` de `characters3d.js` segura a piscada enquanto a foto é tirada (`foto` em `dinner3d.js`).
- 30/Dez/2026 — o teste da piscada falhava por acaso (1 vez na bateria): media logo depois de desligar as animações, e o
  rosto confere essa chave a cada 0,3 s. O teste agora espera 0,4 s antes de medir; o que ele cobra não mudou.
