# Peluqueria — módulo de cortar cabelo, primeira fatia jogável

Estado: construída com o "segue" do dono, Peluqueria 0.10.0 (28/Dez/2026). Item: PENDENCIAS #145.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (páginas 0 a 3). Provas que vieram antes:
`docs/specs/estudio-prova-salao.md` e `docs/specs/estudio-prova-camadas.md` (o motor do cabelo vem delas).

## 1. O que é

Dentro da Peluqueria, a criança escolhe um cliente, corta o cabelo dele com a tesoura, faz crescer de volta com o
tônico, desfaz se quiser, e vê o cliente sorrindo com o cabelo pronto. É a primeira parte jogável do módulo principal.

## 2. Quem vê o quê

Site aberto, sem cadastro. Todo mundo que abre a Peluqueria vê as duas escolhas. Nada é guardado nem enviado.

## 3. Números

| O quê | Hoje | Limite |
|---|---|---|
| Clientes na lista | 2 | 12 na tela de escolher |
| Ferramentas | 2 (tesoura, tônico) | 8 na gaveta |
| Pinturas por cliente | até 8 | 8 |
| Gestos que dá para desfazer | 10 | 10 |
| Peso novo no aparelho | cerca de 0,9 MB | — |

## 4. Regras

- **RN-1** O módulo mora em `peluqueria/estudio/`. Fora dele mudam só: a tela de entrada (`index.html`, `estilo.css`),
  a lista de arquivos e a versão (`sw.js`, `app.js`, `versoes.json`) e a novidade do cartão da estante (`catalogo.js`).
  Nenhuma regra, desenho, som ou partida do Desafio Rápido muda; os testes dele passam sem alteração.
- **RN-2** A entrada mostra "Cortar cabelo" em cima do botão de hoje. O botão de hoje continua igual. Os dois cabem na
  tela sem rolar e nenhum fica embaixo da aba "Tela inteira". Na TV a escolha nova não aparece.
- **RN-3** A tela de escolher mostra um cartão por cliente da lista, com a figura dele, e um botão de sortear. Um toque
  põe o cliente na cadeira com o cabelo inteiro.
- **RN-4** No salão, sem ferramenta na mão, a gaveta mostra tesoura, tônico, desfazer e pronto, e o cliente aparece de
  longe. Com uma ferramenta na mão a gaveta some, a câmera chega perto e ficam só "guardar" e "desfazer". Guardar
  devolve a gaveta e a câmera volta.
- **RN-5** A tesoura corta em camadas, como na quarta prova: cada passada tira uma camada; o que é cortado cai; cortar
  em cima da cabeça dá cara de susto; desfazer volta até 10 gestos; o tônico faz crescer onde passa. Sem ferramenta na
  mão o dedo não muda o cabelo.
- **RN-6** A ferramenta aparece no dedo enquanto ele está na tela; a tesoura abre e fecha enquanto se move.
- **RN-7** Uma mãozinha mostra onde passar até o primeiro toque no cabelo; a tesoura da gaveta pulsa até uma ferramenta
  ser pega.
- **RN-8** "Pronto" mostra o cliente de frente, sorrindo, com o cabelo como ficou, e dois botões: voltar a cortar e
  outro cliente. Na revelação o dedo não muda o cabelo.
- **RN-9** Listas como dados: clientes e ferramentas ficam em `clients.js`; o motor (`hair.js`) e a tela (`studio.js`)
  não têm nome de cliente escrito.
- **RN-10** Todo botão tem nome em português, inglês e espanhol. Não há texto para ler nas telas.
- **RN-11** 🏠 volta à tela de escolher; 🚪 sai; o Voltar do celular faz o mesmo que o 🏠 dentro do módulo.
- **RN-12** Funciona sem internet: todos os arquivos do módulo estão na lista do `sw.js`, com cópia PNG das pinturas.
- **RN-13** Sem som nesta fatia (o áudio é do SonarONE). Nada guardado no aparelho, nada enviado.
- **RN-14** As peças do rosto (piscar, susto, sorriso) ficam no lugar: não mexem no contorno da cabeça nem no cabelo.

## 5. Critérios de aceite

- **CA-1** Dado a entrada da Peluqueria, então existe a ligação "Cortar cabelo" para `estudio/index.html`, antes do
  botão de hoje, com nome nos três idiomas. Quando toco nela, então abre a tela de escolher o cliente.
- **CA-2** Dado a entrada em 320×568, 360×640, 390×844, 640×360 e 844×390, então as duas escolhas estão inteiras na
  tela e nenhuma encosta na aba "Tela inteira". Dado a TV (`?tv=`), então a escolha nova não está à vista.
