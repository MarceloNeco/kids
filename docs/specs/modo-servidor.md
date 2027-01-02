# Modo servidor: um celular serve os jogos aos outros, sem internet

App: kids (Bolinho de Chuva) · Unidade: `modo-servidor/` (aplicativo Android do celular que serve); a peça `sala-rede.js` só muda na cópia que vai no pacote · Itens: PENDENCIAS #170 e #183 · Estado: 0.1.1 na estante, em teste; falta o teste no celular (CA-5)

Pedido do dono (02/Jan/2027): "o próprio celular vira um hotspot (...) ativar modo servidor (...) todo mundo consegue jogar ali (...) gente caipira que tem
celulares simples num sítio que não tem internet". Aprovado: "Pode começar o aplicativo com a Batalha Naval... Mas (...) isso não pode ser um padrão para todos
os jogos? Tem que ser jogo a jogo, é isso?". Resposta que esta ficha cumpre: **é um padrão só**. Servir vale para todos os jogos de uma vez; jogar junto entra
uma vez, na peça comum das salas, e vale para todo jogo que já tem sala pela internet. A Batalha Naval é só o primeiro teste.

Estudo que embasa: `frentes/ideias/2026-12-30-kids-jogar-junto-sem-internet.md`.

## 1. O que a pessoa faz

1. Em casa, com internet, instala o aplicativo "Bolinho: modo servidor" em **um** celular Android (pelo botão no fim da estante, seção 5; sem loja).
2. No sítio, abre o aplicativo e toca em **Ligar**. O celular abre uma rede Wi-Fi própria, sem gastar dados.
3. A tela mostra dois quadrados para a câmera dos outros: **1. Entrar no Wi-Fi** e **2. Abrir os jogos**.
4. Os outros (Android ou iPhone, sem instalar nada) apontam a câmera e veem a estante dos jogos no navegador.
5. Para jogar junto: um cria a sala e os outros entram com o código, como já é pela internet.

## 2. Fatias (cada uma com os testes vermelhos antes)

| Fatia | Entrega | Só segue se |
|---|---|---|
| S1 | O aplicativo abre a rede, mostra os dois QR e serve a estante e os jogos | funcionar no Galaxy do dono com um segundo celular |
| S2 | Jogar junto: o aplicativo repassa as mensagens das salas; `sala-rede.js` usa esse caminho quando a página veio do aplicativo | Batalha Naval com 2 aparelhos até o fim |
| S3 | Conferir os outros jogos com sala, um por um, e acertar só o que não servir | o dono gostar |

## 3. Regras

