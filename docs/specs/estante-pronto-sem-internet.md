# Estante: selo "pronto para jogar sem internet"

App: kids (Bolinho de Chuva) · Unidade: a estante (`jogos.js`, `estante.css`, `index.html`) · Item: PENDENCIAS #171 · Estado: pronto na estante 262 (02/Jan/2027)

Pedido do dono (02/Jan/2027): "o status, né, para saber por exemplo, eu já estou pronto para fazer isso agora, se eu tenho tudo local no meu
celular, ele tem que ter um status. Eu sei que já tem um botãozinho assim (...) mas eu acho que isso não está perfeito ainda. Porque sempre
quando eu entro, tem assim, instalar os joguinhos locais (...) Mas eu não sei se está funcionando dessa forma". O uso: antes de ir para um
lugar sem internet, olhar a estante e saber, sem rolar a página, se o aparelho está pronto.

## Como é hoje (medido em 02/Jan/2027, estante 260)

- O aviso mora no painel "Todos os jogos neste aparelho", no fim da página (`#todos`, `jogos.js`): é preciso rolar 23 cartões para ver.
- Ele conta um jogo como guardado quando existe o registro do guardador (service worker) do jogo, mesmo que o jogo ainda esteja chegando.
- Quando falta um jogo (jogo novo na estante, ou um que não chegou), o painel volta ao texto de apresentação e ao botão "Guardar todos",
  sem dizer quantos faltam nem quais.
- Medido num perfil novo de celular no laboratório: "Guardar todos" guardou os 22 jogos do Kids que se instalam e os 22 abriram sem
  internet. O 23º (Gera Sonhos) mora em outro endereço do site, que o laboratório não serve: lá não dá para conferir.

## 1. Regras

| # | Regra |
|---|---|
| RN-1 | No alto da estante, na faixa do botão Bolinho FM, fica um selo (`#pronto`, um botão) que diz em uma olhada se o aparelho está pronto para jogar sem internet. Aparece só onde o navegador guarda jogos (tem service worker); numa TV de verdade não aparece |
| RN-2 | Um jogo só conta como guardado quando o guardador dele está ativo (`registration.active`): o `sw-comum.js` só ativa depois de o jogo chegar inteiro. Registro que ainda está chegando não conta. **E a primeira página do jogo tem de estar mesmo guardada no aparelho**: o Gera Sonhos mora em outro endereço, com guardador próprio, que fica ativo mesmo quando o download falhou. Jogo ativo sem a página guardada conta como faltando, e "Guardar agora" começa a guarda dele do zero. O que chega depois de o jogo estar inteiro não muda a conta: músicas, e o esqueleto da câmera da Bagunçolândia (opcional, só no Wi-Fi) |
| RN-3 | Estados (`data-state` do selo): **ready** (todos os jogos que se instalam estão guardados): verde, "✓ Pronto" no celular e "✓ Pronto sem internet" em tela de 480 de largura para cima; **missing** (falta pelo menos um): amarelo, "⬇ Faltam N"; **saving**: "⬇ a de b"; **offline** (falta e não há internet): cinza, "Faltam N" (com um só: "Falta 1"). O selo traz um desenho (um visto quando está pronto, uma seta para baixo quando falta) e o nome inteiro para quem usa leitor de tela. Enquanto confere, o selo não aparece (nunca mostra um estado que não conferiu) |
| RN-4 | Toque no selo: abre uma caixinha logo abaixo dele com a explicação do estado. **Pronto**: quantos jogos abrem sem internet, quais só funcionam com internet (pelo nome) e quantas músicas do Bolinho FM estão no aparelho. **Falta**: os nomes dos que faltam e o botão "Guardar agora", que faz o mesmo que "Guardar todos" e mostra o andamento no selo. **Sem internet e falta**: os nomes dos que faltam e que é preciso internet para guardar. Outro toque, ou tocar fora, fecha |
| RN-5 | O selo e o painel do fim da página dizem sempre a mesma coisa: os dois usam a mesma contagem (RN-2). O painel passa a dizer quantos faltam em vez de voltar ao texto de apresentação |
| RN-6 | O selo confere de novo sozinho: quando "Guardar todos" termina (pelo toque ou sozinho), quando a internet vai ou volta e quando a pessoa volta para a estante |
| RN-7 | Textos em PT-BR, EN-US e ES-ES. No celular de 320 de largura o selo cabe na faixa do alto sem empurrar a estante para baixo nem alargar a página. Quando o texto do selo apertaria o nome do Bolinho FM ou o idioma (inglês em 320, letra grande), o selo encolhe para o desenho e o número; o nome inteiro continua para o leitor de tela |
| RN-8 | Jogo desligado no RootifyONE não conta (nem como guardado, nem como faltando), e "Guardar todos" não o baixa: os números do selo, do andamento e do painel são sempre do mesmo total |
| RN-9 | **A estante também conta.** "Pronto" só aparece quando a própria página da estante, com os programas e o estilo dela, está guardada no aparelho: é por ela que se chega aos jogos. Se só falta ela, o selo fica amarelo ("Quase"), a caixinha explica, e a estante se completa sozinha com internet (ou pelo "Guardar agora") |
| RN-10 | O andamento ("a de b") conta os jogos que **ficaram guardados**, nunca os que só foram tentados. Os jogos vêm antes das músicas, e o selo dá o resultado assim que os jogos terminam, sem esperar as músicas. Quando a estante guarda sozinha um aparelho em que faltam jogos, o andamento também aparece |
| RN-11 | Voltar do "Instalar um por um" (`?fila=fim`) mostra o aviso dos ícones **junto** com a contagem, nunca no lugar dela |

