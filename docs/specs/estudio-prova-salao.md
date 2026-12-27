# Ficha · Terceira prova do cabelo: crespo, cortar em cima, desfazer e tônico (Peluqueria, módulo de cortar cabelo)

Item: PENDENCIAS #145. Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (páginas 0, 1 e 2 aprovadas). Página de prova:
`prova-cabelo/salon.html` (endereço solverone.com.br/kids/prova-cabelo/salon.html), fora da estante e de todo `sw.js`.
Pedido do dono (27/Dez/2026): "Segue todas as recomendações para melhor jogabilidade e depois a gente ajusta se for
necessário", em resposta às quatro perguntas da página 1 (a quarta era esta prova). Antes dela: "pode deixar cortar em
cima, meio carequinha assim, ou então bem curtinho, mas ela vai fazer uma cara assim de susto [...] Aí dá pra voltar".

## 1. Para que serve

A segunda prova (`estudio-prova-cabelo-pintado.md`, aprovada pelo dono) provou o cabelo liso pintado, cortado abaixo da
sobrancelha. A página 1 do quadro listou o que ainda era aposta. Esta prova responde a cinco delas antes de qualquer
tela do jogo: **cabelo crespo; cortar em cima da cabeça; desfazer; tônico; redesenhar o cabelo a partir do que foi
guardado.** A página `painted.html` fica como está (item 16 da página 0).

## 2. Regras de negócio

- **RN-1.** Dois clientes: a menina de cabelo liso comprido e o menino de cabelo crespo cheio. Um botão troca de
  cliente; cada um guarda o seu cabelo enquanto a página está aberta.
- **RN-2.** Nenhum cabelo é desenhado por código. O cabelo cheio é pintura; por baixo está a pintura do mesmo cliente
  de cabelo bem curtinho. Cortar só tira pedaços da pintura de cima.
- **RN-3. O cabelo é guardado como "até onde cada fio foi cortado"** (um número por fio), não como desenho. A tela é
  sempre feita a partir desses números. Fio liso: nasce no alto da cabeça, desce pelo lado e cai reto. Fio crespo: nasce
  no meio da cabeça e cresce para fora, em todas as direções.
- **RN-4. Tesoura.** O dedo marca a linha do corte; em cada fio que ele atravessa, tudo o que está depois da linha cai
  na hora e some em menos de 2 s. No liso, abaixo da sobrancelha, o resultado é o da segunda prova. No crespo, cortar
  por fora diminui o cabelo sem abrir buraco perto da cabeça.
- **RN-5. Cortar em cima vale** (dono, item 15 da página 0): não há mais linha proibida. Onde o cabelo de cima sai,
  aparece o cabelo curtinho. Cabelo que ficou solto da cabeça cai junto: nada fica pendurado no ar.
- **RN-6. Cara de susto.** Quando um risco tira cabelo de cima da cabeça, o cliente faz uma cara de susto engraçada por
  cerca de 1,5 s e volta ao normal. Nunca choro, nunca castigo. Corte só nas pontas não assusta.
- **RN-7. Desfazer.** Um botão desfaz o último gesto (corte, tônico ou "De novo"), até os 10 últimos, por cliente. Sem
  nada para desfazer, o botão fica apagado.
- **RN-8. Tônico.** Com o tônico na mão, esfregar onde havia cabelo faz aqueles fios crescerem de volta, aos poucos, até
  o tamanho do começo. O tônico nunca corta e não faz nada onde nunca houve cabelo.
- **RN-9.** "De novo" devolve o cabelo inteiro do cliente da vez (e pode ser desfeito).
- **RN-10.** A ponta que fica tem acabamento de cabelo: some aos poucos e as pontas não ficam todas na mesma altura.
- **RN-11.** Botões só com desenho (crianças de 4 a 5 anos não leem), cada um com nome para leitor de tela em português,
  inglês e espanhol; no mínimo 44 pontos; todos cabem na tela de 320 x 568 até 1024 x 600, sem rolar, com a cabeça e os
  ombros inteiros. Uma dica curta aparece até o primeiro toque. Funciona com dedo e com mouse.
- **RN-12.** Parada, a página não pinta nada (o piscar é troca de opacidade feita pelo navegador). Aparelho que não abre
  WebP recebe PNG. Nenhuma pintura passa de 200 kB.
- **RN-13.** As pinturas ficam em `prova-cabelo/`. O crespo foi recortado da pintura da Purpurina Nova Era (sem custo). A
  menina de cabelo curtinho e as duas caras de susto foram geradas a partir das pinturas dos próprios clientes (1.110
  créditos, dentro do teto de 4.500 aprovado) e conferidas de perto. Como foram feitas: `frentes`,
  `passagens/materiais/prova-cabelo-terceira/`.
  Na testa e nas têmporas o cabelo comprido é ralo e o curtinho de baixo aparecia como uma faixa mais escura, de borda
  serrilhada. Por isso a linha do cabelo da pintura de cabelo preso (a cabeça da segunda prova) entra por baixo do cabelo
  comprido, como parte dele (`girl-hairline`, recortada sem custo): é cortada junto com o fio a que pertence.

## 3. Quem vê o quê · Dados

Página aberta, sem login. Nada é guardado no aparelho e nada sai dele. Sem dado pessoal.

## 4. Desempenho desde o desenho

