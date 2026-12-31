# Estúdio de Corte da Peluqueria · 0 · Para que serve

**Estado:** aprovada pelo dono em 27/Dez/2026 ("Sim para tudo"), com as correções dele do mesmo dia, já escritas aqui.
Página congelada: daqui em diante só muda com o "pode" dele. Nenhum crédito foi gasto.

**De onde vem:** pedido do dono de 27/Dez/2026, o plano que ele colou na conversa e o recado
`frentes/recados/2026-12-27-benchmark-peluqueria.md` (pesquisa de mercado, com as correções das seções 3 e 4).
O que foi pesquisado e medido depois do recado está em `pesquisa-e-medidas.md`, nesta pasta.

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro. Tudo é proposta até o dono aprovar.

---

## 1. Para que serve

Um salão de brincar em que a criança corta, penteia, molha, seca e alisa o cabelo de um cliente desenhado, e o cabelo
**muda de forma na hora, onde o dedo passa, e fica como ela deixou**. Esse é o centro do jogo. Todo o resto existe para isso.

## 2. Para quem

- Crianças a partir de 4 ou 5 anos, sozinhas, no celular, no tablet e no computador. O jogo tem de ser bem fácil de
  entender: a criança olha e sabe o que fazer (dono, 27/Dez/2026).
- A família junto, sem leitura obrigatória: os gestos são ensinados por uma mão que mostra o movimento.
- Em três idiomas (português, inglês e espanhol), escolhidos na estante, como todo jogo do Bolinho de Chuva.

## 3. O que não muda (regra de ouro do dono)

**Fato:** a Peluqueria de hoje (versão 0.9.0) é o jogo dos itens que caem para pôr no lugar certo. Tem 22 personagens,
35 itens, 12 fundos, modo de TV e de dois jogadores.

**Decisão do dono (27/Dez/2026):** o jogo se chama **Peluqueria**. Cortar o cabelo é a parte principal dele. O jogo
dos itens que caem é um dos módulos **dentro** da Peluqueria, com o nome de **Desafio Rápido**, e continua igual: suas
regras, seus personagens e suas telas de jogo não são reescritos nem removidos. O corte de cabelo mora dentro da pasta
`peluqueria/`, numa pasta própria (`peluqueria/estudio/`). A entrada é a mesma da Peluqueria: um cartão só na estante.

O que isso pede, quando o módulo de verdade nascer: a tela de entrada da Peluqueria passa a oferecer o corte de cabelo
como principal e o Desafio Rápido como porta, e a lista de arquivos que o aparelho guarda ganha os do módulo novo. São as
únicas mudanças nos arquivos de hoje, feitas com ficha e teste, e mostradas ao dono antes.

Só a prova do cabelo, que é descartável, fica num endereço de teste fora da pasta (`prova-cabelo/`). Motivo: dentro da
pasta, o aparelho que já tem a Peluqueria abriria o jogo de hoje no lugar da página de teste.

## 4. O que ele precisa fazer

1. **Cabelo que se molda.** Cada mecha tem uma forma de descanso. Mexer balança a mecha. A ferramenta muda a forma de
   descanso. Ao soltar, a mecha assenta na forma nova e não volta para a antiga.
2. **Quatro tipos de cabelo desde a primeira versão jogável:** liso, ondulado, cacheado e crespo. O crespo não é extra
   nem fase difícil. Na tela aparece "crespo", sem letras e números e sem escada de melhor para pior. Alisar é estilo,
   nunca conserto.
3. **Comprimento de verdade separado do que aparece.** O cacho encolhe quando seca e estica quando molha. A água devolve
   o cacho ao cabelo alisado. O comprimento real não muda com isso.
4. **Ferramentas de corte:** tesoura reta, tesoura de desbaste, navalha para o pezinho e o contorno, e máquina com
   pentes. Sem pente a máquina deixa cerca de meio milímetro, e isso não é raspado. Pente 1 deixa 3 mm, pente 2 deixa
   6 mm, pente 3 deixa 10 mm e pente 4 deixa 13 mm. Raspado é com a navalha.
