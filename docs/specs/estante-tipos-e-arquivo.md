# Ficha: tipos de jogo no começo da estante e arquivo das versões antigas no fim

App: kids (Bolinho de Chuva) · Unidade: a estante (`catalogo.js`, `kids.js`, `estante.css`) · Item: PENDENCIAS #167 · Estado: no ar na estante 260 (02/Jan/2027)

**Pedido do dono (02/Jan/2027):** "algum seletor no começo do tipo de jogo, sabe? Tipo de plataforma, de maquiagem. Não sei se maquiagem é um estilo.
Pense em alguma coisa que faça sentido, mas alguma coisa de categorização dos jogos para facilitar, porque tem muito jogo." E: "criar lá no final um
arquivo para colocar aquelas versões antigas, por exemplo, o Purpurina anos 80, o Vroom, que não é o 3D, o meu amiguinho, a versão anterior, deixar
mais limpo, colocar tipo versões históricas, antigas, alguma coisa de arquivo no final, tá? Lá embaixo".

**Troca uma regra antiga:** em 19/Nov/2026 o dono pediu a versão nova "com cartão logo ao lado da antiga" (PENDENCIAS #68). Desde hoje a versão
antiga vai para o arquivo no fim da lista. Continua valendo: versão nova grande é um jogo novo, e o antigo não se apaga.

## 1. Regras

| # | Regra | Fonte |
|---|---|---|
| RN-1 | O jogo marcado `archived: true` no `catalogo.js` sai da lista principal e aparece na caixa **"Versões antigas"**, a última coisa da lista de jogos (antes de "Todos os jogos neste aparelho"). Hoje são três: Purpurina (anos 80), Vruuum! (o que não é 3D) e Meu Pequeno Amiguinho (o de antes do 3D) | dono, 02/Jan/2027 |
| RN-2 | A caixa abre fechada, diz quantos jogos tem, e um toque abre e fecha. Aberta, mostra os mesmos cartões de sempre | proposta |
| RN-3 | Nada muda no jogo arquivado: endereço, ícone instalado, "Guardar todos", interruptor do RootifyONE, novidades da semana, abrir na TV | proposta |
| RN-4 | Cada jogo tem **um tipo** (`kind` no `catalogo.js`), entre seis: Moda e beleza, Cuidar, Criar, Corrida e ação, Pensar, Mexer o corpo. Jogo sem tipo válido não passa no teste. Nenhum tipo tem menos de 2 jogos na lista principal | dono ("pense em alguma coisa que faça sentido"); nomes: proposta |
| RN-5 | Acima dos filtros há uma fileira com os seis tipos (desenho e nome, nos 3 idiomas). Um toque mostra só os jogos daquele tipo; outro toque no mesmo tipo volta a mostrar todos. Só um tipo aceso por vez | proposta |
| RN-6 | O tipo junta com os filtros que já existem (sem internet, em dois, com o corpo, na TV, inclinar): o jogo aparece se passa nos dois. "Todos" fica aceso só sem tipo e sem filtro, e um toque nele apaga os dois | proposta |
| RN-7 | Tipo e filtros valem também para os jogos do arquivo: a caixa conta só os que passam e some quando nenhum passa (ou quando todos estão desligados no RootifyONE). A frase "Nenhum jogo tem tudo isso junto" só aparece quando não sobra jogo nem na lista nem no arquivo | proposta |
| RN-8 | Na TV e no teclado, as setas alcançam os tipos, os jogos à vista, o botão do arquivo (e, com ele aberto, os jogos dele), o Clipe e o aviso de versão nova; nunca param num botão escondido. Cada seta vai para o seu lado, como na tela (`tv-tela-grande.md`, RN-3): cima, a partir do primeiro jogo, leva aos filtros (só na TV) e aos tipos; baixo desce até o arquivo. Ao abrir a estante a escolha começa no primeiro jogo. OK num tipo ou no arquivo faz o mesmo que o toque, e a escolha fica nele | dono, na TV, 01/Jan/2027; troca a ordem "jogos, arquivo, tipos, Clipe" da estante 260 |
| RN-9 | No celular a fileira dos tipos cabe numa linha que rola de lado, não alarga a página e não fica presa ao rolar (só os filtros ficam). O primeiro cartão desce no máximo 64 pontos | medir |
| RN-10 | Os desenhos dos tipos são emojis de 2010 (aparecem na TV de 2021) | `docs/specs/estante-tv-antiga.md` |
| RN-11 | Na TV, um aperto do OK vale uma vez, por mais que a tecla fique apertada: o tipo não acende e apaga no mesmo aperto, nem a caixa abre e fecha. Controle que só avisa quando a tecla sobe continua valendo |
| RN-12 | Na TV, todo botão escolhido com as setas fica à vista de verdade (nada por cima dele: nem o botão "Deixar o Bolinho na TV", nem a rádio), em TV de 1280 × 720 para cima, com lista curta ou comprida. A marca do tipo escolhido aparece inteira, nos quatro lados |

Os tipos e os jogos (lista principal; entre parênteses, os do arquivo):

| Tipo (`kind`) | PT · EN · ES | Jogos |
|---|---|---|
| `fashion` 💄 | Moda e beleza · Fashion & beauty · Moda y belleza | Peluqueria, Purpurina Nova Era (Purpurina anos 80) |
| `care` 💗 | Cuidar · Caring · Cuidar | Meu Pequeno Amiguinho 3D, Nana Neném, Mão na Massa (Meu Pequeno Amiguinho) |
| `create` 🎨 | Criar · Create · Crear | Rabiscolândia, Gera Sonhos |
| `action` 🏁 | Corrida e ação · Racing & action · Carreras y acción | Vruuum! 2.0, GLUB GLUB, H-rraaa, FRUTA PODRE, TIJOLAÇO (Vruuum!) |
| `think` 💡 | Pensar · Thinking · Pensar | Campo Minado, Enigmatic, Labirinto, AQUA, Batalha Naval, Quem é?, Jogoteca |
| `body` 🏃 | Mexer o corpo · Move your body · Mover el cuerpo | Slide, Bagunçolândia, Dança na Sala |

## 2. Critérios de aceite (`teste/shelf-kinds.test.js`)

| # | Dado / Quando / Então | Não pode |
|---|---|---|
| CA-1 (RN-1, RN-4) | Dado o catálogo, então todo jogo tem um tipo dos seis, os arquivados são exatamente os três, e cada tipo tem 2 ou mais jogos fora do arquivo. Sem navegador | jogo sem tipo; tipo com um jogo só |
| CA-2 (RN-1, RN-2) | Dada a estante, então os três arquivados não estão à vista, a caixa "Versões antigas" vem depois do último jogo e antes de "Todos os jogos", fechada, com o número 3; quando toco, os três cartões aparecem com o Jogar certo; quando toco de novo, somem. Nos 3 idiomas, celular e tela larga | cartão arquivado no meio da lista; caixa aberta de começo |
| CA-3 (RN-3) | Dado um jogo arquivado, então ele continua em "Guardar todos" e o endereço do Jogar é o de antes | jogo que sai do "Guardar todos" |
| CA-4 (RN-5, RN-6) | Quando toco num tipo, então só os jogos dele ficam à vista e "Todos" apaga; outro tipo troca; o mesmo tipo de novo volta tudo; tipo + filtro "em dois" mostra só quem é dos dois; "Todos" apaga tipo e filtro | dois tipos acesos; "Todos" aceso com tipo aceso |
| CA-5 (RN-7) | Dado o tipo Pensar (nenhum arquivado), então a caixa some; dado Corrida e ação, então ela diz 1; dados todos os arquivados desligados, então ela some; dado um tipo e filtros sem nenhum jogo, então a frase de vazio aparece | caixa vazia à vista; frase de vazio com jogo no arquivo |
| CA-6 (RN-8) | Dada a TV, então a escolha começa no primeiro jogo; cima leva aos filtros e depois aos tipos; direita anda pelos seis tipos em ordem; OK acende o tipo e baixo leva a um jogo dele; direita, a partir do primeiro jogo, passa por todos os jogos na ordem da tela; baixo chega ao botão do arquivo; OK nele abre, e a seta seguinte entra num jogo do arquivo, que abre na TV com o endereço de TV; o Clipe continua alcançável | foco em cartão escondido; arquivo inalcançável |
| CA-7 (RN-9) | Dado o celular de 320 e de 384 pontos, então a página não rola de lado, os seis tipos existem, o primeiro cartão começa no máximo 64 pontos abaixo de onde começava (312 em 384 × 730) e, rolando, os filtros ficam presos e os tipos não | página mais larga que a tela |
| CA-8 (RN-10) | Dado o catálogo, então o desenho de cada tipo é um emoji de até 2010. Sem navegador | emoji que vira quadradinho na TV de 2021 |
| CA-9 (RN-11) | Dada a TV e a escolha num tipo, quando o OK fica apertado 120, 500 ou 900 ms, então o tipo fica aceso; o aperto seguinte apaga. Igual na caixa do arquivo. E uma tecla que só sobe (sem descer) vale um aperto | `teste/shelf-kinds.test.js` |
| CA-10 (RN-12) | Dada a TV de 1366 × 768, 1280 × 720 e 1920 × 1080, quando se anda com as setas com um tipo de lista curta aceso, com o arquivo aberto e com a lista inteira, então em cada parada o que está por cima, no meio, no alto e embaixo do botão escolhido, é o próprio botão | `teste/shelf-kinds.test.js` |
| CA-11 (RN-12) | Dado cada tipo escolhido com as setas, então a marca dele cabe dentro da fileira nos quatro lados | `teste/shelf-kinds.test.js` |

Os vigias que já existiam (`estante-filtros`, `estante-cartoes`, `real-tv`, `shelf-old-tv`, `shelf-keys`, `instalar`, `jogar-a-vista`, `novidades`) continuam valendo. Dois deles olham todos os cartões e passaram a abrir a caixa antes de medir, sem mudar o que cobram: `estante-cartoes` (tamanho e botões de cada cartão) e `idioma` (descrição de cada jogo no idioma escolhido). O `shelf-old-tv` (CA-5) conta os jogos à vista em vez de todos os cartões.

## 3. Desempenho
Os cartões são montados uma vez, como hoje; tipo e filtro só ligam e desligam uma classe em 23 cartões. Nada de rede, nada guardado no aparelho.

## 4. Fora desta versão
- Lembrar o arquivo aberto ou o tipo escolhido entre uma visita e outra.
- Esconder ou terminar os jogos "Em breve" (PENDENCIAS #168).
- Ordenar os jogos dentro de cada tipo.

## 5. Histórico
| Data | Versão | O quê | Quem |
|---|---|---|---|
| 02/Jan/2027 | — | Ficha escrita a partir do pedido do dono | conversa "(KIDS) Opus - Bolinho de Chuva" |
| 02/Jan/2027 | estante 259 | Construído. A bateria da estante mostrou que, com os tipos antes dos jogos na ordem das setas, o Clipe e o aviso de versão ficavam 6 setas mais longe: a ordem virou jogos, arquivo, tipos, Clipe, aviso (RN-8 e CA-6 reescritos antes do código). Três vigias antigos ajustados sem afrouxar (`estante-cartoes`, `idioma`, `shelf-old-tv`). Conferido num Chromium 79, da idade da TV de 2021 | conversa "(KIDS) Opus - Bolinho de Chuva" |
| 02/Jan/2027 | estante 259 | Uma revisão independente: "pode publicar", 5 achados reproduzidos (2 médios, 3 baixos), 16 erros plantados (13 pegos por este vigia, 2 por vigias antigos, 1 por nenhum). Consertados aqui, teste vermelho antes: o OK segurado acendia e apagava o tipo no mesmo aperto (RN-11, CA-9); em TV de 1366 × 768 e 1280 × 720 um tipo ou o botão do arquivo ficava debaixo do botão do alto ou da rádio (RN-12, CA-10); a marca do tipo escolhido saía cortada (CA-11); três conferências que não conseguiam falhar (nomes dos seis tipos nos três idiomas, filtros dentro do arquivo, endereço de TV dos jogos antigos). Ficou, anotado na PENDENCIAS #172: em celular baixinho (até 667 de altura) a aba "Tela inteira" cobre parte do primeiro tipo e o primeiro toque vai para ela; em janela estreita de computador a rodinha do mouse não rola a fileira. As estantes 258 e 259 foram para o Labirinto e para o cartão do Slide nas mesmas horas: esta é a 260 | conversa "(KIDS) Opus - Bolinho de Chuva" |
| 02/Jan/2027 | estante 261 | Juntado com a estante grande na TV (`tv-tela-grande.md`): RN-8 e CA-6 reescritos (cada seta para o seu lado); CA-9 a CA-11 cobram o mesmo, andando pelo caminho novo | conversa da estante na TV |
