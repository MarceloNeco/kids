# Ficha: letra das músicas cantadas

App: kids (Bolinho de Chuva) · Unidade: `letra.js` (tela) e `letras.js` (dados) · Versão: estante 193 · Pendências: #132, #134, #135, #138 e #139 · Origem: dono, 25/Dez/2026, com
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
| RN-13 | Na página inicial, em cima da barra da rádio, há sempre um botão: **Letra** quando toca uma cantada; **Músicas com letra** nas outras, que abre o Bolinho FM nas cantadas | 🟢 | dono ("de qualquer lugar acessar") |
| RN-14 | A letra aberta pela página inicial usa o som da própria rádio: nada para nem recomeça; Voltar leva à página inicial com a música tocando. Com a rádio parada, ela começa a tocar, como no Clipe. Enquanto a letra está aberta, a rádio só passa por cantadas | 🟢 | dono; igual ao Clipe |
| RN-15 | O nome da música na barra do Bolinho FM aparece inteiro, também em celular com letra grande | 🟢 | dono (print) |
| RN-16 | No telão do Clipe, com uma cantada tocando, aparece o botão **Letra**. Ele fecha o telão e mostra a letra no mesmo segundo da música; se o telão foi aberto pela letra ("Ver clipe"), volta para ela. Nas instrumentais não aparece, também quando a música troca com o telão aberto | 🟢 | dono |
| RN-17 | Fora esse botão, o telão fica como está: `clipe.js` não muda (é também do H-rraaa, e mudar faria todos os jogos baixarem de novo). O botão é de `letra.js` (`BolinhoLetra.clip`), entra num lugar livre e não empurra nem cobre nada | 🟢 | dono ("desde que continue funcionando como está hoje no cel") |
| RN-18 | Na TV o botão não aparece: a tela da letra ainda não obedece às setas do controle | 🟡 | proposta |
| RN-19 | Nas cantadas em inglês, cada verso traz embaixo a tradução, menor e legível (14 px ou mais): em português; com o app em espanhol, em espanhol; com o app em inglês, nenhuma. As palavras em inglês continuam acendendo como antes; a tradução não acende. "Oh oh" e "la la" não têm tradução | 🟢 | dono ("bem pequeno, assim, claro, um pequeno legível") |
| RN-20 | No telão do Clipe, com uma cantada, há um botão redondo discreto, ao lado do de tela cheia, que liga e desliga a frase. Ligada, só o verso do momento aparece embaixo, sem sair do clipe, com as palavras acendendo e a tradução pequena. Nas instrumentais não aparecem nem o botão nem a frase | 🟢 | dono |
| RN-21 | A frase começa desligada (o clipe abre como sempre) e o aparelho lembra a escolha | 🟡 | proposta |
| RN-22 | A frase nunca cobre rosto, botão ou o nome da música. Deitado, ela ocupa o lugar do nome enquanto alguém canta, e o nome volta nos trechos sem canto; em pé, fica acima do botão Letra, com ♪ sem canto. `clipe.js` continua sem mudar | 🟢 | regra "texto não cobre o rosto"; RN-17 |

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
| CA-15 | Na página inicial o botão está sempre à vista, de 320 a 1366 px e nos 3 idiomas, com 44 px ou mais, sem cobrir a barra; numa cantada diz Letra e abre a letra; numa instrumental diz Músicas com letra e abre as cantadas | sim |
| CA-16 | Letra aberta pela página inicial: mesmo som e mesmo segundo; próxima, anterior e fim da música só passam por cantadas; Voltar e Esc voltam à página inicial com a música tocando | sim |
| CA-17 | Nomes das 10 cantadas inteiros na barra do Bolinho FM em 320, 360 e 390 px, com letra normal e grande | sim |
| CA-18 | Letra aberta pela página inicial: próxima e anterior da tela de bloqueio só passam por cantadas; se entra uma música sem letra (a favorita, sem internet), a letra se fecha e a página inicial volta ao normal | sim |
| CA-19 | De 320 a 1366 px, em pé e deitado, nos 3 idiomas: numa cantada o botão está à vista, inteiro, com 44 px ou mais, sem cobrir nada; as peças do telão ficam exatamente no mesmo lugar e tamanho de um telão sem o botão | sim |
| CA-20 | Na página inicial: tocar em Letra no telão abre a letra com o mesmo som, sem recomeçar; Voltar leva à página inicial | sim |
| CA-21 | No Bolinho FM, pela tela do DJ (música da página e da rádio): Letra abre a letra; Voltar leva ao Bolinho FM. Vindo de "Ver clipe", volta à letra | sim |
| CA-22 | Numa instrumental não há botão; ele aparece e some quando a música troca com o telão aberto; ✕, Esc e Voltar fecham como antes; no H-rraaa e na TV não aparece; no computador o teclado chega até ele | sim |
| CA-23 | Todo verso em inglês tem tradução em português e espanhol (menos "oh oh", "la la" e "hey"); as músicas em português não têm | sim |
| CA-24 | Em cada cantada em inglês, a tradução certa aparece embaixo do verso, no quadro e no alto, com 14 px ou mais e menor que o verso; em espanhol com o app em espanhol; nenhuma com o app em inglês nem nas cantadas em português; as palavras acesas são as mesmas (CA-3) | sim |
| CA-25 | No telão: o botão liga a frase sem sair do clipe; em vários momentos o verso, as palavras acesas e a tradução são os certos; desliga; a escolha fica lembrada; sem escolha nenhuma, começa desligada | sim |
| CA-26 | De 320 a 1366 px, em pé e deitado, nos 3 idiomas, com o verso mais comprido: a frase inteira, sem cobrir botão nem nome, abaixo dos rostos do vídeo; as peças do telão não se movem | sim |
| CA-27 | Trecho sem canto, música que troca, instrumental e música pausada: a frase acompanha ou some; na TV não há botão nem frase | sim |

## 4. Como os tempos foram medidos
As letras são nossas (`frentes`, `passagens/materiais/purpurina-musicas/`). Um reconhecedor de fala livre leu cada música duas vezes inteira e duas
vezes só com a voz separada, tudo na nossa máquina, sem custo; cada palavra recebeu a mediana das leituras. Conferência independente no som da voz: em
217 dos 225 versos (96 %) há um ataque de voz a menos de 0,25 s do começo marcado (num instante qualquer seriam uns 79 %). Só pelo verso, sem palavra
por palavra: os "oh oh oh" e os finais de Paper Crown e Electric Heartbeat, que são os trechos menos certos. Para corrigir um verso: `cantadas.txt` e
`sincronizar.py`, nessa pasta, que geram o `letras.js` de novo. Música cantada nova precisa da letra dela (CA-1 falha sem) e, em inglês, da tradução (`traducoes.txt`).

## 5. Quem vê o quê, dados e segurança
Todo mundo vê igual. Só a escolha da frase no clipe fica gravada, no aparelho (`bolinho:clipe-frase`); nada sai dele.

## 6. Fora do escopo
Letra dentro da Purpurina Nova Era e na TV; tradução das cantadas em português; botões da tela de bloqueio (#128); tela do DJ e o arquivo do telão, que não mudam.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | estante 185 | Primeira versão | Dono |
| 25/Dez/2026 | estante 188 | Botão Letra na página inicial, com o som da rádio, e nome inteiro na barra do Bolinho FM | Dono |
| 25/Dez/2026 | estante 191 | Botão Letra no telão do Clipe, sem mudar o telão | Dono |
| 26/Dez/2026 | estante 193 | Tradução embaixo de cada verso em inglês e frase do momento no telão do Clipe, com botão de ligar e desligar | Dono |