5. **Preparo e finalização:** pente ou escova, borrifador, creme ou óleo, secador, chapinha e pomada ou gel. A chapinha
   alisa aos poucos e só funciona em cabelo seco.
6. **Errar faz parte da brincadeira:** botão Desfazer, que volta o gesto inteiro, e Tônico de Crescer Cabelo, que faz
   crescer só onde passa.
7. **Personagem vivo:** a cabeça inclina com o toque e volta, os olhos seguem a ferramenta, piscam, fecham quando algo
   chega perto, e o cliente sorri no final.
8. **Pessoas:** clientes masculino, feminino e neutro, com vários rostos e tons de pele, sempre em desenho.
9. **Cabelo e barba:** do raspado ao muito longo, cores naturais e cores criativas. Barba, bigode, cavanhaque e
   costeletas que dá para aparar.
10. **Dois modos:** Pedido, em que o cliente mostra o que quer, e Livre. No Pedido o cliente reage e conta o que achou.
    Não existe nota ruim.
11. **Sentidos:** pontas de cabelo caindo, sons com botão de mudo e vibração leve opcional.
12. **Telas:** celular em pé, tablet e computador, com o dedo, sem a página rolar nem dar zoom.

13. **Tela limpa para mão pequena (dono, 27/Dez/2026).** A criança escolhe a ferramenta numa gaveta. Com a ferramenta na
    mão, a gaveta some e o cabelo ocupa a tela, com zoom no pedaço do cabelo ou do rosto em que ela está mexendo. Ao
    tocar em guardar, a gaveta de equipamentos volta. Assim todas as funções cabem num celular pequeno.

Visual: desenho semi-realista, nem infantil demais nem foto. Rosto e ferramentas em desenho vetorial. Cabelo em mechas
desenhadas numa tela de pintura do navegador.

## 5. O que fica de fora desta versão

| Fica de fora | Por quê | Para onde vai |
|---|---|---|
| Foto da criança ou de qualquer pessoa, e provador de corte por foto como o Reface | Regra do dono (só desenho) e lei de proteção de dados de criança | Não entra. A ideia boa do Reface, ver como fica cada corte, vira uma galeria de cortes prontos no personagem |
| Televisão e dois jogadores no corte de cabelo | O dono pediu celular, tablet e computador | Continuam no Desafio Rápido |
| Anúncio, cadastro, compra, cadeado e relógio | O mercado mostrou que é a maior reclamação dos pais | Não entra |
| Cabeça girando para ver a nuca | Cabeça girando com cabelo solto assustou uma das filhas em outro jogo | Só depois, com desenho próprio de costas |
| Inteligência artificial dentro do jogo | O jogo roda inteiro no aparelho, sem internet | Não entra |
| Tranças | Jogo grande por si só | Ideia guardada para depois |

## 6. O que o mercado mostrou (resumo do recado e da pesquisa)

- Já existem jogos parecidos no navegador do celular, então dá para fazer.
- Nenhum jogo encontrado junta, para criança: corte livre, cabelo que se molda, crespo bem feito desde o começo,
  desfazer e tônico juntos, sem anúncio e sem cadastro. Esse é o espaço livre.
- Cabelo obediente vale mais que cabelo realista. O jogo que prometeu realismo no computador foi mal avaliado.
- Mostrar que o cacho encolhe ao secar e estica ao molhar não apareceu em nenhum jogo de criança. Pode ser a marca do
  Estúdio.

## 7. Riscos

1. **Velocidade no celular fraco. É o maior risco.** Medi nesta máquina, que é um pior caso sem placa de vídeo: redesenhar
   o cabelo inteiro a cada quadro não segura a fluidez, e redesenhar só a faixa onde a ferramenta passa segura. Nada foi
   medido em celular de verdade. Por isso o primeiro passo da construção é uma prova só do cabelo, medida no celular do
   dono, no iPad antigo e no tablet Fire.
