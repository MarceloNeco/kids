# Mão na Massa (My Little Big Chef · Manos a la Masa) — juntar os ingredientes e cozinhar uma receita

Brincadeira da família **Bolinho de Chuva** (SolverONE). **Ideia da filha do dono.** A criança escolhe uma receita,
sai pela vila para juntar os ingredientes (pescando, colhendo, puxando da horta, pegando ovos, tirando leite, comprando
no mercadinho ou pedindo emprestado para a vizinha) e depois cozinha em casa, passo a passo, com os utensílios
certos. No fim aparece a **receita da família**, com estrelas. Sem login, e **sem internet** depois de aberto uma vez.

Endereço: https://solverone.com.br/kids/cozinha/

Versão atual: **0.22.0** (31/Dez/2026) — **bonecos modelados em 3D, como em filme de animação** (dono: "Seus bonecos redondos irreais e ridículos nao tem nada a ver com as referências que passei"; "Sim aprovado"; ficha `docs/specs/mao-na-massa-bonecos-modelados.md`, M1 a M9, CA-1 a CA-17; teste `teste/people-model.test.js`). **Para quem mexer depois:** cada pessoa é um par de arquivos em `people/` (`<nome>.glb` = forma e esqueleto, `<nome>.webp` = pintura; a página não deixa abrir imagem de dentro do modelo, por isso a pintura é à parte). `people3d.js` lê os 13 de uma vez ao abrir a página e monta cada pessoa com **as mesmas alças de antes** (`userData.legs`, `arms`, `head`, `body`, `shadow`): as cenas não mudaram de comando, e o esqueleto segue as alças antes de cada desenho. Modelo que não chega = aquela pessoa vem em código (`characters3d.js`, `family3d.js`), e o botão de entrar espera até 5 s mostrando três bolinhas. `?teste&semmodelos` abre só com os bonecos em código (bom para comparar). Os modelos têm pernas compridas: para sentar o corpo desce (`userData.drop`), os pés nunca abaixo do chão. Prêmios: chapéus de antes assentados no cozinheiro sem chapéu (`cook-bare`), cor do avental trocada na pintura (`people/*-apron.webp`). **Nos passos da receita** (`steps3d.js`) o cozinheiro modelado fica de pé **atrás** da bancada (`COUNTER_BACK`, `BEHIND`, `behind()`), nunca atravessando o tampo, e cresce em volta da altura da cabeça onde ela ficaria com menos de um quinto da cena (`HEAD_SHARE`; a caixa de uma cabeça com esqueleto é mais folgada que a cabeça: a medida de verdade é contada uma vez na imagem, com `seen`). **Na cidade** (`cidade3d.js`) o carro dele estaciona além da própria faixa, para o lado da guia (`PARKED`), e ao aparecer de uma vez numa porta os carros da rua recuam até `STOP` (`place`, `parking`). O rosto dos modelados é pintura: não pisca nem abre a boca (à mesa, a boca de quem come abre por cima). O jogo foi de 2,9 para 9,2 MB. Não foi provado em celular, tablet nem televisão de verdade; a memória do tablet Fire com as 13 pinturas é a maior dúvida.

Antes: **0.21.0** (30/Dez/2026) — **nada tapa nada na cidade de perto e dentro dos lugares** (dono: "uma coisa aparece em frente da outra (...) Tem que fazer o teste pra se nada sobrepõe nada"; ficha `docs/specs/mao-na-massa-cidade-lugares.md`; testes `teste/places-sight.test.js` e `teste/town-sight.test.js`). **Dentro dos lugares** (`places3d.js`): cada cena diz o canto do cozinheiro em `chef: [x, z]` e, se precisar, `size` (o tamanho dele ali; nunca menor que 1.05); em repouso ele cobre no máximo 10 % da área de toque de cada coisa, e depois de colher volta para esse canto (`c.home`, `h.back`). **Cena nova ou coisa nova para tocar: o canto do cozinheiro tem de passar em `places-sight`.** `Places3D.medir()` é a medida dos testes (o contorno de verdade do cozinheiro, com `seen` de `stage3d.js`). **Na cidade** (`cidade3d.js`): parado numa porta, na vista de perto, o cozinheiro aparece pelo menos 90 %: a câmera sobe até ele aparecer por cima de telhado e árvore (`heights`, uma grade com a altura do que não se mexe, feita uma vez por cidade; `S.lift`), o carro dele estaciona atrás e o nome do lugar sai de cima da cabeça; `Cidade3D.aVista()` é a medida dos testes. Os carros da rua param antes do carro estacionado do cozinheiro (`STOP`) e só encostam onde a guia está livre. O medidor `seen` não recebe a névoa da cidade (dizia mais de 100 %). **Casa, árvore ou enfeite novo na cidade entra sozinho na grade de alturas; rode `town-sight` depois.**

