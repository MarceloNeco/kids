# Nana Neném · fatia 5: a velinha e o neném de 7 meses

Pedido do dono em 30/Dez/2026 (resposta dele à pergunta "Jogo do bebê: pode começar a fase dos 7 meses? Gasta uns 9 créditos de imagem,
dentro do teto de 40 que você já aprovou"): **"Baby: pode 7 meses"**. É a primeira parte da fatia "2 · Crescer" do quadro
(`docs/quadro-de-projeto/cuidar-do-bebe/3-telas.md`, seções 5, 6 e 9). Vale tudo o que está em `bebe-fatia-1.md` a `bebe-fatia-4.md`;
aqui só o que muda. Item 18 de `nana-nenem/PENDENCIAS.md`.

## Como é hoje e o que muda

Hoje o jogo tem uma idade só: o recém-nascido. Ele nunca cresce, por mais noites que durma.

Passa a ser assim: depois de três noites dormidas, aparece uma **velinha** na tela da noite. Tocou nela, a criança vê lado a lado o
neném de agora e o neném maior. Tocou no maior: ele cresce e acorda com **7 meses**, sentado no tapete do quarto, sem touca, com
cabelinho e dois dentinhos. Tocou no de agora: nada muda, e a velinha continua lá para outra noite. Com 7 meses ele mama, arrota,
troca a fralda e dorme, com as mesmas regras e os mesmos gestos, em pinturas novas.

A fatia "Crescer" do quadro foi quebrada: **papinha no cadeirão, brincar, a tela do álbum e a plantinha ficam para as fatias
seguintes** (ver "Fora desta versão").

## Regras

- **RN-76.** As idades são linhas de `ages` em `lists.js`, em ordem. Cada uma diz depois de quantas noites dormidas **nessa idade** a
  velinha aparece (`nights`). A última idade da lista não tem velinha. Nesta versão: `newborn` (3 noites) e `seven` (7 meses, a última).
  Uma linha nova em qualquer lista sobe o `format` (regra da fatia 1): o `format` passa a 2.
- **RN-77.** O neném guardado leva quantas noites dormiu na idade em que está (`aged`). Cada noite dormida soma 1; crescer zera.
- **RN-78.** A velinha só aparece na tela da noite (ele dormindo no berço), ao lado de "Tchau" e "Mais um dia", e só quando ele já
  dormiu as noites da idade e existe uma idade seguinte. Antes disso, e na última idade, ela não está na tela. É um botão com nome nos
  três idiomas para leitor de tela, do tamanho dos outros dois.
- **RN-79.** Tocou na velinha, abre a tela da escolha: dois retratos redondos lado a lado, sem texto, o de agora à esquerda e o maior à
  direita, cada um um botão de pelo menos 96 pontos, com nome nos três idiomas para leitor de tela. Os dois cabem inteiros e não se
  encostam, em pé e deitado, do celular menor ao tablet; nada os cobre (barra de Início e Saída, botão de ajuda, aviso de "não está
  guardando").
- **RN-80.** Tocou no de agora: volta a tela da noite, e nada do neném mudou (nem o que está guardado). A velinha continua lá.
- **RN-81.** Tocou no maior: ele cresce. Nesse instante, e antes de qualquer festa na tela, o neném guardado passa a ter a idade
  seguinte, `aged` zero e mais uma foto no álbum (`grew`, com o dia). Nome, tom de pele, cor da manta, dias, noites, plantinha e as
  fotos que já tinha ficam como estavam. Fechar o jogo no meio da festa não desfaz: ao voltar, ele está crescido.
- **RN-82.** A festa de crescer: a tela escurece, luzinhas piscam, e no escuro ele já aparece crescido, dormindo no berço; então
  acorda sentado no tapete, bocejando (corrigido em 31/Dez/2026: a ficha dizia "luzinhas sobem" e "sentado e rindo"). Dura cerca de 3 segundos e
  termina sozinha no quarto, de manhã, no dia seguinte (como "Mais um dia"). Com menos movimento pedido no aparelho não há luzinhas:
  só uma imagem dando lugar à outra. Sem som (os sons são do SonarONE).
- **RN-83.** Crescer nunca acontece sozinho, nunca volta atrás e nunca pula idade: só o toque no retrato maior faz crescer, uma idade
  por vez.
- **RN-84.** Com 7 meses, acordado, ele fica **sentado no tapete redondo do quarto**, de frente, sem touca, com a mesma roupinha. Vive
  como o recém-nascido vive (fatia da prova viva): respira, pisca, olha para o dedo, ri com carinho, abre a boca quando o leite chega
  perto, vira o rosto para o que não quer, boceja quando o sol se põe, mexe mãos e pés quando tocam nele.
- **RN-85.** Com 7 meses os quatro cuidados são os mesmos, com as mesmas regras, os mesmos passos e os mesmos gestos (`day.js` não
  muda): mamar no colo (paninho ou mamadeira), arrotar no ombro, trocar a fralda no trocador, ninar nos braços e pôr no berço.
- **RN-86.** O que não muda nunca, em nenhuma idade: mama só no colo, com a cabeça mais alta que a barriga, nunca deitado sozinho com a
  mamadeira; a mamãe está sempre vestida e, na mamada com paninho, ele fica todo coberto pelo paninho; na troca de fralda ele está
  deitado de costas, vestido e coberto pelo paninho; no berço dorme de costas, **sem touca**, e não há mais nada no berço.
- **RN-87.** As pinturas dos 7 meses mudam de tom de pele com o tom escolhido para ele, em todos os lugares (sentado, colo, ombro,
  braços, trocador, berço) e nos retratos.
- **RN-88.** As mudanças de cena com 7 meses seguem as regras da fatia 3 (ele é visto indo; nunca dois dele separados; nunca um pulo; o
  que o jogo diz é o que está na tela; a que começou termina antes da próxima; pedida de volta, volta pelo mesmo caminho): tapete ↔ colo,
  colo ↔ ombro, braços → berço, berço → tapete. Do tapete para o trocador ele é levantado sentado e deitado no trocador (um desenho dá
  lugar ao outro no caminho, como do berço para o tapete); não há a tira que anda de lado, que é do recém-nascido.
- **RN-89.** Com 7 meses o rosto dele nunca fica coberto, em nenhum lugar (tapete, colo, ombro, braços, trocador, berço), em pé e
  deitado, do celular menor ao tablet: nem pelo botão de ajuda, nem pela gaveta, nem pela barra, nem pelo aviso de "não está
  guardando", nem pelo nome. O balão do pedido não cobre o rosto.
- **RN-90.** A ajuda (a que vem sozinha e a do botão) funciona com 7 meses como com o recém-nascido: a mãozinha vai ao lugar certo de
  cada passo. Na tela da noite com velinha, a mãozinha pedida toca na velinha; na tela da escolha, no retrato maior.
- **RN-91.** No berçário, o cartão de cada neném mostra o neném como ele é: o de 7 meses aparece sem touca, maior.
- **RN-92.** Um neném guardado por uma versão anterior do jogo (formato 1) abre inteiro nesta: nada se perde (nome, cores, dias,
  noites, plantinha, fotos, o pedido do momento), `aged` vale as noites que ele já dormiu, e ele passa a ser guardado no formato novo.
  Uma cópia antiga do jogo continua sem abrir um neném de formato mais novo (regra da fatia 1), e não o apaga.
- **RN-93.** As pinturas de uma idade só são pedidas quando há um neném dessa idade para mostrar (no berçário, ou ao entrar) ou quando
  a velinha aparece. Quem só tem recém-nascido abre o jogo com o mesmo número de pinturas de antes.
- **RN-94.** Toda pintura nova tem a cópia em PNG para aparelho sem WebP e pesa menos de 400 kB; a pintura em WebP está na lista de
  arquivos de `sw.js` (a cópia em PNG não, como nas outras pinturas do jogo: só o aparelho sem WebP a baixa).

Da revisão independente (31/Dez/2026):

- **RN-108.** Nos tons de pele mais escuros, as carinhas pintadas (riso, bocejo, boca aberta, piscar) não deixam linha clara na beirada:
  a pele da peça tem o mesmo tom da pele ao lado.
- **RN-109.** Se as pinturas da idade de um neném guardado não chegam, o berçário mostra o botão de carregar de novo (o neném continua
  guardado), pede as pinturas outra vez sozinho, e o cartão dele aparece quando elas chegam.
- **RN-110.** A velinha tocada enquanto as pinturas da idade seguinte não chegam fica marcada como esperando (mais apagada), pede de
  novo sozinha, e a escolha abre quando elas chegam.
- **RN-111.** Deitado e em tela grande, o neném de 7 meses cabe inteiro no berço, e no trocador o quadril dele e o paninho ficam à vista.

## Critérios de aceite

Regras sem tela (`nana-nenem/teste/age.test.js`):

- **CA-116.** Dado `lists.js`, então `format` é 2, `ages` tem `newborn` (ordem 1, 3 noites) e `seven` (ordem 2, a última), todo cuidado
  vale para as duas idades e existe a marca `grew`.
- **CA-117.** Dado um neném recém-chegado, quando ele dorme uma, duas e três noites, então `aged` vale 1, 2 e 3, e `D.ripe` só diz sim
  na terceira; dado um neném de 7 meses com 9 noites nessa idade, `D.ripe` diz não.
- **CA-118.** Dado um neném no ponto, dormindo, quando `D.grow` é chamado, então a idade é `seven`, `aged` é 0, o álbum tem `grew` com o
  dia, e nome, pele, manta, dias, noites, plantinha e as outras fotos são os mesmos; o neném de antes não foi alterado. Dado um neném
  que não está no ponto, ou na última idade, `D.grow` devolve o mesmo neném.
- **CA-119.** Dadas as pastas do jogo, então cada pintura dos 7 meses existe em WebP e PNG, pesa menos de 400 kB, a de WebP está em
  `ARQUIVOS` de `sw.js`, e nenhuma pintura da pasta está sem uso.

Guardar (`nana-nenem/teste/grow.test.js`, no navegador):

- **CA-120.** Dado um neném guardado no formato 1 (com nome, 2 noites, fotos e um pedido), quando o jogo abre, então ele aparece no
  berçário e, ao entrar, é o mesmo em tudo, com `aged` 2; depois da primeira gravação está guardado no formato 2.
- **CA-121.** Dado um neném guardado com um formato maior que o do jogo, então ele não tem cartão, continua guardado e nada dele mudou.

Velinha e crescer:

- **CA-122.** Dado um neném com 2 noites dormindo, então na tela da noite não há velinha. Dado um com 3, há, e ela não cobre nem é
  coberta pelos outros botões, nos quatro tamanhos de tela.
- **CA-123.** Dado a tela da noite com velinha, quando tocam nela, então a tela da escolha tem os dois retratos, inteiros, sem se
  encostar, com pelo menos 96 pontos, nada sobre eles, nos quatro tamanhos de tela; cada um tem nome nos três idiomas.
- **CA-124.** Dado a tela da escolha, quando tocam no de agora, então volta a tela da noite com a velinha, e o neném guardado é igual ao
  de antes, campo por campo.
- **CA-125.** Dado a tela da escolha, quando tocam no maior, então, antes de a festa acabar, o neném guardado já tem 7 meses, `aged` 0
  e a foto `grew`; recarregando a página no meio da festa, ele abre com 7 meses.
- **CA-126.** Dado o toque no maior, então a festa acontece (a tela escurece e há luzinhas), acaba sozinha em até 6 segundos, e ele
  está no quarto, acordado, no dia seguinte, com um pedido. Com menos movimento pedido, não há luzinhas e acaba do mesmo jeito.
- **CA-127.** Dado um neném de 7 meses com 5 noites nessa idade, então na tela da noite não há velinha.
- **CA-128.** Dado só o teclado, então a velinha, os dois retratos e a volta são alcançados com Tab e acionados com Enter.

Viver com 7 meses:

- **CA-129.** Dado um neném de 7 meses no quarto, então o desenho dele na tela é o sentado, sem touca (o alto da cabeça tem a cor do
  cabelo, não a da touca), e o do recém-nascido não foi pedido ao pintor; ele pisca sozinho e olha para o dedo.
- **CA-130.** Dado ele sentado, quando esfregam nele, então ele ri; quando o leite chega perto com fome, abre a boca; quando trazem o
  que ele não quer, vira o rosto.
- **CA-131.** Dado um neném de 7 meses que quer mamar, quando fazem a mamada inteira com o paninho, e depois o arroto, então cada
  passo acontece nos lugares `lap`, `nurse`, `shoulder`, as pinturas dadas ao pintor são as dos 7 meses, e o dia anda como no
  recém-nascido. Com a mamadeira, o lugar é `suckle`.
- **CA-132.** Dado um neném de 7 meses que quer a fralda, quando fazem a troca inteira, então ele está deitado no trocador (a pintura
  deitada dos 7 meses), o paninho o cobre do começo ao fim, e no fim ele volta sentado para o tapete.
- **CA-133.** Dado um neném de 7 meses à noite, quando o ninam e o põem no berço, então ele dorme no berço na pintura dos 7 meses sem
  touca, e de manhã volta sentado para o tapete.
- **CA-134.** Dado cada tom de pele, então a cor do rosto dele muda com o tom, sentado e em cada pintura inteira (colo, ombro, braços,
  trocador, berço).
- **CA-135.** Dado um neném de 7 meses em cada lugar, nos quatro tamanhos de tela, então a caixa do rosto dele não é tocada pelo botão
  de ajuda, pela gaveta, pela barra de Início e Saída, pelo aviso de "não está guardando", pelo nome nem pelo balão.
- **CA-136.** Dadas as mudanças de cena dos 7 meses (tapete → colo e a volta, colo → ombro, tapete → trocador e a volta, braços →
  berço, berço → tapete), então em cada desenho da tela: o que o jogo diz é o que o pintor recebeu e o que a página mostra; nunca há
  dois dele separados; nunca um pulo de mais de três alturas de tela por segundo.
- **CA-137.** Dado um neném de 7 meses com um passo à espera, quando pedem ajuda, então a mãozinha aparece no lugar certo do passo (a
  até 60 pontos do alvo que o jogo diz); na noite com velinha a mãozinha toca na velinha, e na escolha, no retrato maior.
- **CA-138.** Dado o berçário com um recém-nascido e um neném de 7 meses, então os dois cartões são diferentes: o de 7 meses não tem a
  cor da touca no alto do retrato.
- **CA-139.** Dado o berçário só com recém-nascidos, então nenhuma pintura dos 7 meses foi pedida à rede; dado um de 7 meses, foram.
- **CA-140.** Dado o jogo inteiro de um recém-nascido (as baterias `game`, `moves`, `help`, `baby`, `day`, `keep`, `files`), então tudo
  continua como era: os testes de antes passam sem mudança, fora os que conferiam a lista de arquivos e o formato.
- **CA-158.** Dado o neném de 7 meses rindo em cada tom de pele, quando se mede o brilho de uma faixa que sobe do nariz pela testa,
  então nos tons 1 e 2 cada linha da pele é a do tom 0 escurecida na mesma medida (diferença menor que 2 %).
- **CA-159.** Dado um neném de 7 meses guardado e uma pintura dos 7 meses que não chega, quando o berçário abre, então aparece o botão
  de carregar de novo, sem tapar nada, e ele continua guardado; quando a pintura passa a chegar, o cartão dele aparece sozinho e o
  botão some.
- **CA-160.** Dado um recém-nascido com a velinha e uma pintura dos 7 meses que não chega, quando a velinha é tocada, então a tela
  continua a da noite e a velinha fica marcada como esperando; quando a pintura passa a chegar, a escolha abre.
- **CA-161.** Dado o neném de 7 meses em 844 × 390, 1024 × 600 e 1920 × 1080, então no berço a pintura dele cabe inteira na tela, e no
  trocador o quadril fica acima de 90 % da altura e mais de 80 % do paninho está à vista.

## Fora desta versão

- Papinha no cadeirão, brincar sentado, a tela do álbum, a plantinha que cresce na tela e a festa com convidados (fatias seguintes).
- Sons e vozes (SonarONE). A festa de crescer é só imagem.
- Roupinha nova aos 7 meses; o segundo bebê; o cantinho do adulto (onde se escolhe quantas noites até a velinha).
- Idades depois dos 7 meses (engatinhar, andar, primeira palavra).
- Mostrar o neném de 7 meses deitado acordado fora do trocador.

## Pinturas

Doze pinturas geradas (0,75 crédito cada, 9 créditos medidos no saldo; 17,25 dos 40 aprovados): quatro carinhas do neném sentado
(dormindo, rindo, boca aberta, bocejo), colo, colo dormindo, colo com paninho, colo com mamadeira, ombro, ombro arrotando, dormindo de
costas sem touca, deitado acordado. Como foram pedidas e recortadas: repositório `frentes`,
`passagens/materiais/cuidar-do-bebe/fatia-5/` (`make.py`). A pintura de base do neném sentado é a aprovada na prova de estilos.

## Histórico

- 30/Dez/2026: ficha escrita antes dos testes e do código.
- 31/Dez/2026: construída. Mudanças na ficha pelo caminho: RN-94 e CA-119 (a cópia PNG existe e pesa menos de 400 kB; só o WebP entra
  na lista do `sw.js`, como as outras pinturas do jogo). Três testes de `grow.test.js` estavam errados e foram acertados antes de valer:
  a recusa (CA-130) oferecia a fralda, que ele só recusa depois de solta (quem ele recusa ainda na mão é o leite); o fim da fralda
  (CA-132) olhava no descanso entre o fim do cuidado e a volta ao tapete; o caminho de volta do colo (CA-136) usava a regra antiga de
  soltar. Um defeito de verdade achado pelos testes: nos braços, o lugar do rosto que o jogo dizia não balançava com a pintura da mamãe
  no embalo (`faceAt`). Outro, achado pela bateria antiga: um comentário no meio de uma linha tinha engolido o resto dela e a barra do
  sol sumiu (guarda nova em `files.test.js`: nenhum comentário engole código; outra: nenhuma função declarada duas vezes).
  17 erros plantados, um de cada vez: 14 pegos de primeira; os 3 que escaparam apertaram testes (CA-120 já pegava, eu é que tinha rodado
  o arquivo errado; CA-125 agora confere que ele muda de desenho com a tela ainda escura; CA-123 agora olha os dois retratos: touca num,
  cabelo no outro). Bateria inteira do jogo verde: 186 testes em 10 arquivos.
- 30/Dez/2026 (noite): uma revisão independente, por uma conversa nova: "não pode publicar como está". Seis achados reproduzidos
  (acima do limite de 5 do método; três são defeitos do jogo, consertados aqui, cada um com o teste vermelho antes; três são de
  papel). (1) A versão ainda não tinha sido marcada: era o passo seguinte, feito agora (0.4.0). (2) Nos dois tons de pele mais
  escuros, uma linha clara na testa quando ele ria ou bocejava: a cor era multiplicada por cima da beirada meio transparente da
  peça e ficava ali também; agora a beirada é firmada antes (RN-108, CA-158, `dye` em `scene.js`; vale para todas as pinturas
  tingidas). (3) Pintura dos 7 meses que não chega: o neném sumia do berçário sem aviso e a velinha não fazia nada; agora o
  berçário mostra o botão de carregar de novo e pede outra vez sozinho, e a velinha fica marcada como esperando (RN-109, RN-110,
  CA-159, CA-160). (4) Deitado e em tela grande ele passava da tela no berço e o quadril ficava fora no trocador (RN-111, CA-161).
  (5) A RN-82 dizia "luzinhas sobem" e "sentado e rindo": a ficha foi acertada com o que a festa mostra. (6) Grafia britânica em
  `grow.test.js`. O teste do nome da velinha passou a conferir as três línguas e deixou de esperar por um botão que não está na
  tela da escolha. As sobras (testes fracos, regras sem teste, e ele quase não abrir mais a boca para o leite com o celular em
  pé, que vem da 0.3.1) são a pendência 23 do jogo.