- **CA-3** Dado a entrada, quando toco no botão de hoje, então abre a tela de começo do Desafio Rápido com o Jogar à
  vista (como antes).
- **CA-4** Dado a tela de escolher, então há um cartão por cliente da lista, cada um com nome nos três idiomas e uma
  figura com cabelo; e o botão de sortear. Quando toco num cartão, então o salão abre com aquele cliente e cabelo inteiro.
- **CA-5** Dado a tela de escolher, quando toco em sortear, então o salão abre com um cliente da lista.
- **CA-6** Dado o salão sem ferramenta, então a gaveta está à vista com tesoura, tônico, desfazer (apagado) e pronto, e
  passar o dedo no cabelo não muda nada.
- **CA-7** Dado o salão, quando pego a tesoura, então a gaveta some, "guardar" e "desfazer" aparecem e o cliente fica
  maior na tela. Quando toco em guardar, então a gaveta volta e o cliente volta ao tamanho de antes.
- **CA-8** Dado a tesoura na mão, quando passo o dedo uma vez numa mecha, então o cabelo ali fica mais ralo e não some;
  quando passo três vezes, então some abaixo do corte.
- **CA-9** Dado um corte, quando toco em desfazer, então o cabelo volta ao que era antes do gesto.
- **CA-10** Dado um corte, quando pego o tônico e passo no lugar, então o cabelo cresce de volta.
- **CA-11** Dado a tesoura, quando corto em cima da cabeça, então o cliente faz cara de susto e depois volta ao normal.
- **CA-12** Dado uma ferramenta na mão, quando o dedo está na tela, então a figura da ferramenta está no dedo; com a
  tesoura em movimento ela abre e fecha; quando o dedo sai, a figura some.
- **CA-13** Dado a tesoura na mão sem nenhum toque ainda, então a mãozinha está à vista; depois do primeiro toque no
  cabelo ela some e não volta. Dado nenhuma ferramenta pega ainda, então a tesoura da gaveta pulsa.
- **CA-14** Dado um corte, quando toco em pronto, então a revelação mostra o cliente sorrindo, o cabelo igual ao que
  ficou, e os botões voltar a cortar e outro cliente; passar o dedo não muda o cabelo.
- **CA-15** Dado a revelação, quando toco em voltar a cortar, então o salão volta com o mesmo cabelo. Quando toco em
  outro cliente, então volta a tela de escolher, e o cliente escolhido de novo tem o cabelo inteiro.
- **CA-16** Dado o menino (cabelo crespo), quando corto, então o cabelo fica menor em volta da cabeça; a revelação
  mostra o sorriso dele.
- **CA-17** Dado o salão, quando toco em 🏠, então volta a tela de escolher. Dado o salão, quando uso o Voltar, então
  volta a tela de escolher.
- **CA-18** Dado as telas em 320×568, 390×844 e 844×390, então nenhum botão fica fora da tela, embaixo da barra 🏠 🚪
  ou em cima de outro botão; a cabeça do cliente fica inteira na tela no salão e na revelação. A pintura do cliente
  acaba nos joelhos: esse fim fica atrás dos botões ou fora da tela, nunca solto no ar acima deles.
- **CA-19** Dado os arquivos, então: a página não tem script, estilo nem evento escrito dentro; todo `data-t` e
  `data-label` tem três idiomas; todos os arquivos de `peluqueria/estudio/` estão na lista do `sw.js`; cada pintura tem
  WebP e PNG; `hair.js` e `studio.js` não têm nome de cliente; nenhum arquivo do módulo usa som, rede ou guarda dados.
- **CA-20** Dado um aparelho sem WebP, então as pinturas abrem pela cópia PNG e o salão funciona.
- **CA-21** Dado cada cliente, então cada peça do rosto (piscar, susto, sorriso) fica dentro do miolo do rosto e pinta
  só em cima da pele do próprio cliente: o contorno da cabeça, das orelhas, do maxilar e do queixo é sempre o da pintura do
  cliente, na cópia WebP e na cópia PNG (tolerância: até 8 pontos de borda por peça, do arredondamento das cópias). Cada peça é a do próprio cliente: a pintura dela é mais parecida com a do cliente dela do que com a de qualquer outro.
- **CA-22** Dado um gesto longo de tesoura, então o trabalho de cada movimento fica, na média, abaixo de 8 ms na
  máquina de teste e nenhuma página pede nada de fora.
