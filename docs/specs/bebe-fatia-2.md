# Nana Neném · fatia 2: movimento na manta, o nome, a estante e as músicas

Pedido do dono em 30/Dez/2026, depois de ver a fatia 1 (as palavras dele estão no quadro, `docs/quadro-de-projeto/cuidar-do-bebe/0-para-que-serve.md`,
seção 14). Vale tudo o que está em `bebe-fatia-1.md`; aqui só o que muda. Três partes; saíram numa publicação só, para o jogo
chegar logo à estante.

## Parte A · a manta se dobra de verdade

Hoje a manta "aparece" atrás de uma linha que varre a tela. O dono: "parece que é só uma varredura. Não tem um movimento".

### Regras

- **RN-35.** Dobrar uma ponta é ver a ponta se mexer: ela levanta do tapete, passa por cima do bebê e pousa. O desenho do bebê embrulhado só
  aparece naquele lugar depois que a ponta já está por cima dele, e aparece aos poucos, nunca atrás de uma linha.
- **RN-36.** Arrastando, a ponta acompanha o dedo: quanto mais perto do bebê, mais dobrada. Parado, ela fica onde está. Solta antes do fim,
  volta a deitar no tapete (substitui, só para a manta, o "fica onde parou" da RN-18). Com 90 % ela termina sozinha, como antes.
- **RN-37.** A ponta que foi dobrada não continua aberta no tapete.
- **RN-38.** Com um toque, cada dobra leva entre 0,9 e 1,6 segundo.
- **RN-39.** Com "menos movimento" pedido no aparelho, a ponta não gira: o desenho troca esmaecendo, em menos de meio segundo, sem linha
  varrendo.
- **RN-40.** Nada muda no que a manta guarda, nas cores, nos toques nem no teclado da fatia 1.

### Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-57 | a chegada | toco na primeira ponta e olho no meio da dobra | o canto de baixo já saiu do tapete e as perninhas ainda aparecem; no fim, o tapete continua à vista onde era o canto e a manta cobre as perninhas |
| CA-58 | cada uma das três dobras, por toque | acompanho do começo ao fim | a ponta gira de deitada (0°) até pousada (mais de 170°), sem voltar; o desenho novo não aparece antes de 90°; a dobra leva de 0,9 a 1,6 s |
| CA-59 | a primeira ponta | arrasto até a metade e paro; depois solto | parada, a ponta fica entre 40° e 140°; solta, volta a 0° em menos de 1 segundo e a dobra não conta |
| CA-60 | "menos movimento" | toco numa ponta | a ponta não gira, e o desenho novo passa por valores intermediários de transparência (não troca de uma vez) |
| CA-61 | as três dobras feitas | olho | os três cantos dobrados não estão mais no tapete; o resultado é o mesmo desenho da fatia 1 |
| CA-72 | a chegada feita e as cores confirmadas | olho o quarto | a manta aberta está inteira, sem recorte nem ponta sobrando |
| CA-73 | cada dobra, em 320 x 568, 390 x 844, 568 x 320 e 768 x 1024 | acompanho a ponta | ela nunca passa sobre o rosto nem sobre as mãozinhas |
| CA-74 | a primeira ponta | arrasto depressa (um décimo de segundo) | a ponta ainda gira aos poucos e o desenho novo ainda aparece aos poucos; a dobra leva pelo menos 0,4 s |
| CA-75 | uma dobra, com e sem "menos movimento" | olho as perninhas enquanto o desenho troca | nada fica mais escuro do que antes e depois |
| CA-76 | cada dobra | meço a ponta na tela | em pé (perto de 90°) ela tem menos da metade do tamanho de deitada; no fim só fica o embrulho |

Testes: `game.test.js` (CA-57 a CA-61, CA-72 a CA-76). Continuam valendo CA-21, CA-22, CA-45 e CA-54.
**Sem teste automático:** se a dobra parece pano de verdade (olho nas fotos de cada momento, antes de publicar).

## Parte B · o nome e a estante

### Regras

