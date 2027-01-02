# Ficha: o Slide mora no Kids (mudança de casa, etapa 1)

App: kids (Bolinho de Chuva) · Unidade: `slide-no-kids` · Versão base: estante 259, Slide 0.13.0 (02/Jan/2027) · Estado: aprovada pelo dono
(02/Jan/2027: "pode colocar o slide dentro do Kids, tira do Feature Testing, não é mais Feature Testing não. Isso daí é produção")
Arquivos: `slide/` (pasta nova), `catalogo.js` (só as linhas do card), `musicas/catalogo.json`, `teste/catalogo-musicas.test.js` (uma linha: quem toca), `ferramentas/testar.js`,
`teste/slide-home.test.js`, `teste/descida-3d-card.test.js` · No `FeatureTesting`: `descida-3d/` passa a ter só as páginas que levam ao endereço novo · Pendência: #173

## 1. Para que serve
O Slide nasceu no laboratório (`FeatureTesting/descida-3d/`) e já é jogado pela família como jogo pronto. O dono decidiu que ele mora no Bolinho de
Chuva, como os outros jogos. Esta etapa muda só a casa: **o jogo joga igual a hoje**.

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | O Slide mora em `slide/` e abre em `solverone.com.br/kids/slide/`. O card da estante passa a ter o id `slide`, igual ao da pasta (é a regra da casa: id do card = nome da pasta), abre esse endereço e não diz mais "versão de teste". O que se perde com o id novo: quem mandou "não mostrar de novo" a novidade desta semana vê a frase mais uma vez. |
| RN-2 | Nada de `slide/` aponta para o `FeatureTesting`. O que o jogo usava de lá vem junto: a biblioteca de leitura do corpo (MediaPipe 1.5.0, a versão com que o jogo foi afinado) e o modelo completo em `slide/libs/`, e a peça de efeitos do SonarONE em `slide/libs/motor-audio-efeitos.js`. As duas são cópias idênticas aos originais: nunca editadas aqui. |
| RN-3 | O que já era do Kids continua sendo usado no lugar (`../libs/mediapipe/pose_landmarker_lite.task` e as 11 músicas do acervo). O Three.js continua vindo do `motor-pixel`. |
| RN-4 | O jogo joga igual: mesmas regras, cenários, sons, "Jogar na TV", "Jogar de dois", versão 0.13.0. O que o aparelho guardou (recorde, cenário, som) continua valendo, porque o site é o mesmo. |
| RN-5 | O endereço antigo continua funcionando: `/FeatureTesting/descida-3d/` e `/FeatureTesting/descida-3d/tv.html` levam ao endereço novo, mantendo o que vem depois do `?` e do `#` (a TV que abre com `?tv`, o convite de dois). A página que redireciona funciona no navegador das TVs de 2021. |
| RN-6 | As duas músicas próprias do Slide entram no catálogo único (`musicas/catalogo.json`), e o catálogo passa a dizer que o Slide toca as 11 do acervo. O Slide ainda não entra na janela de músicas da estante nem na regra da música favorita (a que toca sem internet): isso vem com o uso sem internet, na etapa 2. |
| RN-7 | Nenhum nome de empresa ou de modelo de IA em texto que a pessoa lê. |
| RN-8 | Os testes do Slide vêm junto (`slide/teste/`) e passam na casa nova. O robô do GitHub continua rodando só os testes sem navegador: `ferramentas/testar.js` reconhece como "com navegador" também o teste que importa um ajudante com `import`. |
| RN-9 | O service worker da estante não mexe nos pedidos de `slide/`: eles vão direto à internet, como iam no laboratório. Sem isso, a estante guardaria no aparelho uma cópia de tudo o que o jogo pede (mais de 30 MB, com a biblioteca da câmera) e, com a internet lenta, poderia entregar um arquivo antigo no meio dos novos. |
| RN-10 | O Slide tem o seu interruptor no RootifyONE, como todo jogo da casa: `recursos-do-app.json` ganha a entrada `slide`, a página carrega `../recursos.js` com `data-app="kids"` e marca o `body` com `data-recurso="slide"` (desligado, o card some da estante e a página fica vazia, também na TV). Ligado, nada muda para quem joga. |
| RN-11 | O Slide fala com o serviço de salas por conta própria (`slide/canal.js`, sem biblioteca), e a página dele cita o endereço das salas na proteção (CSP). É exceção escrita no vigia das salas, como a da Purpurina antiga, até ele passar para o `sala-rede.js` (etapa 2). |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Não pode | Teste |
|---|---|---|---|---|---|
| CA-1 | a pasta `slide/` | é lida | tem a página, o `tv.html` e os arquivos do jogo, na versão 0.13.0, e nenhum arquivo dela (fora os `.md` e o teste `slide/teste/leitura.test.js`, que cita os caminhos do laboratório para comparar a leitura do corpo com a de lá) cita `FeatureTesting`, `../camtv-`, `../motor-audio/` ou `../../kids/` | um caminho que só existe no laboratório | `teste/slide-home.test.js` |
| CA-2 | as cópias (`slide/libs/`) | são comparadas | têm a impressão digital dos originais, e a licença ao lado | cópia editada | `teste/slide-home.test.js` |
| CA-3 | o `catalogo.js` | é lido | o card `slide` abre `/kids/slide/`, não diz "versão de teste" em nenhum idioma, continua "só com internet" e com `?tv` na TV | o card apontar para o laboratório | `teste/slide-home.test.js`, `teste/descida-3d-card.test.js` |
| CA-4 | o catálogo de músicas | é conferido | as duas músicas do Slide têm linha, e as 11 do acervo dizem que o Slide toca | música sem linha | `teste/catalogo-musicas.test.js`, `teste/slide-home.test.js` |
| CA-5 | a página, o código e os testes de `slide/` | são lidos | não têm nome de empresa nem de modelo de IA | — | `teste/slide-home.test.js` |
| CA-6 | `ferramentas/testar.js` | classifica os testes de `slide/teste/` | todo teste que abre navegador (direto ou por um ajudante importado) fica fora do `--rapido` | teste com navegador rodar no robô do GitHub | `teste/slide-home.test.js` |
| CA-7 | `/kids/slide/` aberto | joga-se com o dedo, na TV de mentira e de dois | tudo como antes: a bateria inteira do Slide passa | um pedido de arquivo ao `FeatureTesting` | `node ferramentas/testar.js slide/teste` |
| CA-8 | o endereço antigo com `?tv&x=1#y` | abre | chega em `/kids/slide/?tv&x=1#y`; `tv.html` chega em `/kids/slide/?tv` | perder o `?tv` | `FeatureTesting/descida-3d/teste/mudou.test.js` |
| CA-10 | a estante aberta, com o service worker dela no comando | a página pede um arquivo de `slide/` e um da estante | o da estante fica guardado na gaveta; o de `slide/` não | guardar o jogo na gaveta da estante | `teste/slide-sw.test.js` |
| CA-11 | os vigias da casa (`teste/estante.test.js`, `teste/sala-rede.test.js`) | rodam | passam: o Slide tem interruptor e está na lista de exceções das salas | — | os dois arquivos |
| CA-12 (da revisão) | a tela inicial do Slide | abre | o título é "Slide" e o rodapé diz só a versão | dizer "protótipo": já é produção | `teste/slide-home.test.js` |
| CA-13 (da revisão) | um endereço antigo de dentro da pasta (`/FeatureTesting/descida-3d/jogo.js`) | abre | a página 404 do laboratório leva a `/kids/slide/jogo.js`, como já faz com os outros jogos que mudaram | ficar num beco sem saída | `FeatureTesting/descida-3d/teste/mudou.test.js` |
| CA-9 | a TV e o celular de verdade | abrem o card | jogam como antes | — | **sem teste** automático (aparelho do dono) |