## 2. Critérios de aceite (`teste/offline-ready.test.js`)

| # | Critério | Não pode |
|---|---|---|
| CA-1 (RN-1, RN-3) | Dado um aparelho novo com internet, quando a estante abre, então o selo aparece amarelo com "Faltam N", N = os jogos que se instalam | aparecer "Pronto" sem nada guardado |
| CA-2 (RN-2, RN-3) | Dado que todos os jogos foram guardados, quando a estante abre de novo, então o selo é verde "Pronto sem internet" sem nenhum toque | pedir para guardar de novo |
| CA-3 (RN-2) | Dado um jogo cujo guardador está registrado mas ainda chegando (nunca ativou), então ele conta como faltando | contar o jogo pela metade |
| CA-4 (RN-4) | Dado o selo amarelo, quando se toca nele e em "Guardar agora", então o selo mostra o andamento e termina verde; a caixinha lista os nomes dos que faltavam | começar a baixar só com o toque no selo |
| CA-5 (RN-4) | Dado o selo verde, quando se toca nele, então a caixinha diz quantos jogos abrem sem internet e o nome dos que só funcionam com internet | — |
| CA-6 (RN-3, RN-4, RN-6) | Dado que falta um jogo e a internet cai, então o selo fica cinza "Falta 1", a caixinha não oferece "Guardar agora", e volta ao amarelo quando a internet volta | oferecer baixar sem internet |
| CA-7 (RN-5) | Em todos os estados acima, o painel do fim da página diz o mesmo número que o selo | um dizer pronto e o outro não |
| CA-8 (RN-7) | Em 320, 384 e 800 de largura, nos três idiomas e nos estados verde e amarelo: o selo cabe na faixa do alto, a página não alarga e o primeiro cartão não desce | selo cortado, em duas linhas, ou por cima do nome de outro botão |
| CA-9 (RN-1) | Numa TV de verdade e num navegador sem service worker, o selo não aparece | — |
| CA-10 (RN-8) | Dado um jogo desligado no RootifyONE que não está guardado, então o selo não o conta como faltando | — |
| CA-11 (RN-2) | Dado um jogo com o guardador ativo e a página dele não guardada, então ele conta como faltando; "Guardar agora" guarda de novo e o selo fica verde | dizer "Pronto" com um jogo que não abre |
| CA-12 (RN-5, RN-8) | Dado um jogo desligado no RootifyONE, quando se guarda tudo, então andamento, selo e painel falam do mesmo total, sem o desligado, e ele não é baixado | painel com 23 e selo com 22 |
| CA-13 (RN-9) | Dado que todos os jogos estão guardados e a página ou um programa da estante não está, então o selo não diz "Pronto"; "Guardar agora" completa a estante e o selo fica verde | verde com a estante que não abre |
| CA-14 (RN-10) | Dado que 20 dos 23 não conseguem baixar, quando se guarda tudo, então o andamento nunca passa de "3 de 23" e termina "Faltam 20" no selo e "3 de 23" no painel | "23 de 23" com jogo faltando |
| CA-15 (RN-6, RN-10) | Dado que a estante guarda sozinha e as músicas demoram, então o selo mostra o andamento e fica verde quando os jogos terminam, com músicas ainda chegando | "Faltam 23" com tudo guardado |
| CA-16 (RN-11, RN-5) | Dado `?fila=fim`, então o painel traz o aviso dos ícones e a mesma contagem do selo; com tudo guardado, o botão diz "Todos guardados" | "Pronto!" no painel e "Faltam 23" no selo |

## 3. Desempenho

Uma consulta aos registros do navegador por conferência; nenhum laço; nada baixa sem toque (o "manter atualizado" que já existe continua igual).

## 4. Fora desta versão

- Conferir arquivo por arquivo de cada jogo: o `sw-comum.js` só ativa com tudo; o Gera Sonhos tem guardador próprio, e dele se confere a página (os arquivos dele são guardados juntos: ou todos, ou nenhum).
- Os achados menores da revisão (PENDENCIAS #174).
- Dizer quanto espaço os jogos ocupam.
- O "modo servidor" para outros celulares (PENDENCIAS #170).

## 5. Histórico

| Data | Versão | O que mudou | Quem |
|---|---|---|---|
| 02/Jan/2027 | — | Ficha criada a partir do pedido do dono e da medição no laboratório | conversa "(KIDS) Opus - Bolinho de Chuva" |
| 02/Jan/2027 | 262 | Antes de publicar: prova com os guardadores de verdade (internet lenta, queda no meio e cada jogo aberto sem internet) e leitura do guardador de cada jogo. RN-2 passou a exigir a página guardada (CA-11), RN-8 o mesmo total em tudo (CA-12); RN-3 e CA-6 corrigidas para o que está na tela | a mesma conversa |
| 02/Jan/2027 | 262 | Revisão independente ("não pode publicar", 13 achados, acima do teto de 5: a fatia foi quebrada). Consertados aqui, cada um com o teste antes: a estante entra na conta (RN-9), andamento verdadeiro e resultado sem esperar as músicas (RN-10), `?fila=fim` (RN-11), selo que encolhe (RN-7). Os outros ficaram em PENDENCIAS #174 | a mesma conversa |
