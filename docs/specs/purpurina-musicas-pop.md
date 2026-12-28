# Ficha: músicas pop novas da Purpurina Nova Era

App: kids (Bolinho de Chuva) · Unidade: `purpurina-nova-musicas` · Versão base: Nova Era 0.14.0 · Estado: pedida pelo dono
em 24/Dez/2026: "umas músicas mais legais, animadas, emocionantes, com mais elementos e não tão infantis (…) no mínimo umas
10" e "deixar a que começa a default, quando carrega o aplicativo pela primeira vez, como uma dessas 10 novas, a mais legal"
Arquivos: `purpurina-nova/musicas/` (novo), `som.js`, `sw.js`, `musicas/catalogo.json`, `CREDITOS.md` · Pendência: #105

## 1. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Entram pelo menos 10 músicas pop novas, cantadas, em português e em inglês, só na Nova Era; as que já existiam continuam | 🟢 | dono, 24/Dez/2026 |
| RN-2 | **Toda vez que o jogo abre, a primeira música é a "Purpurina"** (0.25.1; antes, só na primeira vez em cada aparelho). Depois dela a ordem é sorteada. Quem escolheu só instrumentais, ou desligou a "Purpurina" na biblioteca da estante, começa por outra; a Baladinha tem a lista dela (RN-13) | 🟢 | dono, 28/Dez/2026: "Eu queria que ela fosse a música padrão, que sempre começasse com ela" |
| RN-3 | Em toda abertura as novas vêm antes das antigas, sorteadas entre si; a favorita sem internet continua no fim | 🟡 | decisão técnica: as novas são o que ele quer ouvir |
| RN-4 | O desfile sorteia entre as de passarela, e há novas entre elas | 🟢 | regra do desfile |
| RN-5 | Letra própria, sem nome de artista nem de marca, nada impróprio para criança | 🟢 | segurança do Bolinho |
| RN-6 | Feitas com programa de licença livre (MIT) rodando na nossa máquina; o crédito diz que foram feitas com IA | 🟢 | custo zero e transparência |
| RN-7 | Cada MP3 pesa até 2,5 MB; só as 3 primeiras são guardadas em segundo plano, como antes | 🟢 | regra da música |
| RN-8 | Na tela 🎵 Música, a pessoa escolhe **Todas**, **Cantadas** ou **Instrumentais** (sem voz); vale para o jogo, a baladinha e o desfile, fica guardado no aparelho, e começa em Todas | 🟢 | dono, 24/Dez/2026: "uns settings dentro do Purpurina com músicas cantadas ou só músicas instrumentais" |
| RN-9 | Com a TV ligada, a escolha feita no celular vale para a TV, e o celular mostra a escolha da TV | 🟢 | regra da tela de música |
| RN-10 | Sem internet continua tocando só a favorita guardada no aparelho (instrumental), em qualquer escolha | 🟢 | regra da música |
| RN-11 | A rádio Bolinho FM da estante toca também as 10 cantadas, misturadas com os rocks; a favorita sem internet continua por último | 🟢 | dono, 24/Dez/2026: "coloca essas músicas cantadas na bolinha FM também" |
| RN-12 | A música de abertura se chama **"Purpurina"** (antes "Brilha Mais Alto"), no jogo, na Bolinho FM e nos créditos. Só o título muda: o código e o arquivo continuam `brilha-mais-alto`, para o que já está guardado nos aparelhos continuar valendo | 🟢 | dono, 26/Dez/2026: "é a música de homenagem ao joguinho, ao nome do joguinho" |
| RN-13 | **A Baladinha tem lista própria** (0.24.0), só de música eletrônica de balada, com o bumbo reto e marcado, 122 batidas por minuto ou mais: Raving Energy, Shiny Tech, Show Your Moves e Voxel Revolution (sem voz); Confetti Sky, Noite de Estrelas e Electric Heartbeat (cantadas). "Pé de Neon" fica como alternativa, sempre a última da volta | 🟢 | dono, 26/Dez/2026: "as que são mais movimentadas, que tem um ritmo lá, uma batida mais legal"; "Parece um reggaeton"; "musiquinha de balada, mas eletrônica que minha filha gosta"; "Pode deixar ela como alternativa" |
| RN-14 | A primeira Baladinha depois de abrir o jogo começa com a de batida mais forte (Raving Energy; em Cantadas, Confetti Sky). O resto vem em ordem sorteada, uma de cada, e recomeça: enquanto a pessoa está na Baladinha, nunca entra música lenta. Voltando para lá, uma que já é da lista continua tocando. Fora da Baladinha nada muda | 🟢 | dono, 26/Dez/2026 |

