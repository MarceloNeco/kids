# Peluqueria — módulo de cortar cabelo, segunda fatia: chega bagunçado e o pente arruma

Estado: construída com o "segue" do dono (27/Dez/2026) e o "Pode sim, vai em frente" das duas pinturas (28/Dez/2026).
Item: PENDENCIAS #145; do jogo, #36. Quadro: `docs/quadro-de-projeto/estudio-de-corte/`, página 0, itens 3, 21 e 22.
Vem depois de `docs/specs/estudio-fatia-1.md`, que continua valendo no que esta ficha não muda.

## 1. O que é

O cliente senta na cadeira com o cabelo todo bagunçado. A criança pega o pente e passa: onde o pente passa, o cabelo
fica arrumado. Quando está quase tudo penteado, o resto se ajeita sozinho, o cliente sorri, e aí aparecem a tesoura e
o tônico, como na primeira fatia. É um passo de cada vez: primeiro pentear, depois cortar.

## 2. Quem vê o quê

Site aberto, sem cadastro. Todo mundo vê igual. Nada é guardado nem enviado.

## 3. Números

| O quê | Hoje | Limite |
|---|---|---|
| Clientes com cabelo bagunçado | 2 de 2 | todos os da lista |
| Clientes na tela de escolher | 2 | 4 (RN-16) |
| Ferramentas | 3 (pente, tesoura, tônico) | 8 na gaveta |
| Pinturas por cliente | até 9 | 9 |
| Quanto precisa pentear para ficar pronto | 80 % do cabelo bagunçado | — |
| Largura do pente | 140 pontos da pintura (a tesoura tem 60) | — |
| Peso novo no aparelho | cerca de 0,27 MB | — |

## 4. Regras

- **RN-1** Só muda `peluqueria/estudio/`; fora dele, a lista de arquivos e a versão (`sw.js`, `app.js`,
  `versoes.json`) e a novidade do cartão da estante (`catalogo.js`). Nada do Desafio Rápido muda.
- **RN-2** O cliente pode ter uma pintura de cabelo bagunçado (`messy`, em `clients.js`). Quando ele senta, o cabelo
  está inteiro e bagunçado: a pintura bagunçada aparece por cima do cabelo arrumado. Cliente sem essa pintura senta
  arrumado, como na primeira fatia.
- **RN-3** Com o cabelo bagunçado, a gaveta mostra só o pente, e ele pulsa até ser pego. Tesoura, tônico, desfazer e
  pronto não aparecem. O pente pulsa e a mãozinha dele aparece uma vez por visita ao módulo, como a tesoura na primeira
  fatia: o cliente seguinte da mesma visita chega bagunçado sem a dica (CA-25).
- **RN-4** O pente arruma onde passa: a bagunça some numa roda em volta do dedo, com a beirada macia, e aparece o
  cabelo arrumado. Nada cai e nada é cortado. Sem o pente na mão, o dedo não muda nada.
- **RN-5** Quando 80 % da bagunça foi penteada, o resto some sozinho, o cliente sorri por um instante, o pente volta
  para a gaveta e a gaveta passa a mostrar tesoura, tônico, desfazer e pronto. O pente sai da gaveta.
- **RN-6** Com o pente na mão a câmera mostra o cabelo bagunçado inteiro, o pente aparece no dedo e balança enquanto
  se move, e a mãozinha mostra onde passar até o primeiro toque. A mãozinha da tesoura continua como na primeira fatia.
- **RN-7** Na tela de escolher, o cartão mostra o cliente como ele chega: bagunçado.
- **RN-8** Escolher o cliente de novo traz a bagunça de volta. "Voltar a cortar", na revelação, não traz.
- **RN-9** Pentear não entra no desfazer: desfazer continua valendo só para os cortes.
- **RN-10** A pintura bagunçada é só cabelo: não cobre olhos, nariz nem boca, fica presa à cabeça e nenhum fio é
  cortado pela beirada da pintura. Vale para a cópia WebP e para a cópia PNG.
- **RN-11** O pente tem nome em português, inglês e espanhol. Sem texto para ler, sem som, nada guardado.
- **RN-12** Listas como dados: o pente é uma entrada de `clients.js` que diz quando aparece (`when: 'messy'`) e o que a
  câmera mostra com ele na mão (`view`); cada cliente diz a sua pintura bagunçada (`messy`) e onde a mãozinha mostra o
  pente (`comb`). O motor e a tela não têm nome de cliente.