| # | Regra |
|---|---|
| RN-1 | Só Android serve. O iPhone entra como convidado (a Apple não deixa aplicativo ligar a rede) |
| RN-2 | O aplicativo leva dentro dele a estante e a lista de arquivos que cada jogo já guarda para jogar sem internet (`ARQUIVOS` do `sw.js` de cada um), lida do código na hora de montar: jogo novo entra sozinho, nenhuma lista é escrita à mão |
| RN-3 | Medido em 02/Jan/2027, rodando o guardador de cada jogo: 23 jogos, 1.247 arquivos, 58 MB com o motor 3D. **Música:** para o navegador do convidado há rede, então ele tenta as músicas gravadas; sem nenhuma no pacote, 4 de 5 jogos medidos ficavam mudos. O pacote leva a favorita de cada jogo (as marcadas em `musicas/catalogo.json`), a de abertura da Purpurina e uma do dia do Nana Neném (a favorita dele é de ninar): mais 37 MB. As outras (310 MB) ficam de fora; a Bolinho FM do pacote só lista as que estão nele |
| RN-13 | **Jogar junto, um padrão para todos os jogos:** quem tem sala usa `sala-rede.js`; no pacote essa peça ganha um caminho a mais (`modo-servidor/room.js`): as mensagens da sala passam pelo celular servidor, sem internet. Nenhum jogo muda, e no `kids` a peça continua igual. O servidor só repassa a quem está na mesma sala, não guarda nada, e quem manda não recebe de volta. O botão "Jogar pertinho" some no pacote: precisa da câmera, e ali "Jogar com amigos" já faz isso |
| RN-16 | A sala aguenta o que acontece num celular: um corte curto volta sozinho; uma linha muda (sem nem o sinal que o servidor manda a cada 10 s) é aberta de novo depois de 30 s; só depois de 8 s sem conseguir voltar o jogo é avisado, uma vez. Quem sai da página ou fecha a sala ainda consegue dizer tchau |
| RN-14 | Quando algo falha no celular de verdade, a tela de erro mostra embaixo, em letra pequena, a causa e a versão do Android (e o último erro que fechou o aplicativo), para caber numa foto da tela |
| RN-15 | Limite conhecido: um jogo desligado no RootifyONE depois que o aplicativo foi montado continua aparecendo nele até a próxima montagem |
| RN-4 | A rede é a do próprio Android para aplicativos (`startLocalOnlyHotspot`): tem senha, não dá internet a ninguém e some quando o aplicativo fecha |
| RN-5 | O servidor entrega só os arquivos embutidos, só para leitura, e só enquanto está ligado. Não grava nada do que os convidados fazem; nomes e mensagens somem ao desligar |
| RN-6 | Na página do convidado não existe "guardar no aparelho", câmera, microfone nem tela sempre acesa: o navegador só permite isso em endereço seguro. O que não funciona ali não aparece, e nenhum jogo dá erro por causa disso. Somem da estante os jogos só de internet, os que moram em outro endereço e a Bagunçolândia, que se joga com a câmera (nos outros a câmera é opcional e eles ficam): o pacote leva o arquivo de interruptores que a estante já obedece (`recursos/kids.json`); o Gera Sonhos, que interruptor nenhum alcança, some por um estilo posto na página da estante **do pacote**. No `kids` nada muda. Também não aparecem os botões de instalar, os sinais e filtros de câmera, de inclinar e de "funciona sem internet" (o navegador só dá câmera e inclinar a um endereço seguro; longe do celular servidor os jogos não abrem). Nos Vruuum!, o volante é no toque |
| RN-7 | Com a tela do celular que serve apagada, os jogos continuam (serviço em primeiro plano, com o aviso fixo do Android). O aplicativo diz quando a bateria está abaixo de 20 % |
| RN-8 | Textos em PT, EN e ES. Dois botões no máximo por tela. Nenhuma conta, nenhuma internet, nenhuma loja, nenhum custo |
| RN-9 | Nenhuma biblioteca de fora no aplicativo: Android puro. Os QR usam a peça que o Kids já tem (`libs/qrcode.js`) |
| RN-12 | O dono do celular joga no mesmo endereço dos convidados, para a estante dele ser igual à deles. O endereço pode mudar a cada vez que se liga (o Android escolhe), e aí o que o jogo guardou no navegador fica no endereço antigo: limite conhecido desta versão |
| RN-11 | Se o Android não deixar abrir a rede própria (Roteador já ligado, aparelho que não aceita), o aplicativo não para: serve na rede em que o celular já está (o Roteador dele ou o Wi-Fi da casa) e mostra só o segundo QR, com "entre no mesmo Wi-Fi deste celular". Sem rede nenhuma, diz o que fazer |
| RN-10 | A mudança em `sala-rede.js` é só acréscimo: os três caminhos de hoje (internet, teste, pertinho) ficam iguais. Entra de uma vez só, porque peça comum mudada faz todo jogo baixar de novo |
| RN-17 | **Instalar por dentro do Bolinho** (dono, 02/Jan/2027: "Não tem como a instalação ser direto do bolinho de chuva local? (...) Eu prefiro do que fazer por fora"; "Pode criar o botão e publicar"): depois da caixa "Guardar todos", a estante mostra a caixa "Modo servidor", com a marca "em teste", o que é em uma frase, e um botão que baixa o aplicativo. Ao tocar, aparecem os passos até o fim da instalação. Uma página não pode instalar sozinha: quem confirma é a pessoa, no Android |
| RN-18 | A caixa só aparece em celular e tablet Android comuns. Não aparece em iPhone, computador, TV, tablet Fire (a loja dele é outra e nada foi testado ali), Android 7 ou mais antigo (o aplicativo pede o 8), nem na estante que os convidados veem (ela vai no pacote). Dentro de outro aplicativo (WhatsApp, Instagram), que não baixa esse tipo de arquivo, diz para abrir no Chrome. Sem internet, diz que precisa dela. O que ele pede (internet, Android 8) está escrito antes do toque, porque o navegador nem sempre sabe que o Wi-Fi está sem internet nem conta a versão certa do Android. O toque não põe a estante em tela cheia, para o aviso do Android ficar à vista. Limite conhecido: tablet que pede a página "de computador" não vê a caixa |
| RN-19 | O arquivo mora no próprio Kids (`modo-servidor/bolinho-modo-servidor-<versão>.apk`), um só por vez, com menos de 100 MB (o teto do GitHub). A estante não o guarda no aparelho: `sw.js` deixa o pedido passar. O interruptor `modo-servidor` do RootifyONE tira a caixa da estante sem publicar nada |

