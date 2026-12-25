# Ficha: letra das músicas cantadas

App: kids (Bolinho de Chuva) · Unidade: `letra.js` (tela) e `letras.js` (dados) · Versão: estante 185 · Pendência: #132 · Origem: dono, 25/Dez/2026, com
um print de um tocador de música ("um módulo para as músicas cantadas com esse mesmo modal (...) para aparecer a letra e ver a letra evoluindo")
Estado: pedida pelo dono (25/Dez/2026).

## 1. Para que serve
Cantar junto: a criança vê o verso que está sendo cantado e as palavras acendendo na hora certa.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Com uma cantada na barra do Bolinho FM (tocada na página ou na rádio), aparece o botão **Letra**; ele e o nome da música abrem a tela. Nas instrumentais o botão não aparece | 🟢 | dono |
| RN-2 | A tela segue o arranjo do print: verso do momento sobre a imagem, nome da música, barra do tempo com os minutos, misturar, anterior, tocar, próxima, repetir, e embaixo o quadro **Letra**, que cresce para a tela toda. Cores, letra e imagens são do Bolinho | 🟢 | dono |
| RN-3 | A letra anda sozinha e as palavras acendem quando são cantadas. Onde só o verso tem tempo medido, o verso acende inteiro. Sem canto por mais de 3 segundos, aparece ♪ | 🟢 | dono ("ver a letra evoluindo") |
| RN-4 | Tocar num verso leva a música até ele. Quem rola a letra com o dedo lê à vontade; depois de 4 segundos ela volta ao verso do momento | 🟡 | proposta |
| RN-5 | Anterior, próxima e misturar andam só pelas cantadas enquanto a tela está aberta. Repetir vale para a música que está tocando | 🟡 | proposta: a tela é das cantadas |
| RN-6 | Vindo da rádio, a música continua do mesmo ponto; abrir a letra não conta como "pausei a rádio" | 🟡 | proposta |
| RN-7 | Voltar do celular, Esc e a setinha fecham só a letra; a música continua e o Bolinho FM fica aberto | 🟢 | navegação padrão |
| RN-8 | Funciona sem internet com as cantadas guardadas; a pintura vem de qualquer gaveta do aparelho e, sem ela, fica a cor da música | 🟢 | dono (pediu as cantadas sem internet) |
| RN-9 | A letra aparece no idioma em que é cantada; os botões, em PT, EN e ES | 🟢 | idiomas |
| RN-10 | A letra mostra o que é cantado de verdade, também os versos repetidos que não estavam escritos. Trecho que não deu para entender não ganha verso inventado: mostra ♪ | 🟢 | honestidade |
| RN-11 | A tela do celular não apaga enquanto a música toca com a letra aberta | 🟡 | proposta |
| RN-12 | "Ver clipe" abre o telão que já existe, sem mudar nada nele | 🟢 | combinado com a PIXEL |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste (`teste/letra.test.js`) |
|---|---|---|
| CA-1 | As 10 cantadas têm letra; versos em ordem, dentro da duração da música; palavras em ordem, uma por palavra do texto; pelo menos 8 em cada 10 versos palavra por palavra | sim |
| CA-2 | Quando toca uma cantada, então "Letra" aparece na barra e abre a tela; numa instrumental não aparece | sim |
| CA-3 | Em 5 momentos de cada música, o verso do momento e as palavras acesas são os da medição, no alto e no quadro, e o verso está à vista no quadro | sim |
| CA-4 | Num trecho sem canto aparece ♪, e nenhum verso fica aceso | sim |
| CA-5 | Tocar num verso leva a música até ele; arrastar a barra também | sim |
| CA-6 | Rolar com o dedo segura a letra; depois ela volta sozinha | sim |
| CA-7 | Próxima, anterior e misturar só passam por cantadas, também saindo da lista Todas; repetir recomeça a mesma música | sim |
| CA-8 | Da rádio: continua do mesmo ponto, com um som só, e a rádio não fica marcada como pausada pela pessoa | sim |
| CA-9 | Voltar e Esc fecham só a letra e a música segue; o clipe aberto por cima fecha e volta para a letra | sim |
| CA-10 | Sem internet, com as cantadas guardadas: a letra anda, a próxima toca e a pintura guardada por um jogo aparece | sim |
| CA-11 | De 320 a 1366 px, em pé e deitado, em PT, EN e ES: nada cortado nem por cima de outra coisa, botões de 44 px ou mais, verso do momento inteiro, também com o quadro grande | sim |
| CA-12 | A tela fica acesa tocando e pode apagar com a música parada ou a letra fechada | sim |
| CA-13 | Os arquivos da letra estão na lista que a estante guarda no aparelho | sim |
| CA-14 | A letra está na hora certa para quem ouve | sem teste: medido por programa (seção 4); o dono ouve |

## 4. Como os tempos foram medidos
As letras são nossas (`frentes`, `passagens/materiais/purpurina-musicas/`). Um reconhecedor de fala livre leu cada música duas vezes inteira e duas
vezes só com a voz separada, tudo na nossa máquina, sem custo; cada palavra recebeu a mediana das leituras. Conferência independente no som da voz: em
217 dos 225 versos (96 %) há um ataque de voz a menos de 0,25 s do começo marcado (num instante qualquer seriam uns 79 %). Só pelo verso, sem palavra
por palavra: os "oh oh oh" e os finais de Paper Crown e Electric Heartbeat, que são os trechos menos certos. Para corrigir um verso: `cantadas.txt` e
`sincronizar.py`, nessa pasta, que geram o `letras.js` de novo. Música cantada nova precisa da letra dela (CA-1 falha sem).

## 5. Quem vê o quê, dados e segurança
Todo mundo vê igual. Nada é gravado e nada sai do aparelho.

## 6. Fora do escopo
Letra dentro da Purpurina Nova Era e na TV; tradução da letra; botões da tela de bloqueio (#128); tela do DJ e telão, que não mudam.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | estante 185 | Primeira versão | Dono |