- **RN-13** A pintura bagunçada que não chega não tira o cliente da escolha: ela é pedida de novo como as outras e, se
  não vier, esse cliente chega com o cabelo já arrumado, com a tesoura e o tônico na gaveta.
- **RN-14** A mãozinha só some depois de um toque que pega cabelo (o pente tira bagunça, a tesoura corta). Tocar fora do
  cabelo não a tira. Ela só aparece com a primeira ferramenta da vez (o pente no cabelo bagunçado, a tesoura no cabelo
  arrumado): com o tônico na mão, não. A da tesoura some assim que a tesoura corta o primeiro fio, ainda com o dedo
  na tela, como na primeira fatia (CA-23).
- **RN-15** Em qualquer tela, em pé ou deitada, a pintura do cliente vai até a borda de baixo da tela (ou passa dela),
  no salão sem ferramenta e na revelação, com a cabeça inteira à vista. O peito pode ficar atrás dos botões; o cabelo, não.
- **RN-16** A tela de escolher comporta 4 clientes e o dado, sem rolar, do menor celular em pé ao menor deitado. A
  primeira fatia dizia 12, que não cabem. Mais clientes entram com a escolha por tipo de cabelo (item 22 da página 0),
  que tem desenho próprio.
- **RN-17** Nenhuma das duas mãozinhas (a do pente e a da tesoura) fica em cima dos olhos, do nariz ou da boca do
  cliente, em todo o balanço, do celular em pé ao menor celular deitado (568 × 320). Ela fica em cima de cabelo e
  inteira na tela. Na menina, a da tesoura mostra o corte na mecha ao lado do pescoço.
- **RN-18** O pente leva o fio inteiro: nenhum pedaço de bagunça fica solto no ar. Cada pedacinho da bagunça que está
  fora do cabelo arrumado (os fios arrepiados, o volume para os lados) se segura na bagunça que está em cima do cabelo
  arrumado, por um caminho que segue a tinta da própria bagunça, de casa em casa pelo lado (nunca pelo ar nem pela
  quina, a não ser onde a tinta acaba). Quando o pente passa nesse caminho, tudo o que se segurava nele some junto,
  em 0,22 s, mesmo sem o pente ter encostado. A bagunça que ainda se segura em bagunça não penteada fica. A borda
  macia do pente também não deixa sombra de fio para trás. O que some assim conta como penteado (RN-6).

## 5. Critérios de aceite

- **CA-1** Dado a tela de escolher, então a figura de cada cliente com pintura bagunçada mostra essa pintura por cima.
- **CA-2** Dado um cliente que acabou de sentar, então a pintura bagunçada está à vista por cima do cabelo e o cabelo
  arrumado está inteiro por baixo; a gaveta mostra só o pente, com nome nos três idiomas, pulsando; tesoura, tônico,
  desfazer e pronto não estão à vista.
- **CA-3** Dado o cabelo bagunçado e nenhuma ferramenta na mão, quando passo o dedo no cabelo, então nada muda.
- **CA-4** Dado o cabelo bagunçado, quando pego o pente, então a gaveta some, "guardar" aparece, o cliente fica maior
  e a bagunça inteira cabe na tela, da ponta de cima à de baixo e de um lado ao outro.
- **CA-5** Dado o pente na mão, quando passo o dedo uma vez num lugar, então a bagunça some ali e continua onde o pente
  não passou; o cabelo arrumado não muda; nada cai.
- **CA-6** Dado o pente na mão, então a mãozinha está à vista em cima do cabelo; depois do primeiro toque ela some. A
  figura do pente está no dedo enquanto ele está na tela e some quando ele sai. A mãozinha nunca fica em cima dos
  olhos, do nariz ou da boca do cliente, em pé ou deitado (CA-22).
- **CA-7** Dado o pente na mão, quando penteio quase tudo (80 %), então o resto da bagunça some, o cliente sorri e
  depois volta ao normal, a gaveta volta sozinha e mostra tesoura, tônico, desfazer e pronto, sem o pente; a tesoura
  pulsa. Daí em diante a tesoura corta como na primeira fatia.
- **CA-8** Dado que penteei só um pedaço e guardei o pente, então a gaveta ainda mostra só o pente e o pedaço
  penteado continua penteado.
- **CA-9** Dado o cabelo penteado e cortado, quando toco em desfazer, então o corte volta e a bagunça não volta.
- **CA-10** Dado a revelação, quando toco em "voltar a cortar", então o cabelo continua arrumado. Quando escolho o
  mesmo cliente de novo, então ele senta bagunçado outra vez.