2. **A passagem da mecha comprida para o raspado** é o ponto mais delicado do desenho. Entra na mesma prova.
3. **Crespo bem desenhado.** A prova parada do crespo precisa ser vista por quem conhece esse cabelo antes de animar.
4. **Som.** No repositório, som novo é do SonarONE. O Estúdio precisa ser bom sem som.
5. **Vibração** não existe no iPhone. É enfeite, nunca aviso importante.
6. **Tamanho.** O Estúdio é desenhado por código, então pesa pouco. A Peluqueria de hoje pesa 50 MB por causa das imagens.

## 8. As etapas, cada uma com o "pode" do dono

| Etapa | O que sai | O que o dono vê |
|---|---|---|
| 0 · Para que serve | Esta página | Este resumo |
| 1 · Esquema de dados | O que o jogo guarda: cliente, mecha, ferramenta, pedido, galeria. Listas em tabela | Uma página curta com as listas |
| 2 · Fluxo | Do gesto ao desenho, desfazer, salvar no aparelho. Onde entram o Pixel e o SonarONE | Um desenho do caminho |
| 3 · Telas | Protótipo no celular em pé, no tablet e no computador, e uma amostra do visual feita por código | Telas para tocar |
| 4 · Construir | Fatias, com ficha e testes antes do código | Uma coisa nova para jogar a cada fatia |

Ordem proposta das fatias da etapa 4, vinda do recado:

1. Prova do cabelo, descartável: uma cabeça simples, um liso e um crespo, pentear, cortar, molhar, desfazer, com medidor
   de velocidade.
2. Um cliente vivo, com tesoura, pente, água, desfazer e tônico, no liso e no crespo.
3. Máquina, pentes, degradê e barba curta.
4. Secador, chapinha, creme e pomada.
5. Mais pessoas, tipos de cabelo, cores e barbas.
6. Modo Pedido, galeria, antes e depois, tesoura de desbaste, sons e acabamento.

## 9. Regras do repositório que valem para o Estúdio

- Jogo inteiro no aparelho, sem internet, em três idiomas, com a língua escolhida só na estante.
- Personagem montado por partes tem teste de alinhamento obrigatório para toda combinação de cliente, cabelo e barba.
- Gráfico que serve a mais de um jogo mora no motor gráfico Pixel. O cabelo fica no Estúdio enquanto só ele usar, com
  aviso ao Pixel na hora da aprovação.
- O toque precisa funcionar no iPad antigo da família, como já foi consertado na Peluqueria de hoje.
- Nenhuma imagem é gerada e nenhum crédito é gasto sem o "pode" do dono, com o custo mostrado antes.

## 10. Respostas do dono (27/Dez/2026)

1. **Onde mora:** dentro da Peluqueria, no repositório do Kids, com a mesma entrada dela (ver seção 3). Não é um jogo ao lado.
2. **Prova do cabelo antes das etapas 1 a 3:** sim. "A gente vai ter que ir testando junto."
3. **Barba:** sim, só em cliente masculino. O cliente neutro tem todos os cortes e nenhuma barba.
4. **Som:** sim, pedido ao SonarONE e o módulo sem som até a última fatia.

## 11. Acréscimos do dono depois da aprovação (27/Dez/2026)

O resto da página continua como foi aprovado. Estes pontos entram no desenho das etapas 1 a 3.

1. **Pessoas e rostos:** "Eu quero proporções realistas. Não precisa ser o desenho mais realista do mundo, mas as
   proporções, pelo amor"; "Usa os designs do Purpurina Nova Era como referência de desenho e pessoas e rostos". Os clientes
   seguem o traço da personagem pintada da Purpurina Nova Era. Cabeça nunca separada do pescoço.