Antes: **0.20.0** (30/Dez/2026) — **os comandos sempre na tela, em qualquer tamanho, e bonecos mais bonitos** (dono: "para não sumir os comandos da tela, uma coisa não tampar a outra"; "os bonecos estão extremamente rudimentares"; fichas `docs/specs/mao-na-massa-telas.md` e `docs/specs/mao-na-massa-bonecos.md`). **Telas, para quem mexer depois:** `teste/layout.js` tem o medidor (`meter`: roda dentro da página e acusa botão fora da tela, debaixo de outra coisa, pequeno, solto sobre página que rola; texto miúdo, cortado ou em cima de outro; página que rola de lado) e a caminhada (`walk`: joga uma receita da entrada à mesa e mede cada tela; `LAYOUT_SHOTS=<pasta>` guarda as fotos); os testes são `teste/layout-phone|tablet|wide|more.test.js` (11 tamanhos, três idiomas, desenho simples). **Regra das páginas que rolam:** o que fica parado na tela mora numa faixa inteira, de lado a lado, com a tinta da página (`--fundo`): `.tira-topo` e `.tira-base` (peças vazias no `index.html`), `.barra-base` (a faixa com o "Vamos buscar") e, no cardápio de tablet e computador, o próprio `.menu-jogar`; o cabeçalho do álbum e da ficha gruda no alto. **Uma página nova que role precisa das suas faixas, senão o teste acusa "loose".** Acima de 1280 × 720 a base das letras cresce com a tela (`html { font-size: clamp(...) }`): medida nova em `rem`, nunca em `px`, para crescer junto na televisão (as consultas `@media` em `rem` continuam valendo 16). O nome do jogo, deitado, cabe numa linha pelo número `--logo-em` de cada idioma. Lavar as mãos em 3D (`#cozinha.lavando`) e o fim da receita com a mesa em 3D (`#pronto.com-mesa`, caixa `.pronto-lado`) têm a altura da tela e não rolam a página. Nos lugares em 3D, a área de toque de uma coisa à vista fica inteira dentro da cena (`place` em `places3d.js`). **Bonecos:** `characters3d.js` (corpo, rosto, roupas; `skull(head, opts)` põe a cabeça e o rosto, `face` guarda em `head.userData.face` os olhos, as pálpebras e a boca aberta de alegria) e `family3d.js`; as pálpebras piscam sozinhas, menos com `html.parado`; a boca aberta se desliga quando outro arquivo prende algo na cabeça; cada pessoa tem no máximo 12 mil triângulos (o cozinheiro está no teto) e 7 desenhos parada. **Uma tela que não é a da vez nunca fica na página** (`.tela:not(.ativa) { display: none !important }`): a cozinha ficava debaixo da vila quando se saía pela seta. **Um comentário no meio de uma função de uma linha só corta o resto da linha** (derrubou os lugares em 3D durante esta entrega): comentário vai na linha de cima. No rio, a pescaria mede a água de novo quando a cena muda de tamanho (`ResizeObserver` em `lugares.js`). Para a foto da família ninguém pisca (`posing` de `characters3d.js`). O que a revisão achou e foi consertado tem teste em `teste/layout-edges.test.js`; o que ficou está em `PENDENCIAS.md` 48. Antes, **0.19.0** (30/Dez/2026) — **nada tapa nada** (dono: "uma coisa aparece em frente da outra"; ficha `docs/specs/mao-na-massa-nada-tapa-nada.md`, primeira fatia: passos da receita e mesa da família). **Como funciona, para quem mexer depois:** `seen(objeto, fora)` em `stage3d.js` é o medidor dos testes: desenha o objeto sozinho, depois com todo o resto preto na frente, e conta os pontos (devolve `part`, `box` e `cut`); vidro conta como "na frente"; o que tem `userData.fleeting` (farinha que cai) e os sprites não contam. Nos passos (`steps3d.js`), `blockers()` junta as caixas de tudo o que está na bancada e dos lugares para onde as coisas do passo vão (a jarra que despeja, a tampa que sobe, a faca, a porta da geladeira), e `reframe()` procura o lugar do cozinheiro (`stand`): atrás da bancada, com a câmera mais alta se bastar, ou ao lado das coisas; o chapéu fica abaixo da faixa da instrução (`ocupado().cima` em `passos.js`). **Um passo novo com algo que se mexe para cima ou para o lado precisa da sua linha em `blockers()`**, senão o teste com animações ligadas pega. A mãozinha de dica desvia da cabeça (`foraDoRosto` em `passos.js`, `Steps3D.cabeca`). Na mesa (`dinner3d.js`), o nome fica em cima da cabeça (`nameAt`, `crown` medido na própria cabeça; `acima` no `aoPosicionar` do `app.js`); só a fileira mais perto da câmera, na mesa comprida, tem o nome na mesa. O copo de quem olha para a câmera fica ao lado (`ASIDE`). O que da página flutua sobre a cena entra por `ocupado()` de `passos.js`: `cima` (faixa da instrução), `esq` (aba "Tela inteira"), `sobre` (relógio de esperar); **uma peça nova da página que flutue sobre a cena entra em `sobre`**. Em celular em pé, mais de 6 cartões de ingrediente vão quatro por fileira (`.chips.muitas` em `estilo.css`). **Ao sair de um passo, o relógio da mãozinha não é armado de novo** (`saiu` em `passos.js`): a mãozinha do passo velho aparecia no passo seguinte. Na mesa, cada pessoa tem duas áreas de toque no mesmo botão: o rosto e o prato (`.toque-prato`, `--tx`, `--ty`); o balão 🙋 fica abaixo do nome (`--px`, `--py`). Testes: `teste/sight-tablet.test.js`, `sight-phone.test.js`, `sight-table.test.js` (ajuda em `teste/sight.js`; **eles deixam a aba "Tela inteira" na página, pequena e sem receber toque, e falham se um passo não abrir em 3D**). Fora desta fatia, ainda por fazer: cidade, dentro dos lugares, botão "Cozinhar" do cardápio no tablet em pé (`PENDENCIAS.md` 42), e o que a revisão deixou (`PENDENCIAS.md` 44). Antes, **0.18.0** (24/Dez/2026) — **pedidos da família, prêmios, álbum e cidade viva** (ficha `docs/specs/mao-na-massa-premios.md`); antes, **tocar na própria cozinha, resposta ao toque e ajuda na hora certa** (ficha `docs/specs/mao-na-massa-toque.md`); antes, **continuar de onde parou, mapa enquadrado e cozinha 3D grande** (ficha `docs/specs/mao-na-massa-conforto.md`); antes, **a família comendo em 3D** (ficha `docs/specs/mao-na-massa-mesa-3d.md`); passos da receita em 3D desde a 0.14.0 (ficha `docs/specs/mao-na-massa-passos-3d.md`); mapa e lugares em 3D desde a 0.13.0 (ficha `docs/specs/mao-na-massa-3d.md`). Mapa dos arquivos:

| Arquivo | O que mora nele |
|---|---|
| `lugares.js` | a **regra** de cada lugar (horta, pomar, galinheiro, fazenda, rio, lojas, vizinha), em botões comuns; é a única fonte da regra |
| `places3d.js` | a **aparência** em 3D desses lugares: põe cada botão, transparente, em cima do objeto e lê o estado dele |
| `stage3d.js` | o **palco único** (uma tela WebGL para o jogo todo), as peças de montar, a luz e o `bake` (junta o que não se mexe) |
| `characters3d.js` · `nature3d.js` | personagens (monta cada pessoa: modelada se o modelo chegou, em código se não) e bichos · árvores, flores, cerca |
| `people3d.js` · `people/` | os **bonecos modelados**: lê os 13 modelos (`.glb` + pintura `.webp`), monta a pessoa com as alças de sempre e faz o esqueleto segui-las; mapas de avental `*-apron.webp`. Leitor de modelos vindo do `motor-pixel` |
| `passos.js` | a **regra** de cada passo da receita (quantos cortes, quanto segurar, quando acaba), em botões comuns; avisa o 3D por `T` |
| `steps3d.js` · `vessels3d.js` · `food3d.js` | a aparência dos passos em 3D · recipientes e líquido (sempre na horizontal, mesmo tombando) · alimentos em fatias, pedaços e pratos prontos. Nos testes só com `?teste&passo3d` |
| `save.js` | guarda e retoma a partida (sem tela; testado em `teste/save.test.js`) |
| `rewards.js` | Regras dos pedidos da família e dos prêmios (sem tela): total de estrelas, o que abre, o próximo pedido |
| `album.js` | Álbum de receitas: uma foto pequena por receita, guardada só no aparelho (IndexedDB) |
| `wardrobe3d.js` | Prévia em 3D dos prêmios: cozinheiro, carro e casa |
| `family3d.js` · `dinner3d.js` | as pessoas da família · a mesa do fim (quem come, quem pede mais, a foto); os nomes e toques são botões do `app.js`. Nos testes só com `?teste&passo3d` |
| `cidade3d.js` · `cozinha3d.js` · `lavar3d.js` | a cidade · a cozinha · lavar as mãos, todos no mesmo palco |
| `app.js` | telas, mapa, missão, cesta e passos da receita |