- **CA-11** Dado o menino (cabelo crespo), então vale o mesmo: senta bagunçado, o pente arruma, depois corta.
- **CA-12** Dado as telas em 320×568, 390×844 e 844×390 com o cabelo bagunçado, então o pente da gaveta e o "guardar"
  estão inteiros na tela e livres da barra 🏠 🚪.
- **CA-13** Dado cada pintura bagunçada, na cópia WebP e na PNG, então: não tem tinta em cima dos olhos, do nariz e da
  boca do cliente; tem tinta em cima da cabeça dele; e não encosta na beirada da pintura.
- **CA-14** Dado os arquivos, então as pinturas novas estão na lista do `sw.js` (WebP e PNG), o pente tem os três
  idiomas, e `hair.js` e `studio.js` continuam sem nome de cliente.
- **CA-15** Dado um gesto longo de pente, então o trabalho de cada movimento fica, na média, abaixo de 8 ms na máquina
  de teste, e a página não pede nada de fora nem tem erro no console.
- **CA-16** Dado um aparelho sem WebP, então a pintura bagunçada abre pela cópia PNG e o pente funciona.
- **CA-17** Os critérios da primeira fatia continuam valendo com o cabelo já arrumado: os testes dela sentam o cliente e
  arrumam o cabelo de uma vez pelo gancho de teste (`tidy`), que usa o mesmo caminho do fim do pente, sem o sorriso.
- **CA-18** Dado que a pintura bagunçada da menina nunca chega, então os dois clientes estão na escolha; a menina senta
  com o cabelo arrumado, com a tesoura e o tônico na gaveta, e a tesoura corta; o menino senta bagunçado.
- **CA-19** Dado o pente na mão e o cabelo bagunçado, quando toco fora do cabelo, então a mãozinha continua à vista e
  nada foi penteado. Dado o cabelo arrumado e a tesoura na mão, quando toco fora do cabelo, então a mãozinha continua à
  vista e não há nada para desfazer. Dado o cabelo arrumado, quando pego o tônico primeiro, então a mãozinha não aparece.
- **CA-20** Dado telas de 844 × 390, 640 × 360, 568 × 320 e 320 × 480, então no salão sem ferramenta (cabelo bagunçado
  e cabelo arrumado) e na revelação o fim da pintura do cliente está na borda de baixo da tela ou depois dela, e a
  cabeça está inteira acima dos botões.
- **CA-21** Dado 4 clientes na lista, em 320 × 568, 390 × 844, 320 × 480, 844 × 390, 640 × 360 e 568 × 320, então os 4
  cartões e o dado estão inteiros na tela, não se cobrem, estão livres da barra 🏠 🚪 e a tela não rola.
- **CA-22** Dado cada cliente, com o pente na mão (cabelo bagunçado) e com a tesoura na mão (cabelo arrumado), em
  390 × 844, 320 × 568, 844 × 390 e 568 × 320, então a mãozinha, em todo o seu balanço, não cobre os olhos, o nariz nem
  a boca do cliente, está em cima de cabelo e inteira na tela.
- **CA-23** Dado o cabelo arrumado e a tesoura na mão, quando passo o dedo no cabelo e ainda não levantei o dedo, então
  o cabelo já foi cortado e a mãozinha já sumiu; ao levantar o dedo ela não volta.
- **CA-24** Dado o pente na mão, quando penteio aos poucos, então o cabelo continua bagunçado enquanto resta mais de
  20 % da bagunça e o resto se arruma sozinho antes de restar menos de 20 %: a última medida antes de arrumar fica
  entre 19 % e 30 %. Vale para a menina e para o menino.
- **CA-25** Dado um cliente que já foi penteado um pouco nesta visita, quando volto à escolha e sento outro cliente,
  então ele chega bagunçado, só com o pente na gaveta, o pente não pulsa, a mãozinha não aparece e o pente arruma.
- **CA-26** Dado um cliente bagunçado, quando penteio só uma parte do cabelo, então não sobra na tela nenhum pedaço de
  bagunça solto (40 pontos de tinta ou mais sem encostar no cabelo arrumado). Vale para a menina e para o menino.
- **CA-27** Dado um cliente bagunçado, quando o pente passa só por dentro do cabelo, no alto da cabeça, então os fios
  arrepiados acima de onde ele passou somem também, sem o pente encostar neles; e o cliente continua bagunçado no resto.