2. **Não é só cortar:** "A ideia não é só rapar o cabelo não, mas por exemplo fazer Maria Chiquinha, etc." O módulo também
   **prende e arruma**: Maria Chiquinha, rabo, coque, trança. Isso pede uma ferramenta nova (elástico ou presilha), que não
   estava na lista da seção 4.
3. **Como o cliente chega:** "Os clientes têm que chegar com o cabelo todo bagunçado, ou então comprido, sem arrumar, com
   barba mal feita, bigode, barbão, né, pelinho na orelha, enfim, o céu é o limite." Cada cliente chega com um estado de
   partida desarrumado (cabelo, barba, bigode, pelos fora do lugar) e a graça é deixar bonito. Barba e bigode seguem a
   resposta 3 da seção 10: só em cliente masculino.
4. **Intercâmbio de personagens, para o fim:** "Ia ser interessante mandar esses personagens pro Purpurina Nova Era, ou
   seja, um intercâmbio de personagens, mas deixa isso mais pro final." Fica para a última fatia. O site já tem a peça
   `personagens.js` (personagens que viajam entre jogos); o desenho dos dados da etapa 1 deve guardar o cliente de um jeito
   que ela consiga levar.
5. **Cabelo bonito, sempre:** "Não deixa ridículo"; "não deixa os cabelos feios, pelo amor de Deus". O dono viu o crespo da
   prova depois de pentear e molhar (um chapéu partido ao meio, solto da cabeça) e não aceitou. Antes de desenhar mais, entra
   uma pesquisa de como os bons jogos desenham cabelo ("faz um bench aí de como que vai ser o desenho"), e o desenho do cabelo
   só segue com fotos aprovadas por ele. Nenhuma ferramenta pode deixar o cabelo num estado feio: bagunçado sim, feio não.
6. **Colinha e tutorial sem texto:** "Pode ter uma colinha, assim, uma ajuda pro estilo que você quer cortar"; "algum tipo de
   tutorial intuitivo para crianças que não leem, assim, com setinhas". No Modo Pedido a criança vê o corte que o cliente quer
   (figura, não texto) e uma ajuda com setas e mão mostra o gesto. Vale para todas as telas: nada depende de ler.
7. **Cabelo pronto, de vários ângulos:** "Não precisa girar 3D nem nada, mas o cabelo depois de pronto [...] de vários
   ângulos, mostrar de frente, de um lado, de outro, de trás"; "uma musiquinha especial de cabelo pronto"; "a pessoa sorrindo".
   No fim de cada atendimento entra uma tela de revelação: quatro vistas paradas (frente, um lado, outro lado, costas), o
   cliente sorrindo e uma música curta só desse momento (a música é pedido para o SonarONE).
8. **Clientes variados e muitos cortes:** "O menino, o moço, o velho, o tio, a princesa, etc e tal"; "faz um bench extenso para
   vários tipos de corte". Entra uma pesquisa de cortes, penteados e barbas com os nomes usados no Brasil, e dela sai a lista
   da primeira versão, que o dono escolhe.
9. **Tinta e penteados (27/Dez/2026, à tarde):** "Na versão final, tem que ter opção de tinta de cabelo, pra trocar a cor
   toda, tirar cabelo branco de pessoas mais velhas, fazer mechas, ou deixar cabelo colorido"; "e também fazer escova, ou
   fazer cachos, ou cabelo pra festa e penteados bonitos, tranças, coque abacaxi etc e muitos outros que você deve pesquisar".
   Entram na versão final a tinta (cor inteira, cobrir o branco, mechas, cor de fantasia) e os penteados sem cortar. A
   pesquisa está em `pesquisa-cor-e-penteados.md`.
10. **Pintura sem defeito (27/Dez/2026, à tarde):** o dono viu um rascunho com o cabelo cortado reto no queixo e disse:
    "Espero que não esteja colocando essas coisas com defeito de cabelo cortado na imagem né, básico isso!". Toda pintura de
    cabelo é conferida de perto (degrau, mancha, pontilhado, pedaço de rosto junto) antes de ir para a tela.