Volume: uma grade de 260 x 350 casas por cliente e até 520 fios; cabe em menos de 4 kB quando guardado. Cada movimento
do dedo refaz só os fios tocados e pinta só o retângulo que mudou. Limite: em média até 8 ms de trabalho por movimento
do dedo, nenhum acima de 25 ms (medido no teste; não medido em celular de verdade).

## 5. Critérios de aceite

| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a página em 320 x 568, 390 x 844 e 1024 x 600 | olho a tela | cabeça e ombros inteiros, nada rola, a pintura não está esticada, as camadas estão no mesmo lugar, os cinco botões cabem na tela, têm 44 pontos ou mais e não se cobrem | `salon.test.js` |
| CA-2 | a página recém-aberta | olho os dois clientes | a menina tem cabelo comprido dos dois lados; o menino tem o crespo cheio em volta da cabeça | idem |
| CA-3 | a menina | risco a mecha esquerda de lado a lado, na altura da boca | o que está abaixo, daquele lado, cai e some em menos de 2 s; o que está acima e o outro lado ficam iguais; ela não se assusta | idem |
| CA-4 | qualquer cliente | risco a camiseta ou o rosto | nada muda, nada cai | idem |
| CA-5 | a menina | risco o alto da cabeça de lado a lado | o cabelo de cima cai, aparece o curtinho por baixo, e ela faz cara de susto e volta ao normal em até 3 s | idem |
| CA-6 | a menina | corto todo o alto da cabeça | não sobra cabelo comprido nenhum, nem pendurado no ombro | idem |
| CA-7 | o menino | risco por fora, em volta do crespo | o crespo fica menor por fora e o cabelo junto da cabeça fica igual | idem |
| CA-8 | o menino | risco de lado a lado no alto do crespo, longe da cabeça | o cabelo logo abaixo do risco, junto da testa, fica (o fio crespo cresce para fora; não cai "para baixo") | idem |
| CA-9 | o menino | risco de cima a baixo o lado direito do crespo | só o lado direito diminui; o alto e o lado esquerdo ficam iguais | idem |
| CA-10 | o menino | risco rente à cabeça, no alto | aparece o curtinho e ele faz cara de susto | idem |
| CA-11 | três cortes feitos | toco em desfazer três vezes | o cabelo volta igual ao do começo e o botão apaga | idem |
| CA-12 | onze cortes pequenos | toco em desfazer até apagar | só dez voltam | idem |
| CA-13 | um corte na mecha | pego o tônico e esfrego onde havia cabelo | o cabelo cresce de volta até pelo menos 95 % do começo; na camiseta o tônico não faz nada; o tônico nunca diminui o cabelo | idem |
| CA-14 | um corte na menina | troco para o menino e volto | o corte dela continua lá; o cabelo dele está inteiro | idem |
| CA-15 | vários cortes | guardo o estado, toco em "De novo" e devolvo o estado | a tela fica igual à de antes; o estado guardado tem menos de 4 kB | idem |
| CA-16 | um corte feito | toco em "De novo" e depois em desfazer | o cabelo volta inteiro; desfazer traz o corte de volta | idem |
| CA-17 | um corte na menina e um no menino | olho a ponta que ficou | some aos poucos (5 pontos ou mais) e as pontas não estão todas na mesma altura | idem |
| CA-18 | a página num aparelho de toque | risco com o dedo | corta igual ao mouse e a dica some no primeiro toque | idem |
| CA-19 | a página parada, antes e depois de um corte | espero | nada é pintado | idem |
| CA-20 | um aparelho que não abre WebP | abro a página | os dois clientes e os cabelos aparecem (PNG) | idem |
| CA-21 | riscos de lado a lado, com tesoura e com tônico, nos dois clientes | meço o trabalho | média até 8 ms por movimento, nenhum acima de 25 ms | idem |
| CA-22 | as três línguas | abro em cada uma | os nomes dos botões e a dica mudam; sem erro, sem aviso da regra de segurança, nada pedido fora do site | idem |
| CA-23 | os botões da tesoura e do tônico | toco em cada um | o tocado fica marcado e o outro desmarca; com o tônico o risco não corta | idem |
| CA-24 | os arquivos | confiro | página própria, fora da estante e de todo `sw.js`, sem usar arquivo de outro jogo; pinturas com cópia PNG e menos de 200 kB; `painted.html` continua com os seus arquivos | `salon-files.test.js` |
| CA-25 | a menina com o cabelo inteiro | comparo a testa com a da segunda prova (aprovada pelo dono) | é a mesma: o cabelo curtinho de baixo não aparece ao lado nem através do cabelo comprido | `salon.test.js` |

## 6. Fora desta prova

Guardar no aparelho, outros ângulos, lavar, máquina e pentes, prender uma parte, tinta, penteados, sons, galeria, pedido
do cliente, gaveta de ferramentas e zoom (ficam para as telas, etapa 3), outros clientes além dos dois.

## 7. Definição de pronto

Aplicam-se: qualidade verificável (testes desta ficha), segurança (regra de conteúdo da página, nada sai do aparelho),
registro (`PENDENCIAS.md`, `AGENTS.md`, quadro). Não aplicável hoje: manual, AssistONE, novidades da versão, termos,
comunicações, RootifyONE, EaglePlanONE (a página é uma prova fora da estante, sem versão e sem interruptor); ArchONE
(nenhuma mudança de arquitetura).

## Histórico

- 27/Dez/2026: ficha escrita depois do "segue" do dono.