- **CA-28** Dado o mesmo passe do pente, então a bagunça longe dele, que se segura em bagunça não penteada, fica igual;
  e, se eu voltar à escolha com fios ainda sumindo e sentar o mesmo cliente, ele chega com a bagunça inteira de novo.
- **CA-29** Dado um cliente bagunçado, quando penteio em qualquer lugar, com 1 a 4 passadas sorteadas (12 rodadas por
  cliente, sempre as mesmas), então não sobra pedaço de bagunça sem tinta que o ligue ao cabelo. A medida: 40 pontos ou
  mais de tinta bem visível (acima de 60 de 255) que não encostam no cabelo arrumado nem por tinta mais fraca que o
  olho ainda vê (acima de 20 de 255). A medida mais dura do CA-26 (só tinta acima de 60) vale para as passadas fixas e
  para as passadas da revisão; nas sorteadas, sobram por ela 2 casos em 180, de 67 e de 936 pontos, os dois ligados
  ao resto por tinta fraca (a máscara tem casas de 4 pontos e a borda do pente é macia): vistos de perto, não flutuam.
- **CA-30** Dado o passe do CA-27, então o quanto falta pentear (a conta dos 80 %) é o que ficou na tela, com até 5
  pontos percentuais de diferença: o que some sozinho conta como penteado.
- **CA-31** Dado um passe só do pente no alto da cabeça do menino, então os fios acima dele ainda estão inteiros no
  primeiro quadro e somem em 4 a 20 quadros (0,22 s são 14 quadros numa tela de 60 por segundo).
- **CA-32** Dado um sorteio de nós em que o fio ao lado da têmpora da menina é nó (sorteio fixo no teste), quando
  penteio ali até arrumar o cabelo ao lado, então o fio fica a um terço da tinta dele, o cabelo ao lado fica limpo e o
  fio não é contado como pedaço solto.

**Como se mede o pedaço solto (CA-26, CA-29 e CA-32; arquivo `peluqueria/teste/mess-pieces.js`).** Um pedaço é tinta da
bagunça que encosta. Conta como ligação a tinta acima da linha do critério (40 no CA-26 e no CA-32, 20 no CA-29) e
também a tinta que é bem visível na pintura da bagunça (acima de 60) e que o pente ainda não tirou: sobra dela pelo
menos 60/255 do que a pintura tem. Abaixo disso nenhuma bagunça é bem visível, então uma ligação mais fraca que isso
conta como penteada. O motivo: desde a fatia 18 um lugar pede mais de uma passada, o fio e o caminho dele até o cabelo
enfraquecem juntos, e um fio forte a um terço fica ligado por tinta mais fraca a um terço, que uma linha fixa tomava
por ar. A linha da ligação é 40, dois terços da linha do que é bem visível (60): o pente tem borda macia e o que ele
deixa some aos poucos, e com as duas linhas iguais uma mancha a 61 ao lado de tinta a 58 virava "pedaço solto" (achado
no menino com cabelo molhado, uma vez em setenta sorteios de nós; teste da água, CA-6 de `estudio-fatia-4.md`).

## 6. Desempenho desde o desenho

- A bagunça é uma pintura só por cliente, vista por uma máscara de 260 × 350 casas (um número por casa). O pente muda
  só as casas em volta do dedo e repinta só essa faixa.
- Orçamento: trabalho por movimento abaixo de 8 ms na média (CA-15). Não medido em celular de verdade.
- De quem cada casa da bagunça se segura é calculado uma vez, quando o cliente carrega (RN-18): cada casa entra uma
  vez na fila e olha os vizinhos no máximo duas vezes. A cada movimento do pente, uma passada pelas 91 mil casas, sem
  repintar nada além da faixa do pente e da caixa do que está sumindo.
- As duas pinturas novas carregam junto com as outras do cliente (cerca de 0,22 MB em WebP).

## 7. Fora desta versão

Cortar o cabelo ainda bagunçado; nós e embaraços que prendem o pente; pente em cabelo já arrumado; água, pia,
máquina, finalização; penteados e tranças; som; galeria; outros clientes; TV.

## 8. Definição de pronto (o que se aplica)

Manual: LEIA-ME do jogo. AssistONE, termos, e-mails, RootifyONE: não aplicável hoje, o módulo não tem conta nem dado.
ArchONE: sem mudança de arquitetura. Novidades: `versoes.json`. Segurança e LGPD: nenhum dado. Qualidade: testes
abaixo. Registro: `AGENTS.md`, `PENDENCIAS.md`, `frentes`.

