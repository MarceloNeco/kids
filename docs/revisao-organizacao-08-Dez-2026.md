# Revisão da organização do código do kids (Bolinho de Chuva) — 08/Dez/2026

Pedido do dono, 08/Dez/2026: "uma revisão da organização do código deste repositório, sem mudar nada ainda. Me preocupa
que um repositório com vários jogos vire um emaranhado." Depois ele acrescentou a organização da biblioteca de músicas e os
jogos que usam motores (câmera, 3D, vídeo).

**Só leitura.** Nenhum arquivo do app foi mudado. Este documento é o único arquivo novo. Nada daqui vira mudança antes do
"pode" do dono. A lista do que arrumar está no fim (seção 12).

Retrato tirado da `main` no commit `68d180a` (estante 115).

---

## 1. Mapa do repositório

**Em números:** cerca de 320 MB de arquivos (mais 297 MB de histórico do git). Mais ou menos 120 mil linhas de código
próprio, sem contar bibliotecas de terceiros nem testes. As músicas ocupam cerca de 260 MB.

### A estante (raiz)
Tela de entrada com a lista dos jogos, filtros, "instalar", rádio Bolinho FM e novidades: `index.html`, `catalogo.js` (a
lista única de jogos), `jogos.js`, `instalar.js`, `radio.js`, `biblioteca.js` (gerado), `novidades.js`, `sw.js` (versão 115).

### Peças comuns a todos os jogos (raiz, usadas com `../`)
| Peça | Para que serve |
|---|---|
| `recursos.js` | interruptores do RootifyONE (liga/desliga cada jogo) |
| `idioma.js` | idioma PT/EN/ES escolhido na estante |
| `navegacao.js` | 🏠 Início e 🚪 Saída, botão Voltar do celular |
| `atualizar.js`, `carregando.js`, `sw-comum.js` | versão nova chega inteira, funcionamento sem internet |
| `telacheia.js` | tela cheia nos jogos (a `tela-cheia.js`, com nome quase igual, é só da estante) |
| `trilha.js` | músicas dos jogos (ordem embaralhada, favorita no fim, sem internet) |
| `clipe.js` | telão "📺 Clipe" com bichinhos dançando (desenho 2D em código) |
| `personagens.js` | personagens que viajam entre jogos |
| `carrossel.js` | roda de escolha dos jogos com vários minijogos |
| `cofre.js`, `janela.js` | cópias dos mestres do RootifyONE (cofre de chaves com PIN; janelas) |
| `versao.js` | linha da versão no rodapé |

**Não há** login, conta, banco de dados nem AssistONE. Tudo fica no aparelho.

### Os jogos (uma pasta cada)
| Jogo | Pasta | Linhas de código | Testes |
|---|---|---|---|
| Bagunçolândia | `baguncolandia/` | 5.900 | 12 |
| Peluqueria | `peluqueria/` | 2.300 | 9 |
| Vruuum! | `vruuum/` | 8.500 | 16 |
| Purpurina (antiga, "biblioteca") | `purpurina/` | 5.600 | 6 |
| Purpurina 80s (cópia congelada) | `purpurina-80s/` | 7.300 | 6 |
| Purpurina Nova Era | `purpurina-nova/` | 7.300 | 6 |
| Rabiscolândia | `rabiscolandia/` | 6.650 | 8 |
| Campo Minado | `campo-minado/` | 800 | 3 |
| Batalha Naval | `batalha-naval/` | 3.300 | 6 |
| Enigmas | `enigmas/` | 1.600 | 4 |
| Labirinto | `labirinto/` | 1.900 | 4 |
| Mão na Massa | `cozinha/` | 5.450 | 15 |
| H-rraaa | `a-garra/` | 3.100 | 5 |
| Aqua | `aqua/` | 3.000 | 4 |
| Quem é? | `quem-e/` | 14.300 (boa parte é lista de personagens) | 16 |
| Glub Glub | `glub-glub/` | 2.600 | 3 |
| Jogoteca (clássicos) | `jogoteca/` | 6.600 | 6 |
| Fruta Podre | `fruta-podre/` | 2.700 | 3 |
| Tijolaço | `tijolaco/` | 2.300 | 3 |
| Meu Pequeno Amiguinho | `meu-amiguinho/` | 4.900 | 7 |
| Dança na Sala | `danca-na-sala.html` (**um arquivo solto na raiz**) | 1.370 | só os testes da estante |
| Atalhos da TV LG | `tv-lg*/` (4 pastas) | 16 cada | nenhum |