- **CA-23** Dado a página aberta, então não há erro no console nem violação da política de segurança.
- **CA-24** Dado o jogo guardado no aparelho, quando se abre o endereço da pasta do módulo (`…/peluqueria/estudio/`),
  então aparece a escolha do cliente, com e sem internet (a revisão achou a entrada do jogo, quebrada, nesse endereço).
- **CA-25** Dado uma pintura que não chegou, então ela é pedida de novo (3 vezes, com 1,5 s entre elas). Se uma peça do
  rosto (piscar, susto, sorriso) não chegar nunca, o módulo abre sem ela. Se faltar a pintura do corpo ou do cabelo de um
  cliente, esse cliente fica fora da escolha e do sorteio. Se nenhum cliente puder ser mostrado, no lugar da rodinha
  aparece o botão "Tentar de novo" (três idiomas), que abre a página outra vez.
- **CA-26** Dado o mesmo gesto da tesoura na prova aprovada (`prova-cabelo/layers.html`) e no módulo, então sobra a
  mesma quantidade de cabelo, na menina e no menino.
- **CA-27** Dado 11 gestos que cortam, então dá para desfazer exatamente 10.

## 6. Desempenho desde o desenho

- Volume: 2 clientes hoje, 30 previstos em 3 anos; cada cliente só carrega as próprias pinturas quando é escolhido
  pela primeira vez; nesta fatia os dois carregam ao abrir (cerca de 0,5 MB em WebP), porque são dois.
- O motor guarda um número por camada de cada mecha (780 números no liso, 768 no crespo) e repinta só a faixa que mudou.
- Orçamento: trabalho por movimento do dedo abaixo de 8 ms na média (medido no teste CA-22, que mede o trabalho do
  gesto e não o quadro); abrir a página em menos de 1 s na máquina de teste. Não medido em celular de verdade.
- A câmera muda só `transform` do cliente; a figura no dedo muda só `transform`.

## 7. Fora desta versão

Cabelo bagunçado na chegada e o pente (as duas pinturas já existem desde 28/Dez/2026; é a fatia seguinte); água, pia, máquina, finalização;
outras vistas; galeria; guardar o atendimento; pedido com colinha; penteados e tranças; tinta; sons e musiquinha;
escolha por tipo de cabelo, cor e tom de pele além dos dois clientes; aba "Tela inteira" dentro do módulo; TV.

## 8. Definição de pronto (o que se aplica)

Manual: LEIA-ME do jogo. AssistONE, termos, e-mails, RootifyONE (sem interruptor novo: usa o da Peluqueria): não
aplicável hoje, o módulo não tem conta nem dado. ArchONE: sem mudança de arquitetura. Novidades: `versoes.json`.
Segurança e LGPD: nenhum dado. Qualidade: testes abaixo. Registro: `AGENTS.md`, `PENDENCIAS.md`, `frentes`.

## 9. Testes

`peluqueria/teste/estudio-arquivos.test.js` (CA-19), `estudio-pagina.test.js` (CA-1 a CA-18, CA-20, CA-22 a CA-27),
`estudio-rosto.test.js` (CA-21).

## Histórico

- 28/Dez/2026: primeira versão.
- 28/Dez/2026 (segunda): CA-21 ganhou a regra do rosto do próprio cliente (o teste do teste mostrou que um rosto trocado passava); o teste da TV (CA-2) abria o endereço errado e foi corrigido.
- 28/Dez/2026 (terceira): CA-18 ganhou a regra do fim da pintura (na tela alta o cliente acabava no ar, acima dos botões).
- 28/Dez/2026 (quarta, depois da revisão independente): CA-24 a CA-27. O teste do CA-2 passou a abrir em aparelho de toque e a exigir a aba "Tela inteira" (sem toque a aba não existe e o teste não media nada). Três achados pequenos da revisão vão para a segunda fatia, que mexe nas mesmas telas: no celular deitado o cliente acaba um pouco acima da borda; a mãozinha some com um toque fora do cabelo e aparece também com o tônico; a tela de escolher não comporta 12 clientes.
- 28/Dez/2026 (quinta): o limite de 12 clientes na tela de escolher não cabe na tela. A ficha da segunda fatia
  (`estudio-fatia-2.md`, RN-16, CA-21) escreve o limite que cabe, 4, e trata a mãozinha (RN-14) e o celular deitado (RN-15).
- 28/Dez/2026 (sexta): a RN-13 ("sem som, nada guardado") deixou de valer com a terceira fatia (`estudio-fatia-3.md`, RN-10):
  o módulo tem som pela peça do SonarONE e guarda no aparelho só se o som está desligado. O teste do CA-19 passou a proibir
  áudio próprio no código do módulo, não a palavra.