## 2. Critérios de aceite (`purpurina-nova/teste/musicas.test.js`)
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | um aparelho novo | a música liga pela primeira vez | toca "Purpurina" |
| CA-2 | o mesmo aparelho, em Todas e em Cantadas | abre de novo, 60 vezes | começa sempre pela "Purpurina"; a segunda é uma das novas, e não é sempre a mesma |
| CA-3 | a volta inteira | toca com internet | todas tocam uma vez, as novas antes das antigas, e a favorita sem internet é a última |
| CA-4 | a lista | é conferida | há 10 ou mais novas, os arquivos existem, têm de 60 a 180 segundos, até 2,5 MB e volume parecido com o das outras |
| CA-5 | o desfile | começa | pode sortear músicas novas (3 ou mais são de passarela) |
| CA-6 | um aparelho que não deixa gravar nada | a música liga | toca do mesmo jeito, sem erro |
| CA-7 | as músicas novas guardadas no aparelho | a Purpurina 80's se atualiza | elas continuam guardadas (gaveta própria) |
| CA-8 | a 🎵 Biblioteca da estante | é aberta | mostra as músicas da Nova Era, e a que for desligada lá não toca no jogo (`teste/biblioteca-musicas.test.js` confere a lista) |
| CA-9 | a escolha "Cantadas" ou "Instrumentais" | dá a volta inteira | só tocam músicas daquele tipo, cada uma uma vez |
| CA-10 | uma música tocando | a escolha muda | se ela não é do tipo escolhido, troca na hora; se é, continua sem recomeçar |
| CA-11 | uma escolha feita | o jogo abre de novo, ou começa um desfile | a escolha continua valendo |
| CA-12 | a tela 🎵 Música em PT, EN e ES, num celular em pé e deitado | é aberta | os 3 botões têm o nome certo, cabem na tela, tocar num deles muda a música; com YouTube ou Spotify eles somem |
| CA-13 | o celular ligado à TV | escolhe "Instrumentais" | a TV passa a tocar só instrumentais, e o celular marca essa escolha |
| CA-14 | a estante, de 360 a 1280 px | é aberta | a Bolinho FM tem os 10 rocks e as 10 cantadas, toca as cantadas, e nada passa da borda do tocador (`teste/regra-musica.test.js`) |
| CA-15 | a música de abertura | aparece no jogo, na rádio, no Bolinho FM, no catálogo e nos créditos | o nome é "Purpurina" em todos, e o nome antigo não aparece em nenhum |
| CA-16 | a Baladinha aberta, em Todas, Cantadas e Instrumentais | passam duas voltas inteiras de música | só tocam as da lista daquele tipo, uma de cada por volta, "Pé de Neon" por último; a primeira é Raving Energy (ou Confetti Sky) |
| CA-17 | a pessoa saiu da Baladinha | a música avança | volta a lista de sempre; entrando de novo, a que é da lista continua e a que não é (ou "Pé de Neon") troca |
| CA-18 | músicas da lista desligadas na biblioteca da estante | a Baladinha abre | as desligadas não tocam; com todas desligadas, toca outra rápida |
| CA-19 | o jogo de verdade no navegador | entra e sai da Baladinha | o botão da Baladinha liga a lista e sair desliga |
| CA-20 | a Baladinha já aberta | a música é ligada, a internet volta ou o tipo muda pelo celular ligado à TV | continua só na lista da Baladinha, sem repetir sempre a mesma; pausada e ligada de novo, é a mesma música |
| CA-21 | só instrumentais, ou a "Purpurina" desligada na biblioteca | o jogo abre | começa por outra música |

## 3. Quem vê o quê, dados e segurança
Todo mundo vê igual. No aparelho fica só um sinal, `purpurinaNova.tipoMusica`. Nenhum dado pessoal.

## 4. Desempenho desde o desenho
10 a 12 arquivos de cerca de 2 MB, baixados só quando tocam (menos os 3 primeiros). Nenhuma consulta nova.

## 5. Fora desta versão
Escolher a música numa lista; letra na tela; as mesmas músicas na 80's ou nos outros jogos;
escolher cantadas ou instrumentais na Bolinho FM (lá dá para desligar uma por uma na 🎵 Biblioteca).

## 6. Como ficou (24/Dez/2026, 0.15.0)
Doze feitas, dez no jogo: Brilha Mais Alto (a de abertura), Verão Que Não Acaba, Paper Crown, Noite de Estrelas, Confetti Sky,
Passarela de Neon, Moonlight Rooftop Disco, Sem Medo de Voar, Electric Heartbeat e Main Character (5 em português, 5 em inglês).
Ficaram de fora "Melhor Amiga" e "Every Color Loud": a letra cantada saiu embolada (56 % e 60 % das palavras entendidas por um
programa de reconhecer fala; nas dez, de 85 % a 100 %). A nota de qualidade de som (medidor automático, 1 a 10) ficou entre 8,2 e
8,5, igual à das gravações que já estavam no jogo (8,1 e 8,4). **Ninguém ouviu as dez antes de publicar:** a escolha foi
por medição; o dono recebeu a de abertura para ouvir. Letras e pedidos: repositório `frentes`, `passagens/materiais/purpurina-musicas/`.

## 7. Como ficou a escolha (24/Dez/2026, 0.16.0)
Três botões na tela 🎵 Música, abaixo da fonte "Da Purpurina": Todas, Cantadas e Instrumentais. A Bolinho FM passou de 10 para 20 músicas.
As músicas antigas foram conferidas com um programa que reconhece canto: nenhuma tem letra (até 0,06; as cantadas ficaram de 0,09 a 0,29). A exceção foi "Cloud Dancer" (0,22): um som de coro sem palavra, e o
reconhecedor de fala não achou nenhuma; ficou nas instrumentais.
Sem internet toca só a favorita guardada no aparelho, que é instrumental, em qualquer escolha (RN-10).


## 8. A lista da Baladinha (26/Dez/2026, 0.24.0)
Escolhida por medição, **ninguém ouviu**: força da batida reta (quanto o bumbo cai nas 4 batidas e não entre elas; 1 = só nelas), andamento e estilo.
Sem voz: Shiny Tech 0,45, Show Your Moves 0,39, Raving Energy 0,35 (a única que já começa forte no primeiro segundo; por isso abre), Voxel Revolution 0,17. "Pé de Neon" deu -0,06:
o bumbo dela é quebrado, daí a cara de reggaeton. Cantadas: a parte com batida marcada é maior em Confetti Sky (61 %), Noite de Estrelas (42 %) e Electric Heartbeat (33 %); nas outras, até 21 %.
Ficaram de fora por serem mais lentas (117 ou menos): Who Likes to Party, Ethernight Club, Newer Wave; e Electro Cabello, latina.