## 9. Testes

`peluqueria/teste/estudio-pente.test.js` (CA-1 a CA-12, CA-15, CA-16, CA-18 a CA-31), `estudio-rosto.test.js` (CA-13),
`estudio-arquivos.test.js` (CA-14), `estudio-pagina.test.js` (CA-17).

## 10. De onde vêm as pinturas

`long-messy` e `coily-messy`: geradas a partir dos próprios clientes com o cabelo arrumado e recortadas para o palco
por `messy.py`, em `frentes/passagens/materiais/estudio-bagunca/` (960 créditos, com o "pode" do dono). São desenhos.

## Histórico

- 28/Dez/2026: ficha escrita, antes do código.
- 28/Dez/2026 (segunda): RN-13 a RN-16 e CA-18 a CA-21. A RN-13 cobre a pintura bagunçada na regra das pinturas que não
  chegam (CA-25 da primeira fatia). As outras três tratam os achados pequenos da revisão independente da primeira fatia
  (`peluqueria/PENDENCIAS.md` #40): a mãozinha, o celular deitado e o limite da tela de escolher, que desce de 12 para 4. CA-22: olhando a tela, a mãozinha do pente estava em cima do rosto da menina.
- 28/Dez/2026 (terceira): depois da revisão independente da fatia (uma rodada, "pode publicar", 4 achados). RN-17 e
  CA-22 mais largo (a mãozinha da tesoura passava em cima do rosto da menina; nas menores telas deitadas, as duas
  encostavam no rosto), CA-23 (a mãozinha da tesoura ficava na tela durante todo o primeiro corte), CA-24 (nenhum teste
  conferia os 80 %) e CA-25 com a frase nova da RN-3 (a dica do pente é uma vez por visita; a ficha não dizia).
- 28/Dez/2026 (quarta): o dono jogou a 0.11.0 no celular e mandou duas fotos: com o cabelo penteado pela metade
  ficavam fios soltos no ar e um buraco no alto da cabeça ("fica partes flutuando"). Causa: o pente apagava a bagunça
  num círculo embaixo do dedo e o resto do fio ficava onde estava. RN-18 e CA-26 a CA-28.
- 28/Dez/2026 (quinta): revisão independente da correção, uma rodada: "não pode publicar", 1 achado alto e 2 baixos,
  os três reproduzidos. Alto: em 15 de 60 penteadas sorteadas ainda sobrava pedaço solto (antes da correção, 30 de 60).
  Causa, conferida seguindo o caminho de cada pedaço: o caminho de volta era o mais curto, e o mais curto passava pelo
  ar e pela quina das casas, fora da tinta; o pente cortava o fio de verdade e a ponta continuava presa por um caminho
  que ninguém vê. RN-18 corrigida (o caminho segue a tinta, de casa em casa pelo lado), CA-26 com as quatro passadas
  da revisão e mais duas achadas no conserto, e CA-29. Medido em 180 penteadas sorteadas, pela medida dura: caminho
  pela tinta com quina, 12 sobras; pelo lado, 2; pelo lado e soltando tudo de casa em que o pente encostou de leve, 4.
  Ficou o do meio, que é o mais simples. Baixos: nenhum teste conferia que o que some conta como penteado (CA-30)
  nem o tempo de sumir (CA-31).
- 28/Dez/2026 (sexta): com a terceira fatia (`estudio-fatia-3.md`) a gaveta do cabelo arrumado tem tesoura, máquina e tônico
  (os testes daqui que conferem a gaveta ganharam a máquina) e o pente tem som (a RN-11 dizia "sem som").
- 30/Dez/2026 (décima segunda): o teste CA-26 das passadas da revisão falhava de vez em quando desde a 0.26.0 (3 de 14
  rodadas; pendência do jogo 63). Não era defeito do jogo: com um sorteio em que o fio da beirada é nó, duas passadas
  deixam o fio a um terço, ligado ao cabelo por tinta que na própria pintura é mais fraca, e a linha fixa de 60 tomava
  a ligação por ar. O sorteio foi achado e fixado (CA-32, vermelho antes da mudança), a medida passou a contar a tinta
  da pintura que o pente ainda não tirou e foi para um arquivo só, usado pelos três testes do pente. Três erros
  plantados no motor (o fio não acompanha; o fio acompanha nada; o caminho pelo ar) continuam pegos pela medida nova.
  Nenhum arquivo do jogo mudou.