11. **A tesoura corta, não apaga (27/Dez/2026, noite):** o dono testou a prova do cabelo pintado no celular e mandou duas
    fotos: "O que são isso? Defeitos? Esse cabelo recortado? Quando você corta com a tesoura, o cabelo cai, né? Tá
    esquisito isso daí". Regra para o módulo: o dedo marca a linha do corte e o cabelo abaixo dela cai; nunca fica buraco,
    borda dura, escadinha nem resto. A prova foi refeita assim (`docs/specs/estudio-prova-cabelo-pintado.md`, RN-2 e
    RN-12 a RN-14).
12. **Prender uma parte para cortar outra (27/Dez/2026, noite):** "Às vezes tem que prender o cabelo de uma parte para
    cortar em outra." Entra nas etapas 1 a 3 como ferramenta: presilha que segura uma parte do cabelo fora do corte.
13. **Cortar olhando de outros ângulos, sem 3D (27/Dez/2026, noite):** "Pedir para virar a cabeça sem fazer o movimento
    do 3D. Simplesmente olhar por outro ângulo e cortar [...] de cima, de frente, de trás, de um lado e de outro." O dono
    também perguntou se há vídeos de demonstração para servir de ajuda. Custo a mostrar antes de qualquer "pode": cada
    ângulo a mais é mais uma pintura por cliente e por comprimento de cabelo.
14. **Lavar o cabelo na pia do salão (27/Dez/2026, noite):** "Uma coisa legal é lavar o cabelo. Aí a pessoa coloca a
    cabeça inclinada com um paninho no rosto e o cabelo, assim, se for comprido, numa pia, naquela pia com um recorte,
    né, pra pessoa não molhar a roupa e só acomodar a nuca [...] com a pessoa virada de cabeça para baixo na tela do
    celular ou do tablet, com o cabelo para baixo, né, e a gente com a pia lá lavando o cabelo." O dono mandou seis
    fotos de lavatórios portáteis como referência do formato (pia com recorte para a nuca, chuveirinho, espuma); disse
    que nenhuma está exatamente no formato que ele imagina e que são "só para referência". As fotos não entram no
    repositório (são de pessoas). Entra nas etapas 1 a 3 como uma estação do módulo: molhar, xampu com espuma,
    enxaguar; é também de onde o cabelo sai molhado para o corte (a água devolve o cacho, ponto 5 do pedido).
    **Formato mostrado pelo dono (27/Dez/2026, mais tarde, em duas imagens sem palavras):** a pia vista de cima, com a
    imagem virada de ponta-cabeça. O rosto do cliente fica no alto da tela, de cabeça para baixo; o cabelo desce para
    dentro da pia, no meio da tela; as mãos de quem lava e o chuveirinho ficam embaixo, perto de quem joga. É este o
    formato da estação de lavar. As imagens não entram no repositório.
15. **Cortar em cima, com cara de susto (27/Dez/2026, depois de testar a segunda prova):** o dono aprovou o desenho
    ("Testei, ficou ótimo [...] tá muito bom o desenho, ficou bem legal, o cabelo caindo, eu gostei do design") e pediu:
    "pode deixar cortar em cima, meio carequinha assim, ou então bem curtinho, mas ela vai fazer uma cara assim de
    susto, assim. Aí dá pra voltar, entendeu?". No módulo a tesoura corta também em cima; o cliente faz cara de susto e
    o cabelo volta com o Desfazer ou o Tônico. Pede duas pinturas a mais por cliente (cabelo bem curtinho e susto).
16. **A prova fica guardada (27/Dez/2026):** "pode colocar esse módulo aí simples no feature testing, eu gostei, pra
    persistir lá". A página `prova-cabelo/painted.html` não é mais apagada e ganhou um cartão no laboratório do
    FeatureTesting. A prova desenhada por código (`prova-cabelo/index.html`), que ele reprovou, continua descartável.