**O que todos os jogos já fazem igual:** os 20 jogos em pasta carregam `recursos.js`, `idioma.js`, `navegacao.js`,
`atualizar.js`, `carregando.js`, `telacheia.js` e `trilha.js`. Os 20 `sw.js` usam `../sw-comum.js`. Nenhum jogo tem seletor
de idioma próprio nem 🏠/✕ próprio no canto.

---

## 2. Separação: os jogos estão isolados?

**Resposta curta:** quase. Cada jogo tem a sua pasta. Mas vários jogos pegam coisas na pasta de outro jogo. Dá certo
hoje, mas mexer num jogo pode quebrar outro sem ninguém perceber.

| Quem pega | De onde | Onde está (exemplos) | Avaliação |
|---|---|---|---|
| 8 jogos + Dança na Sala | a biblioteca das salas ao vivo, em `baguncolandia/libs/supabase.js` | `vruuum/duelo.js:29`, `batalha-naval/rede.js:38`, `quem-e/rede.js:41`, `danca-na-sala.html:304` | combinado e documentado (ARQUITETURA.md:40), mas é peça de todos morando na pasta de um jogo |
| Peluqueria, Vruuum, Rabiscolândia | a leitura do corpo pela câmera (MediaPipe, 28 MB), em `baguncolandia/libs/mediapipe/` | `peluqueria/esqueleto.js:9`, `vruuum/maos.js:66`, `rabiscolandia/mao.js:18` | idem |
| Quem é? | o "Jogar pertinho" e o QR Code **da Batalha Naval** (código do jogo, não biblioteca) | `quem-e/index.html:318-319`, `quem-e/app.js:768-772`, `quem-e/sw.js:6` | **emaranhado**: está só num comentário do código, não está no ARQUITETURA.md |
| 13 jogos | a fonte Fredoka, em `rabiscolandia/fontes/` | `a-garra/estilo.css:1-2`, `aqua/sw.js:6` | não documentado; a fonte também está copiada 8 vezes (oito arquivos iguais) |
| cerca de 15 jogos | músicas de outros jogos (ver a seção 9) | `labirinto/app.js:20-32`, `purpurina-80s/som.js:102-139` | combinado (trilha.js:2-4), mas espalhado |

**Peças comuns com coisa de um jogo só dentro:**
- `clipe.js:554-581`, `942-1071` e `1072`: cerca de 160 linhas de desenho só do H-rraaa dentro da peça comum.
- `trilha.js:58-79`: tabela com a música favorita de cada jogo. Cada jogo novo obriga a mexer numa peça de todos.

**Purpurina como "biblioteca":** o próprio código diz que outros jogos usam o desenho da Purpurina
(`purpurina/mudou.js:3`). Na prática **nenhum jogo carrega código dela**, só as músicas. O Quem é? copiou o estilo à mão
(`quem-e/caras.js:3-4`).

---

## 3. Código repetido

Fora a Purpurina, quase nada foi copiado linha por linha. O que se repete é **a mesma ideia reescrita em cada jogo**.

