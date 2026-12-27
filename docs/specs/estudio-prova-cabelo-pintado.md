# Ficha · Prova do cabelo pintado (Peluqueria, módulo de cortar cabelo)

Item: PENDENCIAS #145. Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (etapa 0 aprovada). Página descartável:
`prova-cabelo/painted.html` (endereço solverone.com.br/kids/prova-cabelo/painted.html), fora da estante e de todo `sw.js`.
Pedido do dono (27/Dez/2026): "Pode", em resposta a "Posso fazer o teste grátis do cabelo pintado que se molda onde o dedo
passa, usando as pinturas da Purpurina?".

## 1. Para que serve

A primeira prova (`estudio-prova-do-cabelo.md`) mostrou que cabelo desenhado por código fica feio. Esta responde a uma
pergunta só: **cabelo pintado, cortado onde o dedo passa, fica bonito e dá sensação de cortar?** O dono olha no celular e
diz três coisas: ficou bonito, deu sensação de cortar, travou ou não.

## 2. Regras de negócio

- **RN-1.** A cliente é a menina da Purpurina Nova Era. O cabelo comprido é pintura (o cabelo solto dela, alongado até os
  ombros com a própria pintura). Por baixo está a mesma menina de cabelo preso. Nenhum cabelo é desenhado por código.
- **RN-2 (trocada em 27/Dez/2026, depois do teste do dono no celular).** O dedo é a tesoura, não uma borracha: ele marca
  a linha do corte. Nos fios que o dedo atravessa, todo o cabelo abaixo da linha cai na hora. Não fica buraco no cabelo.
  (Antes: "onde ele passa, o cabelo comprido some naquele risco, e só ali"; o dono viu e disse que parecia defeito.)
- **RN-3.** O cabelo cortado cai e some em menos de 2 segundos. O que continua preso à cabeça fica como estava. O cabelo que
  está atrás dela cai por trás do corpo; o que está na frente cai pela frente (RN-14).
- **RN-4.** Passar o dedo onde não há cabelo comprido (rosto, roupa, fundo) não muda nada.
- **RN-5.** Um botão "De novo" devolve o cabelo comprido inteiro.
- **RN-6.** Uma dica curta ("Passe o dedo no cabelo para cortar") aparece até o primeiro toque. Textos em português, inglês
  e espanhol.
- **RN-7.** Cabe inteira, sem rolar e sem esticar, de 320 x 568 até 1024 x 600. Funciona com dedo e com mouse.
- **RN-8.** Parada, a página não redesenha o cabelo (o programa não pinta nada). O piscar dos olhos continua: é uma troca de
  opacidade entre duas imagens, feita pelo navegador (revisão, B1). Aparelho que não abre WebP recebe as cópias em PNG.
- **RN-10 (trocada em 27/Dez/2026).** Acima da linha das sobrancelhas a tesoura não corta: ali o cabelo acompanha a
  cabeça e cortar só deixava emenda. Vale para a largura toda, não só para o alto da cabeça.
- **RN-11 (revisão, A2).** Cabelo que parece cortado cai: uma ligação mais fina que 20 pontos, ou quase transparente, não
  segura a mecha.
- **RN-12 (27/Dez/2026).** A ponta que fica tem acabamento de cabelo: some aos poucos (pelo menos 5 pontos de transição)
  e as pontas não ficam todas na mesma altura. Nada de recorte reto de régua nem de escadinha.
- **RN-15 (27/Dez/2026).** A lateral de um corte curto também é cabelo: o cabelo que fica ao lado some aos poucos, não
  vira uma parede reta.
- **RN-13 (27/Dez/2026).** Não sobra resto: depois de cortar os dois lados na altura da boca, não se vê cabelo comprido
  nenhum dali para baixo, nem fiapo no ombro.
- **RN-14 (27/Dez/2026).** O cabelo de trás, ao cair, passa por trás do corpo dela, nunca por cima da blusa ou do pescoço.
- **RN-9.** As pinturas são cópias guardadas em `prova-cabelo/` (`long-front`, `long-back`, e a `client-girl` que já existia);
  nenhum arquivo da Purpurina muda. Feitas por `make.py`, em `frentes/passagens/materiais/prova-cabelo-pintado/`.

## 3. Critérios de aceite

| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a página aberta em 320 x 568, 390 x 844 e 1024 x 600 | olho a tela | a cabeça e os ombros aparecem inteiros, nada rola, a pintura não está esticada e as três camadas estão no mesmo lugar | `painted.test.js` |
| CA-2 | a página recém-aberta | olho o cabelo | há cabelo comprido dos dois lados, até abaixo do queixo | idem |
| CA-3 | o cabelo comprido | risco a mecha esquerda, de lado a lado, na altura da boca | tudo o que estava abaixo do risco, daquele lado, cai e some em menos de 2 s; o que está acima e o outro lado ficam iguais | idem |
| CA-4 | o cabelo comprido | risco a camiseta, ou o rosto | nada muda e nada cai | idem |
| CA-5 | um corte feito | toco em "De novo" | o cabelo volta igual ao do começo | idem |
| CA-6 | a página num aparelho de toque | risco a mecha com o dedo | corta igual ao mouse, e a dica some no primeiro toque | idem |
| CA-7 | a página parada, antes e depois de um corte | espero | nada é pintado | idem |
| CA-8 | um aparelho que não abre WebP | abro a página | a menina e o cabelo comprido aparecem (PNG) | idem |
| CA-9 | um risco de lado a lado da tela | meço o trabalho do programa | em média até 8 ms por movimento do dedo, e nenhum movimento acima de 25 ms (revisão, M1) | idem |
| CA-10 | as três línguas | abro em cada uma | o botão e a dica mudam; sem erro, sem aviso da regra de segurança, nada pedido fora do site | idem |
| CA-12 | o cabelo comprido | o risco para um pouco antes da borda de fora da mecha; ou cinco riscos curtos que a deixam ligada só por cabelo já apagado | a mecha cai e não fica nada pendurado abaixo do corte | idem |
| CA-13 | o cabelo comprido | risco acima da linha das sobrancelhas, por dentro da cabeça ou de lado a lado | nada muda, nada cai, não aparece emenda; logo abaixo dessa linha o risco corta | idem |
| CA-14 | o cabelo comprido | faço um risco curto no meio da mecha | não fica buraco: os fios atravessados caem dali para baixo e o que está acima fica | idem |
| CA-15 | o cabelo comprido | corto a mecha de lado a lado | a ponta que fica some aos poucos e não é uma linha reta | idem |
| CA-16 | o cabelo comprido | corto o cabelo que aparece ao lado do pescoço | enquanto ele cai, a blusa não muda: ele passa por trás dela | idem |
| CA-17 | o cabelo comprido | corto os dois lados na altura da boca | dali para baixo não se vê mais cabelo comprido, nem resto no ombro | idem |
| CA-18 | o cabelo comprido | faço um corte curto no meio do cabelo largo ao lado do pescoço | o cabelo que fica de cada lado do corte some aos poucos, sem borda reta | idem |
| CA-19 | o cabelo comprido | faço um corte curto e devagar | não fica degrau acima do corte: o cabelo termina perto da linha do dedo, inclusive onde o corte para | idem |
| CA-20 | o cabelo comprido | faço um corte inclinado no lado direito, começando fora do cabelo | não fica nenhum fiapo fino pendurado na beira de fora do corte | idem |
| CA-21 | um corte curto já feito | faço outro corte curto ao lado, mais abaixo | a lateral do primeiro corte continua sumindo aos poucos, sem virar borda reta (revisão, B2) | idem |
| CA-22 | o cabelo comprido | corto de um lado ao outro logo abaixo da linha das sobrancelhas | nada muda no cabelo acima dessa linha (revisão, B4) | idem |
| CA-11 | o repositório | olho os arquivos | a página não está na estante nem em `sw.js`; não usa arquivo de outro jogo; cada pintura tem menos de 200 KB e a sua cópia PNG | `painted-files.test.js` |

## 4. Telas

Uma tela só: a menina, a dica e o botão "De novo" no canto de baixo. Sem gaveta de ferramentas nesta prova.

## 5. Dados

Nada é guardado. Nenhum dado pessoal. Quatro imagens novas (`long-front` e `long-back`, WebP e PNG), cerca de 105 KB ao todo.

## 6. Desempenho desde o desenho

Volume fixo: duas camadas de 1040 x 1400 pontos e uma grade de 130 x 175 casas que diz onde ainda há cabelo. Cada movimento
do dedo apaga um risco nas duas camadas e confere, na grade, o que ficou solto (uma varredura da grade). Orçamento: 8 ms por
movimento (CA-9). Parada, não pinta (CA-7). Só o celular do dono responde se trava.

## 7. Segurança, LGPD e diretrizes

