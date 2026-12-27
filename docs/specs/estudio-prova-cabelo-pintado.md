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
- **RN-2.** O dedo é a tesoura: onde ele passa, o cabelo comprido some naquele risco, e só ali.
- **RN-3.** O pedaço de cabelo que ficou solto, sem ligação com a cabeça, cai e some em menos de 2 segundos. O que continua
  ligado à cabeça não se mexe.
- **RN-4.** Passar o dedo onde não há cabelo comprido (rosto, roupa, fundo) não muda nada.
- **RN-5.** Um botão "De novo" devolve o cabelo comprido inteiro.
- **RN-6.** Uma dica curta ("Passe o dedo no cabelo para cortar") aparece até o primeiro toque. Textos em português, inglês
  e espanhol.
- **RN-7.** Cabe inteira, sem rolar e sem esticar, de 320 x 568 até 1024 x 600. Funciona com dedo e com mouse.
- **RN-8.** Parada, a página não redesenha o cabelo (o programa não pinta nada). O piscar dos olhos continua: é uma troca de
  opacidade entre duas imagens, feita pelo navegador (revisão, B1). Aparelho que não abre WebP recebe as cópias em PNG.
- **RN-10 (revisão, A1).** Sobre o alto da cabeça a tesoura não corta: ali o cabelo está preso à cabeça, e apagá-lo só
  deixava uma emenda. A tesoura corta o cabelo que passa da cabeça para os lados e tudo o que está da testa para baixo.
- **RN-11 (revisão, A2).** Cabelo que parece cortado cai: uma ligação mais fina que 20 pontos, ou quase transparente, não
  segura a mecha.
- **RN-9.** As pinturas são cópias guardadas em `prova-cabelo/` (`long-front`, `long-back`, e a `client-girl` que já existia);
  nenhum arquivo da Purpurina muda. Feitas por `make.py`, em `frentes/passagens/materiais/prova-cabelo-pintado/`.

## 3. Critérios de aceite

| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a página aberta em 320 x 568, 390 x 844 e 1024 x 600 | olho a tela | a cabeça e os ombros aparecem inteiros, nada rola, a pintura não está esticada e as três camadas estão no mesmo lugar | `painted.test.js` |
| CA-2 | a página recém-aberta | olho o cabelo | há cabelo comprido dos dois lados, até abaixo do queixo | idem |
| CA-3 | o cabelo comprido | risco a mecha esquerda, de lado a lado, na altura da boca | o cabelo some no risco; tudo o que estava abaixo do risco, daquele lado, cai e some em menos de 2 s; o que está acima e o outro lado ficam iguais | idem |
| CA-4 | o cabelo comprido | risco a camiseta, ou o rosto | nada muda e nada cai | idem |
| CA-5 | um corte feito | toco em "De novo" | o cabelo volta igual ao do começo | idem |
| CA-6 | a página num aparelho de toque | risco a mecha com o dedo | corta igual ao mouse, e a dica some no primeiro toque | idem |
| CA-7 | a página parada, antes e depois de um corte | espero | nada é pintado | idem |
| CA-8 | um aparelho que não abre WebP | abro a página | a menina e o cabelo comprido aparecem (PNG) | idem |
| CA-9 | um risco de lado a lado da tela | meço o trabalho do programa | em média até 8 ms por movimento do dedo, e nenhum movimento acima de 25 ms (revisão, M1) | idem |
| CA-10 | as três línguas | abro em cada uma | o botão e a dica mudam; sem erro, sem aviso da regra de segurança, nada pedido fora do site | idem |
| CA-12 | o cabelo comprido | o risco para um pouco antes da borda de fora da mecha; ou cinco riscos curtos que a deixam ligada só por cabelo já apagado | a mecha cai e não fica nada pendurado abaixo do corte | idem |
| CA-13 | o cabelo comprido | risco o alto da cabeça, por dentro | nada muda, nada cai, não aparece emenda; o risco de lado a lado corta só o cabelo que passa da cabeça | idem |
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