## 4. Critérios de aceite da S1

| # | Critério | Como se prova |
|---|---|---|
| CA-1 (RN-2) | Dado o repositório, quando se monta o pacote, então todo arquivo de `ARQUIVOS` de todo jogo está nele, e nenhum arquivo de fora das listas; os interruptores desligam os jogos só de internet, os de fora do Kids e a Bagunçolândia, e mais nenhum | teste do montador, sem navegador |
| CA-2 (RN-5) | Dado o servidor ligado, quando se pede um arquivo que existe, um que não existe e um com `../`, então vem o arquivo, 404 e 404; só se aceita GET e HEAD; um pedaço (`Range`) vem certo; 8 pedidos ao mesmo tempo chegam inteiros | teste em Java na máquina, servidor de verdade |
| CA-3 (RN-6) | Dado um navegador num endereço que **não** é seguro (nunca `127.0.0.1`), quando se abre a estante e cada jogo pelo servidor, então a primeira tela de cada um aparece sem erro | Chromium contra o servidor Java |
| CA-4 | Dado o nome e a senha da rede, então o QR lido devolve exatamente os dois, com acento e símbolo | leitura do QR com `libs/jsQR.js` |
| CA-6 (RN-8, RN-11) | Dada a tela do aplicativo em cada estado (desligado, ligando, ligado com rede própria, ligado na rede de fora, erro), em PT, EN e ES e em 360 × 640: tudo cabe sem rolar de lado, os QR na tela são lidos e devolvem a rede e o endereço, e cada estado tem no máximo dois botões | Chromium com um aplicativo de mentira por trás |
| CA-7 (RN-4, RN-11) | Dados os endereços do celular antes e depois de abrir a rede, então o escolhido é o que apareceu; sem novidade, um endereço de rede local; nunca o dos dados móveis nem o de dentro do aparelho | teste em Java na máquina |
| CA-8 (RN-2) | Dado o aplicativo montado, então todo arquivo do pacote está dentro dele, a assinatura confere e ele pede só as permissões de rede, aviso e serviço | `modo-servidor/build.js`, conferido na hora de montar |
| CA-9 (RN-3) | Dado um convidado num endereço comum, quando abre cada jogo que tem música e toca na tela, então uma música gravada toca de verdade em até 15 segundos; na estante, a rádio toca, e a Bolinho FM só lista músicas que estão no pacote | `modo-servidor/teste/songs.test.js` |
| CA-10 (RN-13) | Dadas mensagens mandadas a uma sala, então chegam inteiras e na ordem a todos os outros da sala, nunca a quem mandou nem a outra sala; nome de sala estranho ou mensagem grande demais é recusado; quem some não trava os outros | `modo-servidor/teste/room.test.js`, com o servidor Java |
| CA-11 (RN-13) | Dados dois convidados sem nada além do servidor, quando um cria uma partida de Batalha Naval e o outro entra com o código, então os dois chegam à mesma partida; e em cada jogo com sala, dois convidados trocam mensagens pelo servidor | `modo-servidor/teste/together.test.js` |
| CA-12 (RN-16) | Dadas as situações da RN-16 (corte curto, corte longo, linha muda, pedido que não volta, fechar logo depois de falar, mudar de página), então acontece o que ela diz, e toda mensagem passa antes pela regra do jogo | `modo-servidor/teste/room-client.test.js`, `together.test.js`, `room.test.js` |
| CA-13 (RN-17) | Dado um celular Android de 321 pontos de largura, em PT, EN e ES, quando se abre a estante, então a caixa "Modo servidor" está depois de "Guardar todos", diz "em teste", cabe na largura, o botão tem pelo menos 44 de altura e baixa de verdade o arquivo da versão do aplicativo; antes do toque não há passos, depois do toque os quatro aparecem | `teste/host-app.test.js` |
| CA-14 (RN-18) | Dados iPhone, computador, TV e tablet Fire, então não há caixa (nem com Android 7 ou 5). Dado o navegador de dentro de outro aplicativo, então há a frase do Chrome e nenhum link. Dado o celular sem internet, quando se toca, então nada baixa e a caixa diz que precisa de internet. Na estante do pacote a caixa não aparece | `teste/host-app.test.js`, `modo-servidor/teste/games.test.js` |
| CA-17 (RN-18) | Dada a caixa, antes do toque ela diz que precisa de internet e do Android 8; quando o primeiro toque da visita é no botão, a estante não vai para tela cheia | `teste/host-app.test.js` |
| CA-15 (RN-19) | Dado o repositório, então há um arquivo só de aplicativo, com a versão do `AndroidManifest.xml` no nome, menor que 100 MB, com o tamanho que o botão diz; e o interruptor existe e esconde a caixa | `teste/host-app.test.js` |
| CA-16 (RN-19) | Dada a estante já guardada no aparelho, quando se baixa o aplicativo, então ele não fica em gaveta nenhuma | `teste/host-app.test.js` |
| CA-5 (RN-4, RN-7) | Dado o Galaxy do dono e outro celular, sem internet: ligar, entrar na rede, abrir um jogo, apagar a tela do primeiro por um minuto e continuar | **sem teste aqui: só no aparelho**, roteiro de 5 passos para o dono |