- **RN-41.** O jogo se chama **Nana Neném** nas três línguas (é nome próprio).
- **RN-42.** Mora em `nana-nenem/`, com cartão na estante, interruptor no RootifyONE, guarda no aparelho (`sw.js` pela peça comum), tela de
  carregando, 🏠 🚪, aviso de versão nova e a aba "Tela inteira", como todo jogo da casa. Sem níveis (página 0, pergunta 3: "sem moeda,
  loja nem níveis").
- **RN-43.** O cartão diz que o jogo está começando: o texto conta o que já dá para fazer hoje, sem prometer o que não existe.
- **RN-44.** Os bebês já guardados no endereço de prova continuam lá: o nome do banco no aparelho não muda. O endereço `prova-bebe/` leva
  ao jogo novo.
- **RN-45.** A tela de começo tem um botão de jogar sempre à vista (o cartão ✨ ou o do último bebê), sem rolar, em pé e deitado.

### Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-62 | a estante | abro | o cartão "Nana Neném" aparece, novo, com ícone, e abre o jogo |
| CA-63 | o jogo aberto pela estante | olho | 🏠 🚪 no alto; o Voltar do celular no começo avisa e só o segundo sai; nada cobre os botões |
| CA-64 | o jogo já aberto uma vez | fico sem internet e abro | abre inteiro, com as pinturas |
| CA-65 | um bebê guardado em `prova-bebe/` | abro `nana-nenem/` | o cartão dele está lá; e `prova-bebe/` leva a `nana-nenem/` |
| CA-66 | o interruptor do jogo desligado | abro | a tela de "desligado", sem jogo |
| CA-67 | as três línguas, escolhidas na estante | abro | o nome é Nana Neném; os nomes dos botões mudam; o inglês é o da casa (en-US: mommy, diaper, crib, color) |

Testes: os vigias da estante (`teste/`), com uma linha nova onde a lista é escrita à mão, e `nana-nenem/teste/` (os da fatia 1, no endereço novo,
mais `arquivos.test.js`).

## Parte C · músicas

### Regras

- **RN-46.** O jogo toca músicas gravadas, de licença aberta (CC0 ou CC BY 4.0), com crédito em `CREDITOS.md`, pela peça comum `trilha.js`.
  Nada de voz cantada, nada triste nem assustador. Pelo menos 10, sendo pelo menos 4 de ninar.
- **RN-47.** De dia tocam as alegres e calmas; quando o sol vira lua (ele pede para dormir, ou está dormindo), só as de ninar, e a troca é
  suave. De manhã voltam as do dia.
- **RN-48.** As de ninar são baixas no próprio arquivo (o iPhone não obedece ao volume da página).
- **RN-49.** A favorita, que toca sem internet, é uma de ninar e pesa menos de 1,3 MB.
- **RN-50.** Vozes, choro, risada e efeitos continuam sendo do SonarONE: nada disso entra aqui.
- **RN-51.** (30/Dez/2026, depois de o dono liberar o site de origem) Entre as de ninar há canções de ninar de verdade, em caixinha de
  música: a de Brahms, e mais três peças calmas do mesmo autor da gravação, com o crédito que a licença CC BY 4.0 pede.

### Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-68 | o catálogo de músicas | confiro | cada MP3 do jogo tem linha no catálogo, com licença aceita, duração e volume medidos |
| CA-69 | o jogo aberto pela estante | começo a brincar | a música toca; é uma das do dia |
| CA-70 | o sol puxado até a lua | espero a troca | passa a tocar uma de ninar; de manhã, volta uma do dia |
| CA-71 | sem internet | abro | toca a favorita, que é de ninar |
| CA-77 | uma troca de música pela metade | volto ao começo | em poucos segundos a música está de novo no volume inteiro |
| CA-78 | as músicas não chegam (sem rede) e a favorita está guardada | a música tenta tocar | toca a favorita, com nome, autor e licença no tocador, que continua à vista quando o sol vira lua |
| CA-79 | as músicas da noite | confiro | estão lá a canção de ninar de Brahms, Clair de Lune, Schumann e Ave Maria em caixinha de música, do Gregor Quendel, CC BY 4.0, com o crédito e o endereço da licença; as licenças das outras nove foram lidas na própria página |

Testes: vigias de música da estante e `nana-nenem/teste/music.test.js`.
**Sem teste automático:** se as músicas agradam e combinam (ninguém da equipe ouviu; o dono e as filhas dizem).

## Fora desta fatia

As outras trocas de cena (colo, ombro, trocador, berço) com movimento: fatia 3, depois de o dono ver a manta. Segunda idade, velinha, banho,
papinha, álbum, o bebê clarinho. Sons e vozes (SonarONE).

## Histórico

- 30/Dez/2026: ficha criada com o pedido do dono.
- 30/Dez/2026: parte A feita com teste vermelho antes; 10 erros plantados pegos. Revisão independente da dobra: "não pode publicar", 6 achados
  (1 alto: a manta do quarto ficava recortada depois da chegada). Passou do limite de 5: consertados os quatro piores, cada um com teste antes
  (CA-72 a CA-76); ficam para a fatia 3, com as outras trocas de cena: a ponta gira como um cartão duro, não como pano, e os cortes retos dela.
- 30/Dez/2026: partes B e C feitas junto com os testes (os vigias da estante já existiam e falhavam sem o jogo; os testes próprios foram
  escritos na mesma leva do código, e não antes). O jogo passou de `prova-bebe/` para `nana-nenem/`; `play.js` virou `app.js`.
  A peça comum `trilha.js` ganhou `Trilha.so(grupo)`, só acréscimo. Nenhuma canção de ninar tradicional: os sites que têm não abrem da sessão.
- 30/Dez/2026: revisão independente das partes B e C: "pode publicar", 4 achados médios e 7 baixos. Consertados, com teste antes: o volume que
  ficava baixo na tela de começo (CA-77), uma de ninar mais alta que as outras (a Gymnopédie passou para o dia; CA-68 vale para toda de ninar),
  o inglês britânico (CA-67) e a favorita sem nome nem autor no tocador sem internet (CA-78; a peça comum procura a favorita em todas as
  músicas e mostra o tocador de novo quando o grupo muda). Ficam abertos, em `nana-nenem/PENDENCIAS.md`: as licenças por conferir na origem
  (1), ninguém ouviu (3), aparelho sem WebP e sem internet (9). 13 erros plantados das partes B e C são pegos.
- Peso: o jogo ocupa 2,0 MB no aparelho (53 arquivos); as nove músicas, 15,9 MB, só são baixadas quando tocam. Como a peça comum de música
  mudou, cada jogo da casa é baixado de novo uma vez em cada aparelho (regra de toda mudança em peça comum).
- 30/Dez/2026, na junção com o ramo principal (a estante foi a 231, depois de duas outras publicações no mesmo dia): dois vigias da estante falharam e mostraram duas coisas. (1) O vigia da regra de
  música exige a linha `var lista = T.embaralhar(op.musicas, op.jogo)` do `trilha.js` escrita como era: restaurada, com o grupo aplicado logo
  depois. (2) A estante devolvia o foco a um cartão 0,3 s depois de abrir, mesmo com o Bolinho FM aberto; com o jogo novo esse instante passou
  a cair no meio de uma palavra digitada na busca (`teste/bolinho-fm.test.js`, CA-14). Guarda de uma linha em `kids.js` (`aberta()`): com uma
  janela aberta, a estante não toma o foco de volta. Recado para a conversa da estante em `frentes/recados/`.
- 30/Dez/2026, versão 0.1.1: o dono liberou o opengameart.org na rede da sessão. As nove músicas CC0 tiveram a licença lida na própria página e
  os arquivos comparados com os do site (idênticos). Entraram quatro canções de ninar de verdade, de Gregor Quendel, CC BY 4.0 (RN-51, CA-79,
  teste vermelho antes). A favorita guardada no aparelho continua a Merfolk Music Box, para não mexer de novo na peça comum. Estante 232.