17. **Os clientes são os bonecos da Purpurina Nova Era (27/Dez/2026):** "todos os bonequinhos que vão cortar o cabelo,
    menino e menina, [...] centenas de variação que já existem [na Purpurina] na nova era, para não precisar recriar
    tudo. [...] tom de pele, etc e tal, de cabelo [...] o foco aqui são os cabelos diferenciados, porque serão cortados e
    eles vão estar bagunçados com as pontas sem fazer". Ou seja: rosto, tom de pele, idade e roupa vêm da Purpurina Nova
    Era, sem pintura nova de cliente; o trabalho deste módulo é o cabelo (cheio, bagunçado, de pontas por fazer) e o
    corte. As pinturas novas da terceira prova já seguem isso: uma cabeça de cabelo curtinho e uma cara de susto por
    rosto da Purpurina servem a todos os clientes com aquele rosto. Fica para a etapa 3 dizer como o tom de pele da
    Purpurina chega ao salão.
18. **A tesoura corta aos poucos, não num risco só (28/Dez/2026):** "na vida real, quando você tá com a tesoura e você abre
    e fecha a tesoura, você não corta [...] esse lado inteiro do cabelo, como se fosse uma serra [...] um risco linear.
    Então você tem que passar algumas vezes ali para você ir cortando [...] Eu acho que tem que cair, mas cair aos
    pouquinhos [...] indo do mais para frente para o mais fundo [...] para evitar também aquele, tipo, passar um risco e
    o negócio já tá pronto". Ou seja: um risco não derruba tudo o que está abaixo dele; cada passada tira uma camada do
    cabelo (primeiro a da frente, depois as de trás), o cabelo vai ficando ralo ali e só depois de algumas passadas o
    lugar está cortado. Proposta para a próxima prova: três camadas por mecha, um som de tesoura a cada passada, e a
    terceira prova (`prova-cabelo/salon.html`, um risco corta tudo) fica guardada para comparar.
19. **Vídeo de referência do dono (28/Dez/2026):** ele mandou, sem palavras, um vídeo de 10 segundos, em desenho, feito
    numa ferramenta de IA (o arquivo não entra neste repositório; as imagens dele estão em
    `frentes/passagens/materiais/prova-cabelo-quarta/`). O que o vídeo mostra: uma mão entra na tela com a tesoura e dá
    várias tesouradas pequenas na lateral do cabelo, caindo um pouquinho a cada uma; depois vem a maquininha perto da
    orelha; a câmera chega perto da parte que está sendo cortada e se afasta no fim, com a cliente sorrindo; o rosto
    reage (fecha os olhos, olha para a tesoura). **Leitura de quem escreveu, não palavra do dono:** a ferramenta deve
    aparecer na tela onde o dedo está, abrindo e fechando; a câmera chega perto e se afasta na revelação; o rosto reage
    durante o corte; som de tesourada e de maquininha (SonarONE). Entra nas telas (etapa 3) e na primeira fatia jogável.

20. **Um penteado pedido pelo nome (28/Dez/2026):** "Um dos cabelos tem que ser o cabelo da Ferg no clipe Pump It." Ele
    mandou três telas de busca de imagens como referência. O que se vê nelas, descrito em palavras: trancinhas finas rentes
    à cabeça, da testa para trás, juntadas num rabo alto; do rabo caem muitas tranças finas e compridas, onduladas, em
    loiro com castanho; em algumas imagens as tranças viram duas pontas para cima. Entra na lista **Estilo** como um
    penteado de tranças, com nome próprio do jogo (proposta: "Trancinhas com rabo alto"), sem o nome nem a imagem de
    pessoa de verdade no jogo. As telas mandadas são fotos de uma pessoa e não entram em nenhum repositório. É da fatia
    dos penteados (prender, trançar), não da primeira fatia jogável.

    **Mais tarde, no mesmo dia:** o dono mandou um desenho do penteado, com as palavras "Tem q ter esse corte pra fazer
    (com ajuda)". O que se vê no desenho: trancinhas rentes à cabeça saindo da linha da testa para trás, em fileiras,
    grossas e finas alternadas; elas continuam soltas e compridas até abaixo do ombro, algumas com a ponta desfiada e
    com fiozinhos e anéis dourados; loiro escuro com mechas claras. Ou seja: não é só um penteado pronto para escolher,
    é um que a criança **faz**, com a ajuda mostrando os passos (a colinha do item 6, no Modo Pedido). O desenho tem o
    rosto de uma pessoa de verdade e não entra em nenhum repositório; fica a descrição.

