# Ficha · Quarta prova do cabelo: a tesoura corta aos poucos, em camadas (Peluqueria, módulo de cortar cabelo)

Item: PENDENCIAS #145. Quadro: `docs/quadro-de-projeto/estudio-de-corte/`, página 0, seção 11, item 18. Página de prova:
`prova-cabelo/layers.html` (endereço solverone.com.br/kids/prova-cabelo/layers.html), fora da estante e de todo `sw.js`.
Pedido do dono (28/Dez/2026): "quando você tá com a tesoura e você abre e fecha a tesoura, você não corta [...] esse lado
inteiro do cabelo [...] Então você tem que passar algumas vezes ali para você ir cortando [...] Eu acho que tem que cair,
mas cair aos pouquinhos [...] indo do mais para frente para o mais fundo [...] para evitar também aquele, tipo, passar um
risco e o negócio já tá pronto". Ele já tinha dito para seguir as recomendações e ajustar depois.

## 1. Para que serve

Na terceira prova (`estudio-prova-salao.md`) um risco do dedo corta tudo o que está abaixo dele. Fica fácil demais e
parece um desenho chato de papel. Esta prova mostra a mesma tesoura cortando **aos poucos**: cada passada do dedo corta
só uma parte do cabelo, da frente para o fundo, e é preciso passar algumas vezes. A terceira prova (`salon.html`) e a
segunda (`painted.html`) ficam como estão, para o dono comparar.

## 2. Regras de negócio

- **RN-1. Mesma página, mesmo motor.** `layers.html` usa `salon.js` e `salon.css`, com os mesmos dois clientes, os mesmos
  cinco botões e as mesmas pinturas. A única diferença é a marca `data-layers="3"` no corpo da página. Sem a marca, o
  motor corta como na terceira prova: `salon.html` não muda em nada.
- **RN-2. Três camadas.** Cada fio é guardado como três camadas, uma atrás da outra (frente, meio, fundo): três números
  por fio, "até onde cada camada foi cortada". Nenhum cabelo é desenhado por código: a tela continua sendo a pintura
  vista através de uma máscara feita desses números.
- **RN-3. Uma passada corta uma camada.** Onde o dedo passa, a tesoura corta, em cada fio, só a camada mais da frente
  que ainda tem cabelo naquela altura. São precisas três passadas no mesmo lugar para o fio ficar cortado ali. "No mesmo lugar" tem folga: uma passada
  até uns 40 pontos acima ou abaixo da anterior corta a camada seguinte, não a mesma de novo.
- **RN-4. O que é uma passada.** Enquanto o dedo está em cima de um fio, é a mesma passada: ficar parado ou tremer o dedo
  no lugar não corta mais. A passada daquele fio acaba quando o dedo sai de cima dele ou levanta. Ir e voltar sem
  levantar o dedo conta como passadas; três toques no mesmo lugar também. "Sair de cima" tem folga: o dedo só saiu de
  um fio quando se afastou dele uns 24 pontos da pintura além da sua borda (cerca de 12 pontos de tela num celular).
  Assim, balançar o dedo no lugar, sem sair dali, não conta como passadas.
- **RN-5. Cabelo liso fica ralo.** A cada camada cortada, o cabelo abaixo do corte fica mais ralo, em mechinhas (não como
  um véu por igual), e um pouco dele cai e some em menos de 2 s. Ele só some de vez, e só então a mecha que ficou solta
  da cabeça cai, quando a terceira camada é cortada.
- **RN-6. Cabelo crespo encurta.** No crespo, cada passada encurta o cabelo um terço do caminho até onde o dedo passou;
  depois de três passadas ele está do tamanho que o dedo marcou. Não fica transparente.
- **RN-7. No fim, o mesmo corte.** Depois de três passadas no mesmo lugar, o cabelo que sobra é o que um risco deixa na
  terceira prova (as pontas podem ser um pouco diferentes; no crespo fica um pouco mais curto, porque o cabelo
  continua debaixo do dedo durante as duas primeiras passadas).
- **RN-8. Cara de susto** só quando o cabelo de cima da cabeça some de vez (a terceira passada), não enquanto fica ralo.
- **RN-9. Desfazer, De novo e tônico** continuam valendo: desfazer volta um gesto (do dedo que encosta ao dedo que
  levanta), até os 10 últimos; "De novo" devolve o cabelo inteiro; o tônico faz crescer de volta todas as camadas do fio
  esfregado, aos poucos.
- **RN-10. Dica** até o primeiro toque: "Passe o dedo várias vezes para cortar", nos três idiomas. Os botões têm os
  mesmos nomes da terceira prova.
- **RN-11. Som:** nenhum nesta prova. O som da tesoura a cada passada é do SonarONE (pedido já feito em `frentes`).

## 3. Quem vê o quê · Dados

Página aberta, sem login. Nada é guardado no aparelho e nada sai dele. Sem dado pessoal.

## 4. Desempenho desde o desenho

Volume: a mesma grade de 260 x 350 casas e até 260 fios por cliente, agora com três números por fio (menos de 8 kB
quando guardado). Cada movimento do dedo refaz só os fios tocados e pinta só o retângulo que mudou. Limite igual ao da
terceira prova: em média até 8 ms de trabalho por movimento do dedo, nenhum acima de 25 ms (medido no teste; não medido
em celular de verdade).

## 5. Critérios de aceite