Nos testes (`?teste`) os lugares ficam desenhados; `&lugar3d`, `&vila3d`, `&lavar3d` e `&cozinha3d` ligam o 3D. Antes — **0.12.5** (20/Nov/2026) — **jogar sempre à vista** (dono: "o jogar tem que estar sempre lá, com alguma opção padrão, visível"; "celular está muito ruim" de tanto rolar): no menu, o **▶ Cozinhar** (`#btCozinhar`) abre a receita da última vez (`pref.rec`; sem ela, a primeira), e o cartão dela ganha ▶ e fundo verde (`.rec.escolhida`); tocar num cartão continua abrindo a receita direto. No celular, em pé e deitado, o menu cabe na tela sem rolar a página: níveis numa fileira curtinha (a explicação do escolhido em `#nivelTexto`), receitas numa fileira dupla (deitado, uma) que corre para o lado, ❓ abre por cima. Tablet e computador continuam com a grade; o ▶ Cozinhar fica preso embaixo se a página rolar. Na ficha, o 🧺 Vamos buscar! também fica preso embaixo. Não usamos a roda (`../carrossel.js`): com 15 receitas ela fica apertada e a receita da vez mudaria sozinha a cada 3 s. Antes — Versão **0.12.0** (14/Nov/2026) — **cidade em 3D de verdade** (`cidade3d.js`, three.js em `libs/`, módulo ES): 10
lugares montados em código com luz e sombra, ruas com carros, fumaça, cata-vento, galinhas; girar com o dedo ou ⟲ ⟳, zoom
com dois dedos; o cozinheirinho anda pela rua até a porta (`Cidade3D.andar`); os nomes são os botões `data-lugar` postos em
cima de cada prédio. Sem WebGL (ou com `?vila2d`, e nos testes sem `&vila3d`) fica a vila desenhada de antes. **Janela do
ingrediente** (`mostrarIngrediente`, `#dialogo`) ao tocar na cesta, na ficha ou no "daqui ainda falta"; `user-select: none`
(acabou o "Toque para pesquisar" do Google). **🎬** (`pref.movimento`, `html.parado`; pergunta uma vez se o aparelho pede
menos movimento). **Ícones 3D** do Higgsfield (`render/*.webp`, `ART.render`). Antes — Versão atual: **0.11.1** (14/Nov/2026) — **três idiomas**: português, inglês (EUA) e espanhol (da Espanha), escolhidos só
na estante (`../idioma.js`, `BolinhoIdioma.atual()`); o jogo não tem mais botão de idioma nem guarda o idioma nas
preferências. Textos com `t(pt, en, es)`, `data-t="pt|en|es"`, `data-rotulo` (aria-label) e listas `[pt, en, es]` em
`dados.js`; `logica.textoPasso(..., 'pt'|'en'|'es')`. Nome em espanhol: **Manos a la Masa**. A Dona Cida fala com a
voz gravada só em português; em inglês e espanhol usa a voz de mulher do aparelho daquela língua (en-US, es-ES
primeiro) e o 👵🔁 gira só entre as vozes dessa língua (sem voz da língua, só `u.lang`). Na 0.11.0 — **parte 3**: o **mercadinho por dentro** com setores (`SETORES`: hortifrúti,
geladeira, açougue, padaria, mercearia; o que tem algo da lista brilha; deitado, cada produto só com foto e preço); a
**cozinha "casinha cortada"** (`vila.cozinhaDiorama`) aparece no palco enquanto a criança escolhe o utensílio, e ao
acertar o cozinheirinho anda até a estação (`estacaoDe`: pia, fogão, geladeira, bancada, mesa; `chefAte`); utensílios
pendurados numa barra. Na 0.10.0 — **padaria, feira e jaboticabeira**: a vila tem 10 lugares (5 colunas deitado e
no tablet); **Padaria do Seu Joaquim** (pão, leite, queijo, manteiga: `padaria: true` no ingrediente) e **Feira da Dona
Rosa** (frutas e legumes) funcionam como o mercadinho (`MINI.mercado(area, loja)`, `logica.vende`, `LOJAS`); as moedas
contam o que só se compra (`soCompra`); **jaboticabeira** no pomar (forma `tronco`, a fruta grudada no tronco) e a
receita **Suco de jabuticaba**. Na 0.9.0 — **lugares por dentro**: fazendinha com a Mimosa desenhada (`vila.vacaGrande`) e a
criança no banquinho tirando leite no balde (`vila.ordenha`; `.jarra.balde`, as mãos mexem com `.ordenhando`); frutas "de
massinha" no pomar (`desenhos.fruto`); o **ajudante** (o cozinheirinho) entra na horta, no pomar e no galinheiro e anda até
onde a criança toca (`app.ajudante`, só enfeite, não atrasa a brincadeira); horta com cerquinha e galinheiro com telhado e
janelinha. Na 0.8.0 — **família à mesa**: na ficha, "Quem vai comer?" com 8 pessoas (`dados.FAMILIA`:
eu, mamãe, papai, vovó, vovô, irmão, irmã, bebê; "eu" sempre); a receita serve 2 e cada 2 pessoas a mais multiplicam as
quantidades e as moedas (`logica.fatorDe`, `ingredientesDoNivel(rec, nível, fator)`); o nível limita (Fácil 2, Médio 4,
Difícil 6; a pessoa nova entra no lugar da mais antiga); a escolha fica guardada (`pref.familia`); no fim cada pessoa
aparece à mesa com o prato de verdade, mastigando e levando o garfo à boca (`cenas.familia`). Na 0.7.0 — **vila 3D em que se anda** (`vila.js`): cada lugar é um bloquinho isométrico
com a sua construção e animações (cata-vento, peixe pulando, fumaça, galinha bicando, rabo da vaca), ruas entre os
blocos com carrinho e nuvens; o **cozinheirinho** começa na porta de casa e anda pelas ruas até o lugar tocado (com
movimento reduzido, entra direto). **Faixa da missão** (`#missao`) com o que buscar agora e onde, e uma seta em cima do
lugar (Fácil e Médio; no Difícil só "Falta: ..."). **Missão fluida**: pegou tudo de um lugar, ele volta e segue sozinho
para o próximo (natureza primeiro, depois mercadinho e vizinha) e, com a cesta cheia, vai para casa cozinhar (Fácil e
Médio; no Difícil só volta à vila). Nos testes, o seguir sozinho só liga com `?teste&seguir`. Na 0.6.1 — a **Dona Cida fala com voz de mulher gravada** (`voz/cida-*.mp3`, voz livre "Dora" do Kokoro, Apache 2.0), igual em todo aparelho e sem internet; o 👵🔁 alterna entre a gravada e as vozes do aparelho. Na 0.6.0 — **comida de verdade**: cada receita e cada ingrediente aparece com uma **foto
de verdade** (fotos livres da Wikimedia Commons, em `fotos/`, guardadas para sem internet; créditos em `CREDITOS.md`):
o pão de queijo é um pão de queijo e o queijo é um queijo. O menininho do final come a foto do prato, e a foto guardada
também. Receitas novas: **gelatina com frutas** (a filha do dono adora) e **churrasquinho no espeto** (na grelha do
fogão, com um adulto). Mais movimento: telas que entram deslizando, cartões e ingredientes que aparecem um depois do
outro com pulinho, prato que gira na ficha, comidas da capa pulando em onda e o botão de começar com um anel de luz.
As frutas no pé e os legumes na terra continuam desenhados (`icone(id, true)`). Esta é a **parte 1 de 3** do pedido do
dono de 14/Nov/2026 (pendências 24 a 27). Na 0.5.0 — **tudo animado e mais de verdade**: despejar inclina PARA o recipiente
e o jorro (leite, massa, suco, ovo) cai dentro enquanto ele enche; ingredientes caem na tigela (pedacinhos, nuvem de
farinha, pacote que derrama, ovo que quebra); lavar as mãos com torneira, água, espuma e duas mãos esfregando; no fim
um **menininho come o prato** (garfo e faquinha, mastiga, lambe os lábios, "Hmm!") e o botão **📷 Guardar a foto**
faz um PNG do prato; colheita, horta, leite, mexer, bater, fogo, forno e geladeira com animação; a bolinha 🎵 da
música nunca cobre nada; o celular deitado cabe em todas as telas; a **voz da Dona Cida** escolhe voz de mulher (e
o 👵🔁 troca). Na 0.4.0: nome novo, **Mão na Massa** (em inglês, **My Little Big Chef**; a pasta, o
endereço e o progresso guardado continuam `cozinha`), e por enquanto só em português (o inglês volta com o interruptor
`ingles` do RootifyONE). Na 0.3.0: cada fruta e cada legume na sua planta de verdade (o jogo também ensina de
onde vem cada coisa), pescaria com hora certa e músicas só com instrumentos de verdade. Continua sendo uma
**primeira proposta**: o dono quer entrevistar a filha para ajustar as receitas, os lugares e os passos (pendência 2).