Mesma regra de segurança da primeira prova. Sem som (áudio é do SonarONE). Sem crédito gasto. Definição de pronto: "não
aplicável hoje" nos pontos de manual, AssistONE, termos e e-mails, porque é página de teste fora da estante.

## 8. Fora desta versão

Pente, água, máquina, barba, prender o cabelo, crespo, outros clientes, som, desfazer passo a passo, tamanhos intermediários
de corte pintados. Entram só se o dono aprovar este jeito.

## 9. Histórico

- 27/Dez/2026: ficha escrita depois do "Pode" do dono.
- 27/Dez/2026: construída. Como ficou: uma grade de casas de 8 pontos diz onde se vê cabelo comprido; o cabelo sobre o
  alto da cabeça segura o resto; o que deixa de estar ligado a ele cai como uma peça só. Achado no caminho: a pintura do
  cabelo solto trazia testa, sobrancelhas e olhos, e o dedo "cortava" o rosto (o CA-4 pegou); o recorte agora tira o rosto
  inteiro. Defeitos de pintura vistos de perto e tirados antes de publicar: degrau no queixo, mancha lisa e pontilhado ao
  lado do pescoço. Conserto de teste: o risco do CA-9 começava fora da tela do celular.
- 27/Dez/2026: teste do teste: 14 erros plantados, um por vez, e cada um fez o seu teste falhar (três tinham sido mal
  plantados, não mudavam o que a pessoa vê, e foram refeitos). Bateria da pasta: 5 de 5 arquivos.
- 27/Dez/2026: revisão independente, uma rodada (relatório inteiro no pull request): 2 achados altos, 1 médio e 4 baixos,
  todos reproduzidos. Cada um virou teste vermelho antes do conserto (CA-12, CA-13 e o limite por movimento do CA-9). O
  que mudou: a grade passou para casas de 4 pontos; a casa apagada sai da grade no mesmo raio do risco; uma ligação com menos
  de cinco casas de largura (20 pontos) não segura nada; borda quase transparente não conta como cabelo; sobre o alto da cabeça a tesoura
  não corta (RN-10); a escada ao lado do pescoço saiu da pintura (o espaço atrás do pescoço é preenchido antes de esticar).
  O piscar com a página parada fica, por decisão de desenho, e a RN-8 foi corrigida para dizer isso. Sem segunda rodada.
  Teste do teste dos novos: quatro erros plantados, quatro falhas (o primeiro plantio da ligação fina não mordia: o teste
  ganhou o caso do fio de 8 pontos, que falhou antes da regra ficar em cinco casas).
- 27/Dez/2026: um erro plantado no teste do teste (uma espera de 40 ms quando a mecha cai) ficou no arquivo e entrou no
  commit dos consertos. O limite novo do CA-9 acusou na bateria; foi tirado no commit seguinte. Junto, a mecha que cai passou
  a ser recortada com um desenho só. Medido depois, num computador: pior movimento 2,7 ms; com o processador 6 vezes mais
  lento, 23,2 ms. Não medido em celular de verdade.
- 27/Dez/2026, noite: **o dono testou no celular e achou esquisito.** Com duas fotos: "O que são isso? Defeitos? Esse cabelo
  recortado? Quando você corta com a tesoura, o cabelo cai, né? Tá esquisito isso daí". Causa: o dedo funcionava como
  borracha (RN-2 antiga), o que deixava buraco de borda dura, escadinha, e o cabelo de trás caindo por cima do pescoço.
  Mudança, com teste vermelho antes: RN-2 trocada (linha de corte), RN-10 trocada (linha das sobrancelhas), RN-12 a RN-14
  novas; CA-13 trocado, CA-14 a CA-17 novos. Segunda tentativa do cabelo pintado; sem crédito gasto.
- 27/Dez/2026, noite: conferindo as fotos de perto, quem construiu viu que a lateral de um corte curto saía reta. RN-15 e
  CA-18 novos, com teste vermelho antes. O CA-14 ganhou um caso no cabelo largo (o primeiro caso deixava passar um erro
  plantado: buraco que o resto do cabelo solto escondia) e o CA-15 mede o desnível só no meio da mecha (o erro plantado
  "todas as pontas na mesma altura" passava por causa do canto arredondado). O CA-16 compara cores com folga de 3 em 255,
  porque a blusa pintada não é totalmente opaca.
