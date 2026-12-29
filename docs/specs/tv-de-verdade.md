# Ficha: só TV de verdade abre os jogos como TV

App: kids (Bolinho de Chuva) · Unidade: `kids.js` · Versão: estante 224 · Pendência: #151 · Origem: dono, 29/Dez/2026

## 1. Para que serve
Pedido do dono: "se for na TV, continua tentando detectar pra, tipo, mostrar o código lá [...] Mas ele não tem que forçar eu entrar com esse código
se eu tiver num tablet, num desktop, num celular". Causa: a estante tratava como TV todo aparelho sem tela de toque, e um computador com mouse caía na
tela do código, em todos os jogos.

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | O botão Jogar só leva o `?tv=…` quando o aparelho é uma TV: tem nome de TV no navegador, ou não tem toque **e** não é um computador (Windows, Mac, Linux, Chromebook) |
| RN-2 | No computador, celular e tablet, Jogar abre o jogo normal. Quem quer a TV num computador usa "Abrir na TV", nos detalhes do cartão |
| RN-3 | As setas e o Enter na estante continuam funcionando no computador, como antes |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste (`teste/real-tv.test.js`) |
|---|---|---|
| CA-1 | Computador Windows, Mac e Linux, celular e tablet: nenhum botão Jogar leva `tv` no endereço | sim |
| CA-2 | TV LG, Samsung, Fire TV e TV de nome desconhecido sem toque: os botões dos jogos de TV levam o `?tv` do cartão | sim |
| CA-3 | No computador a seta ainda anda pelos jogos | sim (`teste/shelf-keys.test.js`) |

Não testado em TV nem computador de verdade.