Teste: `prova-cabelo/teste/layers.test.js` (página no Chromium) e `prova-cabelo/teste/layers-files.test.js` (arquivos).

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | a menina | passo o dedo uma vez pela mecha esquerda, de lado a lado | o cabelo abaixo continua lá, mais ralo (nem inteiro, nem sumido), um pouco de cabelo cai e some em menos de 2 s, o resto do cabelo fica igual e ela não se assusta |
| CA-2 | a mesma mecha | passo a segunda e a terceira vez | na segunda fica mais rala ainda e cai mais um pouco; na terceira o que estava abaixo some; acima e do outro lado nada muda |
| CA-3 | a mecha rala depois de uma passada | olho de perto | ela é feita de mechinhas (partes mais cheias e mais ralas lado a lado) e não tem buraco nem ponto apagado no meio |
| CA-4 | a menina | vou e volto pela mecha sem levantar o dedo | duas travessias ainda deixam cabelo; a terceira corta |
| CA-5 | a menina | encosto o dedo num lugar e fico tremendo ali | só uma camada é cortada naquele lugar |
| CA-6 | a menina | dou três toques no mesmo lugar | o fio fica cortado ali |
| CA-7 | o menino | passo o dedo três vezes por fora do crespo | a cada passada o cabelo fica menor; depois da primeira ainda há cabelo além da linha do dedo; depois da terceira não há; o cabelo não fica transparente |
| CA-8 | menina e menino | faço três passadas no mesmo lugar | sobra a mesma quantidade de cabelo que um risco deixa na terceira prova (diferença de até 10 %) |
| CA-9 | a menina | passo o dedo pelo alto da cabeça | na primeira e na segunda vez ela fica calma; na terceira aparece o curtinho e ela faz cara de susto, e volta ao normal em até 3 s |
| CA-10 | duas passadas feitas | desfaço uma vez e depois outra | volta o cabelo de uma passada; depois o cabelo do começo, igual ponto a ponto, e o botão apaga |
| CA-11 | duas passadas feitas | toco "De novo"; em outra vez, esfrego o tônico | "De novo" devolve o cabelo do começo; o tônico faz o cabelo voltar aos poucos até ficar inteiro, sem cortar nada |
| CA-12 | um cabelo cortado em camadas | guardo, toco "De novo" e redesenho do que guardei | o desenho volta igual; o guardado tem três números por fio e menos de 8 kB |
| CA-13 | menina e menino, tesoura e tônico | passo o dedo de lado a lado | em média até 8 ms por movimento, nenhum acima de 25 ms |
| CA-14 | a página em português, inglês e espanhol | uso todos os botões | a dica fala em passar várias vezes, é diferente em cada idioma, os cinco botões têm nome nos três, a tesoura e o tônico marcam quem está na mão, nenhum erro, nada pedido fora do site |
| CA-15 | os arquivos | olho a pasta | `layers.html` existe, usa `salon.js` e `salon.css`, tem a marca das três camadas, a mesma regra de segurança e nenhum código dentro da página; `salon.html` não tem a marca; a prova está fora da estante |
| CA-17 | a menina | faço as três passadas em alturas um pouco diferentes (12 pontos acima, 10 abaixo) | cada uma corta uma camada a mais; na terceira a mecha cai |
| CA-18 | a menina | encosto o dedo num lugar e balanço de um lado para o outro, 6, 8, 12 e 20 pontos, devagar e depressa | só uma camada é cortada ali, em todos os fios; a mecha não cai |
| CA-19 | a menina | passo 30 pontos acima da passada anterior; depois, em outro cabelo, 90 pontos acima | a 30 pontos é o mesmo lugar: corta a segunda camada; a 90 é outro lugar: apara a camada da frente de novo |
| CA-16 | a terceira prova | rodo os testes dela | os 33 continuam verdes: lá um risco corta tudo |

Conhecido e deixado assim nesta prova: o cabelo que aparece ao lado do pescoço, cujo fio passa por trás do rosto na
altura do dedo, não é cortado por uma passada sobre o rosto e fica cheio ao lado do cabelo ralo; cai junto com o resto
quando a mecha ao lado perde a última camada.

## 6. Fora desta versão

Som da tesoura; pente, prender mecha, outros ângulos, pia, máquina; número de camadas que muda com o cliente ou com o
nível; cabelo cacheado e ondulado; guardar no aparelho. A decisão entre "um risco corta tudo" e "em camadas" (ou as duas,
por nível de dificuldade) é do dono, depois de experimentar.

## Histórico

- 28/Dez/2026: ficha criada a partir do item 18 da página 0. Antes do código, um ensaio fora do repositório comparou três
  jeitos de mostrar as camadas no liso: fios alternados (parecia código de barras), mechas largas alternadas (parecia
  pente quebrado) e o cabelo todo ficando ralo em mechinhas (escolhido). No crespo, ficar ralo deixava um halo cinza; por
  isso ele encurta.
- 28/Dez/2026, revisão independente (uma rodada): 1 achado alto e 3 baixos, todos reproduzidos. Alto: o dedo balançando de
  3 a 6 pontos de tela no mesmo lugar cortava as três camadas (os fios da borda do dedo saíam e voltavam). Virou o
  CA-18, vermelho antes do conserto; a RN-4 ganhou a folga de 24 pontos. Baixos: o CA-3 agora só aceita fio cheio ao
  lado do pescoço; a folga de 40 pontos da RN-3 ganhou teste (CA-19); os registros foram atualizados.