## Como brincar

1. **Escolha o nível e a receita.** A ficha mostra os ingredientes, quanto precisa de cada um (ex.: 3 ovos,
   2 xícaras de farinha) e os lugares onde achar cada um.
2. **Vila** (🧺 a cesta embaixo mostra o que já tem e o que falta; no Fácil e no Médio os lugares úteis brilham ✨):
   - 🎣 **Rio** — 3 peixinhos nadam, cada um na sua velocidade (e mudam de velocidade de vez em quando); a vara, a
     linha, a boia e o anzol ficam desenhados, com o anzol parado dentro do círculo. O círculo diminui com o nível
     (Fácil bem largo e peixes devagar; Médio no meio; Difícil estreito e peixes rápidos, precisa acertar a hora).
     Puxou cedo ou tarde com um peixe perto: ele se assusta, foge rápido com um respinguinho e aparece **"Quase!"**
     (cedo: "espere o peixe entrar no círculo"; tarde: "o peixe já tinha passado"); a cesta não muda.
     Toque em *Puxar* (ou na água) quando um peixe passar dentro do círculo (no Fácil e no Médio o círculo
     fica amarelo e a boia belisca quando tem peixe perto): ele fica **preso no anzol**, a linha recolhe e ele sobe se
     mexendo, sai da água com um respingo, a vara balança até o balde e ele cai lá dentro (som feliz, e vai para a
     cesta). Os outros peixes continuam nadando e um peixe novo chega nadando pelo lado. Com *movimento reduzido* no
     aparelho, o peixe sobe reto, sem se mexer e sem respingo. Se a criança sair no meio, o peixe já fisgado vai para a cesta.
   - Tudo o que a criança pega **voa para a cesta num arco** e chega com um "pop" e faíscas no item da cesta.
   - 🌳 **Pomar** — cada fruta **só na sua planta de verdade**, com o nome da planta embaixo (PT e EN): maçã na
     macieira, laranja na laranjeira (com flor branca), limão no limoeiro, banana em pencas no cacho da **bananeira**
     (folhas largas e compridas, folha seca no tronco e o coração roxo na ponta do cacho), uva em cachos na **parreira**
     (armação de madeira) e morango na plantinha baixinha do chão, no canteiro com palha. Aparecem só as plantas do
     que a receita pede (e mais uma, se for uma só). Toque nas frutas maduras e coloridas (ela balança, solta do galho
     com um pulinho e voa para a cesta); as verdinhas balançam e pedem para esperar (vão amadurecendo).
   - 🌱 **Horta** — corte da terra: **cenoura e batata crescem embaixo da terra** (dá para vê-las de leve através da
     terra; em cima só as folhas) e saem tocando 3 vezes ou puxando o dedo para cima; **tomate** no tomateiro amarrado
     numa estaca (um toque colhe o tomate vermelho; os verdes continuam crescendo), **alface** (bola de folhas em cima
     da terra) e **cheiro-verde** (cebolinha e salsinha) saem com um toque. Cada pé tem o nome embaixo. Nasce de novo.
     A cada puxão pulam pedacinhos de terra.
   - 💡 **O jogo também ensina**: ao pegar qualquer coisa aparece de onde ela vem ("A banana nasce em cachos na
     bananeira!", "A cenoura cresce embaixo da terra…", "A farinha é feita de trigo moído no moinho!"); no Fácil a voz
     lê na primeira vez. O que é feito pelas pessoas (farinha, açúcar, sal, óleo, manteiga, chocolate, queijo, pão...)
     só existe no mercadinho (ou emprestado da vizinha), nunca numa planta.
   - 🐔 **Galinheiro** — toque na galinha para ela levantar; se tiver ovo, pegue. Ovo novo aparece depois de um tempo.
   - 🐄 **Fazendinha da Mimosa** — carinho na vaca e *segure* o botão para encher a xícara de leite (o leite cai em jorro
     enquanto segura).
   - 🏪 **Mercadinho do Seu Zé** — no Fácil é tudo de presente; no Médio e no Difícil a criança toca nas moedas
     (de 5, 2 e 1) para pôr no balcão, paga e vê o **troco**. Se as moedas não dão para algo que só o mercado vende,
     aparece *Ajudar o Seu Zé a arrumar* (+2 moedas) — ninguém fica preso.
   - 👵 **Dona Cida, a vizinha** (a vovozinha) — empresta ovo, leite, farinha, açúcar, sal, manteiga e mel, com
     **favores contados**. O ingrediente só vai para a cesta depois de tocar em **💛 Obrigado**. Ela **fala em voz
     alta** (voz do próprio aparelho, funciona sem internet) quando a criança chega, quando empresta, quando pede o
     obrigado, quando se despede e quando acabam os favores, e o balão mostra o que ela disse. Voz de vovó
     (v0.5.0; no Samsung do dono ela falava com voz de homem): escolhe primeiro uma voz **feminina** do português do
     Brasil — **desde a v0.6.1 isso só vale quando a família escolhe uma voz do aparelho no 👵🔁; o padrão em português é a voz gravada** (nomes conhecidos como Luciana, Francisca, Maria, Vitória, Fernanda, Thalita, Leila, Raquel, Camila,
     "feminina", "female", Google português do Brasil; no Android os códigos `pt-br-x-afs` e `pt-br-x-pte`), depois
     uma desconhecida e por último as **masculinas** (Daniel, Antônio, Ricardo, Felipe, "masculina", "male",
     `pt-br-x-ptd`, `pt-br-x-ptz`). Voz feminina: um pouco mais devagar (0,9) e mais fininha (1,2); voz masculina ou
     desconhecida: 0,88 e bem mais fininha (1,45). **👵🔁 Trocar a voz da vovó** (no menu, ao lado do 🗣️, e na casa
     dela) passa para a próxima voz do aparelho, fala uma frase de exemplo e guarda a escolha
     (`bolinho:cozinha:voz-vovo`). A lista de vozes é lida de novo quando o aparelho avisa (`voiceschanged`) e 300 ms
     depois. Os códigos do Android vêm de listas da comunidade, não de um documento oficial (conferir no S24).
     Segue o botão 🗣️ (voz desligada = só o balão) e a língua do jogo; a música abaixa enquanto ela fala.
   - 🏠 **Casa** — com tudo na cesta, vai para a cozinha. Se falta algo, diz o quê.
3. **Cozinha**: a ficha da receita mostra os passos; os utensílios ficam numa **bandeja presa embaixo da tela**
   (no celular em pé, 2 fileiras que arrastam para o lado se tiver mais), com o canto da direita livre para a bolinha 🎵; para cada passo, escolha o **utensílio** certo e faça o
   movimento: lavar e mexer fazendo **círculos com o dedo** (ou o botão), **deslizar o dedo** para cortar com a faca
   sem ponta, tocar nos ingredientes para pôr na tigela, **segurar** para bater no liquidificador/batedeira/espremedor,
   girar o botão do fogão, esperar dourar e virar, forno/geladeira/relógio com contagem, tocar na massa para modelar e
   servir. Faca, fogão, forno, liquidificador e batedeira mostram a dica: **na cozinha de verdade, só com um adulto**.
   Animações (cenas.js, só transform/atributos e requestAnimationFrame; com *reduzir movimento* fica tudo parado):
   - **despejar**: o utensílio levanta, inclina no sentido do recipiente (o bico fica em cima dele), o jorro cai com a
     cor do que tem dentro (massa grossa, suco fino), espirra na superfície e o recipiente de vidro enche;
   - **pôr**: o ingrediente voa até em cima do recipiente — pedacinhos caem, pó (farinha, açúcar, sal, fermento,
     polvilho) cai como chuvinha e faz nuvem, pacote de líquido (leite, óleo, mel, leite condensado) inclina para o
     recipiente e derrama, o ovo quebra e a gema cai, o granulado cai colorido — e o recipiente fica mais cheio, com a
     cor da mistura (o jogo lembra o que já está em cada utensílio);
   - **lavar as mãos**: torneira aberta, água correndo, as duas mãos esfregam junto com o círculo do dedo, a espuma
     aparece aos poucos e no fim a água leva a espuma, brilha e aparece "Mãos limpinhas! ✨" (lavar frutas e legumes:
     eles balançam embaixo da água);
   - mexer (colher em roda dentro do recipiente e redemoinho), bater (máquina treme e gira por dentro; o espremedor
     pinga), cortar (pedacinhos pulam e caem na tábua), fogão (chama tremulando, vapor e óleo chiando), forno (janela
     acesa brilhando e calor), geladeira (porta abre com fumacinha gelada), relógio (tique-taque), servir (vapor e brilho).
4. **Pronto!** Um **menininho** com chapéu de cozinheiro come o prato: pega um pedacinho com o garfo (a faquinha
   corta), leva à boca, mastiga de olhos felizes, lambe os lábios e diz "Hmm!", com vapor e brilhos no prato.
   **📷 Guardar a foto** desenha num canvas (1080 × 1350) o menininho com o prato, o nome da receita, as estrelas, a
   data e o nível, e guarda como PNG (`mao-na-massa-<receita>-<aaaa-mm-dd>.png`): no celular abre o *compartilhar*
   (galeria, WhatsApp); no computador baixa o arquivo. Sem internet também. Depois vem a festa, estrelas (3 sem erros; menos com muitos erros ou se ficou de noite no Difícil) e a
   **📜 Receita da família** com os ingredientes e o modo de fazer na ordem em que a criança fez.

## Níveis

| | 🌱 Fácil | 🌻 Médio | 🌳 Difícil |
|---|---|---|---|
| Ingredientes | poucos (até 3), juntados em no máximo 2 lugares | a receita inteira, com as quantidades | a receita inteira |
| Mercadinho | de graça | moedas com folga (+4) | moedas contadas (+1) |
| Favores da vizinha | 5 | 3 | 2 |
| Ajuda na cozinha | o utensílio certo sempre brilha e a voz lê o passo | metade dos passos brilha; os outros depois de 8 s ou de um erro | só brilha depois de 2 erros |
| Ordem | na ordem da ficha | na ordem da ficha | **fichas misturadas**: a criança escolhe o próximo passo, e só vale o que faz sentido (não dá para servir antes de assar) |
| Extra | — | 2 utensílios a mais na bancada | 4 a mais, passos a mais, um **imprevisto** (o cachorrinho Biscoito pega 1 ingrediente da cesta ao chegar em casa) e o **sol andando no céu** (7 min; passou, vira noite e a criança perde só 1 estrela) |

## Receitas (15)

Bolo de cenoura · Panqueca de banana · Salada de frutas · Vitamina de banana · Brigadeiro · Pizza caseira ·
Sanduíche natural · Peixe assado com legumes · Omelete · Suco de laranja · Pão de queijo · Cookies de chocolate ·
Gelatina com frutas · Churrasquinho no espeto · Suco de jabuticaba (v0.10.0) (v0.6.0; a carne vem do mercadinho, que é o açougue da vila por enquanto).
Toda receita começa lavando as mãos e termina servindo.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | As telas (entrada, menu, ficha, vila, lugar, cozinha, pronto). CSP sem script inline. |
| `dados.js` | **Receitas** (ingredientes, quantidades, passos), lugares, **plantas** (onde cada fruta e legume nasce de verdade), ingredientes (com a frase que ensina de onde vem), utensílios e níveis (incluindo o círculo e a velocidade dos peixes). Receita nova = uma entrada em `RECEITAS` (o comentário no topo explica os campos). |
| `logica.js` | Regras sem tela: cesta, moedas e troco, favores, passos de cada nível e a ordem, imprevisto, estrelas, texto de cada passo em PT/EN. |
| `cenas.js` | Cenas animadas em SVG/canvas, sem imagem: recipientes que enchem, a cena de despejar (inclina para o recipiente, jorro, nível), a pia com as mãos e a espuma, o menininho comendo (e a animação dele), a foto em PNG e as partículas (faíscas, terra, pó, pedacinhos). Não conhece as regras do jogo. |
| `fotos/` | **Fotos de verdade** (v0.6.0): `fotos/<id>.jpg`, uma por receita e por ingrediente (320 × 320, JPG), da Wikimedia Commons com licença livre. `ART.icone(id)` mostra a foto do ingrediente num círculo; `ART.icone(id, true)` mostra o desenho/emoji (frutas no pé, legumes na terra). Foto nova = arquivo aqui + linha no `CREDITOS.md` + `sw.js` (o teste confere). |
| `cidade3d.js`, `libs/` | A cidade em 3D (v0.12.0) com o three.js (MIT) guardado no jogo. `window.Cidade3D`: `montar`, `andar`, `porNaPorta`, `girar`, `pausar`, `estado`. |
| `lavar3d.js` | Lavar as mãos em 3D (v0.12.0, three.js): 8 etapas (subir no banquinho, abrir, molhar, sabonete, esfregar com círculos do dedo, enxaguar, fechar, secar). `window.Lavar3D.montar(palco, op)`. Nos testes só com `?teste&lavar3d`. |
| `cozinha3d.js` | A cozinha em 3D (v0.12.0, three.js): aparece na escolha do utensílio; `Cozinha3D.anexar(el, estacao)` (um só desenho vivo, o canvas muda de lugar) e `Cozinha3D.ir(estacao)` (pia, fogão, geladeira, bancada, mesa). Nos testes só com `?teste&cozinha3d`. |
| `render/` | Ícones em 3D (Higgsfield + Qwen-Image, Apache 2.0), WebP 256 px com transparência; `ART.render(id)`. |
| `vila.js` | A vila "3D" (v0.7.0): o bloquinho isométrico de cada lugar (`bloco(id)`), o cozinheirinho que anda (`boneco()`), o carrinho e a nuvem, tudo em SVG feito no código. Classes com `v-` para não confundir com as peças dos mini-jogos. |
| `desenhos.js` | Desenhos em SVG feitos em código (utensílios, ingredientes sem emoji, faca sem ponta, ícone do app, as plantas do pomar e da horta e o lugar das frutas em cada planta). |
| `app.js` | Telas, mini-jogos da vila, cozinha, receita pronta, progresso, voz, sons, música, service worker. `APP_VERSION`. |
| `estilo.css` | Visual (fonte Fredoka da Rabiscolândia). |
| `sw.js` | Modo sem internet (cache `cozinha-v<VERSAO>`). Arquivo novo entra em `ARQUIVOS`. |
| `manifest.webmanifest`, `icone-192.png`, `icone-512.png`, `icone.svg` | Instalar como app. Os PNG saem do `icone.svg` (o mesmo desenho de `desenhos.js`). |
| `versoes.json` | Novidades de cada versão (PT/EN). |
| `CREDITOS.md`, `PENDENCIAS.md` | Créditos e licenças; lista de pendências. |
| `teste/` | Testes (ver abaixo). `teste/navegador.js` são os ajudantes do navegador (não é teste). |

Peças comuns usadas com `../`: `recursos.js` (interruptor `cozinha` do RootifyONE, app `kids` (Bolinho de Chuva)),
`atualizar.js` (aviso de versão nova), `telacheia.js`, `trilha.js` (música no canto, com 13 músicas animadas com
instrumentos de verdade: 9 da pasta `../rabiscolandia/musicas/` e 4 de `../baguncolandia/musicas/`; nada de som de
videogame antigo nem música calma demais) e `instalar.js` (só com `?instalar=1`).

## O que fica guardado (só neste aparelho)

`localStorage`: `bolinho:cozinha:pref` (língua, voz, sons, nível), `bolinho:cozinha:voz-vovo` (o nome da voz
escolhida para a Dona Cida, em PT e EN) e `bolinho:cozinha:progresso` (estrelas de cada
receita em cada nível e quantas receitas já foram feitas). A trilha guarda `bolinho:cozinha:trilha-mudo`.
Nenhum dado pessoal, nenhum nome de criança.

## Testes

Da raiz do repositório kids: `node --test cozinha/teste/*.test.js` (Node + Playwright com o Chromium do ambiente;
leva cerca de 4 minutos).

- `dados.test.js` — cada fruta/legume na planta e no lugar certos (o mapa esperado está escrito no teste; nada de
  farinha em árvore), frase que ensina de onde vem em PT/EN, desenho de cada planta, círculo do peixe menor e peixes mais
  rápidos a cada nível; 10+ receitas, PT/EN, todo ingrediente se consegue em algum lugar em todo nível, Fácil em até 2
  lugares, moedas suficientes, passos válidos (lavar primeiro, servir por último, ordem certa, nada buscado à toa).
- `logica.test.js` — cesta, quantidades, moedas e troco, ajudar o Seu Zé, favores e obrigado, imprevisto, ordem dos
  passos, estrelas.
- `arquivos.test.js` — versão igual em `app.js`, `sw.js` e `versoes.json`; o `sw.js` guarda tudo; CSP; textos PT|EN;
  13 músicas que existem (Rabiscolândia e Bagunçolândia), com crédito e licença de origem, sem Spazzmatica nem som
  de videogame, nenhum mp3 copiado; pendência da entrevista; nenhum segredo.
- `pagina.test.js` — joga a vitamina de banana do Fácil inteira no **celular** e no **computador** e o bolo de cenoura
  do Fácil no **tablet** (juntando na vila de verdade), o mercadinho com troco e a vizinha no Médio, o imprevisto e as
  fichas no Difícil, e o inglês; a **pescaria** no celular (o peixe preso no anzol sobe quadro a quadro, os outros
  continuam no rio, a cesta passa a 1/1, chega peixe novo) e com movimento reduzido (sobe sem balançar); e a **voz da
  Dona Cida** (com uma voz de mentira no lugar da do navegador: fala ao chegar, ao emprestar, no tchau e sem favores,
  com velocidade 0,9, tom 1,2 e voz feminina em PT e em EN; com a voz desligada não fala) — sem erro no console.
- `pagina.test.js` (v0.3.0) — o **pomar** mostra cada fruta só na sua planta com o nome (a banana no cacho da
  bananeira, com o coração roxo) e a frase que ensina; a **horta** com cenoura que precisa ser puxada 3 vezes e tomate
  colhido com um toque; a **pescaria com hora certa** (`?teste&pescareal` usa o círculo de verdade e o teste para os
  peixes): no Difícil puxar cedo e tarde dá "Quase!", o peixe foge com respingo e a cesta não muda; na hora certa
  fisga; no Fácil o mesmo puxão que erra no Difícil fisga.
- `receitas.test.js` — cozinha **todas** as receitas no Médio e no Difícil até o fim.
- `cenas.test.js` (v0.5.0, com movimento: `?teste&devagar` usa os tempos de verdade das animações) — **despejar**: a
  fonte começa em pé à esquerda do recipiente e, ao tocar, gira no sentido horário (para o recipiente), o jorro aparece
  do bico até dentro dele e o nível sobe (liquidificador → tigela em pé; espremedor → copo deitado; com movimento
  reduzido já aparece inclinado e cheio); **pôr**: o pacote de farinha fica à esquerda da tigela e inclina para a
  direita, e a tigela enche; **lavar as mãos**: torneira, água correndo, duas mãos, espuma que aparece aos poucos e
  mãos que se mexem com o dedo, "Mãos limpinhas!"; **pronto**: o menininho anima (garfo, boca, língua, olhos, "Hmm!",
  vapor) e fica parado com movimento reduzido; **📷 foto**: no celular o compartilhar recebe um PNG 1080 × 1350 de
  verdade; no computador baixa o PNG; **bolinha 🎵** em 390 × 844, 412 × 915 e 915 × 412: nenhum botão, item da cesta
  ou utensílio inteiro na tela fica embaixo dela (na cozinha, em todas as posições da rolagem); **celular deitado**
  915 × 412 e 844 × 390: entrada, menu, ficha, vila, os 7 lugares, cozinha e pronto cabem, sem rolar para o lado, com
  os botões principais na tela (acima da cesta).
- `menu.test.js` (v0.12.5) — em 360 × 740, 390 × 844, 740 × 360 e 915 × 412 (celular) o menu não rola a página, os 3 níveis e o ▶ Cozinhar ficam dentro da tela (também depois de trocar o nível e com o ❓ aberto), as receitas correm para o lado, o ▶ Cozinhar abre a primeira receita e depois a última escolhida, e o 🧺 Vamos buscar! da ficha fica à vista; no computador o ▶ Cozinhar continua à vista ao rolar e abre com Enter; ▶ Cook / ▶ Cocinar em inglês e espanhol.
- `lojas.test.js` (v0.10.0) — onde se compra cada coisa, o pão contando nas moedas, a jaboticabeira; no Médio compra pão na padaria e tomate na feira com moedas; no Fácil colhe jabuticabas no tronco.
- `familia.test.js` (v0.8.0) — no Médio, chamar 3 pessoas dobra as quantidades e as moedas, o 5º entra no lugar do 1º, a escolha fica guardada, o passo da cozinha fala as quantidades da família e no fim os 3 comem com a foto do prato; no Fácil cabem 2 e, sozinho, ninguém aparece à mesa.
- `vila.test.js` (v0.7.0) — cada lugar com o seu bloquinho; ruas; o cozinheirinho começa na porta de casa; faixa da missão e seta (Médio), sem seta no Difícil; ele anda com movimento (sai do lugar, pernas mexendo, entra) e entra direto com movimento reduzido; missão fluida no Fácil (segue sozinho para o próximo lugar e para casa) e no Difícil só volta à vila.
- `voz.test.js` (v0.5.0) — vozes de mentira como no Android: escolhe `pt-br-x-afs` (feminina) e nunca
  `pt-br-x-ptd`/Daniel; só voz de homem → tom 1,45 e 0,88; voz desconhecida antes da masculina; 👵🔁 troca, fala o
  exemplo, guarda e continua depois de recarregar.

`?teste` no endereço deixa as esperas bem curtas e as frutas maduras (só para os testes).