| # | O que se repete | Onde | Tamanho |
|---|---|---|---|
| 1 | **Purpurina 80s × Purpurina Nova Era** | as duas pastas inteiras | 99 % igual (7.700 de 7.790 linhas). É de propósito (cópia congelada), mas é o maior volume |
| 2 | **Purpurina antiga × Purpurina 80s** | as duas pastas | 70 % igual. O mesmo jogo existe 3 vezes (cerca de 15 mil linhas) |
| 3 | **O tradutor dos textos** (`data-t="pt\|en\|es"`) | 21 cópias, ex.: `vruuum/app.js:48-51`, `aqua/app.js:51-53`, `danca-na-sala.html:318` | 5 a 8 linhas cada; o `idioma.js` não faz isso |
| 4 | **Abrir a sala ao vivo** (endereço, carregar a biblioteca, abrir o canal) | 10 cópias: `baguncolandia/sala.js:11-12`, `peluqueria/sala.js`, `vruuum/duelo.js:88-120`, `batalha-naval/rede.js:370-403`, `quem-e/rede.js:251-283`… | 25 a 30 linhas × 10 |
| 5 | **Rede da Batalha Naval × Quem é?** | `batalha-naval/rede.js` × `quem-e/rede.js` | cerca de 80 linhas iguais |
| 6 | **Tela do "Jogar pertinho"** | `batalha-naval/app.js:860-1005` × `quem-e/app.js:776-935` | cerca de 140 linhas × 2 |
| 7 | **Tocador de música próprio** (em vez de `Trilha.iniciar`) | 7 jogos antigos: `purpurina/som.js`, `vruuum/som.js`, `peluqueria/som.js:136-139`, `rabiscolandia/som.js:427-428`… | cerca de 80 linhas × 5 |
| 8 | **Efeitos sonoros** (bip, nota) | 23 lugares criam o próprio som: `glub-glub/som.js:7-22`, `a-garra/som.js:8-23`, `labirinto/som.js:7-22`… | 15 a 20 linhas × 8 ou mais. **Áudio é do SonarONE**: não criar peça aqui, pedir a ele |
| 9 | **Voz do aparelho** (falar o texto) | 7 cópias: `baguncolandia/voz.js`, `peluqueria/voz.js`, `quem-e/voz.js:97-129`, `meu-amiguinho/voz.js:72-165`… | 30 a 90 linhas cada. Já está na lista de migração para o SonarONE |
| 10 | **Leitura do corpo pela câmera** | `baguncolandia/esqueleto.js` × `peluqueria/esqueleto.js` (33 de 37 linhas iguais); mãos feitas de dois jeitos diferentes em `vruuum/maos.js` e `rabiscolandia/mao.js` | cerca de 35 linhas × 2, mais 2 versões das mãos |
| 11 | **Guardar MP3 no aparelho pelo `sw.js`** | `peluqueria/sw.js:9-35`, `vruuum/sw.js:10-34`, as 3 Purpurinas | 20 linhas × 5, e **contra a regra** escrita em `trilha.js:30-31` |
| 12 | **Dança na Sala × Bagunçolândia** | listas do YouTube e abertura do canal: `danca-na-sala.html:332-478, 997-1079` × `baguncolandia/app.js:379-678` | cerca de 60 linhas |
| 13 | **Linha da versão no rodapé** | só 7 jogos usam `../versao.js`; 13 escrevem a mão (`campo-minado/app.js:32`, `glub-glub/app.js:43`…) | pequeno, mas 13 cópias |

---

## 4. Arquivos grandes demais ou que fazem coisas demais

**Lista de dados é normal ser grande** (personagens do Quem é?, rodadas dos Enigmas, perguntas da Jogoteca). Os
preocupantes são os arquivos de **lógica**:

| Arquivo | Linhas | Por que preocupa |
|---|---|---|
| `purpurina-nova/boneca.js` e `purpurina-80s/boneca.js` | 2.640 cada | o mesmo desenho, duas vezes, 184 funções num arquivo |
| `meu-amiguinho/arte.js` | 2.440 | todo o desenho do bichinho num arquivo só (mas tem o teste de alinhamento cobrindo) |
| `jogoteca/jogos/bolinhas.js` | 1.880 | 145 funções |
| `cozinha/app.js` | 1.730 | 133 funções: tela, regras e cenas juntas |
| `vruuum/desenho.js` + `vruuum/modelos3d.js` | 1.710 + 1.510 | um "motorzinho 3D" feito à mão dentro do jogo |
| `clipe.js` (peça comum) | 1.510 | tem desenho de um jogo só dentro (seção 2) |
| `danca-na-sala.html` | 1.370 | **o jogo inteiro num HTML só**: tela, câmera, ligação celular→TV, YouTube, chave, salas |
| `baguncolandia/casa.js` | 1.430 | 97 funções |

---

## 5. Dependências (bibliotecas de terceiros)