## 5. Instalar sem loja

- Lido na fonte oficial em 02/Jan/2027 (developer.android.com/developer-verification, perguntas): a verificação de desenvolvedor vale no Brasil desde
  30/Set/2026 para lojas participantes; para quem instala o arquivo direto, "these new verification requirements won't apply to your app yet". Duas respostas
  da mesma página não combinam entre si: conferir no aparelho do dono. Se passar a valer: conta gratuita, sem documento, até 50 aparelhos.
- A assinatura do aplicativo é um segredo e não entra no repositório. `modo-servidor/build.js` confere a impressão digital pública dela (`SIGNED_BY`) e para se for outra. Desde a 0.1.1 é
  uma assinatura própria, não mais a descartável. **Ainda falta o lugar onde ela fica guardada para sempre** (decisão do dono): enquanto isso, se ela se perder, a versão seguinte sai com
  outra e pede para desinstalar a anterior. Nada se perde: o aplicativo não guarda nada de ninguém.
- O arquivo vem do botão da estante (RN-17). A área de versões do GitHub, que seria o lugar mais leve, não aceita envio desta ferramenta: por isso ele fica no repositório.

## 6. Fora desta versão

iPhone servindo; Bluetooth; TV; jogos que precisam de câmera, microfone ou internet (Slide, Dança na Sala, Gera Sonhos); guardar os jogos no celular do convidado.

## 7. Histórico

| Data | O que mudou | Quem |
|---|---|---|
| 02/Jan/2027 | Ficha criada | conversa "(KIDS) Opus - Bolinho de Chuva" |
| 02/Jan/2027 | 0.1.0 montado. Entraram: as músicas favoritas no pacote (RN-3, os jogos ficavam mudos), jogar junto pelo celular servidor já nesta versão (RN-13), a causa de um erro na tela (RN-14), servir na rede de fora quando a própria não abre (RN-11) | a mesma |
| 02/Jan/2027 | Revisão independente (uma rodada): "não pode publicar", 9 achados, nenhum grave. Os 5 médios consertados depois do teste vermelho (sala que fica muda, tchau de quem sai, endereço dos dados móveis em outros chips, o que a estante do convidado oferece, teste que falhava à toa); os 4 pequenos e as promessas sem teste foram para PENDENCIAS #180 | a mesma |
| 02/Jan/2027 | **Sem teste na máquina:** as classes do Android (serviço, permissões, rede própria), só compiladas e lidas; nada é servido depois de desligar; o último erro aparece ao reabrir; uma partida jogada até o fim | a mesma |
| 02/Jan/2027 | Botão na estante (#183): RN-17 a RN-19, CA-13 a CA-16; seção 5 reescrita (o arquivo sai do site, não mais pela conversa) | a mesma |
| 02/Jan/2027 | Revisão independente do botão (uma rodada): "pode publicar", 5 achados reproduzidos (2 médios, 3 pequenos), consertados depois do teste vermelho (CA-14 maior, CA-17) ou escritos como limite (RN-18). Não reproduzido: em Samsung novo, o "Bloqueador automático" (ligado de fábrica) pode barrar a instalação | a mesma |
