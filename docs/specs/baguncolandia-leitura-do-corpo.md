# Ficha: leitura do corpo da Bagunçolândia (pulo, agachada e duas crianças na mesma câmera)

Pedido do dono: 28/Dez/2026 ("A detecção de movimento da Bagunçolândia na TV está muito imprecisa. Quero uma revisão completa,
medida, e pensada para minhas 2 filhas jogando juntas na frente da câmera") e, depois do diagnóstico, "Faz tudo que é possível
sem mim por ora". Jogo: Bagunçolândia. PENDENCIAS do jogo #63. Arquivos: `baguncolandia/gestures.js` (novo, regras sem tela),
`esqueleto.js` (leitor), `jogo.js`, `app.js`, `index.html`, `sw.js`. Vale só com o 🦴 esqueleto ligado; o modo sem esqueleto
não muda.

## 1. Por que (medido em 28/Dez/2026, `frentes/passagens/materiais/baguncolandia-movimento/`)

- O jogo perde 71 % dos pulos: a regra pede que a cabeça suba 10 % da altura do corpo e a leitura é feita 10 vezes por segundo.
- De cada 100 leituras, 8 a 11 são ruins (corpo cortado, torto, longe) e o jogo usa do mesmo jeito.
- Com duas pessoas, a biblioteca só vê as duas em 28 % das leituras; quem atravessa perde o boneco (32 de 32 vezes), porque o
  jogo decide quem é quem pela metade da imagem. Com 1 jogador e a irmã na imagem, o boneco troca de pessoa 23 vezes por minuto.

## 2. Regras

| # | Regra | Certeza |
|---|---|---|
| RN-1 | Tudo é medido em **troncos** (do meio dos ombros ao meio dos quadris). A régua é o maior tronco dos últimos 3 s | 🟢 Inclina! 0.2.0, celular de verdade |
| RN-2 | Leitura só vale com ombros e quadris à vista (confiança de 0,5 para cima), tronco de 7 % da altura da imagem para cima e corpo em pé (até 60° de inclinação). Leitura que não vale é jogada fora e diz o motivo: `none` sem corpo, `cut` cortado, `far` longe, `odd` estranha | 🟢 |
| RN-3 | **Em pé:** a altura do quadril de quem está em pé é tirada com a criança parada por 1 s (o quadril não anda mais que 0,10 tronco). Se em 5 s de leituras boas ela não parar, vale o segundo mais calmo desses 5. Antes disso não há pulo nem agachada. Depois, a altura acompanha devagar (4 s) quem está a menos de 0,08 tronco dela | 🟡 no Inclina! eram 2 s, numa tela que espera; aqui o jogo não espera. Medido: com 2 s e a mediana, os pulos vistos caíam de 67 % para 49 % |
| RN-4 | **Pulo:** o quadril sobe mais de 0,12 tronco (e, com os pés à vista, os pés sobem mais de 0,08). Acaba quando desce abaixo de 0,048 | 🟢 |
| RN-5 | **Agachada:** o quadril desce mais de 0,28 tronco. Acaba quando volta acima de 0,126. Dobrar o corpo para a frente também abaixa o quadril e conta: é desviar. Nos 0,35 s depois de um pulo, a descida de quem aterrissa não é agachada; pulo e agachada nunca valem juntos | 🟢 os números · 🟡 os 0,35 s (medido: de 12,6 para 8,2 agachadas falsas por minuto pulando) |
| RN-6 | Leitura que não vale, ou leitura que não pôde ser feita (a biblioteca falhou): o último comando continua por 0,4 s e depois solta | 🟢 |
| RN-7 | Pulo que dura mais de 1,2 s não é pulo: a criança andou, ou pulou várias vezes sem a leitura ver o chão. A altura em pé passa a ser o quadril mais baixo dos últimos 0,6 s. Agachada de mais de 4 s, o mesmo, com o quadril mais alto | 🟡 escolha da conversa; não medido em celular |
| RN-8 | Sem corpo por 5 s, ou sem leitura nenhuma por 5 s (o leitor ficou desligado entre duas rodadas): a altura em pé é esquecida e medida de novo quando a criança voltar | 🟡 |
| RN-9 | **Um leitor para cada criança.** Cada leitor procura uma pessoa só, na imagem inteira com a faixa da outra criança pintada de cinza. Quando nenhuma das duas está sendo acompanhada, um leitor olha a imagem inteira e quem ele acha é a jogadora do lado em que ela está; o outro procura no resto. Enquanto um leitor acompanha a sua criança, ele não a troca. Se o segundo leitor não pôde ser criado, o jogo procura e acompanha pelo que existe (uma criança de cada vez) e tenta criar o outro de novo a cada 5 s | 🟡 medido em laboratório: 87 % das leituras com as duas, cada uma no seu leitor, contra 28 % |
| RN-10 | Os dois leitores na mesma pessoa (corpos de tamanho parecido, quadris e ombros a menos de 0,2 tronco): perde quem veio da irmã; o outro continua. Cada leitor guarda uma marca, que some em 2 s: ganha marca quando acaba de achar alguém, quando a leitura aparece a mais de meio tronco, para o lado, de onde a criança ia (correr e frear fica abaixo disso) e quando o corpo muda mais de 28 % de tamanho de uma leitura para a outra. Perde o de marca maior; empatados, o que está fora do seu lado. A leitura que era da irmã é desfeita, com a posição do boneco. Quem perdeu volta a procurar com a faixa da outra pintada. Lendo uma de cada vez, a leitura mais velha é levada para onde a criança ia antes de comparar | 🟡 medido em laboratório: quem passa na frente fica com o boneco em 63 de 64 passagens (com a regra "perde quem se mexeu mais", 61) |
| RN-11 | Com as faixas das duas se encostando, nenhuma é pintada (senão uma apagaria a outra) | 🟡 |
| RN-12 | O boneco de cada criança é sempre o dela, de que lado ela estiver. A posição na raia é contada a partir de onde ela estava parada no começo (meia imagem para cada lado = a raia inteira). Quando a partida começa (a TV manda calibrar), a altura em pé e o lugar são medidos de novo; quem é quem não muda | 🟡 |
| RN-13 | Com 1 jogador, o leitor acompanha quem ele achou primeiro e não troca enquanto a enxerga | 🟡 limite conhecido: se as duas estão na imagem no começo, não se escolhe qual |
| RN-14 | A leitura acontece a cada quadro novo da câmera (a câmera é pedida a 20 quadros por segundo; se o aparelho entregar mais, hoje lê mais: limite a fazer, #68 do jogo). Com duas crianças, as duas leituras no mesmo quadro quando cabem em 80 % do tempo do quadro; senão, uma de cada vez | 🟡 |
| RN-15 | O celular manda para a TV, de cada criança: se a leitura vale, o motivo, pulo, agachada, posição e o esqueleto. Nos modos de fora (pular, abaixar, fatiar, bolas, mistura), a TV não decide mais pulo nem agachada pelo esqueleto. Sem leitura por 0,7 s, a TV solta pulo e agachada. Nos modos da casa (Bagunça e Arrumar) o esqueleto continua só movendo o boneco, como antes (#69 do jogo) | 🟢 defeito: hoje o boneco fica pulando se a leitura para |
| RN-16 | Celular com a versão antiga do jogo e TV com a nova (ou o contrário) continuam jogando como hoje | 🟢 |
| RN-17 | A imagem da câmera não sai do aparelho para a leitura e nada é gravado; só números vão para a TV | 🟢 dono |

## 3. Critérios

| CA | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | criança parada 2 s | pula 5 vezes (quadril sobe 0,2 tronco por 0,3 s) | 5 pulos, nenhuma agachada | `teste/gestures.test.js` |
| CA-2 | criança parada 2 s | agacha 3 vezes (0,45 tronco) | 3 agachadas, nenhum pulo | idem |
| CA-3 | criança parada, com tremor de 0,02 tronco, 60 s | nada | nenhum pulo, nenhuma agachada | idem |
| CA-4 | pulando | a leitura some por 0,3 s; por 0,6 s | continua pulando; solta | idem |
| CA-5 | ombro sem confiança; corpo minúsculo; corpo deitado; ninguém | lê | `cut`; `far`; `odd`; `none`; nada muda no comando | idem |
| CA-6 | criança que não para | 5 s de leituras boas | fica pronta com a mediana | idem |
| CA-7 | pronta | dá um passo para trás (quadril 0,3 tronco acima, para sempre); para a frente (0,4 abaixo) | 1 pulo no máximo, e em 1,3 s está em pé de novo; 1 agachada no máximo, e em 4,1 s está em pé | idem |
| CA-8 | pronta | some 6 s e volta mais perto | mede de novo; nenhum pulo nem agachada falsos | idem |
| CA-9 | leituras a 10 e a 20 por segundo | 5 pulos | 5 pulos nas duas | idem |
| CA-9b | pulando | aterrissa afundando 0,35 tronco por 0,2 s | nenhuma agachada | idem |
| CA-10 | duas pessoas lado a lado | 30 s | cada leitor na sua; nunca os dois na mesma | `teste/readers.test.js` (pessoas de números) |
| CA-11 | uma atravessa na frente da outra e volta | 40 s | o leitor de cada uma termina nela; em nenhum momento o boneco de uma segue a outra por mais de 0,5 s | idem |
| CA-12 | uma some da imagem | volta do outro lado | o leitor dela a acha; o da irmã não troca | idem |
| CA-13 | motor do jogo | chega leitura com pulo; com agachada; nada por 0,8 s | boneco pulando; abaixado; solta os dois | `teste/jogo.test.js` |
| CA-14 | mensagem com leitura torta (texto no lugar de número, lista grande) | valida | campos limpos ou recusados | idem |
| CA-15 | celular antigo (só esqueleto, sem leitura) | TV nova | joga como hoje | idem |
| CA-16 | página | abre com esqueleto de mentira | sem erro; `gestures.js` na lista do `sw.js`; versões iguais | `teste/pagina.test.js`, vigias da estante |
| CA-17 | laboratório (vídeos de pessoas, fora do repositório) | regra nova contra a de antes, a 10 leituras por segundo | pulos vistos sobem de 20 % para mais de 60 %; duas pessoas lado a lado vistas em mais de 85 %; na travessia, boneco errado em menos de 5 % do tempo | sem teste no repositório: números no histórico (67 %; 87,4 %; 4,5 % e 2,7 %) |

## 4. Desempenho desde o desenho

Nada de banco nem de rede nova. Por leitura: uma cópia do quadro (480 × 270) para uma tela escondida e uma chamada da biblioteca
(laboratório: 24 ms por pessoa no processador, sem placa de vídeo; o celular do dono mediu 70 ms num outro jogo). Duas crianças
custam duas leituras (antes: uma leitura de 40 ms que procurava duas e achava uma). Mensagem para a TV: até 2 esqueletos de 13
pontos e 2 leituras, menos de 600 bytes, até 20 por segundo. Regras: contas simples, sem lista que cresce (a régua guarda 3 s).

## 5. Quem vê o quê

Tudo acontece no aparelho. Para a TV vão só números (pontos do esqueleto e comandos). Nada é guardado.

## 6. Fora desta versão

Tela de medição guiada e avisos grandes na TV (ficha própria, a seguir); leitura fora da tela do celular (em fila separada);
outra biblioteca ou modelo (o completo não viu mais gente no laboratório); ligar o esqueleto sozinho para todo mundo (decisão do
dono); o modo sem esqueleto.

## 7. Histórico

- 28/Dez/2026: ficha criada depois do diagnóstico medido.
- 28/Dez/2026 (noite): construída na 0.9.0. O que o laboratório mediu com as regras e o leitor novos (vídeos públicos de
  pesquisa, de adultos, fora de qualquer repositório; contas em `frentes/passagens/materiais/baguncolandia-movimento/`):
  - **Pulos** (207 pulos de referência em 123 s de exercícios de pulo; referência = pico do quadril a 30 leituras por
    segundo, sem usar a regra do jogo): o jogo de antes via 20 % a 10 leituras por segundo; as regras novas veem 67 %
    (81 % a 30 por segundo, 57 % a 7, 43 % a 5). Pulos a mais: 0,5 a 1,5 por minuto.
  - **Parada em pé**: agachadas falsas de 1,4 a 2,0 por minuto para 0,0 a 0,1; pulos falsos 0,3 a 0,7 por minuto.
  - **Duas pessoas lado a lado**: as duas vistas, cada uma pelo seu leitor, em 87,4 % das leituras (antes, 27,7 %);
    os dois leitores na mesma pessoa em 0,0 %. A menor foi vista em 91,0 % e a maior em 95,4 %.
  - **Uma passa na frente da outra** (64 passagens em 10,7 min): quem anda ficou com o boneco em 63 (antes, 0 de 32);
    boneco na pessoa errada em 4,5 % e 2,7 % do tempo (antes, 35,9 %); as 8 cenas terminam com cada leitor na sua
    pessoa. A passagem que trocou foi com as duas perdidas ao mesmo tempo (RN-9: recomeça pelo lado).
  - **Um jogador com a irmã passando**: o leitor troca de pessoa 1,4 vez por minuto (antes, 23,1).
  - **Custo no laboratório** (processador sem placa de vídeo): 24 ms por quadro com uma pessoa, 47 ms com duas.
  - Par TV (Chromium 79, o da LG 2021) + celular (navegador atual, câmera de mentira): pareou, a leitura chegou e o boneco
    obedeceu; nenhum erro novo na TV.
  - Achado no caminho e corrigido com teste antes: quando os dois leitores caíam na mesma pessoa, perdia "quem se mexeu
    mais", e quem corre sempre se mexe mais (RN-10 reescrita).
  - 44 erros plantados de propósito, um por vez: os testes pegam todos (6 escaparam na primeira rodada e ganharam teste).
  - **Não testado:** celular de verdade, TV de verdade, crianças (os vídeos são de adultos), sala escura, Wi-Fi de casa,
    duas pessoas de verdade lado a lado (as cenas de duas pessoas são montagens de dois vídeos). Ninguém jogou.
- 29/Dez/2026: revisão independente (conversa nova, sem contexto, outro modelo), uma vez: "pode publicar", nada crítico nem
  alto, 7 falhas reproduzidas (5 médias, 2 baixas) e 1 baixa lida no código. Acima do limite de 5 do método, a fatia foi
  partida: aqui, com teste vermelho antes de cada conserto, as cinco médias e uma baixa que mora na mesma linha.
  - A irmã maior passando na frente deixava o tamanho dela na régua da menor por 3 s e um pulo falso por passagem (12 em
    60 s; pulos da menor vistos: 16 de 34). Agora o que a menor era antes da primeira leitura suspeita é guardado e volta
    inteiro (régua, altura em pé, comandos, boneco): 0 pulo falso, 20 de 20 pulos vistos fora da faixa da irmã (RN-10).
  - Com um celular e duas crianças, o lugar "parada" era o da sala de espera, e o boneco podia ficar preso na beirada: agora
    é medido de novo quando a partida começa (RN-12). O aviso do celular não fica mais parado em "fique parado um instante".
  - Sem o segundo leitor (não pôde ser criado), o jogo podia ficar cego até recarregar: agora procura pelo leitor que existe
    e tenta criar o outro de novo (RN-9).
  - Biblioteca falhando no meio de um pulo deixava o boneco no ar: agora solta em 0,4 s (RN-6).
  - No modo só o celular, a altura em pé da rodada anterior valia na seguinte: agora 5 s sem leitura nenhuma esquecem (RN-8).
  - Ficou para a próxima entrega: limite de 20 leituras por segundo (#68 do jogo) e a leitura de pulo e agachada nos modos
    da casa (#69 do jogo). Sem segunda rodada de revisão; 14 erros plantados no código novo, os testes pegam todos.
  - Laboratório repetido com o código final, sozinho na máquina: lado a lado, as duas vistas em 87,4 % das leituras (a
    menor em 91,0 %, a maior em 95,4 %); travessia, 63 de 64 passagens, boneco errado em 4,5 % e 2,7 % do tempo; um jogador
    com a irmã passando, 1,4 troca por minuto. Par TV (Chromium 79) + celular com uma e com duas pessoas: a leitura chega, o
    lugar é medido de novo quando a partida começa e o aviso do celular volta para "✓".
  - Achado no caminho, que já existia antes: a biblioteca de pose tenta mandar um registro de uso ao fabricante uma vez por
    minuto; a trava de segurança da página recusa e nada sai (PENDENCIAS #149 da estante; o teste da página confere a recusa).