- 27/Dez/2026, noite: mais dois defeitos vistos por quem construiu nas fotos de perto, antes de publicar, cada um com a
  causa em uma frase. (1) Um fiapo solto no canto apagava uma faixa alta do cabelo acima dele: o acabamento da ponta valia
  igual para o que caiu solto. (2) Num corte devagar abria um degrau acima do corte: o código tomava a coluna vizinha,
  cortada um pouco mais alto, pela beira do cabelo. CA-19 novo, vermelho antes do conserto.
- 27/Dez/2026, fim da noite: último acerto antes de publicar, ainda por quem construiu, olhando as fotos de perto.
  (1) A ponta era esfumada mais de uma vez no mesmo lugar durante um corte devagar e ficava dura: agora a ponta caprichada
  é feita quando o dedo levanta, sempre a partir da pintura original guardada, e refazer não endurece. (2) Onde o corte
  chega ao pescoço, o cabelo que caía solto logo ao lado ficava com a ponta reta e mais baixa: o que cai solto colado na
  linha do dedo, na mesma altura, passa a ganhar a mesma ponta. Este ponto não tem teste que meça bem (tentei um, não
  pegava o erro e foi retirado): fica conferido por foto. (3) Sobrava um fiapo fino e claro pendurado na beira de fora do
  corte: a beirada clara ao lado da última mecha passa a terminar junto com ela. CA-20 novo; foi escrito depois do
  conserto e conferido vermelho contra a cópia do código de antes (27 pontos de fiapo). (4) O CA-16 falhava de vez em
  quando sem defeito no corte: o navegador redesenha a página parada um instante depois, mais nítida, e isso muda três
  valores de cor em 4 de 255, com ou sem corte (medido sem cortar nada). O teste passou a aceitar até 12 valores acima
  de 3 e nenhum acima de 8, e não conta a foto tirada quando a queda já acabou; cabelo passando na frente da blusa muda
  centenas de valores em cerca de 200.
- 27/Dez/2026, fim da noite: revisão independente da segunda tentativa (uma rodada, conversa nova, outro modelo, pedido
  fixo): 3 achados reproduzidos e 1 incerto. B2: um segundo corte ao lado deixava reta a lateral do primeiro (CA-21 novo,
  vermelho antes do conserto). B3: nenhum teste falhava se a queda demorasse mais de 2 s (o CA-3 passou a medir o tempo no
  relógio; conferido com erro plantado). B4: um corte logo abaixo da linha das sobrancelhas mexia no cabelo acima dela
  (CA-22 novo, vermelho antes do conserto). B1, incerto: a tela pode engasgar durante o corte num celular lento (medido só
  em navegador sem tela, com o processador freado); ver o registro seguinte.
- 27/Dez/2026, fim da noite: consertos dos achados da revisão, cada um verde depois do seu teste vermelho. B2: a ponta
  caprichada volta a pintar só o trecho que um esfumado de ponta já tinha mexido, e não a lateral macia de um corte
  anterior. No CA-21 a medida ficou "pelo menos 3 pontos em cada linha e 30 nas dez" (o defeito deixava 2 ou menos, 19 no
  total): o canto redondo do segundo corte passa por essas linhas, por isso elas não chegam aos 5 de um corte só. B4: a
  ponta nunca começa acima da linha das sobrancelhas e a primeira linha cortável fica logo abaixo dela. B1 (incerto):
  o pedaço que cai agora termina na última linha com cabelo nas pinturas, e não no pé do palco. Medido no navegador sem
  tela, com o processador freado em 4 vezes, num corte em zigue-zague: o quadro típico foi de 50 para 33 ms, os quadros
  acima de 50 ms de 105 para 13 em 258, e o trabalho por movimento de 4,0 para 2,8 ms. Freado em 6 vezes ainda fica em
  67 ms (parado, 33 ms). Continua incerto até medir num celular de verdade. Com o pedaço menor, ele gira em outro ponto
  e passa mais cabelo por trás da blusa: o CA-16 passou a aceitar até 8 de 255 (por trás mede 5; pela frente, cerca de
  200, e o erro plantado continua sendo pego).
- 27/Dez/2026, fim da noite: **o dono testou a segunda tentativa no celular e aprovou** ("Testei, ficou ótimo [...] tá
  muito bom o desenho, ficou bem legal, o cabelo caindo, eu gostei do design"). O cabelo pintado cortado pela linha do
  dedo é o jeito do módulo. A página fica guardada, a pedido dele, com um cartão no laboratório do FeatureTesting. A
  RN-10 (não cortar acima das sobrancelhas) vale só para esta prova: no módulo corta-se em cima, com cara de susto
  (página 0 do quadro, item 15).