**Nada vem mais da internet por CDN.** A última, a da Dança na Sala, saiu em 08/Dez (PR #238). Todas as bibliotecas estão
copiadas no repositório, com o arquivo de licença ao lado.

| Biblioteca | Onde | Versão | Licença |
|---|---|---|---|
| three.js (3D) | `a-garra/libs/` | r187 | MIT |
| three.js (3D) | `aqua/libs/` **e** `cozinha/libs/` (o mesmo arquivo duas vezes) | r170 | MIT |
| supabase-js (salas ao vivo) | `baguncolandia/libs/` | 2 | MIT |
| MediaPipe (corpo e mãos pela câmera) | `baguncolandia/libs/mediapipe/` (28 MB) | — | Apache-2.0 |
| Modelo de rosto BlazeFace | `vruuum/rosto.tflite` | — | Apache-2.0 (Google MediaPipe; crédito em `vruuum/CREDITOS.md:14`) |
| matter.js (física) | `fruta-podre/libs/` | — | MIT |
| qrcode-generator (desenha QR) | `batalha-naval/libs/` | 2.0.4 | MIT |
| jsQR (lê QR) | `batalha-naval/libs/` | 1.4.0 | Apache-2.0 |
| Fonte Fredoka | `*/fontes/` (8 cópias iguais) | — | SIL OFL 1.1 (licença de fonte, livre) |
| Músicas | pastas `musicas/` | — | CC0 e CC BY 4.0 (exigem crédito; estão nos `CREDITOS.md`) |

**Licenças:** todas livres. São MIT, Apache-2.0, a OFL (para a fonte) e Creative Commons (para as músicas). Nenhuma é
proibida.

**Problemas:**
- three.js em 3 cópias e 2 versões diferentes;
- a fonte em 8 cópias iguais;
- as bibliotecas de todos moram dentro da pasta de um jogo (Bagunçolândia, Batalha Naval);
- o `AGENTS.md` cita um `LICENCAS.md` que não existe (os créditos estão nos `CREDITOS.md` de cada jogo).

---

## 6. Testes

**O que tem:** todo jogo em pasta tem testes próprios (de 3 a 16 arquivos). A estante tem 23 "vigias" em `teste/`
(navegação, idioma, paisagem, música, instalar, versão nova, cartões, filtros, chave do YouTube…). O Meu Pequeno Amiguinho
tem o teste obrigatório de alinhamento.

**O que não tem:**
- **Nenhum robô roda os testes sozinho.** Não existe `.github/workflows/`. Os testes só rodam quando uma IA lembra de rodar.
  O resultado oficial (`acceptance-results.json`) também não é gerado.
- **Dança na Sala:** só é coberta pelos vigias da estante (navegação, paisagem, idioma, chave). Nada testa a dança, a câmera
  ou a ligação celular→TV.
- **Peças comuns sem teste:** `carrossel.js`, `novidades.js`, `tela-cheia.js`, `diagnostico.js`. O `cofre.js` é cópia do
  mestre, testado no rootify-one.
- **Atalhos da TV LG:** sem teste.
- **Não existe a pasta `docs/specs/`**, que a regra 5 do `AGENTS.md` pede (cada mudança nasce de uma ficha com critérios).

---

## 7. Contador de Histórias: trazer para dentro do kids?

**Só avaliação, sem decidir.**

**Como está hoje:** repositório separado e publicado. Ele **já aparece na estante** como cartão (`catalogo.js:45`) e usa o
`instalar.js` do kids. Ou seja, "separado, mas na estante" já é como funciona.

**Prós de trazer:**
- um lugar só para tudo o que é de criança;
- 6 das 12 músicas dele já estão no kids;
- passaria a usar as peças comuns (idioma, navegação, música);
- endereço `/kids/contador-de-historias/`.

**Contras (bate de frente com as regras do kids):**
- **Login e banco de dados:** ele tem conta SolverONE e um plano de nuvem. O kids é "sem login, sem banco, tudo no aparelho".
- **Dados de criança:** guarda o nome das crianças (no cofre). Ainda falta a política de privacidade de dados de criança (LGPD).
- **IA chamada direto:** fala com 4 fornecedores usando a chave da pessoa (Gemini, OpenAI, ElevenLabs e outro). O kids proíbe isso.
- **Áudio:** narração, voz e comandos de voz são o coração do app, e hoje áudio é do SonarONE.
- **Idioma e navegação:** só tem PT e EN (falta o espanhol). Tem seletor de idioma e barra de topo próprios.
- **Formato de jogo:** não tem `versoes.json` nem `sw.js` no padrão do kids.
- **Peças comuns velhas:** cofre 1.4.0 (o kids usa 1.5.0, o mestre está em 1.6.1).

**Riscos de mudar:**
- As histórias e as chaves guardadas **não se perdem** no Android e no computador: ficam presas ao domínio, não à pasta.
  **No iPhone/iPad**, o app instalado na tela inicial tem memória própria: começaria vazio sem antes exportar.
- Atalhos instalados e favoritos continuam apontando para o endereço velho. O repositório antigo teria de ficar no ar
  redirecionando, e as pessoas teriam de reinstalar o ícone.
- Dentro de `/kids/`, o cofre trataria o Contador e os jogos como o mesmo app, o que deixa a proteção do PIN mais fraca.
- O histórico do git do Contador tem versões antigas com nomes que parecem de crianças de verdade (pendência #3 de lá).
  Trazer o histórico copiaria isso para mais um repositório público.

**Tamanho do trabalho:** **grande**. Antes de tudo, o dono teria de decidir se ele é um jogo ou um app, o que fazer com o
login, com o histórico e com as vozes. Depois, adaptar ao padrão do kids, passar IA e voz pelos motores, refazer os testes,
manter o endereço antigo redirecionando e atualizar o ArchONE.

**Alternativa:** manter separado (como hoje) e melhorar o cartão na estante (ícone, aviso "app com conta"). Ir trazendo
para dentro do próprio Contador as peças que faltam (espanhol, `versoes.json`). Reavaliar quando o SonarONE e o porteiro de
IA estiverem prontos, porque aí metade dos conflitos some.

**Atenção:** a cópia do Contador nesta máquina está num rascunho de 06/Nov, nunca publicado, que difere da versão no ar
em 13 arquivos. Esta avaliação leu a versão no ar (`main`). Esse rascunho precisa ser resolvido na conversa do Contador.

---

## 8. arquitetura.json: descreve o que o código tem?

O arquivo passou no verificador, mas a conferência com o código achou diferenças. Isso confirma a preocupação do dono:
escrito à mão, ele envelhece.

| O que o arquivo diz | O que o código tem |
|---|---|
| versão 112.0 | a estante está na 115 (outras conversas mudaram a estante em 08/Dez e não atualizaram o arquivo) |
| three.js r187 | também three.js **r170** em `aqua/` e `cozinha/` |
| — | faltam: **jsQR** (Apache-2.0), **qrcode-generator** (MIT), **fonte Fredoka** (OFL) e **modelo de rosto** (`vruuum/rosto.tflite`) |
| IA da Purpurina: só o endereço do Gemini | também chama **api.openai.com** |
| salas ao vivo: Bagunçolândia, Vruuum, Batalha Naval, Purpurina 80s | também **Peluqueria, Rabiscolândia, Quem é?, Purpurina, Purpurina Nova e Dança na Sala** |
| Spotify "por usuário" | está **desligado** (`baguncolandia/config.js`: identificador vazio, o botão nem aparece); o acesso fica só na aba (sessionStorage) |
| câmera: "boneco que imita o corpo, selfies" | também a **câmera do celular enviada para a TV** na Dança na Sala (ligação direta celular→TV) e a **leitura de QR** na Batalha Naval e no Quem é? |
| — | o "Jogar pertinho" e as bibliotecas dentro de pastas de jogos não aparecem |
| — | compartilhar pelo WhatsApp (`wa.me`) no Quem é? não aparece |

**Também da Ponte (08/Dez), para o kids adotar na próxima entrega:**
- bloco comum do `AGENTS.md` versão **1.0.3** (regra 10: varredura do código junto com o manifesto);
- bloco do EaglePlanONE (ADR 0036: backlog só pelo EaglePlanONE);
- trava do ArchONE no GitHub (PR que muda arquitetura sem mexer no `arquitetura.json` é barrado).

O ArchONE ainda não copiou o arquivo do kids para o mapa.

---

## 9. Biblioteca de músicas (pedido do dono)

**Como está:**
- 7 pastas `musicas/`, com 134 músicas e cerca de 260 MB:
  - estante: 10 músicas, 19 MB
  - Purpurina: 31 músicas, 69 MB
  - Vruuum: 37 músicas, 67 MB
  - Rabiscolândia: 23 músicas, 47 MB
  - Peluqueria: 19 músicas, 40 MB
  - Bagunçolândia: 13 músicas, 19 MB
  - Jogoteca: 1 música
- **Arquivo repetido não há** (só `aplausos.mp3`, duas vezes, 40 KB). O "uma cópia só" está sendo respeitado nos arquivos.
- **Mas a organização é confusa:**
  - cerca de 15 jogos tocam músicas que moram na pasta de **outro** jogo. O Campo Minado toca da Rabiscolândia, a Batalha
    Naval do Vruuum, a Purpurina 80s tem 58 músicas da Purpurina e 14 da Peluqueria;
  - quem olha a pasta não sabe quem usa cada música. Apagar uma música "da Rabiscolândia" pode deixar outro jogo mudo;
  - a música favorita de cada jogo fica numa tabela dentro de `trilha.js`;
  - os 7 jogos antigos têm tocador próprio em vez do comum;
  - 5 deles ainda guardam MP3 no aparelho pelo `sw.js`, contra a regra.
- **O que já é bom:**
  - a lista geral (Bolinho FM, `biblioteca-musicas.js`) é **gerada sozinha** por `ferramentas/biblioteca-musicas.js` a partir
    de `teste/listas-musica.js`, com autor e licença;
  - há vigias de música (`regra-musica`, `musica-ao-abrir`, `musica-offline`, `biblioteca-musicas`).

**Proposta, em dois passos:**
1. **Catálogo único de músicas** (médio). Um arquivo só dizendo, para cada música: nome, autor, licença, pasta, quais jogos
   usam e qual é a favorita de cada jogo. Os jogos e o Bolinho FM leem dele. O `trilha.js` perde a tabela. Um vigia acusa
   música sem dono ou apagada em uso. Os 7 jogos antigos passam para o tocador comum, e os `sw.js` param de guardar MP3.
2. **Pasta única de músicas** (grande, depois). Mover os arquivos para `musicas/` na raiz. Muda o endereço de cada música:
   quem joga sem internet teria de baixar de novo as favoritas, e os créditos e testes mudam. Vale fazer só depois do passo 1.

---

## 10. Jogos que usam motores (pedido do dono)

### Gráficos (motor-pixel)
- **Nenhum jogo usa o motor-pixel ainda.**
- Três jogos têm 3D com three.js, cada um com a sua cópia:
  - H-rraaa: r187;
  - Aqua e Mão na Massa: r170, o mesmo arquivo duas vezes.
- O **Vruuum tem um motorzinho 3D feito à mão** (`vruuum/modelos3d.js`, 1.510 linhas, mais `desenho.js`). Os veículos são
  montados com caixas e rodas e girados por uma câmera. É candidato natural a ir para o motor-pixel.
- Desenho de personagens:
  - a boneca da Purpurina existe em 3 cópias;
  - o Quem é? copiou o estilo à mão;
  - o Meu Pequeno Amiguinho tem o próprio desenho em SVG.
- O **clipe do Bolinho FM é desenho 2D em código** (canvas), não 3D. A vaga para vídeo existe no código (`CLIPES_VIDEO` em
  `clipe.js:50-54`), mas está vazia desde que o vídeo do DJ foi tirado (estante 115).

### Câmera (CamTV em desenvolvimento)
A câmera é usada de **5 jeitos diferentes**, cada um escrito à parte:
1. leitura do corpo (MediaPipe) na Bagunçolândia e na Peluqueria (código quase igual, copiado);
2. leitura das mãos no Vruuum e na Rabiscolândia (duas versões diferentes);
3. rosto (selfie) no Vruuum;
4. **câmera do celular enviada para a TV** na Dança na Sala (ligação direta celular→TV, dentro do HTML de 1.370 linhas);
5. leitura de QR Code na Batalha Naval e no Quem é?.

A biblioteca da câmera (28 MB) mora na pasta da Bagunçolândia. Não existe hoje um "motor de câmera". O trabalho da CamTV
(TV LG) está nas pastas `tv-lg*/` e numa conversa própria, sem código de câmera aqui.

### Áudio (SonarONE)
Já combinado: tudo o que é som vai para o SonarONE.
- Em 23 lugares os jogos criam o próprio som (efeitos).
- Há 7 cópias de "voz do aparelho".
- 7 jogos têm tocador próprio.

O pedido ao SonarONE (voz infantil, voz premium, gravação) está na Ponte, sem resposta ainda. Falta pedir também uma API
de **efeitos sonoros**.

### Salas ao vivo (jogar em dois aparelhos)
- Dez cópias do mesmo começo.
- Duas "redes" (Batalha Naval e Quem é?) quase iguais.
- A biblioteca mora na pasta da Bagunçolândia.

Não é motor da plataforma: é candidato a peça comum do kids (`sala-rede.js`).

**Proposta:**
- uma pasta comum `libs/` na raiz para as bibliotecas de todos (salas, câmera, QR, fonte);
- uma peça comum de câmera e uma de salas ao vivo;
- o 3D vai para o motor-pixel, combinado com a conversa dele.

**Pergunta para o dono:** a câmera (corpo, mãos, rosto, celular→TV) deve virar um motor da plataforma, como o SonarONE e o
motor-pixel? Recomendação: sim, junto com o trabalho da CamTV, porque outros apps também vão querer câmera.

---

## 11. Ferramenta "open-code-review" (do vídeo)

O que é: <https://github.com/alibaba/open-code-review>.
- Existe, é da Alibaba e tem licença Apache-2.0.
- É um programa de linha de comando que lê as mudanças do código, manda para uma IA e devolve comentários linha a linha.
- **Não traz IA própria.** Ou você cadastra uma chave de um fornecedor de IA (o código vai para esse fornecedor, e o uso é
  pago ou tem cota grátis), ou ela usa a própria IA que já está trabalhando (o "modo delegação").
- Não diz claramente se cobre JavaScript e HTML sem build, que é o nosso caso.
- Está muito ativa (versão nova a cada poucos dias). Isso é bom, mas também quer dizer que muda muito.

**Recomendação: não instalar agora.**
- No modo delegação, ela faz o mesmo que a revisão de código que já temos aqui, com o mesmo custo.
- No modo com chave, mandaria o código para mais um fornecedor e exigiria guardar mais uma chave.

O que falta de verdade no kids não é outro revisor. É **um robô que rode os testes que já existem** a cada mudança (seção 6).
Se quiser experimentar, dá para testar uma vez em modo delegação, num PR pequeno, e comparar.

---

## 12. O que arrumar primeiro (lista priorizada)

| # | O quê | Tamanho | Recomendação |
|---|---|---|---|
| 1 | **Pôr o `arquitetura.json` em dia** (versão 115, bibliotecas que faltam, OpenAI, salas, câmera, Spotify desligado) e adotar o bloco comum 1.0.3 | pequeno | fazer já: é a regra nova e hoje o arquivo está errado |
| 2 | **Robô do GitHub que roda os testes** a cada PR e gera o resultado oficial | médio | fazer logo: é o que impede o emaranhado de quebrar sem ninguém ver (grátis em repositório público) |
| 3 | **Pasta comum `libs/` na raiz** (salas, câmera, QR, fonte, three.js único) e "Jogar pertinho" fora da Batalha Naval | médio | fazer: tira os jogos de dentro da pasta dos outros. Cuidado: quem joga sem internet baixa as bibliotecas de novo uma vez |
| 4 | **Peças pequenas que tiram repetição:** tradutor dos textos em `idioma.js` (21 cópias) e `versao.js` em todos (13 cópias) | pequeno | fazer: risco baixo, ganho rápido |
| 5 | **Catálogo único de músicas** + 7 jogos antigos no tocador comum + `sw.js` sem guardar MP3 | médio | fazer: resolve a "música perdida no código" |
| 6 | **Peça comum das salas ao vivo** (`sala-rede.js`) | médio | fazer depois do 3 |
| 7 | **Dança na Sala em pasta própria**, no padrão dos jogos (atualizar, carregando, sw-comum), dividida em partes | médio | fazer junto com a CamTV, para não mexer duas vezes |
| 8 | **Câmera como peça comum (ou motor)** | médio a grande | pede a decisão do dono (seção 10) |
| 9 | **3D para o motor-pixel** (three.js, motorzinho do Vruuum) | grande | combinar na Ponte com a conversa do motor-pixel; depende dela |
| 10 | **Áudio para o SonarONE** (efeitos, voz, tocadores) | grande | esperar a API do SonarONE; pedir também a de efeitos |
| 11 | **Purpurina em 3 cópias:** decidir se a antiga (`purpurina/`) pode virar só redirecionamento (a 80s é congelada de propósito) | médio | decisão do dono: corta cerca de 5 mil linhas repetidas |
| 12 | **Arte do H-rraaa fora do `clipe.js`**, e renomear `tela-cheia.js` para não confundir com `telacheia.js` | pequeno | fazer quando mexer nessas peças |
| 13 | **Criar `docs/specs/`** e escrever a ficha antes de cada item acima | pequeno | fazer junto com o item 1 |
| 14 | **Contador de Histórias:** manter separado (como hoje) | — | não trazer agora (seção 7) |

**Ordem sugerida:** 1 e 13 → 2 → 4 → 3 → 5 → 6 → 7 e 8 (com a CamTV) → 9 e 10 (quando os motores estiverem prontos). O 11
e o 14 são decisões do dono.