## 4. Telas e fluxo
Nenhuma tela muda. Na tela "Jogar na TV", o endereço escrito passa a ser `solverone.com.br/kids/slide`.

## 5. Dados
Nada guardado muda de nome. Nenhum dado de pessoa sai do aparelho (como antes: a imagem da câmera é usada só na hora).

## 6. Segurança e LGPD
A proteção da página continua a mesma (só conversa com o próprio site e com o serviço de salas). A chave das salas é a pública.

## 7. Fora desta etapa (com destino: etapa 2, pendência #173)
- Inglês e espanhol, e o idioma escolhido na estante (`idioma.js`).
- Funcionar sem internet, com o jogo inteiro guardado no aparelho (`sw.js` pelo `sw-comum.js`, `carregando.js`, `versoes.json`). Hoje nada do jogo é guardado: o service worker da estante deixa os pedidos de `slide/` passarem (RN-9).
- Barra 🏠 Início e 🚪 Saída (`navegacao.js`), ícone e instalação. As salas pelo `sala-rede.js`.
- Trocar a cópia do motor para TVs de 2021 (`slide/tv2021/`) pelo `motor-pixel/1.1/`, publicado em 02/Jan/2027 (precisa de teste na TV). A cópia para aparelho sem WebGL 2 (`slide/semwebgl2/`, Three.js r158) fica até o motor ter a sua.
- Código em português: é legado; só se traduz o que for reescrito por outro motivo.

## 8. Desempenho
Nada muda no jogo. O repositório cresce uns 36 MB (jogo 13 MB, biblioteca da câmera 14 MB, modelo completo 9 MB, que só é baixado se o leve falhar).

## 9. Histórico
- 02/Jan/2027: ficha criada; testes escritos antes da mudança.
- 02/Jan/2027: revisão independente (uma rodada, outro modelo, sem contexto): "pode publicar". 3 achados baixos, todos consertados: endereço antigo de dentro da pasta dava em nada (CA-13), a página ainda dizia "protótipo" (CA-12), README desatualizado. 3 testes fracos reforçados (caminho errado num arquivo só, caminho absoluto do laboratório, nome de IA fora da página); os três erros, plantados de novo, são pegos. Antes dela, dois vigias da casa pediram o interruptor e a exceção das salas (RN-10, RN-11).