21. **Referência de cabelos desarrumados (28/Dez/2026):** o dono mandou, com as palavras "Cabelos desarrumados", uma folha
    com 30 crianças em desenho, cada uma com o cabelo bagunçado de um jeito (a imagem está em
    `frentes/passagens/materiais/estudio-fatia-1/`; não entra neste repositório). O que se vê: tufos espetados para cima,
    fios soltos para todos os lados, cachos embaraçados e armados, chiquinhas tortas e desfiadas, franja caída no rosto;
    várias crianças bocejam ou estão de olhos fechados, com cara de quem acabou de acordar. **Leitura de quem escreveu,
    não palavra do dono:** é a referência de como o cliente chega (item 3); vale para o formato do cabelo, não para o
    traço, que continua o da Purpurina Nova Era (item 1); o cliente pode chegar bocejando. O cabelo bagunçado é uma
    pintura própria de cada cliente, e o pente troca a bagunçada pela arrumada onde passa.

    **Mais tarde, no mesmo dia:** o dono mandou a mesma folha animada (3 segundos). O que se mexe: o contorno do cabelo
    de cada criança balança de leve, os olhos piscam e as que bocejam abrem e fecham a boca. **Leitura de quem escreveu:**
    o cabelo bagunçado do cliente não fica parado, balança um pouco, e o cliente pisca.

22. **Escolher como é o cliente, ou sortear** (dono, 28/Dez/2026, noite: "Tem q perguntar como é o cliente (cabelo
    cumprido, liso, encaracolado, pichain, curto, etnia, cor, enrolado, etc) ou aleatório"). Antes de o cliente sentar,
    o jogo pergunta como ele é: comprimento do cabelo (comprido, curto), tipo (liso, ondulado, cacheado, crespo), cor do
    cabelo, tom de pele, menina ou menino. Ou a criança toca em "sortear" e o jogo escolhe. Tudo por figuras, sem
    leitura. **Na primeira fatia jogável** existem dois clientes (menina de cabelo liso comprido, menino de cabelo
    crespo): a tela mostra os dois e o botão de sortear. As outras escolhas entram quando entrarem os personagens da
    Purpurina Nova Era (item 17), que já têm tom de pele e cabelo para escolher.
23. **O pente estava fácil demais (30/Dez/2026):** "quando você está penteando o cabelo, estava muito fácil. Você
    simplesmente passa onde o cabelo está se penteando, ele penteia na hora. Às vezes tem que passar várias vezes, assim,
    né? Como se fosse um movimento natural do penteado. Você não simplesmente passa e o cabelo tá limpo". Entra: o cabelo
    desembaraça aos poucos, duas passadas na maior parte, três onde há nó (`docs/specs/estudio-fatia-18.md`).
24. **Revelação de vários lados, a tela (30/Dez/2026):** mostrada ao dono uma figura da proposta (a menina grande, uma
    vista de cada vez, passando sozinha: frente, um lado, costas, o outro lado, e termina de frente; cada vista vira uma
    fotinho pregada no alto, ao lado da foto de como chegou; tocar na fotinho mostra a vista de novo). Resposta dele:
    "Pode sim, seguir em frente." Detalha o item 7. A figura está em `frentes/passagens/materiais/estudio-revelacao/`.
    **Primeira entrega no jogo (0.27.0, `docs/specs/estudio-fatia-19.md`):** frente, um lado e o outro lado, cada um
    com sua fotinho; de lado ela sorri. **Segunda entrega (0.28.0, `docs/specs/estudio-fatia-20.md`):** as costas entram na volta, entre um lado e o outro, com fotinho. Tranças vistas de costas ficam para depois.

