# Cortar cabelo, fatia 21: tinta em cabelo molhado

Item: pendência 45 do jogo (`peluqueria/PENDENCIAS.md`), itens 4 e 5. Pedido do dono: "Pode consertar tudo" (30/Dez/2026)
e o pedido de 31/Dez/2026 (tinta em cabelo molhado e os dois testes que não esperam a resposta).
Testes: `peluqueria/teste/estudio-molhado-tinta.test.js`.

## 1. O que é

Com o cabelo molhado, a água escurece o cabelo e não a pele. A pintura do cabelo da menina tem tinta que é pele (a
borda da testa, as têmporas, as orelhas, a borda do queixo). Até a 0.28.0 só uma parte dessa tinta ficava como era
com o cabelo molhado: as orelhas e uma faixa junto da testa escureciam. Com o cabelo natural quase não se notava
(parecia cabelo); com o cabelo pintado de azul apareciam orelhas marrons e uma faixa marrom na testa, da "cor antiga".

Nesta fatia a pele fica igual com o cabelo seco e molhado, pintado ou não, em qualquer cor de pele escolhida. E o que
faltava de teste: cabelo pintado e molhado escurece.

## 2. Quem vê o quê

Quem brinca de cortar cabelo, no salão e na revelação. Nenhuma tela nova, nenhum botão novo.

## 3. Números

- `INSET` = 1 passo de 2 pontos da pintura: a faixa, para dentro do contorno `plain`, em que a pele vai ficando "como
  é" aos poucos. Com 6 passos sobrava um fio escuro em volta do rosto com o cabelo pintado; com 1, olhado na tela, não.
- Limite dos testes: menos de 3 % dos pontos de pele do rosto inteiro e menos de 10 % dos de cada orelha mudam de cor
  com a água (medido: 0,3 % a 2,2 % e até 6 %; antes, 5 % a 12 % e 40 % a 78 %). O que sobra é o fio fino onde o
  cabelo acaba.

## 4. Regras

- RN-94: com o cabelo molhado, a pele à vista (testa, têmporas, orelhas, queixo) é igual à do cabelo seco.
- RN-95: é pele toda a tinta da pintura do cabelo dentro do contorno `plain` da linha da cliente (o mesmo contorno que
  não aceita tinta), além da que já era achada dentro de `face`. Cliente sem `plain` fica como antes.
- RN-96: a folha de pele mostra, onde o corpo é sólido, o que a cliente seca mostra ali (a tinta sobre o corpo), na cor
  de pele escolhida. Tinta posta sobre ela mesma escurecida deixava o escuro aparecer nas bordas suaves.
- RN-97: cabelo pintado e molhado fica mais escuro e continua do tom da tinta.
- RN-98: o cabelo de verdade (acima da testa, ao lado das orelhas) continua escurecendo com a água.
- RN-99: cabelo cortado junto da orelha, com o cabelo molhado, não deixa tinta de pele no ar.
- RN-99b: com o cabelo molhado, a cara de susto, o sorriso e a piscada aparecem inteiros: onde uma peça do rosto pode
  estar por baixo do cabelo, a folha de pele leva só a tinta (não o corpo calmo por baixo).

## 5. Desempenho desde o desenho

A folha de pele é feita uma vez, quando a cliente é montada, e de novo quando muda a cor da pele; nada novo roda sob o
dedo. Os testes de travada que já existem (sentar, montar as vistas) valem como limite.

## 6. Critérios de aceite

- CA-203: Dado cabelo pintado de azul (menina e menino), quando molha, então o cabelo fica pelo menos 20 % mais escuro,
  do mesmo tom (menos de 15 graus) e ainda azul. Não pode: voltar à cor natural. (Já passava: é o teste que faltava.)
- CA-204: Dado todo o cabelo da menina azul, quando molha, então menos de 3 % da pele do rosto inteiro (testa, têmporas,
  queixo) e menos de 10 % da de cada orelha muda de cor, na pele da pintura, na mais escura e na mais clara. Não pode:
  orelha ou faixa marrom.
- CA-205: Dado o cabelo da pintura, quando molha, então valem os mesmos limites do CA-204, na pele da pintura.
- CA-206: Dado o cabelo molhado, então o cabelo acima da testa e ao lado das orelhas fica pelo menos 20 % mais escuro.
  Não pode: cabelo de verdade ficar seco para o olho.
- CA-207: Dado o cabelo molhado, quando a máquina corta o cabelo junto da orelha, então o que se vê ali é a cliente sem
  aquele cabelo (menos de 2 % dos pontos diferentes).

- CA-218 (RN-99b): Dado o cabelo molhado, quando a cara de susto ou o sorriso está na tela, então no máximo 4 pontos do
  rosto são mais claros do que no mesmo instante com a aparência de cabelo seco, em três peles. Não pode: pedaço de pele
  cobrindo a ponta da sobrancelha.

Os dois testes que não esperavam a resposta (`estudio-musica.test.js`, CA-92; `estudio-pagina.test.js`, CA-24) agora
esperam de verdade (`until`): `waitForFunction` com pergunta assíncrona nunca espera.

## 7. Fora desta versão

- O menino e as vistas de lado e de costas: não têm `plain` nem tinta de pele que apareça; ficam como estão.
- A trança molhada: usa as suas próprias folhas (`spare`), sem mudança.
- Conhecido e deixado (revisão, achado 2, baixo): o alto da orelha esquerda dela, que na pintura do cabelo é orelha na
  sombra com um fio de cabelo por cima, fica da cor de seco com o cabelo molhado (uma cunha de uns 8 pontos no celular).
  Separar pela cor tirava as orelhas inteiras da pele (testado: 8,3 % do rosto mudava). Pendência 64 do jogo.

## 8. Histórico

- 31/Dez/2026: primeira versão. Testes vermelhos antes do código: CA-204 e CA-205. A primeira medida do teste
  contava como pele o cabelo curtinho de baixo; foi trocada pela cor (com o cabelo azul, o que não é azul é pele) antes do
  código entrar, e conferida contra o código antigo: 10,6 % do rosto e 75 % de uma orelha.
- 31/Dez/2026 (segunda): bateria do jogo: 2 achados, consertados (o nome `RIM` já existia no motor: a guarda de nomes
  repetidos pegou; a tinta quase invisível ficava com pele sólida: CA-7 da água). Revisão independente, uma rodada: "pode
  publicar", 4 achados reproduzidos (1 baixo a médio, 1 baixo, 2 de teste). (1) Com o cabelo molhado a cara de susto perdia
  a ponta de uma sobrancelha debaixo de pele: consertado com teste vermelho antes (RN-99b, CA-218). (2) O alto da orelha
  esquerda fica da cor de seco: deixado, com o motivo (seção 7). (3) e (4) CA-206 e CA-207 olhavam fora de onde a tinta de
  pele está: as caixas mudaram, e os dois erros plantados pela revisão agora são pegos (mais o do CA-218). O limite do
  rosto no CA-204 passou de 2 % para 3 %: onde há peça de rosto a folha leva só a tinta, que deixa passar um pouco do
  escuro (até 2,2 %).
