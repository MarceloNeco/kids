# Ficha · Cuidar do Bebê · fatia 1: um dia inteiro

Item: PENDENCIAS #153. Quadro: `docs/quadro-de-projeto/cuidar-do-bebe/`, página 3, seção 9. Código em `prova-bebe/`, fora da estante.

**De onde vem a ordem.** Em 29/Dez/2026 o dono pediu, em outra conversa, que o trabalho seguisse sem ele acompanhar ("Tem mais
coisas? Se sim, faça"). Ele **não** respondeu às três perguntas da página 3. Por isso esta ficha se divide:

- **Parte A, agora:** as regras do dia e o guardar, sem tela. Não gasta crédito, não muda nada no ar e se desfaz fácil.
- **Parte B, liberada por ele em 30/Dez/2026 (seção 3):** as pinturas (créditos), a tela do dia e a publicação no endereço de prova. Não se faz tela com
  desenho improvisado: o bebê da prova dorme de touca e mama deitado, e isso o jogo não pode ensinar.

O nome no segundo dia entra como escolha provisória: na parte A o bebê nasce sem nome, e um nome cabe em qualquer dia.

## 1. Regras de negócio (parte A)

- **RN-1.** As regras não conhecem a tela, nem o relógio, nem o sorteio: recebem o bebê, o que aconteceu e um número sorteado, e
  devolvem **outro** bebê. O que entrou não muda.
- **RN-2.** Cuidado, idade, tempos e ajudas são linhas de lista (`lists.js`). As regras (`day.js`) não citam cuidado pelo nome.
- **RN-3.** O bebê chega embrulhado: embrulhar é o primeiro gesto, rende a primeira foto, e o primeiro pedido é mamar.
- **RN-4.** Um pedido por vez, nunca o mesmo duas vezes seguidas. Depois de mamar vem o colo com arroto. Depois de duas mamadas, a
  fralda vem antes de outra mamada. Mamar nunca é o último pedido do dia, para o arroto não ficar sem vez.
- **RN-5.** Cada cuidado tem passos de 2 a 5 segundos. O passo anda com o dedo; a partir de 90% anda sozinho; solto antes, para onde
  está. Um toque simples faz o passo andar sozinho até o fim.
- **RN-6.** Mamar fora de hora: ele vira o rosto e o pedido continua. Colo e fralda ele aceita sempre, e o pedido também continua.
- **RN-7.** Depois de 5 pedidos atendidos ele pede para dormir. A criança pode puxar o sol antes disso, e pode puxar de volta.
  Se ele estava pedindo colo, por exemplo para arrotar, isso vem antes de ninar, com o sol já baixo.
- **RN-8.** De noite ele é ninado e dorme: o dia avança um, a plantinha cresce um, a contagem do dia zera. Acorda com
  fome; se já mamou duas vezes sem troca, porque o sol foi puxado cedo, acorda pedindo a fralda.
- **RN-9.** Ajuda em degraus, pelo tempo de espera: corpo, balão, objeto que brilha, mãozinha. Dois erros já fazem brilhar; três
  chamam a mãozinha. Depois da mãozinha não há mais nada: ele espera calmo.
- **RN-10.** O bebê é guardado inteiro no aparelho, num banco do navegador. Ao dormir fica uma cópia da noite. Se o bebê estiver
  estragado, vale a cópia; se as duas falharem, volta um bebê novo com quem ele é, o nome e a idade que der para ler
  em qualquer uma das duas.
- **RN-11.** Com duas janelas abertas, vale a gravação mais nova: a janela atrasada não grava por cima e recebe o bebê novo.
- **RN-12.** Um bebê de versão mais nova do que o jogo conhece não é aberto nem regravado. Por isso **toda linha nova em lista
  sobe o número do formato** (`format` em `lists.js`). Linha que sai de uso não é mais pedida, mas quem já a pedia termina.
- **RN-13.** Se o aparelho não deixa guardar, tudo funciona na memória e o jogo sabe que não está guardando.
- **RN-14.** Nenhuma hora entra nas regras. Duas datas ficam guardadas (criado e última visita) e não mudam nada no bebê.

## 2. Critérios de aceite (parte A)

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | um bebê que acabou de chegar | é embrulhado | há uma foto, a da chegada, e ele pede para mamar; antes disso não pede nada |
| CA-2 | qualquer bebê | uma regra roda | o bebê que entrou continua igual, letra por letra |
| CA-3 | 300 dias sorteados | olho os pedidos | nunca há dois iguais seguidos; depois de mamar vem o colo; nunca há três mamadas sem fralda |
| CA-4 | um passo de cuidado | seguro o dedo | termina entre 2 e 5 segundos; solto em 50% para; solto em 90% termina; um toque basta para terminar |
| CA-5 | um bebê que não pediu para mamar | ofereço o leite | vira o rosto, e nada muda nele |
| CA-6 | um bebê que pediu para mamar | faço a fralda | ele aceita, continua pedindo para mamar, e a conta do dia não anda |
| CA-7 | 5 pedidos atendidos | olho o pedido | é dormir; antes de 5, puxar o sol também leva à noite, e puxar de volta traz o mesmo pedido |
| CA-8 | um bebê de noite | é ninado | dorme; dia, plantinha e noites sobem um; a conta zera; ao acordar pede para mamar, ou a fralda se já mamou duas vezes |
| CA-9 | um pedido esperando | passam os segundos, ou há erros | a ajuda sobe um degrau de cada vez e para na mãozinha |
| CA-10 | as listas | leio | todo cuidado tem passos de 2 a 5 segundos, gesto e objeto que existem; `day.js` não cita cuidado pelo nome; nada ali fala em hora |
| CA-11 | um bebê guardado | fecho e abro a página | volta igual |
| CA-12 | o bebê guardado estragado, com cópia da noite | abro | vem o da noite; sem cópia boa, vem um novo com quem é, nome e idade |
| CA-13 | duas janelas com o mesmo bebê | a atrasada grava | não grava por cima, e recebe o mais novo |
| CA-17 | ele acabou de mamar | puxo o sol | arrota primeiro, depois é ninado; puxar de volta desfaz |
| CA-18 | uma gravação que falhou uma vez, e outra janela que gravou depois | a primeira grava de novo | não passa por cima da outra |
| CA-19 | um cuidado tirado de uso | jogo, e abro quem o pedia | ninguém mais pede; quem já pedia consegue terminar |
| CA-20 | uma lista com linha nova | rodo os testes | falham enquanto o formato não subir |
| CA-14 | um bebê de formato mais novo | abro e tento gravar | não abre, e o que estava guardado continua intacto |
| CA-15 | um aparelho que não deixa guardar | jogo | funciona, e avisa que não está guardando |
| CA-16 | 200 bebês guardados, com 60 dias cada | abro um | leva menos de 1 segundo, e cada um tem menos de 20 mil bytes |

Testes: `prova-bebe/teste/day.test.js` (CA-1 a CA-10, CA-17, CA-19 e CA-20, sem navegador) e `prova-bebe/teste/keep.test.js` (CA-11 a CA-16 e CA-18).

## 3. Parte B: a tela (30/Dez/2026)

O dono respondeu "sim as 3 do bebê" em 30/Dez/2026: nome no segundo dia, até 40 créditos de imagem para a versão 1, e publicar esta
parte no endereço de prova. A página da prova vira a página do jogo, no mesmo endereço; o bebê vivo dela continua, no quarto.

### Regras

- **RN-15.** Começo: um cartão para cada bebê guardado, o último visitado primeiro, até três, e um cartão ✨ para um novo enquanto
  houver lugar. Na primeira vez só há o ✨. Nada se apaga.
- **RN-16.** Chegada: a criança dobra as três pontas da manta, uma de cada vez, arrastando ou tocando. Só depois escolhe a cor da
  manta e o tom de pele (ou 🎲) e segue com ✓. O bebê já está guardado quando a manta fecha.
- **RN-17.** No quarto, a gaveta mostra um cuidado no começo e mais um a cada pedido atendido, até três. O que ele pede está sempre
  entre eles. De noite só aparece ninar. (A contagem do primeiro dia é a da RN-28.)
- **RN-18.** Todo passo se faz arrastando, tocando ou pelo teclado. O desenho acompanha o passo: solto no meio, fica onde parou.
  Exceção: o passo que muda o bebê de lugar (colo, ombro, berço) volta ao começo se for solto antes de 90 %, para ele nunca ficar no ar.
  Um toque dado enquanto o cenário ainda troca não se perde. (O passo do paninho ou da mamadeira também volta: RN-33.)
- **RN-19.** Mamar: colo da mamãe, e a criança escolhe entre o paninho e a mamadeira. O bebê nunca mama deitado reto. Pedindo
  arroto, continua no colo até arrotar.
- **RN-20.** Fralda: um paninho cobre o bebê do começo ao fim, ele está sempre vestido, e a mão de um adulto fica ao lado.
- **RN-21.** Dormir: sem touca, de barriga para cima, no berço vazio. Balanço depressa só abre os olhos dele.
- **RN-22.** Boa noite: dois botões do mesmo tamanho, 👋 (volta ao começo) e ☀️ (mais um dia). Nada começa sozinho. Quem fecha a
  página com ele dormindo encontra a mesma tela ao voltar.
- **RN-23.** Na manhã do segundo dia ela dá o nome: apelidos prontos, 🎲 ou teclado. Pode pular, e a pergunta volta na manhã
  seguinte. O nome aparece no cartão e na tela de boa noite, e não sai do aparelho.
- **RN-24.** Depois de cada cuidado o bebê é guardado sozinho. Se o aparelho não guarda, uma nuvenzinha riscada avisa.
- **RN-25.** Cuidado que ele não quer: vira o rosto, o objeto volta, nada se perde. O sol pode ser puxado e devolvido a qualquer hora
  em que não há cuidado acontecendo.
- **RN-26.** Sem som nesta fatia. Palavras, só os apelidos e o campo do nome. Valem as regras da prova para carinho, olhar, piscar,
  "menos movimento", PNG no lugar de WebP e aparelho sem WebGL.

### Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-21 | a primeira visita | abro | só o cartão ✨; depois de criar um bebê e voltar, o cartão dele abre onde estava |
| CA-22 | a chegada | dobro as três pontas, arrastando ou tocando | a manta fecha, ele fica guardado, e só então aparecem as cores |
| CA-23 | as cores | escolho manta e pele, ou 🎲, e ✓ | o desenho muda na tela, e o bebê guardado tem a escolha |
| CA-24 | o quarto no primeiro dia | faço o que ele pede | a gaveta vai de um para dois e três cuidados, e o pedido está sempre nela |
| CA-25 | cada um dos quatro cuidados | faço com o dedo; depois só com toques; depois só com o teclado | termina nos três jeitos, e o pedido seguinte aparece |
| CA-26 | um passo no meio | solto | o desenho para onde está, e continua de lá quando volto |
| CA-27 | a mamada | escolho paninho, ou mamadeira | as duas terminam; o bebê está no colo o tempo todo; em seguida pede arroto, sem sair do colo |
| CA-28 | a fralda | olho cada passo | o paninho está sobre o bebê do começo ao fim |
| CA-29 | ninar | balanço devagar; depois depressa | devagar anda; depressa não anda e os olhos ficam abertos |
| CA-30 | o bebê no berço | olho | desenho sem touca, berço vazio, os dois botões do mesmo tamanho; nada muda sozinho em 5 segundos |
| CA-31 | ele dorme | fecho e abro a página; toco no cartão | a tela de boa noite de novo; ☀️ traz o dia seguinte |
| CA-32 | a manhã do segundo dia | escolho um apelido, escrevo um nome, ou pulo | o nome fica guardado e aparece no cartão; pulando, a pergunta volta na manhã seguinte |
| CA-33 | ele pede uma coisa | espero | corpo, balão, brilho na gaveta e mãozinha, nesta ordem; mais nada depois |
| CA-34 | ele não quer mamar | ofereço | vira o rosto, o objeto volta, o pedido é o mesmo |
| CA-35 | o sol | puxo até a lua e devolvo | aparece só ninar; devolvendo, volta o mesmo pedido |
| CA-36 | um dia inteiro sorteado | jogo do ✨ até a manhã seguinte | dá para chegar ao fim só tocando no que brilha |
| CA-37 | 320 x 568, 390 x 844, 844 x 390 e 1024 x 600, em cada tela | olho | nada rola, nada fica cortado, botão nenhum cobre outro nem o rosto do bebê, e todos têm 44 pontos ou mais |
| CA-38 | sem WebP; sem WebGL; sem lugar para guardar | jogo um cuidado | funciona nos três; no último a nuvenzinha aparece |
| CA-39 | as três línguas | abro em cada uma | nomes dos botões e apelidos mudam; sem erro e nada pedido fora do site |
| CA-40 | três bebês guardados | abro | três cartões e nenhum ✨ |
| CA-41 | os arquivos | olho | fora da estante e de `sw.js`; imagens até 400 KB, cada WebP com cópia PNG |
| CA-42 | o nome pela metade | abre o teclado do aparelho, ou viro o aparelho | o que escrevi continua lá, e o campo e o ✓ ficam à vista |
| CA-43 | tela deitada e baixa (568 x 320, 740 x 300, 844 x 340, 667 x 375), três cuidados | olho | a gaveta não cobre o sol nem o rosto |
| CA-44 | um dedo parado na tela | espero; toco no que ele pede com outro dedo | a ajuda aparece, o cuidado começa e anda |
| CA-45 | as três pontas da manta | dobro uma de cada vez | cada uma muda o desenho sobre ele (mais de 10 % dos pontos) |
| CA-46 | a boa noite antes do nome | toco duas vezes depressa no ☀️ | a tela do nome fica (o ✓ vazio e o "depois" só valem 0,7 segundo depois de a tela aparecer) |

Testes: `prova-bebe/teste/game.test.js` (CA-21 a CA-40, CA-42 a CA-46), `baby.test.js` (o bebê vivo, no quarto) e `files.test.js` (CA-41).
**Sem teste automático:** se dá vontade de cuidar; velocidade no tablet de verdade (engrenagem).

**Saem da página, com a prova:** trocar a cor do macacão (volta na fatia da roupinha) e a mamadeira solta no tapete, porque ele mamava
deitado. Os critérios da prova sobre isso (CA-4 a CA-8, CA-13 na parte da roupa, CA-19 e CA-20 de `bebe-prova-viva.md`) deixam de valer.

## 4. Fora desta fatia

Velinha, segunda idade, manias, roupas, banho, papinha, berçário pintado, baú, cartão, álbum, plantinha na janela, sons, aba "Tela inteira".

## 5. Histórico

- 29/Dez/2026: ficha criada, parte A.
- 30/Dez/2026: revisão independente ("ainda não"): 5 achados reproduzidos, nenhum alto. Todos consertados, cada um com teste antes
  (CA-17 a CA-20, e casos novos em CA-3, CA-12 e CA-13).
- 30/Dez/2026: respostas do dono às três perguntas; parte B escrita (RN-15 a RN-26, CA-21 a CA-41).
- 30/Dez/2026: revisão independente da tela (parte B), uma rodada: "ainda não", 13 achados reproduzidos, 1 alto. Passou do limite de 5, então
  a fatia foi quebrada: os cinco mais sérios consertados aqui, cada um com teste vermelho antes (CA-42 a CA-46); os oito menores ficam na parte C.
- 30/Dez/2026: parte C ("Fazer os oito acertos", dono): os oito achados menores viraram regras (RN-27 a RN-34) e critérios (CA-47 a CA-56),
  com teste vermelho antes; 12 erros plantados são pegos. O CA-24 passou a exigir 1, 2, 3; o CA-26 usa o lencinho.

## 6. Parte C: os oito achados menores da revisão (30/Dez/2026, "Fazer os oito acertos")

### Regras

- **RN-27.** Cada cor escolhida, da manta ou da pele, é guardada na hora, e o dado também. Sair antes do ✓ não perde a escolha.
- **RN-28.** (substitui a contagem da RN-17) No primeiro dia, no tapete, a gaveta tem um cuidado, depois dois, depois três. O arroto
  no colo não conta como pedido novo.
- **RN-29.** O nome aparece inteiro, sem "…", no cartão e na boa noite: a letra diminui (até 10 pontos no cartão e 12 na boa noite) e o
  nome pode ocupar duas linhas. Três linhas só com vinte letras muito largas no cartão, ou com emojis.
- **RN-30.** Sem WebGL o bebê tem o tom de pele escolhido também no tapete e no trocador.
- **RN-31.** A nuvenzinha "não guarda" nunca fica sobre o rosto, o balão, a gaveta, o sol, o nome ou os botões 🏠 🚪.
- **RN-32.** Nunca há mais de três bebês guardados: quem dobra a manta do quarto bebê (duas abas) volta ao começo, sem perder nenhum
  dos três. Um bebê que esta versão não sabe abrir ocupa o seu lugar: com três guardados não há ✨, e nesse caso aparece o botão ↻,
  que carrega o jogo de novo. As cores só aparecem depois de o bebê estar guardado.
- **RN-33.** Paninho ou mamadeira se escolhe com o passo parado no começo. Com o passo andando (sozinho ou no dedo), tocar no outro
  não muda nada; enquanto ele volta ao começo, o toque no outro já vale. Solto
  antes de 90 %, o passo volta ao começo, como os outros passos que mudam o desenho do colo (emenda da RN-18: o `stays` sai).
- **RN-34.** Só com o teclado, o foco vai sozinho para a ponta seguinte da manta e, no fim, para as cores.

### Critérios

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-47 | as cores | escolho a manta, depois a pele, e saio pelo 🏠 sem o ✓; depois o dado | cada escolha fica guardada na hora, e o cartão dele está no começo |
| CA-48 | o primeiro dia | faço o que ele pede | no tapete a gaveta mostra 1, depois 2, depois 3 cuidados |
| CA-49 | nomes "Maria Eduarda", "Estrelinha da Manhã" e vinte letras M, nos quatro tamanhos e em 568 x 320 | olho o cartão e a boa noite | o nome está inteiro, dentro do cartão e da tela, sem cobrir o rosto |
| CA-50 | sem WebGL, o tom de pele mais escuro | olho o tapete | a bochecha muda de cor com o tom, como com WebGL |
| CA-51 | o aparelho deixa de guardar, nos mesmos cinco tamanhos | olho o quarto com o balão, e a boa noite com nome comprido | a nuvenzinha não cobre nada do que a RN-31 lista, e está inteira na tela |
| CA-52 | dois bebês guardados e duas abas no começo | ✨ nas duas e dobro a manta nas duas | três guardados; a segunda aba volta ao começo com três cartões e sem ✨ |
| CA-53 | a mamada, no passo do paninho | arrasto até a metade e solto; depois toco no paninho e, no meio, na mamadeira | solto, volta ao começo em menos de 1 segundo; o toque na mamadeira não muda a escolha nem zera o passo |
| CA-54 | a chegada, só com o teclado | Tab até a ponta e Enter, três vezes | depois de cada dobra o foco está na ponta seguinte; no fim, num botão das cores |
| CA-55 | ele pede a fralda | espero | o que brilha na gaveta é a fralda; dentro do cuidado, brilha a coisa do passo, também a fralda usada (sem quadrado amarelo atrás) |
| CA-56 | o passo "no ombro" | arrasto até a metade e solto | volta ao começo e ele continua no colo |

Testes: `prova-bebe/teste/game.test.js` (CA-47 a CA-56; o CA-24 passa a exigir a ordem 1, 2, 3; o CA-26 usa o lencinho; o CA-25 pelo teclado
anda com Tab) e `keep.test.js` (RN-32). **Sem teste automático:** o corpo que pede primeiro (CA-33).