## Histórico

- 27/Dez/2026: página escrita.
- 27/Dez/2026: aprovada pelo dono. Corrigido por ele: fica dentro da Peluqueria e não ao lado; público a partir de 4 ou
  5 anos; gaveta de ferramentas que some e zoom (item 13 da seção 4).
- 27/Dez/2026: seção 11, com quatro acréscimos do dono (traço da Purpurina Nova Era e proporções; prender e arrumar além de
  cortar; cliente chega desarrumado, com barba, bigode e pelinho na orelha; intercâmbio de personagens com a Purpurina, no fim;
  cabelo sempre bonito, com pesquisa antes; colinha do corte e tutorial com setas, sem texto).
- 27/Dez/2026 (tarde): itens 9 e 10 da seção 11 (tinta e penteados na versão final; pintura conferida de perto).
- 27/Dez/2026, noite: acréscimos 11 a 14 do dono (a tesoura corta e não apaga; prender uma parte; cortar de outros
  ângulos sem 3D; lavar o cabelo na pia do salão).
- 27/Dez/2026, fim da noite: item 14 ganhou o formato da pia vista de cima, de ponta-cabeça, mostrado pelo dono.
- 27/Dez/2026, fim da noite: o dono aprovou o desenho do cabelo pintado e mandou seguir para a jogabilidade. Itens 15
  (cortar em cima, com cara de susto) e 16 (a prova fica guardada, com cartão no FeatureTesting). Páginas 1 e 2 escritas.
- 27/Dez/2026, depois: o dono respondeu às quatro perguntas da página 1 com "Segue todas as recomendações para melhor
  jogabilidade e depois a gente ajusta se for necessário. Agora eu não vou ter tempo de ficar revisando." Páginas 1 e 2
  aprovadas. Item 17 (os clientes são os bonecos da Purpurina Nova Era; o foco é o cabelo).
- 28/Dez/2026: acréscimo 18 do dono (a tesoura corta aos poucos, em camadas).
- 28/Dez/2026: acréscimo 19 (vídeo de referência mandado pelo dono, sem palavras; a leitura está marcada como nossa).
- 28/Dez/2026, noite: acréscimo 20 do dono (um penteado de trancinhas com rabo alto, pedido com imagens de referência).
- 28/Dez/2026, noite: acréscimo 21 (folha de referência de cabelos desarrumados, mandada pelo dono).
- 28/Dez/2026, noite: o item 20 ganhou o desenho do penteado ("tem que ter esse corte pra fazer, com ajuda") e o item 21 a folha animada.
- 28/Dez/2026, noite: item 22, escolher como é o cliente ou sortear.
- 28/Dez/2026, tarde: o dono deu o "pode" geral para gerar pinturas ("Gerar o que você quiser, desde que você não
  fique parado, vamos em frente"); o teto de 4.500 créditos continua. Acréscimo ao item 14, palavras dele: "onde você
  clica com o dedo é a base do chuveirinho, para o dedo não ficar em cima do desenho do chuveirinho … sai água … quando
  ele encosta no cabelo, o cabelo se mexe ali, ele abre ali pra água passar … um movimento natural da água batendo no
  cabelo". Ele vai trazer um vídeo de exemplo da lavagem feito em outra ferramenta.
- 29/Dez/2026: item 22, primeira parte construída (ficha `docs/specs/estudio-fatia-14.md`): tom de pele e cor do cabelo dos
  dois clientes de hoje, e o dado sorteando tudo. Tipo e comprimento do cabelo esperam pinturas novas.
