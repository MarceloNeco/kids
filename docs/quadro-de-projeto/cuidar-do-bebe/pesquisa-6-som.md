# Cuidar do Bebê · pesquisa 6: música, efeitos e a voz do bebê

28/Dez/2026. É pesquisa: nada aqui está decidido. Nenhum som foi gerado, nenhum arquivo foi baixado, nenhum crédito foi gasto.

**Como ler.** **VISTO** = conferido hoje, com link ou caminho do arquivo. **DE MEMÓRIA** = sei, mas não confirmei hoje.
**PROPOSTA** = ideia minha para o dono decidir. Os números das propostas (segundos, volumes, contagens) são ponto de partida, não
medida de ninguém.

**Limite importante.** A rede desta sessão não deixa abrir páginas (Pixabay, Sonniss e a documentação dos navegadores recusaram).
Tudo o que é VISTO na web veio do **resumo que a busca trouxe**, não da leitura da página inteira; quando a busca juntou várias páginas, a
ligação é a mais provável delas. E ninguém ouviu nada: quem escreveu isto não escuta. Antes de um som entrar no jogo, falta abrir a página da licença dele e falta alguém ouvir.

---

## 0. O que muda decisões

1. **Não fazer "um choro para cada problema".** Um estudo mostrou que nem programa treinado (36 % de acerto, contra 33 % do puro acaso)
   nem adulto treinado descobre pelo choro o motivo dele; o choro diz **quanto** incomoda, não **o quê**
   (VISTO: [Sociedade Britânica de Psicologia](https://www.bps.org.uk/research-digest/babies-cries-alone-dont-convey-what-they-want),
   [RNZ](https://www.rnz.co.nz/news/world/576325/what-babies-cries-really-tell-us-and-why-maternal-instinct-is-myth)).
   Proposta: um choro só, em 2 intensidades; quem conta o motivo é o **desenho** (balãozinho, gesto) e um **sonzinho antes do choro**
   (boca procurando leite, bocejo, "pum").
2. **No iPhone o jogo não consegue abaixar a música sozinho.** O tocador da casa muda o volume do `<audio>` (VISTO: `trilha.js`, linhas
   146 e 245), e no iPhone esse comando não faz nada: o valor é sempre 1 (VISTO:
   [fórum da Apple](https://developer.apple.com/forums/thread/82939), [WebKit 241657](https://bugs.webkit.org/show_bug.cgi?id=241657)).
   A música de ninar precisa **nascer baixa no arquivo**.
3. **No iPhone com a chavinha no silencioso, os efeitos somem**, e a música pode continuar (VISTO, efeitos:
   [WebKit 237322](https://lists.webkit.org/pipermail/webkit-unassigned/2024-September/1186593.html); música continuar: DE MEMÓRIA).
   Ou seja: vai haver bebê chorando **sem som**. O sinal desenhado é obrigatório, não enfeite.
4. **O sorteio de músicas da casa não serve sozinho aqui.** Misturar tudo faria tocar música animada na hora de dormir. Proposta: três
   listas (brincar, banho, ninar), sorteadas dentro de cada uma. Precisa do "pode" do dono, porque muda a regra; a festa da Purpurina
   já tem lista própria (VISTO: `AGENTS.md`, seção 10, Purpurina 0.24.0).
5. **Microfone fora da primeira versão.** No lugar: a criança **toca** a cantiga, girando uma caixinha de música (seção 8).
6. **"Se essa rua fosse minha" fica fora.** Parece folclore, mas uma gravação de 1936 traz Mário Lago e Roberto Martins como autores
   (VISTO: [catálogo de gravações da Universidade da Califórnia](https://adp.library.ucsb.edu/index.php/matrix/refer/2000174822)).

---

## 1. A direção sonora, em meia página (PROPOSTA)

**O quarto do bebê em volume baixo.** Tudo é pequeno, redondo e perto: madeira, pano, água, sininho, caixinha de música, ukulele, piano
macio. Nada de sirene, buzina de erro, sintetizador agudo ou voz gritada.

- **Cada toque responde na hora**, com um som curto e um movimento. O som diz "deu certo", nunca "errado". Tocar no lugar que não
  serve faz só um "plim" neutro e a mãozinha mostra o lugar.
- **O bebê é o instrumento principal.** Música e objetos ficam abaixo dele. Quando ele ri, tudo abre espaço.
- **O bebê cresce também no ouvido.** Primeiro só choraminga e suspira; depois faz "aguu", dá risadinha, gargalha, balbucia, tenta
  e fala. A criança percebe a idade de olhos fechados. É a parte mais bonita do som deste jogo.
- **Choro é um pedido, não um castigo.** Curto, baixo, com pausa, e para no instante em que a criança começa a cuidar. No lugar entra
  um suspirinho de alívio: o alívio é o prêmio.
- **Três climas:** manhã e brincadeira (ukulele, leve), banho (água, sininhos, gotinhas), noite (caixinha de música e piano). Ao apagar
  a luz do quarto, o som do jogo inteiro encolhe junto.
- **Silêncio vale.** Entre uma música e outra pode haver só o quarto respirando.
- **Quem ouve é a casa toda.** Os pais escutam sem ver a tela: nada que repete pode ser sempre igual (3 variações sorteadas), e há um
  botão de música e outro de sons.

**Assinatura do jogo.** A melodia de *Brilha, brilha, estrelinha* em caixinha de música. As famílias dos três idiomas conhecem, é de
domínio público e resolve de uma vez português, inglês e espanhol sem uma palavra cantada.

---

## 2. O que a casa já tem (VISTO)

### As regras que valem

| Regra | Onde está |
|---|---|
| Áudio é do SonarONE. O jogo só usa a peça pronta e copia igual, sem editar | `AGENTS.md`, seção 9 |
| Mínimo de 10 músicas, com instrumentos de verdade; música de videogame feita por código não toca com internet | idem |
| Com internet: ordem sorteada, a favorita por último. Sem internet, dentro do jogo: só a favorita | idem e `trilha.js` |
| Música nova entra em `musicas/catalogo.json`, com licença, e nos créditos | idem |
| Menininha nunca fala com voz de homem; gravação não diz o nome da criança | `docs/specs/amiguinho-vozes.md`, RN-2 e RN-3 |

### A peça de efeitos do SonarONE

`motor-audio-efeitos.js` 1.0.0, usada pela Peluqueria (`peluqueria/estudio/`). O jogo dá a lista `sons.json` e chama `tocar` (um toque),
`ligar` e `desligar` (som contínuo enquanto o dedo arrasta) e `mudo`. Ela sorteia variações, toca até 8 sons juntos e destrava o som no
primeiro toque. Limites pedidos pelo SonarONE: som de um toque até 30 kB e 1 s; laço até 60 kB e 2 s; som mais longo até 120 kB e 10 s;
**música não é dela** (`frentes/recados/feitos/2026-12-27-de-kids-para-sonarone-sons-prontos.md`). O volume de um laço é escolhido ao
ligar e não muda depois (li o código). Os laços não voltam sozinhos quando a pessoa troca de aba e volta (`frentes/passagens/sonarone.md`).

Os 16 sons da Peluqueria foram **feitos por programa, sem custo e sem obra de terceiros**
(`frentes/passagens/materiais/peluqueria-sons/ORIGEM-E-LICENCA.md`). O mesmo caminho serve para quase todos os objetos deste jogo.

### Músicas do catálogo que podem servir

**Não há nenhuma cantiga de ninar nem de roda no catálogo.** As mais calmas ou fofas, escolhidas pelo título e pela fama (não ouvidas):

| Música | Autor e licença | Serve para |
|---|---|---|
| Gymnopédie No. 1 (Satie) | Kevin MacLeod, CC BY 4.0 | noite: é a única calma de verdade |
| Carefree | Kevin MacLeod, CC BY 4.0 | manhã |
| Ukulele Song | Rafael Krux, CC0 | manhã, passeio |
| Happy Whistling Ukulele | Rafael Krux, CC0 | brincar |
| Llama in Pajama | Rafael Krux, CC0 | brincar (já é a favorita do Meu Pequeno Amiguinho) |
| My Giant Bunny Friend | Bryan Teoh, CC0 | brincar |
| Hippety Hop | Alexander Nakarada, CC0 | engatinhar, andar |
| Life of Riley | Kevin MacLeod, CC BY 4.0 | brincar |
| Music to Delight, Funshine, Local Forecast - Elevator | Kevin MacLeod, CC BY 4.0, CC0 e CC BY 4.0 | reserva |

### Como a casa já fez música sem gastar

As 10 músicas cantadas da Purpurina saíram do ACE-Step 1.5, programa livre (licença MIT) que rodou na nossa máquina: uns 10 minutos por
música, custo zero (`frentes/passagens/materiais/purpurina-musicas/LEIA-ME.md`). Os autores do programa dizem que o resultado pode ser
usado comercialmente e pedem para conferir se ele é original (VISTO: [página do modelo](https://huggingface.co/ACE-Step/acestep-v15-base/blob/main/README.md)).

---

## 3. O que a pesquisa diz sobre som em jogo de criança pequena

- **Som confirma o toque.** O guia do Sesame Workshop recomenda efeito sonoro para mostrar que o toque valeu, porque a criança pequena
  espera resposta imediata (VISTO: [resumo do guia](https://sb.comminit.com/node/9311454)). O Google recomenda som, imagem e texto juntos
  depois de cada ação, e lembra que a criança pode não saber ligar o som
  (VISTO: [Google, apps para crianças](https://developers.google.com/building-for-kids/designing-engaging-apps)).
- **Frase de elogio a cada toque atrasa.** Num estudo com pré-escolares, "Muito bem!" deixou a tarefa mais lenta do que um som simples
  (VISTO: [tese, Universidade da Califórnia](https://escholarship.org/uc/item/4rd5s8r1)). Proposta: som a cada toque; elogio só no fim.
- **Os pais julgam pelo ouvido.** Eles não veem o jogo, só escutam; uma música repetida a fase inteira é erro clássico
  (VISTO: [Game Developer, 2001](https://www.gamedeveloper.com/audio/the-sound-of-money-down-the-potty-common-audio-mistakes-in-kids-games)).
- **Som feito para cansar pouco.** No Pok Pok Playroom, quase tudo foi gravado de objetos reais (blocos, panelas), com o objetivo de poder
  ser ouvido muitas vezes sem cansar, e as falas não têm palavras
  (VISTO: [Apple, Behind the Design](https://developer.apple.com/news/?id=5bcex7xf)). É a melhor referência de clima para nós.
- **Não depender só do som**, e ter volume separado para música, voz e efeitos
  (VISTO: [guia de acessibilidade do Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105)).

### Como soam os três parecidos

| Jogo | O que achei | O que levar | O que evitar |
|---|---|---|---|
| **Pou** | A loja anuncia "fale com o Pou e ouça de volta" (VISTO: [App Store](https://apps.apple.com/gb/app/id575154654)). Há um joguinho de repetir a sequência, Pou Sounds (VISTO: [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/Pou)). **Não achei descrição dos sons nem das músicas** | Reagir a cada toque; um joguinho de repetir sons (com chocalhos) | Copiar som, música ou o joguinho dele |
| **Tamagotchi** | Apita quando quer atenção; em 1997 houve escolas que proibiram por distrair (VISTO: [Museu do Brinquedo](https://www.museumofplay.org/?p=27061), [CBC](https://amp.cbc.ca/news/canada/british-columbia/tamagotchi-2017-1.4165606)) | Um sinal curto e reconhecível | Chamar a criança fora da hora. Nosso jogo não apita nem avisa com a tela fechada |
| **Talking Tom** | Repete com voz engraçada o que a pessoa diz; a política da empresa diz que a fala não vai para os servidores (VISTO: [política](https://talkingtomandfriends.com/privacy/)) | O bebê **responder** a som, um dia | Repetir a fala: é a marca registrada deles, e bebê não repete frase |

**Falta para o Claude in Chrome:** ouvir o Pou por 10 minutos e anotar o que toca ao comer, ao tomar banho, ao dormir e quando está triste.

### Reclamação que já existe em jogo de bebê

Em jogos parecidos, jogadores chamaram os sons de irritantes ou tiraram o som porque o choro era alto demais (VISTO:
[AppleVis](https://applevis.com/comment/63693), [itch.io](https://itch.io/post/7695813)); e uma menina de 8 anos reclamou do contrário, um
bebê que **não** chorava (VISTO: [App Store](https://apps.apple.com/us/app/baby-care/id1184278998)). Então: ter choro, mas curto e baixo.

---

## 4. O choro: comunicar sem irritar nem angustiar

**Fatos.** A aspereza na voz (choro rouco, "rasgado") faz o adulto sentir mais dor no choro
(VISTO: [Corvin e outros, 2025](https://comm.ucla.edu/wp-content/uploads/2026/01/Corvin-et-al.-2025-Nonlinear-acoustic-phenomena-affect-the-perception-of-pain-in-human-baby-cries.pdf)).
Choro de recém-nascido vem em pedaços curtos: média de 0,53 s nos primeiros três minutos de vida
(VISTO, por uma lista de resultados sem dizer qual página: [estudo no PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4170519); conferir).

**PROPOSTA de regras**

| # | Regra |
|---|---|
| 1 | **O desenho vem antes do som.** Primeiro o rosto e o balãozinho com o pedido (mamadeira, lua, fralda, bola); o som chega junto ou depois |
| 2 | **Escada de três degraus.** (a) sonzinho do motivo, uma vez; (b) uns 8 s depois, resmungo de 0,6 s a cada 4 s; (c) uns 20 s depois, chorinho de 1,2 s a cada 4 s |
| 3 | **A escada para de subir.** Depois de 4 chorinhos ele fica só com biquinho, soluçando baixinho, com o balão pulsando. O choro nunca cresce, nunca é contínuo |
| 4 | **Cuidar cala na hora.** No primeiro toque certo o choro para em até 0,3 s; ao terminar, suspiro de alívio |
| 5 | **Mais baixo que a risada.** O choro fica uns 6 dB abaixo da gargalhada. O som mais forte do jogo é a alegria |
| 6 | **Só choro limpo.** Nada de rouco, de grito de dor, de tosse, de falta de ar |
| 7 | **Nunca recebe chorando.** Ao abrir o jogo depois de horas ou dias, o bebê acorda e sorri |
| 8 | **Nunca chora na tela de tempo acelerado**, nem de tela fechada, nem por cima da comemoração |
| 9 | **Interruptor para os pais:** "Choro: baixinho / só a carinha". Ligado em "baixinho" de fábrica |
| 10 | **Muda com a idade.** Recém-nascido: "u-ê" fino. Com 6 meses: resmungo com biquinho. Com 1 ano: "ããã" com o bracinho estendido |

**O sonzinho do motivo (a parte que a criança aprende)**

| Motivo | Som antes do choro | Desenho junto |
|---|---|---|
| Fome | boquinha estalando, "mnh-mnh" | mãozinha na boca, balão da mamadeira |
| Sono | bocejo | olho pesado, balão da lua |
| Fralda | "pum" pequeno e engraçado ou carinha de força | nuvenzinha, balão da fralda |
| Quer brincar ou colo | "ê!" | bracinhos para cima, balão da bola |
| Calor, frio | fungadinha | bochecha vermelha ou tremidinha |

---

## 5. Os sons por idade

Os marcos são dos quadros do CDC, o órgão de saúde dos Estados Unidos
(VISTO: [quadros por idade](https://www.cdc.gov/act-early/resources/milestones-checklist-by-age.html),
[lista completa](https://www.cdc.gov/act-early/media/pdfs/2025/10/cdc-milestone-checklists-ltsae-english-508.pdf)).

| Idade | O que o CDC diz | Sons no jogo (PROPOSTA) |
|---|---|---|
| Recém-nascido, dias, semanas | (sem quadro; o primeiro é o de 2 meses) | resmungo, chorinho fino, suspiro, espirrinho, soluço, respiração dormindo |
| 2 meses | faz sons além do choro; reage a som alto | primeiros "ã", "uh"; assusta-se com a porta e olha |
| 4 meses | "oooo", "aahh"; risadinha, ainda não gargalhada | "aguu", risadinha curta |
| 6 meses | ri de verdade; faz sons em revezamento com você; faz "brrr" com a boca | gargalhada, "brrr", conversa de vez: a criança toca, ele responde |
| 9 meses | "mamamama", "babababa" | balbucio em sequência, gritinho de alegria |
| 12 meses | chama "mama" ou "dada"; dá tchau | **primeira palavra** |
| 15 a 18 meses | uma ou duas palavras além dessas, como "ba" para bola (a idade certa, 15 meses, é DE MEMÓRIA) | segunda palavra, "ó!", passinhos |

**Correção útil para o resto do projeto:** gargalhada aberta antes dos 6 meses e "aguu" no recém-nascido estão adiantados.

---

## 6. De onde tirar os sons do bebê

### As licenças, fonte por fonte

| Fonte | Licença exata | Serve? |
|---|---|---|
| **Freesound, marcado "Creative Commons 0"** | CC0 1.0: usar, mudar e distribuir, até comercialmente, sem crédito; só não pode dizer que é o autor (VISTO: [perguntas do Freesound](https://freesound.org/help/faq/)) | **Sim, é a melhor para repositório público.** Cada som tem a sua licença: conferir um por um |
| Freesound, "Attribution" | CC BY 3.0 ou 4.0: igual, com crédito (VISTO, mesma página) | Sim, com crédito |
| Freesound, "NonCommercial" e "Sampling+" | não pode ganhar dinheiro; a segunda foi aposentada (VISTO, mesma página) | **Não** |
| **Pixabay** | Pixabay Content License: grátis, sem crédito, também comercial; **proibido distribuir o arquivo solto** (VISTO: [perguntas do Pixabay](https://pixabay.com/service/faq/)) | **Evitar.** Num repositório público o MP3 fica solto para qualquer um baixar |
| **Sonniss GDC** | licença própria: sem royalties, uso comercial; o pacote de 2024 proíbe treinar IA (VISTO por terceiros: [GameFromScratch](https://gamefromscratch.com/sonniss-27-5gb-sound-effect-giveaway-at-gdc-2024/), [LicenseOrg](https://licenseorg.com/guide/music-audio/sonniss)). Crédito e redistribuição do arquivo solto: não confirmei | Evitar pelo mesmo motivo, até ler a licença |
| Zapsplat | grátis com crédito obrigatório; sem crédito só no plano pago (VISTO: [contrato](https://www.zapsplat.com/license-agreement)) | Não precisa |
| Mixkit | grátis, mas não ficou claro se vale para jogo (VISTO: [termos](https://mixkit.co/terms/)) | Não |
| BBC Sound Effects | RemArc: pessoal, educacional ou pesquisa, **não comercial** (VISTO por terceiros: [CDM](https://cdm.link/bbc-gives-away-16k-wav-sound-effects-disallows-using/)) | **Não** |
| OpenGameArt | cada item tem a sua (CC0, CC BY, CC BY-SA) | Sim, para música: ver seção 9 |

### Sons de bebê já achados, todos marcados CC0 (VISTO no resumo da busca; não ouvidos)

| Uso | Som |
|---|---|
| Chorinho de recém-nascido | [Newborn baby cry](https://freesound.org/people/blaubeerbenno/sounds/690629/), bebê com menos de um dia · [Crying newborn 3](https://freesound.org/people/the_yura/sounds/211527/), 1 min 44 s |
| Choro de 2 meses | [HUMAN_BABY_2MONTHS_CRY_01](https://freesound.org/people/keng-wai-chane-chick-te/sounds/463879/), gravado pelos pais · [baby crying](https://freesound.org/people/eguaus/sounds/321712/) (descrito como **alto**: só trechos) |
| Risadinha e gargalhada | [babygiggle](https://freesound.org/people/jamesmbock/sounds/458645/), gravado pelo pai no berço · [Baby Laugh](https://freesound.org/people/FunWithSound/sounds/416702/), cerca de 1 s |
| Balbucio e primeiras palavras | [Baby Gibberish and Words - Full](https://freesound.org/people/FunWithSound/sounds/416704/) e a série Baby Gibberish [15](https://freesound.org/people/FunWithSound/sounds/416650/), [21](https://freesound.org/people/FunWithSound/sounds/416653/), [28](https://freesound.org/people/FunWithSound/sounds/416674/) (o autor pede crédito por gentileza) |
| Bebê de 1 ano contente | [happy one-year-old baby noises](https://freesound.org/people/mrjotz/sounds/683716/), 17 s |
| **Ainda falta** | "aguu" de 2 a 4 meses, bocejo, soluço, espirro |
| **Não usar por engano** | [Baby Cry](https://freesound.org/people/Stevious42/sounds/259606/) e [Baby Laugh](https://freesound.org/people/Stevious42/sounds/259611/) do Stevious42 são CC BY 3.0 |

**Cuidado:** a CC0 cobre o direito de quem gravou, não o da criança gravada. Preferir o que o próprio pai ou mãe publicou, e guardar uma
cópia da página da licença no dia em que baixar.

### Quatro caminhos para a voz (PROPOSTA)

| Caminho | A favor | Contra |
|---|---|---|
| **A. Sons CC0 de bebês de verdade, cortados e igualados** | verdadeiro, custo zero, licença limpa | são vários bebês: é preciso igualar tom e ambiente para parecer um só |
| **B. Um adulto da família faz a voz** ("mamã", "ba-ba", "ê!") e o programa sobe o tom | uma voz só, custo zero, faz qualquer palavra nos 3 idiomas | tem de ficar fofo, não de palhaço; alguém precisa gostar de fazer |
| C. Gerar em serviço pago | rápido, muita variação | gasta crédito e tem termos próprios. O dono escolhe o serviço a cada pedido (decisão dele de 26/12, em `passagens/sonarone.md`); sem o "pode", não se usa |
| D. Fazer por programa | custo zero | voz humana por programa simples fica ruim: só serve para "pum", soluço e "brrr" |

**Recomendação: A para emoção (choro, riso, balbucio) e B para as palavras**, com página de escuta e o dono escolhendo, como nas 6
amostras do Meu Pequeno Amiguinho. **Não gravar as filhas:** o repositório é público. A voz é uma só, para menino ou menina.

---

## 7. O mapa sonoro (PROPOSTA)

V1 = primeira versão. Prioridade: 1 = sem isto o jogo não se explica; 2 = dá gosto; 3 = capricho. "Seguido" = toca enquanto o dedo age.

| Momento | Som | Duração | Prioridade | Quando |
|---|---|---|---|---|
| Qualquer botão | toque macio de madeira | 0,1 s | 1 | V1 |
| Aparece um pedido (balão) | dois sininhos | 0,5 s | 1 | V1 |
| Pedido atendido | suspiro de alívio e estrelinha | 0,9 s | 1 | V1 |
| Bebê pede (5 motivos) | boquinha, bocejo, pum, "ê!", fungada | 0,3 a 1 s | 1 | V1 (fungada: depois) |
| Bebê incomodado | resmungo, chorinho | 0,6 e 1,2 s | 1 | V1 |
| Mamar | goles, depois arroto | seguido; 0,4 s | 1 | V1 |
| Papinha | colher no pratinho, nham | 0,2 e 0,3 s | 1 | V1 |
| Fralda | abrir a fita, paninho, creme, fechar | 0,2 a 0,35 s | 1 | V1 |
| Banho | água, esfregar espuma, splash, patinho, toalha | seguido e 0,35 s | 1 | V1 |
| Vestir | pano e botãozinho | 0,35 e 0,1 s | 2 | V1 |
| Brincar | chocalho, bola, risadinha, gargalhada | 0,3 a 1,8 s | 1 | V1 |
| Dormir | música encolhe, berço, respiração, caixinha de música | seguido | 1 | V1 |
| Batizado ou festa de boas-vindas | sinos leves, gotinhas, "aah" dos convidados | 3 s | 2 | V1 |
| Acelerar o tempo | relógio de brinquedo, passarinhos e grilos passando | 1,2 s | 1 | V1 |
| O bebê cresceu | subida de sininhos com uma nota a mais em cada idade | 2 s | 1 | V1 |
| Conversa de sons (4 a 9 meses) | "aguu", "brrr", "ba-ba-ba" | 0,6 a 0,9 s | 2 | V1 |
| Primeira palavra | tentativa, tentativa, palavra, festa | 6 s a cena | 1 | V1 |
| Primeiros passos | pezinho no chão, "opa!" ao sentar | 0,2 e 0,3 s | 1 | V1 |
| Salvar, recomeçar | "clic" de álbum, virar página | 0,3 s | 2 | V1 |
| Quarto por hora do dia | passarinho de manhã, grilo de noite, bem baixinho | seguido | 3 | depois |
| Ruído branco, chuva, coração | máquina de soninho | seguido | 3 | depois |
| Vento, carrinho, parque | passeio | seguido | 3 | depois |
| Bichinho de estimação, família falando sem palavras | conforme a fase | — | 3 | depois |
| Criança canta para o bebê | microfone | — | 3 | depois (seção 8) |

**Quem fica por cima de quem.** Voz do bebê, depois o som do objeto na mão, depois avisos, depois música. Nunca dois sons do bebê juntos.
Resposta a todo toque em menos de 0,1 s.

**Fralda sem talco.** A academia americana de pediatria manda evitar talco em bebê, pelo risco de respirar o pó, e sugere creme
(VISTO: [HealthyChildren](https://www.healthychildren.org/English/safety-prevention/all-around/Pages/How-to-Choose-Safer-Personal-Care-Products.aspx)).
Por isso há som de creme e não de talquinho. Vale para o desenho também.

### Música por hora e por atividade (PROPOSTA)

| Clima | Quando toca | Andamento | Instrumentos |
|---|---|---|---|
| Brincar | manhã, tarde, comida, passeio, andar | 95 a 115 | ukulele, assobio, xilofone, palmas |
| Banho | banheiro | 85 a 95 | marimba, sininho, gotas |
| Ninar | luz apagada, mamada da noite | 55 a 72 | caixinha de música, piano macio, harpa |
| Silêncio | troca de fralda, primeira palavra | — | só o quarto |

Bebês relaxaram com cantigas de ninar de povos que nunca tinham ouvido, mais do que com outras canções dos mesmos povos (VISTO:
[Nature Human Behaviour, 2020](https://www.nature.com/articles/s41562-020-00963-z)). O gênero é reconhecível: vale investir nele.

**Ruído branco, se entrar um dia:** os pediatras recomendam o aparelho o mais longe possível, o volume o mais baixo possível e por pouco
tempo (VISTO por jornal que cita o texto: [AOL](https://www.aol.com/lifestyle/worry-using-white-noise-machine-180134276.html); os números que circulam, como 50
decibéis e 2 metros, não são confirmados por todas as fontes). No jogo: maquininha longe do berço, que se desliga sozinha.

---

## 8. O microfone

**O que o navegador permite.** O jogo pode pedir o microfone, só em página segura (a nossa é), e o aparelho pergunta à pessoa. Dá para medir
**só o volume**, na hora, sem gravar nem guardar (DE MEMÓRIA, é o uso normal da peça de áudio do navegador).

**Os problemas**

- **Reconhecer palavras não serve:** no Chrome o som vai para um serviço na internet
  (VISTO: [MDN](https://developer.mozilla.org/docs/Web/API/SpeechRecognition)). Contra a nossa regra de nada sair do aparelho.
- **No iPhone, abrir o microfone mexe no som do jogo:** há relatos, de 2020 a 2026, de volume caindo ou indo para o alto-falante de
  ligação (VISTO: [218012](https://bugs.webkit.org/show_bug.cgi?id=218012), [236219](https://bugs.webkit.org/show_bug.cgi?id=236219),
  [311451](https://bugs.webkit.org/show_bug.cgi?id=311451)). E o jogo instalado na tela inicial pode perguntar de novo a cada vez
  (VISTO, relatos: [215884](https://bugs.webkit.org/show_bug.cgi?id=215884)).
- **A pergunta do aparelho é texto**, e quem joga ainda não lê.
- **Lei:** a regra americana de privacidade infantil trata voz de criança como dado pessoal; há exceção se o áudio só responde ao pedido e
  é apagado na hora (VISTO: [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/ftc-publishes-final-coppa-rule-amendments)).
  Não achei se vale para som que nunca sai do aparelho. A lei brasileira não foi pesquisada.

**PROPOSTA**

- **V1, sem microfone: a caixinha de música.** A criança gira a manivela com o dedo, e a melodia de *Brilha, brilha, estrelinha* anda no
  ritmo da mão; devagar o bebê fecha os olhos, parou a melodia para. Toda criança consegue, não há jeito de errar, funciona na TV (um botão
  por nota) e sem internet. Precisa só de 6 notas de sininho.
- **Depois, com o "pode" do dono:** "cante para o bebê", só no quarto, só se um adulto ligar nos ajustes. O jogo mede volume, mostra uma
  ondinha e desliga o microfone ao sair. Nada gravado, nada enviado, e a tela diz isso. Quem faz é o SonarONE.

---

## 9. As cantigas: o que é livre e o que não é

### A lei, em três frases

- **Brasil:** a obra é protegida por 70 anos contados de 1º de janeiro depois da morte do autor; **quem faz um arranjo é dono do arranjo**
  (VISTO: [Lei 9.610, artigos 41 e 14](https://planalto.gov.br/ccivil_03/leis/l9610.htm)). Obra de autor desconhecido é de domínio público
  (artigo 45), e a **gravação** tem mais 70 anos próprios (artigo 96): os dois DE MEMÓRIA.
- **Espanha:** 80 anos para autores mortos antes de 7 de dezembro de 1987
  (VISTO: [Legal Today](https://www.legaltoday.com/practica-juridica/derecho-civil/nuevas-tecnologias-civil/la-proteccion-en-espana-de-las-obras-de-autores-europeos-fallecidos-antes-de-1987-2015-07-13/)).
- **Regra para nós:** usar **a melodia antiga** com **arranjo e gravação nossos**. Nunca copiar vídeo, disco ou aplicativo (Galinha
  Pintadinha, BabyBus, Super Simple Songs), nem o jeito deles de arranjar.

### Uma por uma

| Cantiga | Origem | Melodia | Letra | Nossa saída |
|---|---|---|---|---|
| **Brilha, brilha, estrelinha** / Twinkle Twinkle / Estrellita | Letra inglesa de Jane Taylor (1783–1824), de 1806 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Twinkle,_Twinkle,_Little_Star)); música francesa de 1761 (VISTO, sem o nome; "Ah! vous dirai-je, maman" é DE MEMÓRIA) | livre | inglesa: livre. **Portuguesa e espanhola: não sei quem traduziu** | instrumental |
| **Nana neném** | Brasil, autor desconhecido, cantada já no século 19 (VISTO: [origem](https://concursosnobrasil.com/artigo/cancao-de-ninar-origem/)) | livre | livre, mas a Cuca "vem pegar" | instrumental; letra só na versão nossa |
| Boi da cara preta | Brasil, domínio público (VISTO: [África e Africanidades](https://www.africaeafricanidades.com.br/documentos/Acalantos.pdf)) | livre | livre, ameaça a criança | **não usar** |
| **Ciranda, cirandinha** | roda tradicional, autor desconhecido (VISTO: [Toda Matéria](https://www.todamateria.com.br/cantigas-de-roda/)) | livre | livre | instrumental |
| **Alecrim** | adaptação de canção popular portuguesa (VISTO: [Auditório Ibirapuera](https://www.auditorioibirapuera.com.br/quem-e-o-compositor-da-musica-alecrim-dourado/), fonte fraca) | livre | livre | instrumental |
| **O sapo não lava o pé** | roda anônima (VISTO, para o gênero: [Educa Mais Brasil](https://www.educamaisbrasil.com.br/enem/artes/cantigas-de-roda)); sem autor achado | provavelmente livre; **conferir** | idem | instrumental, no banho |
| Peixe vivo | anônima (VISTO, mesma página da Toda Matéria) | livre | livre, triste | reserva |
| Se essa rua fosse minha | autoria registrada em 1936 | **em dúvida** | **em dúvida** | **não usar** |
| Parabéns a você | letra brasileira de Bertha Celeste, morta em 1999 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Berta_Celeste_Homem_de_Melo)) | livre nos EUA | **protegida no Brasil** até o fim de 2069 (conta minha) | **não usar**: aniversário tem música nossa |
| **Cantiga de Brahms** | 1868, opus 49 nº 4 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Wiegenlied_(Brahms))); Brahms morreu em 1897 (DE MEMÓRIA) | livre | alemã livre; há traduções inglesas antigas e novas | instrumental |
| Rock-a-bye Baby | cerca de 1765 (VISTO: [Wikipedia](https://en.wikipedia.com/wiki/Rock-a-Bye_Baby)) | tradicional; não conferi | livre, mas o berço **cai** | **não usar** |
| Hush, Little Baby | tradicional do sul dos EUA (VISTO: [Wikipedia](https://www.wikipedia.org/wiki/Hush_Little_Baby)) | livre | livre | reserva |
| **Row, Row, Row Your Boat** | 1852; melodia de hoje impressa em 1881, com Eliphalet Lyte, morto em 1913 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Row,_Row,_Row_Your_Boat)) | livre | livre | instrumental |
| Itsy Bitsy Spider / A dona aranha | publicada em 1910 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Itsy_Bitsy_Spider)) | livre | inglesa livre; tradução brasileira: não sei de quem | instrumental, reserva do banho |
| **Los pollitos dicen** | Ismael Parraguez, Chile, livro de 1907; morto em 1917 (VISTO: [Wikipedia](https://en.wikipedia.org/wiki/Ismael_Parraguez)) | livre (se for a dele) | livre | instrumental |
| **A la nanita nana** | música de J. Ramón Gomis (1856–1939), letra de Muñoz y Pabón (1866–1920), 1904 (VISTO: [El Debate](https://www.eldebate.com/religion/20251211/cancion-cuna-nino-jesus_364055.html)) | livre, também pela regra espanhola de 80 anos | livre, mas é de Natal e religiosa | instrumental |
| Cinco lobitos | Espanha, autor desconhecido (VISTO: [Guía Infantil](https://www.guiainfantil.com/servicios/musica/Canciones/cinco_lobitos.htm)) | livre | livre | reserva, para brincar com as mãos |
| Duérmete, niño | família de cantigas do século 17 (VISTO: [Muy Interesante](https://muyinteresante.okdiario.com/historia/un-diccionario-de-1611-revela-los-juegos-y-las-canciones-infantiles-de-la-espana-de-felipe-iii.html)) | livre | livre, mas o Coco **come** a criança | só melodia, ou letra nossa |
| Duerme, negrito | ligada a Atahualpa Yupanqui, morto em 1992 (DE MEMÓRIA) | **não usar** | **não usar** | fora |

**Letras assustadoras.** Na primeira versão **ninguém canta**: resolve o susto, a tradução e os três idiomas de uma vez. Se o dono quiser
voz depois, letras nossas, escritas para este projeto sobre a melodia tradicional:

> **PT** Nana, neném, que a lua já chegou / uma estrela pequenina no seu berço se deitou.
> **ES** Duérmete, mi niño, duérmete, mi sol / que la luna te acompaña hasta que salga el sol.

---

## 10. As músicas propostas: 14, com os direitos de cada uma

"Nossa gravação" = arranjo feito por nós, por programa, com sons de instrumentos de licença livre; entra no catálogo como `own work`.

| # | Música | Clima | De onde vem | Direitos | V1 |
|---|---|---|---|---|---|
| 1 | **Colo de Lua** (nome provisório) | ninar | própria, seção 13 | nossa | sim |
| 2 | **Pezinho no Tapete** | brincar | própria, seção 13 | nossa | sim |
| 3 | **Bolhinhas** | banho | própria, seção 13 | nossa | sim |
| 4 | Brilha, brilha, estrelinha | ninar, assinatura | nossa gravação, caixinha de música | melodia de domínio público | sim |
| 5 | Cantiga de Brahms | ninar | pronta: [Classical Music Box](https://opengameart.org/content/classical-music-box-collection), Gregor Quendel, 1 min 16 s | CC BY 4.0, com crédito (VISTO) | sim |
| 6 | Clair de Lune (Debussy) | ninar | pronta: mesma coleção | CC BY 4.0, com crédito (VISTO); Debussy morreu em 1918 (DE MEMÓRIA) | sim |
| 7 | Gymnopédie No. 1 | ninar | já está na casa | CC BY 4.0 (VISTO no catálogo) | sim |
| 8 | Carefree | brincar | já está na casa | CC BY 4.0 (VISTO no catálogo) | sim |
| 9 | Ukulele Song | brincar | já está na casa | CC0 (VISTO no catálogo) | sim |
| 10 | Happy Whistling Ukulele | brincar | já está na casa | CC0 (VISTO no catálogo) | sim |
| 11 | Hippety Hop | brincar, andar | já está na casa | CC0 (VISTO no catálogo) | sim |
| 12 | Nana neném e A la nanita nana, uma emendada na outra | ninar | nossa gravação | domínio público | depois |
| 13 | Ciranda, Row Your Boat e Los pollitos, em ciranda dos três países | brincar | nossa gravação | domínio público | depois |
| 14 | O sapo não lava o pé e Itsy Bitsy Spider | banho | nossa gravação | domínio público; conferir o Sapo | depois |

- **V1 tem 11 músicas:** 5 já existem na casa, 2 é só baixar, 4 são nossas. Cumpre a regra das 10. Só há uma feita para o
  banho: para não repetir sem parar, ali também tocam Ukulele Song e Carefree, com pausas só de água.
- **A regra da casa pede instrumentos de verdade**, sem som de videogame. "Nossa gravação" usa notas gravadas de instrumentos (caixinha,
  piano), não bipes. Se o dono achar que feito por programa não vale, a nº 4 vira uma gravação pronta de licença livre.
- **Reserva achada:** [Lullaby](https://opengameart.org/content/lullaby), de Yubatake, caixinha de música de uns 3 minutos, CC BY 4.0 (VISTO).
- **Favorita sem internet:** a casa guarda uma só. Proposta: *Brilha, brilha, estrelinha* em versão que sirva de dia e de noite.
- **Volume no arquivo:** a casa mede de -8 a -17 LUFS, quase todas entre -11 e -17 (VISTO, `musicas/catalogo.json`). Proposta: brincar e banho em -18, **ninar em -24**.
  As que já existem (7 a 11) estão perto de -16 e não abaixam no iPhone: ou se aceita, ou se faz uma cópia mais baixa. A casa já tem casos
  da mesma música com dois volumes.
- **Atenção:** compor melodia conhecida pedindo a um gerador de música não funciona bem, ele inventa outra (DE MEMÓRIA). Por isso as
  tradicionais são tocadas por programa, nota por nota, e só as nossas usam o gerador.

---

## 11. Efeitos da primeira versão, prontos para virar pedido ao SonarONE

Pasta sugerida `sons/cuidar-do-bebe/`, mesmo formato da Peluqueria. Onde diz "×3", são três variações sorteadas.

### Grupo A: objetos, feitos por programa, custo zero

| Nome | Descrição | Duração |
|---|---|---|
| `ui-tap` | toque de madeira macia, neutro | 0,10 s |
| `need-chime` | dois sininhos subindo, "olha aqui", gentil | 0,50 s |
| `care-done` | estrelinha curta, cuidado feito | 0,60 s |
| `bottle-suck-loop` | goles de mamadeira, macios e regulares | laço 1,30 s |
| `spoon-tink` | colher de plástico no pratinho | 0,20 s |
| `diaper-tape` | fita da fralda abrindo, sem aspereza | 0,30 s |
| `wipe-swipe` ×2 | paninho úmido passando | 0,35 s |
| `cream-dab` | creme, "ploc" fofo | 0,20 s |
| `cloth-rustle` ×2 | roupinha de algodão | 0,35 s |
| `snap-button` | botãozinho de pressão | 0,12 s |
| `bath-water-loop` | água morna caindo, sem chiado forte | laço 1,30 s |
| `foam-rub-loop` | espuma na esponja | laço 1,30 s |
| `splash` ×3 | mãozinha batendo na água | 0,35 s |
| `bubble-pop` ×3 | bolha de sabão | 0,12 s |
| `duck-squeak` | patinho, redondo, nada agudo | 0,35 s |
| `towel-rub-loop` | toalha felpuda | laço 1,20 s |
| `rattle` ×3 | chocalho de madeira | 0,30 s |
| `ball-bounce` | bola macia no tapete | 0,25 s |
| `crib-rock-loop` | berço balançando, madeira quase muda | laço 1,30 s |
| `music-box-note-1` a `-6` | dó, ré, mi, fá, sol, lá de caixinha de música (as 6 notas de *Brilha, brilha*) | 0,90 s cada |
| `tiny-step` ×2 | pezinho descalço no chão | 0,18 s |
| `time-forward` | relógio de brinquedo acelerando, macio | 1,20 s |
| `grow-up` | subida de sininhos, o bebê cresceu | 2,00 s |
| `welcome-bells` | sinos leves e gotinhas, batizado ou boas-vindas, sem hino | 3,00 s |
| `celebration` | festa curta (pode partir do som da Peluqueria) | 1,60 s |
| `page-turn` | página do álbum, salvar e recomeçar | 0,30 s |
| `tiny-toot` | "pum" pequeno e engraçado | 0,25 s |

### Grupo B: voz do bebê, com sons CC0 ou voz de adulto (o dono escuta antes)

| Nome | Descrição | Duração |
|---|---|---|
| `newborn-fuss` ×2 | resmungo fino, recém-nascido | 0,60 s |
| `newborn-cry` ×3 | "u-ê" limpo, sem rouquidão, com subida e descida suaves | 1,20 s |
| `baby-fuss` ×2 | resmungo com biquinho, 6 a 15 meses | 0,60 s |
| `baby-cry` ×2 | chorinho limpo, 6 a 15 meses | 1,20 s |
| `hungry-lips` | boquinha procurando leite | 0,50 s |
| `yawn` | bocejo | 1,00 s |
| `call-me` ×2 | "ê!", quer colo ou brincar | 0,35 s |
| `relief-sigh` | suspiro de alívio | 0,80 s |
| `burp` | arrotinho | 0,35 s |
| `munch` ×2 | nham, comendo papinha | 0,30 s |
| `sleep-breath-loop` | respiração dormindo, quase nada (em 11.025 Hz, para caber nos 60 kB) | laço 2,00 s |
| `coo` ×3 | "aguu", "ooh" | 0,70 s |
| `giggle` ×3 | risadinha | 0,80 s |
| `belly-laugh` ×2 | gargalhada | 1,80 s |
| `raspberry` | "brrr" com a boca | 0,60 s |
| `babble-ba`, `babble-ma`, `babble-da` | balbucio em sequência; serve aos 3 idiomas | 0,90 s cada |
| `oops` | "ó!", sentou sem querer | 0,30 s |
| `word-try` ×2 | "m... mm...", tentando falar | 0,80 s |
| `word-pt-mama`, `word-en-mama`, `word-es-mama` | primeira palavra (seção 12) | 0,80 s cada |
| `word-pt-papa`, `word-en-dada`, `word-es-papa` | idem | 0,80 s cada |

### Tamanho, e um aviso

A lista inteira dá **80 arquivos e perto de 1,2 MB** (conta minha: WAV de 22.050 Hz até 0,6 s e nos laços, MP3 de 64 kbps no resto). A
Peluqueria tem 16 arquivos e 0,37 MB. **A casa já apanhou disso:** no Meu Pequeno Amiguinho, com 108 gravações soltas a versão nova não
chegava em internet lenta, e elas viraram 9 arquivos (VISTO: `docs/specs/amiguinho-vozes.md`, RN-6). Duas saídas, para usar juntas:

- **Primeiro lote menor:** uma variação só de cada som, menos em `giggle`, `newborn-cry` e `bubble-pop`. Fica em 64 arquivos. As outras
  variações vêm depois, sem mexer no jogo.
- **Pedir ao SonarONE que a peça aceite um arquivo só com vários sons dentro.** Hoje ela lê um arquivo por som (li o código).

### O que pedir da peça, além dos sons

1. **Voltar a tocar o laço** quando a pessoa volta para o jogo (defeito já conhecido).
2. **Baixar um laço devagar** (2 a 4 s), para o som encolher quando o bebê dorme. Hoje a descida é de 15 milésimos.
3. **Volumes por grupo** (bebê, objetos, avisos), para o interruptor do choro. Dá para o jogo fazer com o volume de cada som; é melhor na peça.
4. **iPhone no silencioso:** decidir se efeitos e música se calam juntos. O navegador tem um ajuste (`navigator.audioSession`), que só o
   Safari aceita (VISTO: [W3C](https://www.w3.org/TR/2024/WD-audio-session-20241112/)). Minha sugestão: respeitar o silencioso nos dois.
5. **Vários sons num arquivo só** (ver "Tamanho, e um aviso").
6. Pergunta: quem faz a voz do bebê (grupo B), e com qual serviço, se não for CC0? Só com o "pode" do dono.
7. Pergunta: quem é o dono da **música que muda com a hora do dia**? A regra diz que áudio é do SonarONE; o tocador é o `trilha.js` da casa,
   que hoje recebe uma lista só e não troca (li o arquivo).

---

## 12. A primeira palavra, nos três idiomas (PROPOSTA)

**Fato:** com cerca de 12 meses o bebê chama "mama" ou "dada" (CDC, seção 5). Nas dez primeiras palavras em inglês, umas 30 % são pessoas,
30 % são sons e 19 % são nomes de coisas (VISTO: [Open University](https://www.open.edu/openlearn/mod/oucontent/view.php?id=180525&section=6)).
**Não achei** a lista das mais comuns para português do Brasil nem para espanhol.

**A cena (uns 6 s).** A música para. O bebê olha para a criança. "M... mm..." Pausa. "Ma... ma..." Pausa. **A palavra**, com o rosto
iluminado. Balão com a palavra escrita, festa, risada, e a página do álbum guarda: "Primeira palavra". A cena repete no álbum quando quiser.

**Qual palavra? A que a criança mais cuidou.** O jogo conta os cuidados e o bebê escolhe. É surpresa, e muda se ela recomeçar.

| O que mais fez | Português | Inglês | Espanhol (Espanha) | Quando |
|---|---|---|---|---|
| Colo e ninar | mamã → **mamãe** | mama → **mommy** | mamá → **mamá** | V1 |
| Brincar | papá → **papai** | dada → **daddy** | papá → **papá** | V1 |
| Banho | aba → **água** | wawa → **water** | aba → **agua** | depois |
| Bola e chocalho | bó → **bola** | ba → **ball** | pota → **pelota** | depois |
| Livro e bichos | au-au → **cachorro** | wuf → **doggy** | guau → **perro** | depois |

- O bebê diz a forma da esquerda; o balão mostra a palavra inteira, para a criança aprender a ler.
- "Mamã" e "papá" não combinam com toda família. Um ajuste para os pais deixa escolher qual das palavras da lista o bebê vai falar.
- As formas de bebê são minhas (DE MEMÓRIA): **um falante de cada idioma precisa ouvir**, sobretudo as da Espanha.
- O nome do bebê nunca é falado, só escrito: cada nome seria uma gravação nova (é a regra do Meu Pequeno Amiguinho).

---

## 13. Três músicas próprias: pedidos prontos

No formato que a casa já usou com o ACE-Step (`musicas.py`). Sem nome de artista. Todas sem voz. O texto do pedido é em inglês porque o
programa entende melhor. **Nada foi gerado.** Gerar 3 ou 4 de cada, medir e deixar o dono escolher de ouvido.

**1. Ninar · "Colo de Lua"**
```
caption: Tender original lullaby for a baby's bedtime, warm felt piano and soft music box playing a simple singable melody,
  gentle harp arpeggios, very light warm strings far behind, rocking-cradle waltz feel, intimate, hushed, lots of space,
  no drums, no bass drop, no vocals, constant low dynamics, no crescendo, slowly fading ending, close and dry recording
lyrics: [Instrumental]
bpm: 60   duration: 150   keyscale: F major   timesignature: 3
```
Aceitar só se: volume quase constante do começo ao fim, nenhum prato ou batida, fim que some devagar. Arquivo final em -24 LUFS.

**2. Brincar · "Pezinho no Tapete"**
```
caption: Cheerful original acoustic tune for a toddler playing on the living room rug, bright ukulele strumming, playful
  glockenspiel and toy piano melody, light finger snaps and soft hand claps, plucky upright bass, friendly whistling in the
  second part, sunny morning mood, simple and catchy, cute but not hyper, no vocals, no synths, no loud cymbals
lyrics: [Instrumental]
bpm: 104   duration: 120   keyscale: C major   timesignature: 4
```
Aceitar só se: dá para ouvir três vezes seguidas sem cansar; assobio sem agudo que fure o ouvido. Arquivo final em -18 LUFS.

**3. Banho · "Bolhinhas"**
```
caption: Bubbly original bath time tune for babies, soft marimba and kalimba in a bouncy rhythm, tiny bell sparkles like soap
  bubbles, pizzicato strings, gentle shaker, water-drop style plucks, playful and cozy, medium-low energy, warm round
  sound, no vocals, no real water noise, no heavy drums, no synth lead
lyrics: [Instrumental]
bpm: 90   duration: 120   keyscale: G major   timesignature: 4
```
Sem barulho de água de verdade: a água é efeito e depende do dedo. Arquivo final em -18 LUFS.

---

## 14. iPhone e aparelhos antigos

| Limite | Situação | O que fazer |
|---|---|---|
| Som só depois de um toque | VISTO: [WebKit](https://webkit.org/blog/6784/new-video-policies-for-ios/) | já resolvido por `trilha.js` e pela peça; o botão Jogar é o primeiro toque |
| O jogo não muda o volume da música | VISTO, seção 0 | música nasce no volume certo; para "encolher", parar e tocar a de ninar |
| Silencioso cala os efeitos | VISTO, seção 0 | desenho obrigatório; aviso discreto não é preciso |
| Som para ao trocar de aplicativo | VISTO em relatos do WebKit, sem confirmar em qual página | aqui é bom: jogo fechado, bebê quieto |
| MP3 abre um buraco no laço | VISTO: medido pela casa (recado dos sons prontos) | laços em WAV |
| A peça não foi provada em iPhone, iPad de 2014 nem Fire | VISTO: `passagens/sonarone.md` | provar neste jogo antes de publicar |

---

## 15. O que o dono decide

| # | Pergunta | Minha recomendação |
|---|---|---|
| 1 | O bebê chora? | Sim, curto e baixo, com o interruptor "só a carinha" |
| 2 | Três listas de música por clima, em vez de um sorteio só? | Sim |
| 3 | Voz do bebê: sons livres de bebês de verdade e um adulto da família para as palavras? | Sim, ouvindo amostras antes |
| 4 | Batizado religioso ou festa de boas-vindas? | Os dois visuais com o mesmo som, sinos e gotinhas, sem hino |
| 5 | Alguém cantando? | Não na primeira versão |
| 6 | Microfone? | Não na primeira versão; caixinha de música no lugar |

## 16. O que ficou sem confirmar

- **Nenhum som ou música foi ouvido.** As músicas da casa foram escolhidas pelo título.
- **Licença lida só em resumo de busca** para todos os sons do Freesound, as coleções do OpenGameArt, Pixabay e Sonniss. Abrir cada página
  antes de baixar. O Freesound pede cadastro para baixar (DE MEMÓRIA).
- Artigos 45 e 96 da lei brasileira; tradutor de *Brilha, brilha, estrelinha*, de *Estrellita* e de *A dona aranha*; autor do *Sapo*.
- As datas de morte de Gomis e Muñoz y Pabón vêm de um jornal só. A melodia de hoje dos *Pollitos* ser a de 1907: não conferi.
- Como o Pou soa de verdade. As primeiras palavras mais comuns em português do Brasil e em espanhol da Espanha.
- "Aguu", bocejo, soluço e espirro em CC0: não achei.
- Lei brasileira sobre voz de criança em aplicativo: não pesquisei, porque o microfone fica fora.
