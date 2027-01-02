# Ficha: personagem pintada que anda, na Purpurina Nova Era

App: kids (Bolinho de Chuva) · Unidade: `purpurina-nova` (boneca, desfile, Baladinha, GIF) · Versão base: 0.9.22 · Pendência: #105
Estado: **fatia 1 no jogo (0.10.0); fatia 2 com o "pode" do dono em 23/Dez/2026 ("Pode tirar tudo do antigo. O antigo ficou no versão anos 80. Coloca o Nova Era com as coisas novas só"), seção 10; fatia 3 na 0.12.0, seção 11; fatia 4 na 0.13.0, seção 12; fatia 5 na 0.14.0, seção 13.**
Arquivos da fatia 1: `painted-rig.js` (esqueleto e desenho), `painted-show.js` (roupas, cabelos, tempo do desfile e botões), `painted/` (44 imagens), tela `#painted` no `index.html`, teste `teste/pintada.test.js`.

## 1. Para que serve
Hoje a boneca é um desenho montado por código, e o dono achou o andar "não natural". A proposta: a personagem passa a ser uma
**pintura** cortada em peças (cima, pernas com calçado, saia, cabelo) que vestem o mesmo **esqueleto**. O esqueleto anda, para,
faz pose e dá tchau; toda roupa pintada na mesma pose já nasce andando, sem gerar vídeo e sem custo por roupa.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só na Nova Era; a 80's não muda | 🟢 | dono, 23/Dez/2026 |
| RN-2 | Nada entra no jogo antes de o dono aprovar a prova | 🟢 | dono, 23/Dez/2026 |
| RN-3 | Braços, pernas e cintura em proporção normal; o pé que apoia não escorrega; nenhuma perna "fantasma" | 🟢 | dono, Nov e Dez/2026 |
| RN-4 | Toda mudança de movimento é suave (andar, parar, pose), sem salto | 🟢 | dono, Dez/2026 |
| RN-5 | Menos botões e mais roupas | 🟢 | dono, Dez/2026 |
| RN-6 | Na Nova Era só a personagem pintada, os cenários pintados e os ícones 3D: nenhuma tela mostra a boneca antiga | 🟢 | dono, 23/Dez/2026 |
| RN-7 | Look guardado continua abrindo: cada peça antiga vira a pintada mais parecida; nada guardado é apagado | 🟢 | recomendação aceita com a fatia 2 |
| RN-9 | O novo fica onde a criança toca: Brincar livre veste a pintada, e Desfilar! desfila com a roupa que ela montou | 🟢 | dono, 23/Dez/2026 (viu o desfile antigo e achou que nada tinha mudado) |
| RN-8 | Com "menos movimento" ligado, ou sem WebGL, ela aparece parada, inteira e vestida | 🟡 | regra de hoje (modo calmo) |

## 3. O que acontece com o que existe hoje
| Hoje | Destino |
|---|---|
| Menina de 6 a 10 anos | Fatia 1 |
| Vestidos (13), blusas (14), saias (8), calças (9), sapatos (28), cabelos (42) | Entram pintados aos poucos; 12 roupas e 6 cabelos já pintados |
| Cor da pele, do cabelo, dos olhos e da roupa | Pele, cabelo e roupa: fatia 2, trocadas por código sobre a pintura (provado em 23/Dez/2026). Olhos: saem até a fatia 3 |
| Formato de rosto, nariz, testa, olhos, distância dos olhos e boca (38 opções) | **Saíram da Nova Era** (o rosto é pintado); continuam na 80's. Decisão do dono |
| Tipo de corpo (6) | Fora por enquanto: a fatia 4 traz as idades, um corpo por idade |
| Maquiagem, unhas, glitter, adesivo | Fatia 3, como camada sobre o rosto |
| Joias, óculos, laço, chapéu, bolsa, cinto, capa | Fatia 3, presos ao osso certo |
| Menino e as outras idades | Fatia 4, seção 12: cabeças pintadas do menino; idade é proporção do esqueleto |
| Bigode | **Fora da Nova Era** (dono, 24/Dez/2026: "tira o bigodudo"); continua só na 80's |
| Mechas, estampa | Fora por enquanto |
| 13 cenários, músicas, foto, TV | Ficam como estão |
| Desfile | Fatia 1: vem do fundo, para, pose, tchau, próxima roupa. **Sem volta de costas** no começo |
| Baladinha e GIF | Fatia 2, com o mesmo esqueleto |

## 4. Fatias (uma por vez, cada uma com o "pode" do dono)
1. **Desfile pintado**: menina, as 12 roupas e os 6 cabelos já pintados, piscar. Aberto pelo botão "👗 Desfile novo" do menu; o desfile de hoje fica como está. Sem tocar em nada, ela troca de roupa sozinha a cada volta; quem escolhe uma roupa ou um cabelo fica com ele.
2. **Só o novo**: a pintada em todas as telas; blusa e parte de baixo separadas (11 × 11), 6 cabelos, cores; desafios, Baladinha, foto, GIF, TV e looks guardados com ela. Detalhe na seção 10.
3. **Acessórios e maquiagem**.
4. **Menino e idades** (seção 12).
5. **De costas** (seção 13): volta completa.

## 5. Critérios de aceite da fatia 1
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | cada roupa com cada cabelo | desenha parada | uma figura só, sem buraco, sem pedaço solto, pés no chão |
| CA-2 | ela andando | mede o pé de apoio | o pé anda junto com o chão (diferença de até 2 pontos num quadro de 1.280) |
| CA-3 | o desfile inteiro, 60 quadros por segundo | mede cada junta | a mudança de velocidade entre dois quadros não passa de 4 pontos |
| CA-4 | ela em qualquer quadro | mede braços e pernas | o comprimento de cada osso é sempre o mesmo |
| CA-5 | ela parada por 10 s | observa os olhos | pisca, e a pálpebra desce de cima para baixo (sem transparência) |
| CA-6 | uma cor de pele, cabelo ou roupa | troca a cor | muda só aquela parte (**passou para a fatia 2**) |
| CA-7 | "menos movimento" ligado ou WebGL desligado | abre o desfile | ela aparece parada e vestida |
| CA-8 | sem internet, depois de instalado | abre o desfile | tudo aparece |
| CA-9 | botões novos, em PT, EN e ES | toca em cada um | tem o nome certo e faz o que diz |

## 6. Desempenho desde o desenho
| Item | Hoje na prova | Limite |
|---|---|---|
| Peso por peça | 7 a 44 KB (WebP) | 60 KB |
| Peso da fatia 1 (12 roupas, 6 cabelos) | 44 imagens somam 1,1 MB | 1,2 MB, baixado uma vez |
| Peças na memória de vídeo | só as que ela está vestindo | até 9 camadas |
| Tempo por quadro | conta do movimento: 0,5 ms (2,8 ms com o processador 6 vezes mais lento); **pintar na tela ainda não foi medido num celular ou tablet de verdade** | 16 ms num celular comum, 33 ms no tablet Fire |
| Trocar de roupa | 0,1 s (0,7 s com o processador 6 vezes mais lento), com a luz baixa | 1 s |

Medir no tablet Fire é o primeiro passo depois do "pode": se ficar lento, a malha fica mais larga e o quadro menor.

## 7. Segurança e LGPD
Pinturas de personagem inventada, geradas uma vez e servidas pelo próprio site. Nenhuma foto, nenhuma pessoa real, nenhuma chave
e nenhuma chamada externa no jogo. As fotos de referência do dono nunca entram no repositório.

## 8. Fora desta versão
Vídeo gerado, boca que fala, vento, roupa que o usuário desenha, mudança na 80's.

## 9. Histórico
| Data | O que mudou | Quem pediu |
|---|---|---|
| 02/Jan/2027 | Seção 27 (RN-111 a RN-117, PL-1 a PL-8): a plateia do desfile, com movimento, e a sombra embaixo de cada tênis; seção 25 ganha RN-118, RN-119 e CN-11 a CN-13 (laços inteiros, um pescoço só) | Dono |
| 02/Jan/2027 | Seção 26 (RN-103 a RN-110, CP-1 a CP-11): na Baladinha o pé que a segura fica no chão (o boneco anda de lado), a cabeça vira no máximo 18 graus numa dança e o cabelo comprido não abre degrau no ombro | Dono |
| 01/Jan/2027 | Revisão independente da 0.34.0 ("não pode publicar", 1 achado alto reproduzido): RN-94 e CM-10, o chapéu cortado de frente antes da primeira volta (teste vermelho antes do conserto). As danças mudam em todo quadro com o quadril virado (RN-91): os 26 passos foram desenhados com o motor antigo e com o novo, lado a lado, e olhados um por um; nenhuma diferença que se veja além do cabelo comprido mais para trás do ombro. Ficou sem teste que morde, anotado na PENDENCIAS #165: RN-83 (gola), RN-84, RN-87 e duas partes da RN-92. |
| 01/Jan/2027 | Pedido do dono depois da 0.34.0 ("faça o giro do rosto bom"): seção 25, a cabeça de três quartos na volta (RN-95 a RN-102, RN-118 e RN-119, CN-1 a CN-13); muda o CK-5 da seção 21 (45 graus sai da lista do "nada muda"). Pinturas novas, com o "vamos em frente" dele para o crédito de imagem | Dono |
| 01/Jan/2027 | Seção 24 (RN-91 a RN-93, CM-7 a CM-9), segunda rodada da volta olhada quadro a quadro: na volta para a frente o cabelo comprido não vira um bloco escuro atrás do ombro, o rosto troca de pintura de um instante para o outro (a cortina não passa mais por olhos, nariz e boca) e, de costas, não sobra tira do rosto na borda da cabeça. Mudam de texto a RN-85 e a RN-86 da seção 23 (o empurrão de 46 pontos depende do ângulo do corpo; a cortina passa só pelo cabelo, com borda de 12 pontos); nenhum critério antigo mudou | Dono (a filha: fica muito estranha quando gira) |
| 01/Jan/2027 | Seção 23 (RN-83 a RN-90, CM-1 a CM-6): a volta olhada quadro a quadro, a começar pela tela de abertura: nada esticado em linhas, braço fechado, cabelo comprido atrás das costas, troca da cabeça sem transparência, quadril e pernas de lado. Completa a RN-67 (como a pintura de lado entra e a cabeça redonda sai); nenhum critério antigo mudou | Dono (a filha: fica muito estranha quando gira) |
| 30/Dez/2026 | 0.31.0 (seção 21, RN-66 a RN-73, CK-1 a CK-18): a cabeça vista de lado na volta, com uma pintura de lado para cada uma das 12 cabeças (PENDENCIAS #154, pedido 4) | Dono ("Pode fazer a amostra", depois "Pode fazer as 11") |
| 30/Dez/2026 | 0.32.0 (seção 22, RN-74 a RN-82, CL-1 a CL-17): chapéu, óculos, maquiagem e pintura de rosto vistos de lado na volta (PENDENCIAS #154, continuação do pedido 4) | Dono ("Pode fazer direto, vai em frente.") |
| 24/Dez/2026 | Fatia 5 (seção 13): a volta de costas (0.14.0). CE-3 separa o limite do tronco (40%) do da cabeça (55%), como o teste já media | Dono ("Pode fazer a volta de costas também") |
| 24/Dez/2026 | Fatia 3 (seção 11): acessórios e maquiagem | Dono ("Pode começar pela maquiagem e pelos acessórios") |
| 26/Dez/2026 | 0.22.0 (seção 20): pés vivos; menino de braços cruzados | Dono, com 10 fotos de pose |
| 26/Dez/2026 | 0.24.0 (RN-51, RN-56, CI-7): lista eletrônica da Baladinha, shuffle a partir de 122 | Dono ("eletrônica que minha filha gosta") |
| 26/Dez/2026 | 0.25.0 (RN-50e, CI-16, CI-17): três passos a mais, 26 no total | Dono ("Adiciona todos") |
| 26/Dez/2026 | 0.23.0 (seção 19, RN-50d, CI-14): sequência do Astronomia, o 23º passo | Dono ("Pode") |
| 24/Dez/2026 | Capa, ícone e tela "Carregando" novos (CB-13); sala da TV com 6 letras (CB-10) | Dono ("deixar a capa mais moderna, aquele ícone quando está carregando") e revisão independente |
| 23/Dez/2026 | Fatia 2 (seção 10): sai tudo o que era da boneca antiga; RN-6 trocada, RN-9 nova | Dono ("Pode tirar tudo do antigo") |
| 23/Dez/2026 | Fatia 1 construída e publicada; as cores (CA-6) passam para a fatia 2, para as filhas do dono poderem ver já | Dono ("Você consegue publicar para eu mostrar para minhas filhas", "publicar então") |
| 23/Dez/2026 | Ficha criada como proposta, com a prova pronta | Dono ("Pode", 23/Dez) |

## 10. Fatia 2: só o novo (0.11.0)
**Um visual** = blusa (11), parte de baixo (6 saias e 5 calças), cabelo (6), cenário (13), cor da pele (6), do cabelo (7), da blusa e
da parte de baixo (a da pintura ou 8 cores). São 121 roupas montáveis, fora as cores. 12 conjuntos prontos.
Arquivos: `painted-look.js` (o que existe, conversão, sorteio, desafios), `painted-rig.js` (esqueleto), `painted-stage.js` (palco: parada,
desfile, dança, foto, quadros do GIF), `painted/` (77 imagens; `mask-*` diz onde é pele, cabelo e tecido).

| Tela | O que tem |
|---|---|
| Abertura e menu | Ela viva (respira, pisca, muda o peso, mão na cintura, tchau). Menu sem o botão "Desfile novo": o desfile é o do estúdio |
| Estúdio (Brincar livre) | Abre direto no último visual. 6 abas com ícone 3D: Conjuntos, Blusas, Saias e calças, Cabelo, Pele, Cenário; miniaturas e bolinhas de cor; ⋯ com desfazer, surpresa, começar de novo e música. No cabelo e na pele a câmera chega perto. Toque nela: tchau |
| Desfile | A roupa montada, na passarela pintada; estrelas, confete e aplausos; Arrumar mais, Foto, GIF, Guardar |
| Desafios (8) | Praia, Baile, Show, Piquenique, Pijama, Neve, Aniversário, Sereia: 3 dicas que dá para cumprir com as peças pintadas |
| Baladinha | Ela e duas amigas dançando no palco pintado; toque troca a luz e o passo; GIF |
| Meus looks | Só os guardados, em cartões pintados; Vestir e Apagar |
| TV | Os jogadores pintados. No celular, a instrução manda abrir solverone.com.br/kids (o endereço curto /tv/purpurina abre a 80's) |

**Sai da Nova Era (continua na 80's):** formatos de rosto, nariz, testa, olhos e boca; cor dos olhos; maquiagem, unhas e glitter; joias, óculos,
laços, chapéus, bolsas e capas; menino, idades e corpos; estampas e mechas; sapato separado da roupa; estilos e personagens prontas; vistas de lado;
zoom de mão; vídeo girando; foto com IA; jurados e fogos do desfile; desafios Noite das joias e Cabelo maluco.
Joias, maquiagem e acessórios voltam pintados na fatia 3.

| # | Dado | Quando | Então |
|---|---|---|---|
| CB-1 | os arquivos da Nova Era | procura a boneca antiga | nenhum arquivo, chamada ou estilo dela; nenhuma imagem sem uso; tudo na lista do modo sem internet |
| CB-2 | cada blusa com cada parte de baixo e cada cabelo | desenha | uma figura só, sem buraco, pés no chão |
| CB-3 | uma cor de pele, cabelo, blusa ou parte de baixo | troca | muda só aquela parte |
| CB-4 | abertura, menu, estúdio, desfile e Baladinha | observa 1 s | a pintada aparece e se mexe |
| CB-5 | ela parada ou dançando, 60 quadros por segundo | mede cada junta | sem salto (4 pontos parada, 8 dançando) e ossos do mesmo tamanho |
| CB-6 | uma roupa montada no estúdio | toca em Desfilar! | ela desfila com essa roupa |
| CB-7 | cada botão, em PT, EN e ES | toca | tem o nome certo e faz o que diz |
| CB-8 | looks e o "último visual" da versão antiga | abre | viram a pintada mais parecida; o que estava guardado não é apagado |
| CB-9 | foto e GIF | faz | imagem com ela, o cenário e o nome do jogo; GIF que se mexe |
| CB-10 | celular na TV, da Nova Era ou da 80's | muda a roupa | a TV mostra a pintada com a roupa mais parecida |
| CB-11 | "menos movimento", sem WebGL, memória de vídeo perdida ou peça que não chegou | usa o jogo | ela continua inteira e vestida, os botões funcionam |
| CB-12 | cada desafio | veste o que as dicas pedem | 3 estrelas; começa com menos de 3 |
| CB-13 | a capa e a tela "Carregando" (dono, 24/Dez/2026: "deixar a capa mais moderna, aquele ícone quando está carregando") | abre o jogo | capa de ponta a ponta com ela de roupa de festa; carregando rosa com o retrato dela; o ícone é ela |

Desempenho: imagens novas 1,2 MB (limite 1,3 MB), baixadas uma vez; saem 41 ícones e a boneca (cerca de 0,5 MB). Um motor de desenho só para todas
as telas; trocar uma peça refaz só aquela peça. Se a tela ficar lenta (média acima de 40 ms por quadro), o palco desenha menor. No tablet Fire
ainda não foi medido. Persistência: `purpurinaNova.atual` e `.looks` no aparelho; dado pessoal: nenhum.

## 11. Fatia 3: acessórios e maquiagem (0.12.0)
**Duas abas novas** no estúdio, nada mais de botão: 👑 Acessórios e 💄 Maquiagem. Tocar põe; tocar de novo tira. Os nomes
debaixo dos ícones ficam curtos para caber em 8 abas no celular (Looks, Extras, Make, Fundo); o leitor de tela ouve o nome inteiro.

| Onde | O que tem (um de cada linha por vez) | Preso a |
|---|---|---|
| Cabeça (9) | laço rosa, tiara, coroa de flores, orelhas de gatinho, chapéu de palha, boina, gorro, unicórnio, estrelinhas | cabeça |
| Óculos (6) | coração, redondo, estrela, gatinho, de sol, vermelho | cabeça, por cima dos olhos |
| Brincos (4) | pérola, coração, estrela, argola | orelhas |
| Colar (4) | pérolas, coração, bolinhas, estrela | peito |
| Costas (4) | asas de borboleta, de anjo, de fada (batem devagar), capa com fecho dourado no pescoço | peito, atrás de tudo |
| Bolsa (4) | coelho, coração, morango, brilho, com alça atravessada | tronco |
| Maquiagem | batom, sombra e blush, cada um com 6 cores (bolinhas); pintura no rosto (6): borboleta, arco-íris, flores, estrelas, corações, pedrinhas | rosto e pálpebra |

O visual ganha 10 campos: `head`, `glasses`, `ears`, `neck`, `back`, `bag`, `lips`, `shadow`, `cheeks`, `paint`; `none` = sem.
Conjuntos prontos já vêm com acessórios (a princesa com a tiara, a fada com as asas) e não mexem na maquiagem. A surpresa às vezes põe
acessório. Volta o desafio "Noite das joias". Looks guardados na versão antiga recuperam o acessório e a maquiagem mais parecidos.
A cor da maquiagem é calculada sobre a pintura (máscara de boca, pálpebra e bochecha): mantém luz e sombra e serve para as 6 peles.

**Quem vê o quê:** igual para todos, sem login; tudo fica no aparelho. Dado pessoal: nenhum.
**Fora desta versão:** unhas, anel, pulseira, cinto, óculos de grau de outras formas, cor dos olhos, delineado, cor do acessório.

| # | Dado | Quando | Então |
|---|---|---|---|
| CC-1 | cada acessório com cada cabelo | desenha | aparece no lugar (centro no eixo da cabeça ou do peito), não tampa olho nem boca (fora os óculos) e não corta na borda da pintura |
| CC-2 | uma cor de batom, sombra ou blush | troca | muda só boca, pálpebra ou bochecha; nas 6 peles a diferença se vê |
| CC-3 | ela pisca com sombra ou pintura | fecha os olhos | a pálpebra fechada tem a mesma sombra; a pintura não some |
| CC-4 | ela andando, parada e dançando, com tudo | mede quadro a quadro | acessório da cabeça anda com a cabeça; sem salto; asas batem |
| CC-5 | as abas novas, em PT, EN e ES | toca num acessório e toca de novo | põe e tira; o botão mostra o que está em uso; o nome está certo |
| CC-6 | look antigo, da 80's ou guardado, com laço, óculos, batom… | abre | o mais parecido aparece; valor desconhecido vira "sem" |
| CC-7 | sem WebGL, foto, GIF, cartões, TV | usa com acessórios | tudo aparece igual |
| CC-8 | cada conjunto e o desafio novo | veste | os acessórios do conjunto entram; o desafio começa com menos de 3 estrelas e chega a 3 |
| CC-10 | outra cor de pele, em cabelo escuro | troca | o cabelo não muda de cor e as duas orelhas mudam; cílios e sobrancelhas continuam escuros (na 0.11.0 o chanel ganhava manchas) |
| CC-9 | os arquivos | mede | cada acessório até 25 KB; `painted/` até 1,7 MB; tudo na lista do modo sem internet |

**Desempenho desde o desenho:** só as peças vestidas são baixadas para a memória (até 3 camadas a mais: costas, rosto, tronco); as miniaturas da aba
são os próprios arquivos. Trocar um acessório refaz só a camada dele. Limite por troca: 1 s com o processador 6 vezes mais lento.

## 12. Fatia 4: menino e idades (0.13.0)
Pedido do dono, 24/Dez/2026: "Ok mas tira o bigodudo" (resposta a "posso começar pelo menino e pelas outras idades?") e "Os meninos
estão muito femininos". A primeira pintura do menino foi refeita: sem cílios, sem batom, sobrancelha grossa, queixo e ombro mais largos.

| Regra | O que vale |
|---|---|
| RN-10 | O menino tem cara de menino: sem cílios, sem maquiagem, cintura reta, ombro mais largo. **Nenhum bigode, barba ou sombra no rosto** |
| RN-11 | Nenhum botão novo: a aba "Pele" vira **"Quem é"**: menina ou menino, 4 idades (até 5, 6 a 10, 11 a 15, 16 ou mais) e 6 peles |
| RN-12 | Menino: 6 cabelos só dele (curto, cachinhos, raspado, espetado, topete, black power). Menina: os 6 dela. A cor vale para os dois |
| RN-13 | 6 roupas novas, em cima e embaixo, só para o menino (RN-36): futebol, terno, super-herói, dinossauro com bermuda, xadrez com bermuda, astronauta. Gorro e chapéu de palha ganham uma cópia azul |
| RN-14 | Para o menino, só as roupas, os acessórios e os conjuntos dele (mudou na 0.18.0, RN-36). A maquiagem mostra só pinturas de rosto |
| RN-15 | Quem troca para menino com roupa só de menina ganha a roupa de futebol; quem troca para menina com roupa só de menino ganha a blusa de babado e o jeans; desfazer traz tudo de volta |
| RN-16 | Surpresa: respeita quem é, a idade e a pele; o menino só recebe peças dele |
| RN-17 | Desafios: os mesmos 9 lugares; para o menino, as dicas (e às vezes o nome) mudam para peças dele |
| RN-18 | Idade é proporção (cabeça, tronco, pernas, braços, pés) no esqueleto; a pintura é a mesma. Pequena: cerca de 4 cabeças de altura; 6 a 10: 5,3; 11 a 15: 6; adulta: 6,6 |

O visual ganha 2 campos: `who` (`girl`, `boy`) e `age` (`little`, `kid`, `teen`, `grown`). Look sem esses campos: menina de 6 a 10, como era.
**Quem vê o quê:** igual para todos, sem login; tudo fica no aparelho. Dado pessoal: nenhum.
**Fora desta versão:** bigode, barba, tipo de corpo, cor dos olhos, mechas, volta de costas, rosto próprio por idade.

| # | Dado | Quando | Então |
|---|---|---|---|
| CD-1 | menina e menino, 4 idades, cada cabelo | desenha | uma figura só, sem buraco, pés no chão, nada cortado; entre o nariz e a boca e no queixo do menino, só pele |
| CD-2 | as 4 idades | mede | cabeças de altura: 3,6 a 4,4 · 5 a 5,6 · 5,7 a 6,4 · 6,2 a 7; da menor para a maior a altura cresce |
| CD-3 | cada idade andando, parada e dançando | mede quadro a quadro | osso sempre do mesmo tamanho, sem salto, o pé de apoio anda com o chão |
| CD-4 | a aba "Quem é", em PT, EN e ES | toca em cada botão | nome certo, muda só aquilo, mostra o que está em uso |
| CD-5 | menina de princesa | troca para menino e desfaz | menino de futebol, cabelo dele, sem maquiagem; desfazer devolve a princesa |
| CD-6 | menino, em cada aba | abre | cabelos e conjuntos só os dele, roupas dele primeiro, só pintura de rosto |
| CD-7 | surpresa e desafios com o menino | usa | só peças dele; todo desafio começa com menos de 3 estrelas e chega a 3 |
| CD-8 | look antigo de menino, da 80's | abre | menino, com a idade e o cabelo mais parecido |
| CD-9 | acessórios no menino | veste | chapéu na cabeça, óculos nos olhos, brinco na orelha; olho e boca livres |
| CD-10 | sem WebGL, foto, cartões, TV, Baladinha, desfile | usa o menino e as idades | aparecem iguais |
| CD-11 | os arquivos | mede | peça até 60 KB; miniaturas até 340 KB; `painted/` até 2,4 MB; tudo na lista do modo sem internet |
| CD-12 | menino escolhido dentro de um desafio | vai para o próximo desafio, para a lista e para o Brincar livre | os desafios seguem com ele (idade e pele também); o Brincar livre fica como estava; o controle da TV não perde o lugar |

**Desempenho desde o desenho:** a idade não baixa nem refaz imagem nenhuma: são números do esqueleto. O menino baixa cabeça e olhos dele (cerca de
20 KB). Uma cópia só dos olhos fechados serve aos 6 cabelos. Limite por troca: o mesmo da seção 11.
**Conta das pinturas:** 21 imagens na segunda etapa; 6 cabeças saíram com o rosto errado (engano da conversa) e as 6 do menino foram refeitas a pedido do dono.

## 13. Fatia 5: a volta de costas (0.14.0)
Pedido do dono, 24/Dez/2026: "Pode fazer a volta de costas também".

| Regra | O que vale |
|---|---|
| RN-19 | No desfile ela chega, faz a pose, dá meia-volta com passinhos, mostra as costas, completa a volta e termina de frente, com tchau |
| RN-20 | A volta tem volume: cabeça, tronco, braços, pernas e sapato giram como corpo redondo, nunca como folha de papel que afina ou carta que vira |
| RN-21 | De costas não aparece rosto, estampa da frente, botão, laço nem cadarço: cada blusa, calça, saia (a que tem frente) e cabelo tem as suas costas, na mesma cor escolhida |
| RN-22 | O que fica nas costas passa para a frente de tudo: asas, capa, cabelo comprido e a alça da bolsa. Óculos, pintura e pingente somem |
| RN-23 | Nenhum botão novo: na tela de vestir, no menu e no fim do desfile, um toque nela dá tchau e o toque seguinte dá a voltinha. De perto (abas de rosto e cabelo) o toque só dá tchau |
| RN-24 | As costas são feitas por código a partir das pinturas que o jogo já tem: nenhuma imagem nova gerada, nenhum crédito gasto |

**Quem vê o quê:** igual para todos, sem login; tudo no aparelho. Dado pessoal: nenhum.
**Fora desta versão:** andar de costas ou de lado, volta na Baladinha, girar com o dedo, acessório próprio para as costas.

| # | Dado | Quando | Então |
|---|---|---|---|
| CE-1 | a volta, nas 4 idades, 60 quadros por segundo | mede cada junta | sem salto, osso sempre do mesmo tamanho; o pé que apoia gira no lugar e não escorrega; sempre um pé no chão |
| CE-2 | cada cabelo, de costas | desenha | nenhum olho nem boca; a cabeça tem a cor do cabelo |
| CE-3 | cada blusa e cada parte de baixo, em 12 pontos da volta | desenha | uma figura só, sem buraco; de lado a cabeça nunca fica com menos de 55% da largura da frente (sem contar maria-chiquinha) e o tronco com menos de 40% (de frente entram ombro e manga) |
| CE-4 | dois quadros seguidos da volta | compara | a imagem muda aos poucos: nenhum estalo ao passar de frente para costas |
| CE-5 | cor de pele, cabelo e roupa trocada | vira de costas | as costas têm a mesma cor da frente |
| CE-6 | asas, capa, cabelo comprido, bolsa, chapéu, óculos | vira de costas | asas, capa e cabelo tampam as costas; chapéu continua; óculos somem |
| CE-7 | um toque nela, e outro | no menu, na tela de vestir e no fim do desfile | tchau, depois a volta; de perto só tchau; no meio da volta o toque não corta o giro |
| CE-8 | "menos movimento" ou sem WebGL | desfila e toca | fica de frente, inteira |
| CE-9 | foto e GIF do desfile | salva | a foto sai de frente; o GIF mostra a volta |
| CE-10 | os arquivos | mede | cada peça de costas até 40 KB; `painted/` até 3,8 MB; tudo na lista do modo sem internet |
| CE-11 | de frente, parada e andando | compara com a versão anterior | igual |

**Desempenho desde o desenho:** as costas só são baixadas para a memória quando a frente já está na tela, e só as peças vestidas; se ainda não
chegaram, a volta espera. Na volta cada peça desenha a metade virada para quem olha. Limite: a volta não cai abaixo da velocidade do andar em mais de um terço.
Medido em 24/Dez/2026 no navegador sem placa de vídeo: andando 29 a 31 quadros por segundo, na volta 21 a 24. Não medido no tablet Fire.

**Revisão independente (24/Dez/2026):** 6 achados; 5 viraram teste vermelho e conserto: roupa trocada no meio da volta espera as costas chegarem
(antes, a pintura da frente dobrava sobre si mesma); óculos, colar e cintura não dependem mais do que ela vestiu antes; costas que não chegaram são
pedidas de novo; costas que não cabem na memória não param a boneca. O sexto é a largura do tronco (blusas de babado, glitter e cetim ficam com 45% a
52% de lado, dentro do limite de 40% do CE-3).

**Movimento:** a volta dura 4,2 segundos; nenhuma junta acelera mais do que 4 pontos por quadro, o mesmo limite do desfile (CA-3).

**Como ficou:** cada peça é uma casca redonda (a malha segue o contorno da pintura), com a pintura da frente na metade que olha para você e a de
trás na outra; na emenda as duas vão meio caminho uma para a cor da outra. As pinturas de trás (`painted/behind-*.webp`, 49 arquivos, 595 KB) saíram
por código das da frente (RN-24). O GIF do desfile sempre tem a volta, mesmo se alguém tocou nela antes.

## 14. Tamanho das peças da cabeça (0.16.0)

Dono, 24/Dez/2026, com fotos do tablet: os óculos e o gorro estão grandes demais ("o gorro da criança tá gigante"); é "só uma questão de ajuste
de tamanho", sem quebrar outra coisa. Causa: as peças foram encaixadas pela largura do cabelo, não pela do rosto, e as lentes ficaram com o meio a
52 pontos do centro, quando os olhos estão a 35.

| Regra | |
|---|---|
| RN-25 | Peça da cabeça já sai no tamanho certo no primeiro toque, nas 4 idades, na menina e no menino: ela segue a cabeça, que já muda com a idade |
| RN-26 | Muda só o tamanho e o lugar das peças (`at`, em `painted-look.js`); boneca, cabelo, roupa, colar, asas e bolsa ficam iguais |

| Critério | Dado / Quando | Então |
|---|---|---|
| CC-11 | cada óculos, peça de cabeça e brinco | meio da lente a até 10 pontos do olho; gorro de 1,02 a 1,12 vez a largura da cabeça, subindo no máximo 84 pontos acima dela; aba até 1,75 vez; brinco até 27 pontos |
| CC-1 e CD-9 | cada peça com cada cabelo | continuam: no lugar, olhos e boca livres, nada cortado (largura dos óculos agora de 138 a 168) |

**Fora desta versão:** controle de tamanho (slider). O dono perguntou; recomendação: primeiro o tamanho certo de saída, e o controle só se ainda fizer
falta, porque é mais um botão na tela.

## 15. Celular, iPad e computador (0.16.0)

Dono, 24/Dez/2026: "Não esquece de otimizar para desktop, para celular e para iPad". Olhadas as telas em 7 tamanhos: nada saía do lugar, mas no
iPad e no computador os botões e as miniaturas tinham tamanho de celular. Nas fotos do tablet dele o 🪩 da Baladinha era um quadrado vazio.

| Regra | |
|---|---|
| RN-27 | Em tela grande (em pé a partir de 700 de largura, deitada a partir de 1000, e 600 de altura) botões, letras e miniaturas crescem. No celular, em pé ou deitado, nada muda |
| RN-28 | Nenhum desenho de botão usa emoji criado depois de 2018 |

| Critério | Dado / Quando | Então |
|---|---|---|
| CF-1 | iPad em pé e deitado, computador normal e grande; menu, música, vestir, desfile e Baladinha | botões de 50 pontos de altura ou mais, letra de 17 ou mais, miniaturas de 100 ou mais; nada cortado, sobreposto ou fora da tela; a boneca continua grande |
| CF-2 | textos do jogo | nenhum emoji novo demais |
| CF-3 | 14 tamanhos, de 768 a 1920 de largura, nas 3 línguas | nenhum nome de aba ou botão da tela de vestir cortado (achado da revisão: em tablet estreito deitado cortava) |
| CB-7 | celular em pé, pequeno e deitado | continua igual |
| CF-4 (0.17.0) | celular em pé, de 320 a 600 de largura, nas 3 línguas | nenhum nome de aba ou botão cortado ("Baladi…" e "Desfil…" apareciam assim) |

Teste: `purpurina-nova/teste/tela-grande.test.js`.

## 16. Tamanho da peça (0.17.0; publicação liberada pelo dono em 24/Dez/2026)

Dono, 24/Dez/2026: "Já desenvolve o slider, só não publica ainda, para já antecipar. Toma cuidado com os layouts de celular, tablet e desktop, para não
tampar nada". A peça continua entrando no tamanho certo; o controle é só para quem quer maior ou menor.

| Regra | |
|---|---|
| RN-29 | Na aba Extras, a faixa que nas outras abas é das cores vira o controle: a figura da peça pequena, a barra e a figura grande. Nenhum botão novo, nada por cima da boneca |
| RN-30 | A faixa está sempre lá, da mesma altura: sem peça, diz "Toque numa peça para mudar o tamanho". Assim a boneca não pula de tamanho |
| RN-31 | 9 posições, a do meio é o tamanho certo. Cada tipo de peça tem o seu menor e o seu maior (`SIZE` em `painted-look.js`), que não tapam olhos nem boca e não saem do quadro |
| RN-32 | A peça cresce a partir de onde encosta: chapéu pela base, óculos pelo meio, brinco, colar e bolsa por cima, asas pelo ombro |
| RN-33 | O controle vale para a última peça tocada (borda rosa forte). Com várias peças postas, tocar numa já posta escolhe essa; tocar de novo tira. É igual à aba de maquiagem |
| RN-34 | Trocar ou tirar a peça, vestir um conjunto e a 🎲 voltam ao tamanho certo. O tamanho fica guardado com o look e vale no desfile, na Baladinha, na foto, no GIF e na TV |
| RN-35 | A peça muda na hora, sem o brilho da troca de roupa. Arrastar conta como uma mudança só para o ↩ |

**Quem vê o quê:** a criança, só no próprio aparelho; na sala, a TV mostra a boneca dela com o tamanho escolhido. Uma TV ou um celular com a versão
antiga ignora o tamanho e mostra o certo. **Desempenho:** no máximo 9 posições, cada uma redesenha só a camada da peça; nada é baixado.

| Critério | Dado / Quando | Então |
|---|---|---|
| CG-1 | regras de tamanho | posição 0 igual a hoje; valor estranho, look antigo ou peça tirada = 0; trocar peça, conjunto, 🎲 = 0 |
| CG-2 | cada peça no menor e no maior, menina e menino | no lugar, olhos e boca livres, óculos sobre os olhos, tiara encostada no cabelo, nada cortado, também no giro |
| CG-3 | aba Extras, nas 3 línguas | sem peça: aviso; com peça: barra com nome e valor; arrastar muda a peça na boneca, sem brilho; ↩ desfaz de uma vez; fica guardado ao recarregar |
| CG-4 | duas peças postas | tocar na outra escolhe; tocar de novo tira |
| CG-5 | 20 telas, de celular pequeno a computador grande, em pé e deitadas | nada tapado nem cortado; barra com 120 pontos ou mais de largura e 34 ou mais de altura; boneca do mesmo tamanho com e sem peça; pelo menos uma fileira de peças à vista |
| CG-6 | controle remoto e teclado | esquerda e direita mudam o tamanho; cima e baixo saem da barra |

**Fora desta versão:** girar ou arrastar a peça pela boneca; tamanho da pintura do rosto.

Teste: `purpurina-nova/teste/tamanho.test.js`.

## 17. Roupa de menino em menino, roupa de menina em menina (0.18.0)

Dono, 25/Dez/2026, com foto da Baladinha: "colocar vestido de mulher no menino aqui na dança é sacanagem. Roupa de homem em homem, roupa de mulher em
mulher, ok?". Causa: o amigo da foto estava de super-herói; a capa vermelha, larga e aberta dos lados, com calça justa e bota alta, parecia a saia de um
vestido. E o estúdio ainda deixava o menino vestir saia, vestido e brinco (a RN-14 antiga).

| Regra | |
|---|---|
| RN-36 | Cada peça é de menina, de menino ou dos dois (`boy` e `who` em `painted-look.js`; `L.suits`). O estúdio, os conjuntos, a 🎲, os desafios e os amigos da dança só usam o que é de quem está no palco |
| RN-37 | Só do menino: futebol, terno, super-herói, dinossauro, xadrez, astronauta, bermudas, gorro azul, chapéu de fita azul e capa. Dos dois: camiseta branca, de sol, pijama, jardineira, moletom de baixo, jeans escuro, óculos redondos, de estrela e vermelhos, pintura de rosto. O resto é só da menina |
| RN-38 | Look guardado, ou vindo de outro celular, com roupa do outro: só a peça errada muda, para a de futebol (menino) ou para a blusa de babado e o jeans claro (menina); acessório do outro sai. Quem é, idade, pele, cabelo e fundo ficam |
| RN-39 | A capa cai estreita nas costas, como capa: nunca mais larga que os braços abertos nem com jeito de saia |
| RN-40 | O amigo da dança nunca vem de super-herói |

**Quem vê o quê:** igual para todos. **Desempenho:** nada novo é baixado; são só listas menores.

| Critério | Dado / Quando | Então |
|---|---|---|
| CH-1 | todas as listas | menino: nenhuma saia, vestido, brinco, colar, bolsa, asa; menina: nenhuma peça só dele; as peças dos dois nas duas |
| CH-2 | look guardado ou recebido com peça do outro | vira roupa de quem é; o resto fica |
| CH-3 | estúdio, nas abas, nas 3 línguas | só aparecem as peças de quem está no palco |
| CH-4 | 12 Baladinhas com menina e 12 com menino, passando por todos os sorteios | o amigo só de roupa dele e nunca de super-herói; a amiga só de roupa dela |
| CH-5 | menino de capa, parado | a capa não passa de 1,7 vez a largura dos ombros e acaba antes do joelho |

**Fora desta versão:** roupas novas.

Teste: `purpurina-nova/teste/roupa-certa.test.js`.

## 18. Cabelo inteiro na volta e braços naturais (0.19.0)

Dono, 26/Dez/2026, com vídeo do desfile: "quando [...] desfila e gira, tem uns cabelos piscando"; "durante todo o giro da cabeça tem vários defeitos ali que
corta no começo do giro e na volta também"; "a posição dos braços nao ta natural, parece que estão abertos demais, nao consegue fazer um bench de posição de
todos membros do corpo durante desfile e balada?". Mandou também 9 desenhos de meninas desfilando e dançando (referência; não entram no repositório).

**Causas (defeito antigo, nasceu com a volta de costas, 0.14.0):**

- maria-chiquinha: o rabicho do lado de lá era desenhado por cima da cabeça durante parte da volta: tira escura com um pedaço do laço piscando;
- cabelo comprido: a cabeça acabava reta embaixo do queixo ("capacete"), e as pontas de trás furavam a barriga;
- tranças: as pontas estavam pintadas no ombro e rasgavam na volta;
- pescoço: a nuca é mais larga que o pescoço da frente e sobrava dos dois lados da gola no começo e no fim;
- braços: cada saia abria o braço mais 10° a 15° além do natural, a mão "na cintura" caía na coxa e, na Baladinha, o antebraço apontava para quem olha.

| Regra | |
|---|---|
| RN-41 | A cabeça com rabichos é desenhada em 3 partes: rabicho de lá, cabeça, rabicho de cá. As tranças são peças próprias, presas no ombro |
| RN-42 | No cabelo comprido, a frente fecha embaixo do queixo e as mechas vão para trás encontrar o cabelo das costas; de lado e de costas ele cai por cima do ombro |
| RN-43 | Quando ela está de frente, a nuca tem o contorno do pescoço da frente |
| RN-44 | Parada ou andando, o braço fica de 5° a 16° aberto, em qualquer roupa, e a mão volta para perto do corpo; saia rodada: a mão encosta nela |
| RN-45 | Mão na cintura é na cintura (a menina com uma mão; o menino só com as duas, RN-63). Na foto, vale com qualquer roupa, também nas saias largas. Na Baladinha, o cotovelo dobra, o antebraço aparece inteiro e as mãos passam na frente do corpo |
| RN-46 | A mão muda com o braço: caída (a da pintura), aberta com os dedos afastados (braço levantado, palma para você, dedão para o lado da cabeça), fechada, de lado (palma) e de costas (na cintura). Na dança a mão fecha numa batida e abre na outra (dono: "Fechada tb é mais natural, e variando com totalmente aberta inclusive os dedos afastados"). A troca de desenho acontece com o punho virando, quando a mão está fina; de aberta para fechada não há troca: ver RN-58 |
| RN-58 | **A mão fecha aos poucos** (0.21.0; dono, 26/Dez/2026: "quando ela abre e fecha, parece uma piscada, não tem uma transição"): 10 pinturas entre a mão aberta e a fechada, com os dedos dobrando; fecha e abre em 0,28 segundo ou mais, nunca pula mais de duas pinturas de um quadro para o outro. Da mão caída para a fechada, os dedos já chegam encolhidos. Nas danças medidas a mão fecha e fica fechada enquanto o braço sobe e desce rápido: uma mão nunca aparece e some de volta em menos de 0,2 s (a que só passa de perfil, virando, não conta) |
| RN-59 | **A palma** (0.21.0; dono: "a ponta dos dedos se encosta, não parece uma palma batendo" e "tem uma aceleração ali para fazer o barulho"): as duas mãos em pé, palma com palma, do pulso à ponta dos dedos. Abrem devagar, param um instante, aceleram até o estalo, ficam coladas por um instante e voltam no rebote. Um estalo por batida, quando o pé pisa. A largura vem do corpo de cada idade |
| RN-47 | Mão, pé e braço têm o tamanho da idade: criança pequena tem mão e pé pequenos. A mão mede de 68 % a 80 % do antebraço, nunca mais larga que comprida; o pé nunca é maior, para a perna, do que na pintura |
| RN-48 | Cotovelo dobrado é redondo, da grossura do braço, sem ponta |

**A medição dos membros** (`purpurina-nova/teste/limbs.test.js`): ângulos de braço, antebraço, punho, coxa, joelho, tronco, cabeça e quadril no desfile, parada, mão
na cintura e nos 5 passos da Baladinha; menina e menino, 4 idades, todas as roupas de cada um. Antes: braço em 11° a 13° (jeans), 20° a 22° (saia de festa) e
26° a 28° (princesa). Pernas, tronco e cabeça já estavam naturais e não mudaram.

**Quem vê o quê:** igual para todos. **Desempenho desde o desenho:** nenhuma pintura nova; as tranças são recortadas da pintura da cabeça no aparelho (2 desenhos
a mais por quadro, só com tranças). As mãos são uma pintura só (`painted/hands.webp`, 28 KB, 4 mãos), guardada com o jogo; braço levantado = 1 desenho a mais
por braço.

**Mãos, pés e idades** (dono, 26/Dez/2026): "É impossível deixar a mão virada com essa posição, com a palma totalmente para fora quando os braços dobram"; "os
braços estão esticados, os dedos também estão estranhos"; "tem que ser proporcional à idade também [...] pé grande, mão grande". Causa: só existia a mão caída, que
levantada fica com o dedão para fora; e a mão e o pé encolhiam menos que o braço e a perna nas crianças pequenas.

| Critério | Dado / Quando | Então |
|---|---|---|
| CB-1 | andando e parada, todas as roupas, 8 corpos | braço de 5° a 16°, antebraço mais fechado que o braço, os dois braços iguais; pernas, tronco e cabeça na faixa natural |
| CB-2 | mão na cintura | a mão fica entre a cintura e o quadril, encostada no corpo; cotovelo de 75° a 125° |
| CB-3 | os 5 passos da Baladinha | cotovelo dobrado, 70 % ou mais do antebraço à vista, mãos na frente do corpo; a palma abre e fecha |
| CB-4 | de uma coisa para a outra, 60 quadros por segundo | nenhum tranco nos braços |
| CB-5 | parada, tchau, mão na cintura, 5 passos, volta; 8 corpos | cada pose com a sua mão; nos passos 1, 2 e 5 fechada e aberta se alternam; ela só troca de desenho quando está fina; na volta, sempre a caída |
| CB-8 | passos que abrem e fecham a mão, trocas de passo, 8 corpos, 60 quadros por segundo | fechar leva 0,28 s ou mais; de um quadro para o outro, no máximo duas pinturas; as 10 pinturas existem e uma leva à outra (diferença pequena entre vizinhas) |
| CB-10 | os passos das tabelas e as trocas da sequência lenta e da rápida, 8 corpos | a largura muda menos de 0,2 e os dedos no máximo duas pinturas por quadro; nenhuma mão aparece de frente e some de volta em menos de 0,2 s; braço levantado nunca com a mão caída |
| CB-9 | palma, 8 corpos, no papel e desenhada | no estalo as mãos estão em pé, paralelas e coladas em pelo menos 3/4 da altura; a maior velocidade é a dos últimos 0,08 s antes do estalo, 2 vezes ou mais a de abrir; elas não se atravessam |
| CB-6 | 4 idades, menina e menino | mão, pé e braço na proporção da RN-47 |
| CB-7 | cada mão, 4 idades, menina e menino | dedão do lado de dentro; braço e mão sem buraco no punho; cotovelo redondo |
| CG-1 | começo e fim da volta | nenhuma pele aparece ao lado da gola |
| CG-2 | volta inteira, cabelo comprido e tranças | nenhum corte reto embaixo do queixo nem farpa (desde a 0.31.0, com a cabeça de lado o lado do rosto não entra na medida: seção 21) |
| CG-3 | volta inteira, cabelo comprido, camiseta branca | nenhum ponto de cabelo na barriga |
| CG-4 | maria-chiquinha, de lado | o laço do lado de lá nunca aparece no meio da cabeça (desde a 0.31.0 o laço que se vê é o da pintura de lado, maior: seção 21) |

**Fora desta versão:** mãos segurando a saia; passos novos de dança.

Testes: `purpurina-nova/teste/limbs.test.js`, `purpurina-nova/teste/hands.test.js` e `purpurina-nova/teste/turn-hair.test.js`.

## 19. Vinte e seis passos, shuffle de neon e dança no ritmo da música (0.20.0; o 22º na 0.21.0, o 23º na 0.23.0, mais três na 0.25.0)

Dono, 26/Dez/2026, com vídeos curtos, fotos e links: "Mais referência de psssinhos pra baladinha", "Esse do astronomia é o mais legal (mas tem q ser com música com ritmo mais
rápido)", "Efeito de perna cruzada para quem tá olhando de frente (...) E o balanço do corpo e o gingado dos braços", "uma das pernas fica esticada", "coloca já publica esse agora e a
gente vai melhorando com o tempo", "Coloca todas as variações de passinho que você fez aí", "tem um que chama Poly Pocket e Back Tap". Só o movimento foi usado; nenhum vídeo, foto ou
música deles entra no repositório ou no jogo.

| Regra | |
|---|---|
| RN-49 | 6 passos novos, depois dos 5 de antes: corridinha, chutinho para os lados, balanço de pernas abertas, agachadinha, braços abertos que fecham no peito, mão na cabeça trocando de lado |
| RN-50 | **O shuffle principal** (16 batidas): 8 tesouras, uma para cada lado (o corpo vira, a perna da frente cruza esticada no calcanhar, ponta para cima, a de trás dobra na ponta do pé, o joelho passa no meio, o braço levanta), 4 cruzadas em X e joelho com chute para cada lado. O quadril puxa, o peito vem atrasado e torcido, os braços e a cabeça chegam por último. Abre sempre no primeiro calcanhar |
| RN-50b | **Variações**, nunca no lugar dele: Polly Pocket (joelho no centro, cai cruzado na diagonal: calcanhar na frente, ponta atrás, peso atrás), Back Tap (a ponta do pé bate lá atrás, duas de cada lado), Free Step, Running Man, os dois passos medidos nos GIFs do dono e os três feitos antes (corridinha de lado, chute para o lado, coreografia de 24 batidas que termina no pulo) |
| RN-50c | **Polly Pocket das dançarinas** (0.21.0), somado aos 21, sem tirar nenhum (dono, 26/Dez/2026: "Não é para tirar nada do ar que já está no ar, é para agregar"): medido quadro a quadro, com os braços, de duas dançarinas de verdade, 8 batidas de cada uma, uma cruzada por batida. O quadril vira até 50 graus e o peito quase não vira, o tronco balança e os braços sobem trocando de lado. Aprovado pelo dono ("Ficou bom") |
| RN-50d | **Sequência do Astronomia** (0.23.0), somada aos 22, sem tirar nenhum (dono, 26/Dez/2026: "Esse do astronomia é o mais legal"; a sequência medida, "Pode"). 14 batidas: 8 de frente com o joelho alto e a perna esticada no calcanhar, ponta para cima, para os dois lados; depois 6 com as pernas cruzando para quem olha de frente, joelho alto entre uma cruzada e outra. Pernas, quadril, peito e tronco são os do dançarino, medidos quadro a quadro; os braços são nossos (os dele ficam atrás das costas): sobe na frente do peito o braço do lado contrário da perna que trabalha, com atraso, o outro desce para trás |
| RN-50e | **Três passos a mais** (dono, 26/Dez/2026: "Adiciona todos"; o nome deles não aparece em tela nenhuma): Running Man 2, Back Tap 2 e Free Step 2, medidos pela conversa PIXEL de vídeos feitos por programa, sem pessoa real. Os antigos Running Man, Back Tap e Free Step ficam como estão. No código: `run2`, `tap2`, `free2`, tabelas próprias. O laço medido é dançado para um lado e depois espelhado para o outro (Running Man 2 e Back Tap 2, 4 batidas de cada; Free Step 2, 8). Nos dois primeiros o dançarino fica 16 e 20 graus mais virado para quem olha, para o rosto aparecer; o joelho dobra no máximo 124 graus, o limite da boneca. A mão que passa na frente do corpo fica na altura da cintura, e a que passa por trás fica do lado dela: nenhuma mão para no meio do quadril nem aparece entre as pernas. Só com música rápida ou sem música: cada rodada ganhou um turno a mais no fim, só para um dos três, em revezamento (dono: "Não é pra substituir nada, só adicionar"). Tirando os três, a ordem é a da 0.24.0, turno por turno |
| RN-51 | O shuffle e as variações só entram com música rápida (122 batidas por minuto ou mais; era 124 até a 0.23.0): a sequência do Astronomia (0.23.0; dois turnos seguidos, para aparecer inteira), o Polly Pocket das dançarinas, o shuffle principal, um passo comum, duas variações, outro passo comum, e recomeça com as variações seguintes. **Sem música, igual** (0.21.0): não há ritmo para brigar. **Música lenta**: o Polly Pocket das dançarinas, que na vida real é dançado a 107, e dois comuns, e assim por diante; o shuffle continua só com as rápidas. Os comuns começam sempre pelos mais novos, alternando com os antigos. Assim há passo novo logo ao abrir, em qualquer caso (dono: "não tem nenhum passo novo"). A Baladinha abre com uma música rápida sorteada (se já toca uma rápida, ela segue; quem escolheu só cantadas ou só instrumentais continua nelas) |
| RN-52 | A dança anda na velocidade da música que está tocando (medida em cada arquivo, campo `bpm` de `som.js`); sem música, na de sempre |
| RN-53 | No shuffle e nas variações o palco escurece e o tênis de cada um acende em neon, com rastro. A luz passa de um para o outro a cada 4 batidas e depois fica em todos |
| RN-54 | Fora do pulo há sempre um pé no chão, nenhum pé entra no chão, nenhum osso muda de tamanho e nada dá tranco, nem na troca de um passo para outro, nas 4 idades, menina e menino. O próximo passo é escolhido uma vez só: trocar de música não faz ninguém pular de pose |
| RN-55 | Com "menos movimento" ligado no aparelho: parada, sem neon, como hoje |
| RN-56 | Música nova, feita por nós, instrumental e rápida, já na parte animada: "Pé de Neon". Desde a 0.24.0 é só a alternativa, a última da lista da Baladinha (dono: "Parece um reggaeton"); a lista está em `purpurina-musicas-pop.md`, RN-13 e RN-14 |
| RN-57 | Para virar de lado é preciso a pintura das costas dos três: a Baladinha pede sempre, uma peça por quadro. Enquanto não chega, dançam os outros passos; quando chega, o shuffle entra na hora |

**De onde vieram os passos:** GIFs e fotos do dono, quadros parados dos vídeos que ele mandou (o vídeo inteiro o programa não consegue ver) e o passo a passo escrito em sqardance.com (Polly
Pocket, Criss Cross, Charleston, Running Man) e dancesensei.com (chute). O Back Tap não tem passo a passo escrito: foi montado pelo nome e pelos quadros. O dono ainda acha o shuffle pouco
natural e mandou publicar para ir melhorando.

**Como é guardado:** `dances.js` tem só números: a direção de cada osso, 8 vezes por batida (cerca de 60 KB). `R.follow` monta a pose em qualquer corpo. É gerado (repositório `frentes`,
`passagens/materiais/purpurina-pintada/danca/`), nunca à mão.

**Quem vê o quê:** igual para todos; os passos entram sozinhos e com o toque. **Desempenho desde o desenho:** contas de ângulo e até 6 rastros de luz por quadro, sem
imagem nova. De frente, o quadro com neon custa no máximo 1,5 vez o sem neon; com os três de lado (cada peça tem frente e costas), no máximo 1,9 vez num computador sem placa de vídeo
(medido: 1,2 a 1,45). Aparelho lento desenha a imagem menor, como já era.

| Critério | Dado / Quando | Então |
|---|---|---|
| CI-1 | cada passo novo, 8 corpos | faz o que o nome diz, para os dois lados |
| CI-2 | os 26 passos | um pé no chão fora do pulo, nenhum abaixo dele; tronco, cabeça, joelhos e punhos na faixa natural |
| CI-3 | a sequência com música lenta e com música rápida, 60 quadros por segundo | sem tranco |
| CI-4 | Baladinha em celular em pé e deitado, tablet e computador | a pessoa do meio nunca é cortada (exceção: celular em pé, a ponta da mão por um instante enquanto o braço abre ou sobe para a cabeça) |
| CI-5 | música de 110, de 128 e desligada; troca no meio | shuffle com a de 128 e com a música desligada; com a de 110 só o Polly Pocket das dançarinas e os comuns; nos 3 casos há passo novo nos 3 primeiros turnos; a pose não pula na troca; a dança anda mais depressa com a mais rápida |
| CI-6 | shuffle e outro passo | no shuffle o palco escurece e o tênis acende; com "menos movimento" não |
| CI-7 | todas as músicas | todas com `bpm` entre 85 e 145, 6 ou mais rápidas; a primeira Baladinha abre com "Raving Energy"; música desligada não troca de faixa; sem internet a dança segue a favorita que está tocando |
| CI-8 | música rápida, música lenta, pintura das costas que não chega | os três viram de lado, também com música lenta; sem a pintura, dançam os outros passos |
| CI-9 | os 7 passos das tabelas, 8 corpos | cada um faz o que o nome diz: perna esticada cruzada no calcanhar, joelho dobrado, balanço do corpo, ponta do pé batendo atrás |
| CI-10 | troca entre um passo e outro | nenhum osso muda de tamanho, um pé no chão |
| CI-11 | um toque no meio de qualquer dança | o passo seguinte começa da pose em que ela está, sem pulo; o shuffle principal e o Astronomia (dois turnos cada) são passados de uma vez |
| CI-12 | Polly Pocket e Back Tap do começo ao fim | um não mistura com o outro |
| CI-13 | Polly Pocket das dançarinas, 16 cruzadas, 8 corpos | o quadril vira o mesmo que o delas em cada cruzada (diferença menor que 14 graus), pernas cruzadas, calcanhar na frente, joelho sobe no meio, quadril torcido em relação ao peito, braços com gingado |
| CI-14 | sequência do Astronomia, 14 batidas, 8 corpos | cada osso da perna aponta como o do dançarino nos instantes medidos (diferença menor que 16 graus; onde o joelho dele dobra mais de 125 graus, só a coxa: o da boneca para em 130); calcanhar e perna esticada nas 4 vezes; joelho alto; 3 cruzadas de frente; o braço contrário sobe; tronco balança; abre a rodada com música rápida, aparece inteira até a última cruzada e nunca toca com música lenta |
| CI-15 | bolsa, brincos, tranças e braços enquanto o quadril vira numa dança | nada some nem aparece de repente (dono: nada piscando); a bolsa sumia quando o quadril passava de 20 graus, em todos os passos que viram, desde a 0.20.0 |
| CI-16 | Running Man 2, Back Tap 2 e Free Step 2, 8 corpos | cada osso da perna aponta como o do dançarino medido (diferença menor que 21 graus); fazem o que o nome diz, para os dois lados; aparecem nas 3 primeiras rodadas e nunca com música lenta |
| CI-17 | os 23 passos de antes | todos continuam na roda, na mesma ordem da 0.24.0 quando se tiram os três novos, com o mesmo movimento do quadril, tronco, pernas e braços (impressão digital da 0.24.0, 2 corpos) |

**Fora desta versão:** escolher o passo, telão com vídeo, música de fora, acertar a batida exata (só a velocidade), a música do vídeo (tem dono).

Testes: `purpurina-nova/teste/dance-moves.test.js`; CB-3 continua valendo para os 9 primeiros passos.

## 20. Pés vivos e pose de menino (0.22.0)

Dono, 26/Dez/2026, com 10 fotos de pose (só referência, fora do repositório): "o pé fica parado, meio aberto, como se fosse pose de morto... a mão vai para a
cintura de um lado, o outro pezinho se afasta e entorta um pouquinho para fora, assim, de forma natural... considerar que o pé mexe também". E, sobre o menino:
"têm que cruzar os braços com movimentos de transição... as duas mãos na cintura, pose de machinho mesmo", pernas sem cruzar.

**A causa:** parada, a posição dos dois pés era um número fixo; só o quadril (9 pontos) e um braço se mexiam. No fim do desfile os pés juntavam e congelavam.

| Nº | Regra |
|---|---|
| RN-60 | Parada (menu, estúdio, fim do desfile), o pé dá passinhos: o peso passa antes para a outra perna, o pé sai do chão, vai, pousa com a ponta um pouco para fora e depois volta. **Nunca escorrega**, e há sempre um pé no chão |
| RN-61 | A menina: mão na cintura de um lado, o pé do outro lado abre e vira para fora; entre um gesto e outro, o outro pé vai à frente; no tchau, um pé pousa na frente do outro. Enquanto está longe, a ponta do pé sobe e gira no calcanhar de vez em quando |
| RN-62 | O menino: pés afastados e firmes, pontas um pouco para fora, pernas **nunca cruzadas**, quadril quase parado |
| RN-63 | O menino **nunca fica com uma mão só na cintura**, em nenhuma tela: cruza os braços (um entra por baixo, o outro por cima, um depois do outro, por cima da barriga) e depois põe as duas mãos na cintura. No passo 4 da Baladinha, os dois punhos sobem um de cada vez. Na foto e nos cartões, as duas mãos na cintura (os braços cruzados tapariam a roupa) |
| RN-64 | Os braços cruzados cabem em cada corpo: o cotovelo abre o tanto que a mão precisa para acabar no outro braço |
| RN-65 | Tocar nela para virar com um pé longe: os pés voltam ao lugar com um passo, um de cada vez. Com "menos movimento": parada, já com a pose natural dos pés |

| Critério | Dado | Quando | Então |
|---|---|---|---|
| CJ-1 | 8 corpos parados, 24 s, 60 quadros por segundo | mede os pés | os dois saem do lugar mais de uma vez; pé que anda está fora do chão; nunca os dois no ar; ninguém abaixo do chão |
| CJ-2 | menina com a mão na cintura | olha o outro pé | afastado e com a ponta para fora |
| CJ-3 | menino parado, no desfile e em cada passo da Baladinha, 4 idades | mede as mãos | nunca uma só na cintura; pernas nunca cruzadas parado |
| CJ-4 | menino de braços cruzados, 4 idades | mede | cada mão no outro braço, antebraços quase deitados, na altura entre o peito e a cintura; no caminho a mão nunca passa na frente do quadril |
| CJ-5 | toque para virar em qualquer momento dos 24 s | mede | sem pulo, um pé sempre no chão |
| CJ-6 | fim do desfile | mede | ela para com um pé aberto e a mão na cintura; ele de pés afastados e braços cruzados; os dois juntam os pés antes da volta |
| CJ-7 | foto, no estúdio e no desfile | olha | ela: uma mão na cintura e um pé aberto; ele: as duas mãos e pés afastados |
| CJ-8 | toque no menino ou na menina em qualquer momento dos 24 s | mede | dá tchau com a palma aberta; o menino solta os braços cruzados ou a cintura, sem pulo |
| CJ-9 | dois toques muito rápidos no fim da volta | mede | não começa outra volta antes de os pés e braços voltarem |

**Desempenho:** só contas por quadro (menos de 40 multiplicações a mais), nenhum arquivo novo. **Fora desta versão:** pose escolhida pela pessoa, pé na parede, mão no bolso.

Teste: `purpurina-nova/teste/stance.test.js`. A CB-2 passa a valer para a menina.

**Revisão independente (26/Dez):** 4 achados, todos reproduzidos, viraram teste antes do conserto: o menino tocado de braços cruzados não dava tchau (agora solta os braços); a foto tirada no desfile saía de braços cruzados (agora tem a pose da foto; o GIF continua o movimento); a ponta do pé da menina pulava antes de alguns passos; dois toques muito rápidos no fim da volta faziam os pés pular.

## 21. A cabeça vista de lado na volta (0.31.0)
Pedido do dono, 30/Dez/2026 (PENDENCIAS #154, pedido 4): na volta, a cabeça de perfil não pode ficar espremida. Ele viu uma amostra com a
menina de cabelo solto e escreveu "Pode fazer as 11" (as outras cabeças; teto de 150 créditos de imagem no total).

**Como é hoje:** na volta a cabeça é uma casca redonda com a pintura da frente de um lado e a de trás do outro. De lado, o rosto pintado de
frente fica enrolado na borda da casca: sem nariz, sem queixo, espremido. **O que muda:** no instante em que a cabeça está de lado, entra uma
pintura da cabeça vista de lado. De frente, de costas e nas danças nada muda.

| Regra | O que vale |
|---|---|
| RN-66 | Cada uma das 12 cabeças (6 de menina, 6 de menino) tem a sua pintura de lado (`painted/side-<cabelo>.webp`), virada para a direita, do mesmo tamanho da cabeça de frente: olho, queixo e pescoço no mesmo lugar |
| RN-67 | Na volta, com a cabeça de lado (seno do ângulo da cabeça acima de 0,8), a pintura de lado entra por cima da cabeça redonda; só depois (de 0,85 a 0,9) a cabeça redonda sai, do queixo para cima. Assim nunca se vê através dela. Olhando para a esquerda, a mesma pintura aparece virada |
| RN-68 | A pintura de lado tem a cor de pele e de cabelo escolhida; laço e elástico ficam da cor deles |
| RN-69 | O brinco da orelha que aparece continua. O cabelo solto vem inteiro na pintura de lado (o comprido de trás não é desenhado junto) e cai por trás do corpo: só a cabeça fica por cima. A maria-chiquinha aparece como um rabo só, atrás; a trança é a da pintura. Nos cachinhos e na maria-chiquinha, em que o cabelo desce abaixo do queixo em volta do pescoço, a cabeça redonda sai até mais embaixo e o pescoço e o alto da blusa (capuz, gola) são desenhados de novo a partir da blusa sem a cabeça, como uma peça redonda própria |
| RN-70 | (Até a 0.31.0: com chapéu, laço, tiara, óculos, batom, sombra, blush ou pintura de rosto a volta ficava como era.) Desde a 0.32.0 eles têm desenho de lado: seção 22 |
| RN-71 | De frente, de costas, parada, andando, na selfie e em toda dança o desenho é o de antes, ponto por ponto |
| RN-72 | A pintura de lado chega junto com as costas, depois que a frente já está na tela, e só a da cabeça vestida. Se não chegar, a volta fica como era; ninguém espera por ela |
| RN-73 | Cabeça nova no jogo precisa da sua pintura de lado (como já precisa da de trás) |

**Quem vê o quê:** igual para todos, sem login; tudo no aparelho. Dado pessoal: nenhum.
**Fora desta versão:** chapéu, óculos, maquiagem e pintura de rosto vistos de lado (próxima fatia); piscar, sorrir e mandar beijo de lado (a
pintura tem um sorriso leve e o olho aberto); cabeça de três quartos pintada; virar com o dedo.

| # | Dado | Quando | Então |
|---|---|---|---|
| CK-1 | os arquivos | mede | cada cabeça da lista tem o seu `side-`; cada um até 30 KB, os 12 até 200 KB; todos na lista do modo sem internet |
| CK-2 | cada uma das 12 cabeças, pele negra e cabelo rosa, sem acessório | desenha a volta com a cabeça a 90 graus | a peça de lado existe, a pintura daquela cabeça foi pedida, e aparece pelo menos 15% mais pele acima dos ombros do que com a cabeça redonda sozinha |
| CK-3 | as mesmas 12 | a 90 e a 270 graus | a 90 o rosto fica à direita do cabelo, a 270 à esquerda (pelo menos 25 pontos entre o meio da pele e o meio do cabelo) |
| CK-4 | as mesmas 12 | a 90 graus | o cabelo de lado é rosa: pelo menos 60% do rosa que a cabeça redonda mostrava |
| CK-5 | as mesmas 12 | de frente, a 45 graus e de costas, com e sem a peça de lado | desenho idêntico; a 90 graus, diferente |
| CK-6 | chapéu, óculos, batom, sombra, blush, pintura de rosto, brinco, colar, capa, bolsa, um de cada vez | prepara a volta | há peça de lado com cada um (desde a 0.32.0, seção 22; antes, com algo na cabeça ou no rosto não havia) |
| CK-7 | cada cabeça, toda a passagem pelo lado, de 60 em 60 avos de segundo | conta os pontos cheios acima dos ombros | nunca menos de 80% do menor entre o desenho de antes no mesmo instante e o desenho a 90 graus: nada fica transparente no meio da troca |
| CK-8 | a pintura de lado não chega | prepara e desenha a volta | as costas chegam, não há peça de lado, a volta desenha como antes e nenhum erro aparece |
| CK-9 | uma pose de dança com a cabeça a 90 graus | desenha com e sem a peça de lado | idêntico |
| CK-10 | coque com brinco | a 90 e a 270 graus | o brinco aparece (o desenho muda em relação ao sem brinco) |
| CK-12 | cachinhos, maria-chiquinha, coque, topete e black power, a 90 e a 270 graus | compara com a cabeça redonda sozinha | a cabeça redonda saiu: pelo menos 2.500, 800, 300, 230 e 150 pontos que ela ocupava ficaram vazios (na maria-chiquinha, os dois rabos de antes) |
| CK-13 | coque e cabelo curto (desde a 0.36.0, sem a pintura de três quartos da seção 25), logo depois de o seno passar de 0,8 | compara com o instante em que a pintura já está inteira | a pintura de lado ainda é fraca: no máximo 60% da diferença que faz quando inteira |
| CK-11 | os testes da volta que já existiam (CE-2 a CE-5, cabelo inteiro na volta) | roda | continuam verdes: uma figura só, largura mínima, nenhum estalo |
| CK-14 | cachinhos (cabelo escuro) com moletom e com jaqueta, a 90 e a 270 graus | conta o pano da blusa do peito para cima | o capuz e a gola estão lá: pelo menos 900 pontos no moletom e 120 na jaqueta (medido: cerca de 1.240 e 200; com o corte reto, 620 e nenhum) |
| CK-15 | coque com brinco, cabeça de 66 a 114 graus e de 246 a 294 | mede onde está o brinco | fica na orelha da pintura: anda no máximo 25 pontos (antes escorregava 85, de trás da orelha até a bochecha) |
| CK-16 | maria-chiquinha, cabelo azul, a 90 e a 270 graus | conta o azul entre o queixo e a gola | no máximo 30 pontos: não sobra tira de cabelo atravessada no pescoço |
| CK-17 | cachinhos e maria-chiquinha, moletom por dentro da saia jeans, a 90 e a 270 graus | compara com a volta de antes, do peito para baixo | nada muda: no máximo 60 pontos diferentes (a blusa sem a cabeça só é desenhada do peito para cima) |
| CK-18 | coque com brinco, logo depois de o seno passar de 0,8 e com a cabeça de 66 a 114 graus | conta os pontos do brinco | de 66 a 114 graus um brinco só: nunca mais de 1,4 vez o que há a 90 graus; logo depois de 0,8 só os dois que giram estão inteiros (no máximo 2,1 vezes): o pendurado na orelha da pintura entra aos poucos com ela |

**Três achados da revisão independente, consertados com o teste antes (CK-14 a CK-16):** nos cachinhos a blusa era cortada junto com a cabeça
redonda até abaixo do queixo, e o capuz do moletom e a gola da jaqueta sumiam num corte reto: agora o pescoço e o alto da blusa são uma peça
redonda própria, feita da blusa sem a cabeça (frente e costas), desenhada só nesse momento. (A primeira tentativa, desenhar a blusa sem cabeça
sobre a forma da cabeça com cabelo, deixava pontas finas espetadas dos dois lados do pescoço: a forma tem de ser a da blusa.) O brinco continuava girando com a cabeça redonda enquanto a pintura de lado fica parada, e escorregava pelo rosto: de lado ele fica
pendurado na orelha da pintura (cada cabeça diz onde é) e anda com ela; ele entra aos poucos com a pintura, e o brinco que girava fica por baixo dela. Na maria-chiquinha
sobrava uma tira de cabelo entre o queixo e a gola: a cabeça redonda dela sai até a mesma altura da dos cachinhos, com a mesma peça do pescoço.
**Os três testes novos conferem antes que a volta foi mesmo desenhada:** quando o motor desiste por um erro, o palco mostra a pintura parada de
frente, e um teste que compara dois quadros passaria à toa (aconteceu durante este conserto).

**O teste antigo da lista de pinturas (CB-1, `look.test.js`) passa a esperar as 12 `side-`:** ele confere a pasta inteira, arquivo por arquivo. O total das pinturas vai de 3,1 para 3,3 MB (limite 3,9).

**Dois critérios antigos mudam, e por quê (seção 18):** o CG-2 media o contorno da cabeça e do pescoço dos dois lados, porque um degrau ali
era sempre defeito da casca redonda. De perfil o queixo avança de verdade sobre o pescoço (até 50 pontos em 3 linhas): com a cabeça de lado
o lado do rosto não entra na medida; o lado da nuca continua. O CG-4 contava o rosa no meio da cabeça para pegar o laço do lado de lá: de
lado o laço que se vê agora é o da pintura (cerca de 500 pontos, sempre o mesmo); o limite nesses instantes passa de 160 para 560, e um
segundo laço continuaria passando dele.

**Desempenho desde o desenho:** uma peça plana a mais (cerca de 120 pontos de malha e uma textura de 316 x 320; a do cabelo solto 316 x 500),
criada junto com as peças de trás, uma por quadro; o programa de desenho ganhou uma conta por ponto (um corte). Peso: 12 arquivos, 182 KB no
total; cada aparelho baixa todos (lista do modo sem internet). Limite: a volta continua dentro do limite da seção 13 (CE-4 e o teste de
velocidade de lá). Não medido no tablet Fire nem em celular de verdade.

**De onde vêm as pinturas:** geradas na ferramenta de imagem do dono a partir das nossas próprias cabeças de frente (21 créditos no total),
recortadas, postas no tamanho da cabeça de frente e separadas em pele e cabelo por programa. Material e roteiros: repositório `frentes`,
`passagens/materiais/purpurina-pintada/perfil/`.

Teste: `purpurina-nova/teste/perfil.test.js`.

## 22. Chapéu, óculos, maquiagem e pintura de rosto vistos de lado (0.32.0)
Pedido do dono, 30/Dez/2026, depois de ver a 0.31.0 no ar: perguntado se queria o que ficou de fora, respondeu "Pode fazer direto, vai em
frente." (PENDENCIAS #154, continuação do pedido 4).

**Como é hoje (0.31.0):** com qualquer coisa na cabeça ou no rosto (chapéu, laço, tiara, óculos, batom, sombra, blush, pintura de rosto) a
volta é a antiga, com a cabeça espremida (RN-70). **O que muda:** tudo isso ganha o seu desenho de lado, e a cabeça de perfil vale sempre.
Sem nada disso vestido, o desenho é o da 0.31.0, ponto por ponto.

| Regra | O que vale |
|---|---|
| RN-74 | Cada um dos 11 enfeites de cabeça e dos 6 óculos tem o seu desenho de lado (`painted/acc-<tipo>-<id>-side.webp`), virado para a direita. Na volta, com a cabeça de lado, ele é desenhado sobre a pintura de lado da cabeça, no mesmo lugar em todas as 12 cabeças; olhando para a esquerda aparece virado, junto com ela |
| RN-75 | Os óculos ficam na frente do olho, com a haste até a orelha, por baixo do chapéu. O chapéu fica por cima do cabelo. O gorro veste a cabeça: o cabelo que passaria pela frente dele, do meio do gorro para cima, não aparece (visto na tela antes de publicar: as pontas do cabelo espetado saíam pela frente do gorro) |
| RN-76 | A barra de tamanho (seção 16) vale também de lado: maior e menor, com o mesmo fator da frente |
| RN-77 | Batom, sombra e blush aparecem de lado, na cor escolhida, na boca, na pálpebra e na bochecha da pintura de lado (`painted/side-makeup.webp`: boca e pálpebra de cada cabeça de menina). Menino continua sem maquiagem |
| RN-78 | A pintura de rosto fica numa bochecha só: de lado ela aparece quando a bochecha pintada é a que se vê, e não aparece do outro lado (como na cabeça redonda logo antes). O desenho aparece no mesmo sentido da frente, não espelhado, e nada mais muda (o cabelo solto continua caindo por trás do corpo) |
| RN-79 | Brinco, colar, asas, capa e bolsa continuam como na 0.31.0 |
| RN-80 | Os desenhos de lado chegam junto com as costas, e só os do que está vestido. Se um deles não chegar, a volta fica como era antes da 0.31.0 (cabeça redonda, com tudo vestido): nada some e ninguém espera |
| RN-81 | Enfeite de cabeça ou óculos novo no jogo precisa do seu desenho de lado e do seu lugar (`SIDE_GEAR` em `painted-stage.js`) |
| RN-82 | De lado o enfeite de cabeça tem o tamanho que tem de frente: no tamanho normal, o topo dele de lado não passa do topo dele de frente (até 4 pontos), para ele não crescer nem pular na volta. E o palco reserva espaço para o mais alto dos dois, frente ou lado, em qualquer tamanho da barra: nada é cortado no topo da tela |

Isto troca a RN-70 e o CK-6 da seção 21 (com algo na cabeça ou no rosto a volta ficava como era): o CK-6 passa a dizer que a peça de lado
existe com cada um deles.

| Critério | Dado | Quando | Então |
|---|---|---|---|
| CL-1 | a pasta `painted/` e a lista do modo sem internet | confere | cada enfeite de cabeça e cada óculos tem o seu `-side.webp`, e há o `side-makeup.webp`; todos na lista; juntos pesam no máximo 300 KB |
| CL-2 | menina de coque (menino de cabelo curto para o que só ele usa), cada um dos 11 enfeites de cabeça, cabeça a 90 graus | compara com a mesma cabeça sem enfeite | do olho ao queixo o rosto é o mesmo de perfil (no máximo 150 pontos diferentes); acima do olho há enfeite (pelo menos 400 pontos diferentes), e cada enfeite é o seu próprio desenho (pelo menos 300 pontos diferentes do enfeite anterior). Na menina menor (o chapéu inteiro cabe no quadro), gorro, unicórnio e estrelas passam do topo da pintura da cabeça e o chapéu de palha passa da frente dela (pelo menos 120 pontos além): nada é cortado na borda da pintura |
| CL-3 | menina de coque com laço (menino de gorro para os óculos só dele), cada um dos 6 óculos, a 90 graus | compara com a mesma cabeça sem óculos | há óculos (pelo menos 150 pontos diferentes) e eles estão na altura do olho, do rosto até a orelha; da boca para baixo nada muda |
| CL-4 | chapéu de palha e óculos de sol, a 90 e a 270 graus | mede onde está o meio dos óculos | à direita do meio da cabeça a 90, à esquerda a 270 |
| CL-5 | menina com batom vermelho, sombra azul e blush, um de cada vez, a 90 graus | compara com ela sem essa maquiagem (com outra já posta) | muda só perto da boca, só acima do olho, só na bochecha (pelo menos 25, 25 e 60 pontos), e a cor vai para o lado da cor escolhida; menino com os mesmos pedidos: nada muda. Trocar a cor do batom troca a cor na boca. No chanel e nas tranças a sombra cai na pálpebra da própria cabeça: de uma para a outra o meio da cor anda o mesmo que o meio da pálpebra na folha de maquiagem (até 2,5 pontos de diferença; as duas pálpebras ficam a 10 pontos uma da outra). |
| CL-6 | cada pintura de rosto, numa cabeça com laço, a 90 e a 270 graus; e a de estrelas no cabelo solto | compara com e sem | aparece de um lado só (pelo menos 60 pontos de um lado, no máximo 10 do outro), o mesmo lado em que a cabeça redonda a mostra logo antes de ficar de lado; fora da bochecha nada muda (no máximo 15 pontos), também no cabelo solto, até os pés |
| CL-7 | menina menor, gorro e óculos, barra de tamanho em -4, 0 e +4, a 90 graus | conta os pontos de cada um | crescem com a barra (pelo menos 8 % entre um e outro; a barra vai de 0,9 a 1,25 do tamanho no chapéu); o pé do gorro (a linha com 2 % dos pontos dele abaixo) e a lente dos óculos ficam no lugar (no máximo 8 pontos de diferença) e o topo do gorro sobe (pelo menos 10 pontos a cada passo) |
| CL-8 | chapéu e óculos, do começo ao fim da troca | compara com a volta de antes | logo depois de 0,8 quase nada mudou, olhando para a direita e para a esquerda; nunca fica transparente acima dos ombros (como o CK-7) |
| CL-9 | um desenho de lado que não chega (o do laço) | prepara a volta com o laço | não há peça de lado: a volta é a de antes, com o laço; com outro enfeite, há |
| CL-10 | laço na cabeça | prepara a volta | o jogo pede só o desenho de lado do laço, nenhum outro; sem maquiagem não pede o `side-makeup` |
| CL-11 | menino e menina, as 12 cabeças, com chapéu e óculos | desenha a 90 graus | a volta foi desenhada e há chapéu e óculos em todas |
| CL-12 | menina de coque sem nada na cabeça nem no rosto | desenha a 90 e a 270 graus | a peça de lado tem o tamanho de antes (316 x 320): nada mudou para quem não usa enfeite |
| CL-13 | menino de cabelo espetado e menino de cabelo raspado, os dois de gorro azul, a 90 graus | compara os dois na frente e acima do meio do gorro | iguais (no máximo 15 pontos diferentes): nenhuma ponta de cabelo sai pela frente do gorro |
| CL-14 | chapéu de palha, gorro, coroa de flores, orelhas de gatinho e laço, a 90 e a 270 graus | desenha com e sem a peça da cabeça redonda (o chapéu redondo; o laço e o rosto) | igual (no máximo 10 pontos): de lado nada da cabeça redonda sobra em volta do desenho de lado; perto da frente (20 graus) a peça aparece (pelo menos 300 pontos) |
| CL-15 | menina menor de gorro, de chapéu de palha e de boina, com e sem óculos de sol, a 90 graus | olha os pontos do próprio chapéu (o que ele mudou na cabeça sem chapéu) | com os óculos eles continuam como eram (no máximo 40 pontos mudam; com a haste por cima do gorro seriam 270): a haste passa por baixo; na frente do olho há óculos |
| CL-16 | pintura de estrelas e de pedrinhas (as que não são iguais dos dois lados), a 270 graus | compara o que mudou na bochecha com o desenho como é e com ele espelhado | parece mais com o desenho como é (pelo menos 4 % a mais) |
| CL-17 | cada enfeite de cabeça em quem pode usar; (a) menina menor, tamanho normal, de frente e a 90 graus; (b) no palco do estúdio, adolescente e adulta, tamanho normal e +4, virada de lado com o toque | (a) mede o topo do enfeite nos dois quadros; (b) conta os pontos dela na primeira linha da tela | (a) o topo de lado não fica mais de 4 pontos acima do topo de frente; (b) nenhum ponto na primeira linha: o enfeite não é cortado (achado da revisão: o laço de lado tinha quase o dobro da altura e era cortado) |

**Por que os testes comparam com uma cabeça que já tem alguma coisa:** a pintura de lado com enfeite é feita no dobro do tamanho, e as bordas dela diferem por um fio da pintura simples; comparar duas pinturas feitas do mesmo jeito mostra só o que o enfeite mudou.

**Fora desta versão:** de lado ela continua sem piscar e sem mudar a boca; a maria-chiquinha continua um rabo só; a haste dos óculos passa
por cima do cabelo também nas cabeças em que o cabelo cobre a orelha; as tiaras de arco (gatinho, estrelas, unicórnio) mostram uma perna
só do arco, a de perto; o chapéu de palha fica mais baixo de lado do que de frente (o desenho de frente é visto um pouco de baixo).

**Desempenho desde o desenho:** nenhuma peça nova no motor para chapéu, óculos e maquiagem: eles são pintados dentro da própria pintura de
lado (uma textura, no dobro do tamanho quando há enfeite, para ficar nítida). A pintura de rosto pede uma segunda textura (o lado pintado).
Peso: 18 arquivos, cerca de 250 KB; cada aparelho baixa todos (lista do modo sem internet), mas a tela só pede os do que está vestido.
Limite: a volta continua dentro do limite da seção 13.

**De onde vêm os desenhos:** os 17 de chapéu e óculos foram gerados na ferramenta de imagem do dono a partir dos nossos próprios desenhos
de frente (0,75 crédito cada, 12,75 no total) e recortados por programa; boca e pálpebra saem por programa das pinturas de lado; a pintura
de rosto é o mesmo adesivo da frente. Material e roteiros: repositório `frentes`, `passagens/materiais/purpurina-pintada/perfil/acessorios/`.

## 23. A volta olhada quadro a quadro (0.34.0)
Pedido do dono, 01/Jan/2027: a filha dele disse que a personagem fica muito estranha quando gira. O giro que ela vê primeiro é o da tela de
abertura (vestido de brilho, saia de tule, cabelo solto comprido, a volta da passarela). Os quadros dessa volta foram olhados um a um, de 2
em 2 graus, e o que se conserta só com código está aqui. Nenhuma pintura nova, nenhum crédito.

**O que se via e a causa de cada coisa:**
- Degraus e faixas no cabelo comprido visto de trás, blocos no jeans, nos sapatos e nas mangas vistos de lado. Causa: fora a saia e o quadril, cada peça redonda usava a pintura "de chapa"; os poucos pontos da borda da pintura eram esticados por todo o lado da peça.
- Uma placa de cabelo meio transparente na frente do peito e do rosto quando a cabeça passa do lado para as costas (perto de 124 graus, e igual na volta). Causa: o cabelo comprido fechava em volta do corpo, na linha dos ombros, e as trocas eram feitas apagando aos poucos (transparente).
- Pontinhos claros ao longo do braço visto de lado. Causa: as tiras do braço se sobrepõem meio ponto, e a fundura da borda era lida uma linha ao lado; as duas metades da casca não fechavam e o lado de dentro aparecia.
- De lado, o quadril com menos da metade da largura da frente e as duas pernas virando uma só. Causa: o quadril virava duas pernas finas cedo demais (da linha 552 em diante) e as duas pernas têm a mesma luz.

| Regra | O que vale |
|---|---|
| RN-83 | De lado e de costas, a pintura de cada peça é espalhada ao longo da curva da peça (como já era a saia): cabelo, mangas, braços, calça, pernas e sapatos não têm faixas nem blocos de uma cor só puxada para o lado. Ficam como são pintados só o rosto (um rosto espalhado não é um rosto), o pescoço e a gola |
| RN-84 | O cabelo ao lado do rosto, do contorno da cabeça para fora, é espalhado; do contorno para dentro a cabeça fica como é pintada |
| RN-85 | O cabelo comprido cai atrás das costas, não em volta dela: dos ombros para baixo ele fica 46 pontos para trás. Enquanto a cabeça vai do lado para as costas, o cabelo não cobre o peito. Desde a seção 24 (RN-91), os 46 pontos dependem de para onde o corpo está virado |
| RN-86 | Completa a RN-67: nada fica meio transparente nas trocas da cabeça. A pintura de lado entra e sai como uma cortina; a cabeça redonda sai e volta do mesmo jeito, do lado de longe para o de perto, com borda de 10 pontos. Os instantes são os mesmos da RN-67 (0,8; 0,85; 0,9). Desde a seção 24 (RN-92), a cortina da pintura de lado passa só pelo cabelo (antes ia do rosto para a nuca, com borda de 28 pontos, e cortava o rosto ao meio) |
| RN-87 | Debaixo da pintura de lado, o rosto da cabeça redonda fica mais raso (até 30 %), para não sobrar ao lado do perfil |
| RN-88 | As duas metades de cada peça redonda fecham na borda, linha por linha: de lado não há ponto claro nem furo ao longo do braço |
| RN-89 | De lado, o quadril tem pelo menos metade da largura que tem de frente; ele vira duas pernas mais embaixo (da linha 620 à 700) |
| RN-90 | De lado, a perna de longe é até 10 % mais escura: as duas pernas não viram uma só |

A RN-71 continua valendo: de frente, parada, andando, na selfie e nas danças em que o quadril não vira, o desenho é o de antes. O que muda é
o que se vê com o quadril virado (a volta e as danças que viram).

| Critério | Dado | Quando | Então |
|---|---|---|---|
| CM-1 | a menina da tela de abertura na volta da abertura; e a mesma pose com blusa de babado e jeans | desenha o cabelo de trás (cabeça a 131, 141 e 150 graus), as mangas (38, 45 e 52) e as pernas de jeans (quadril a 80, 90 e 100) | dos pontos cheios, os que estão num trecho de 12 pontos ou mais da mesma cor ao longo da linha são no máximo 2 % no cabelo, 0,2 % nas mangas e 8 % na calça (antes: 5 a 9 %, 0,5 a 0,7 % e 27 a 32 %) |
| CM-2 | as mesmas duas, quadril a 55 e 65 graus | conta os pontos de pele mais claros que a pele 5 pontos à esquerda e à direita | no máximo 45 com o vestido e 120 com a blusa de braço de fora (antes: 71 a 122 e 527 a 619; com o erro plantado, a fundura lida uma linha ao lado, 222; o que sobra, 51 a 63, é a luz da própria pintura) |
| CM-3 | a menina da abertura, cabeça de 112 a 124 graus, indo e voltando | conta os pontos do vestido no meio do peito, do lado da frente dela | pelo menos 40 % do que se vê a 110 graus (antes: 7 a 32 % de 120 graus em diante; o que falta é o braço dela, que passa na frente) |
| CM-4 | a menina da abertura, as quatro trocas da cabeça (50 a 68, 110 a 130, 230 a 250 e 292 a 310 graus), de 120 em 120 avos de segundo | conta os pontos meio transparentes do quadro inteiro | no máximo 1.500 a mais do que antes da troca (antes: 3.600 a 11.800 a mais) |
| CM-5 | as mesmas duas, de frente e com o quadril a 90 graus | mede a largura nas linhas 540, 580, 620 e 660 | de lado, pelo menos metade da largura da frente (antes, de jeans: 45 % e 47 % nas linhas 620 e 660) |
| CM-6 | as mesmas duas, quadril a 90 graus | compara a luz do terço de cada lado das pernas, do joelho para baixo | pelo menos 5 % de diferença (antes: 1 % e 3 %) |

Todo teste confere antes que a volta foi mesmo desenhada (quando o motor desiste, o palco mostra a pintura parada de frente). Testes:
`purpurina-nova/teste/giro.test.js`.

**Fora desta fatia, e por quê:**
- **A mancha espelhada no meio da saia rodada vista de lado** (tule, vestido longo): a pintura de trás de uma saia é a da frente espelhada por programa, então na costura do lado o desenho se espelha. Só some com uma pintura da saia vista de lado (pintura nova) ou com outro jeito de juntar as duas; não se resolve bem só movendo pontos.
- **O rosto apertado a 3/4** (de 30 a 55 graus) e a orelha esticada: é a pintura de frente vista numa casca redonda; a pintura de lado só entra a 53 graus. Precisaria de uma pintura a 3/4.
- **O corte reto na altura do queixo** entre o cabelo da cabeça e o cabelo comprido de trás, de 30 a 53 graus: são duas peças de pinturas diferentes.
- **O corpo de lado** continua com cerca de 60 % da largura da frente no tronco (isso já era assim e está na faixa de uma criança); só o quadril mudou.
- De lado ela continua sem piscar e sem mudar a boca (seção 21).

**Desempenho desde o desenho:** nenhuma peça, textura ou desenho a mais por quadro; as contas novas são feitas uma vez, quando a malha de
cada peça é montada. O limite da volta continua o da seção 13.

## 24. A volta olhada quadro a quadro, segunda rodada (0.34.0)
Depois da seção 23, os quadros da tela de abertura foram olhados de novo, de perto. Sobraram três coisas que se consertam só com código.
Nenhuma pintura nova, nenhum crédito.

**O que se via e a causa de cada coisa:**
- Na volta para a frente (cabeça de 305 a 326 graus), atrás do ombro de longe o cabelo comprido era um bloco marrom escuro, de borda reta e canto pontudo; na ida (33 a 54 graus) era uma mecha curva. Causa: a cabeça vai na frente do corpo nos dois sentidos, então na volta o corpo ainda está a 65 graus da frente quando a cabeça deixa de estar de lado; os 46 pontos da RN-85 valiam em qualquer ângulo, e a casca do cabelo empurrada era vista quase de quina.
- Na troca da frente para o lado (54 a 58 graus e 302 a 307), por dois ou três quadros o rosto era metade de uma pintura e metade da outra. Causa: a cortina da pintura de lado começava pelo rosto e a da cabeça redonda passava por ele.
- De costas, logo depois da troca (126 a 133 graus, e 227 a 234 na volta), um recorte escuro em degraus na borda da cabeça, do lado em que o rosto estava. Causa: a metade da frente da cabeça redonda, vista de quina por trás, mostrava uma tira da pintura do rosto puxada para o lado.

| Regra | O que vale |
|---|---|
| RN-91 | Muda a RN-85: o cabelo comprido fica 46 pontos para trás quando o quadril está de costas e quando o corpo está perto da frente (seno do ângulo do quadril até 0,55); com o corpo de lado e ainda virado para quem olha (seno de 0,72 para cima) ele não é empurrado; entre 0,55 e 0,72 passa de um para o outro aos poucos. A mudança perto das costas acontece com o cabelo escondido atrás da pintura de lado |
| RN-92 | Muda a RN-86: na troca da cabeça o rosto é de uma pintura ou da outra, nunca metade de cada. Entre os senos 0,8 e 0,85 só o cabelo da pintura de lado entra (ou sai), como uma cortina que vai de 30 pontos atrás da orelha até a nuca, com borda macia de 12 pontos; quando o seno chega a 0,85 o rosto da pintura de lado aparece inteiro e, no mesmo instante, o rosto da cabeça redonda some (a cortina dela começa 30 pontos para dentro do lado de perto). O cabelo comprido abaixo dos ombros acompanha a mesma cortina. Continua valendo: nada fica meio transparente (CM-4, CK-7) |
| RN-93 | Com a cabeça de costas, a metade da frente da cabeça redonda não mostra o rosto: do queixo para cima ela leva a pintura de trás da cabeça (o cabelo dá a volta) |
| RN-94 | **Nada do que a volta usa fica ligado para o desenho de frente.** O corte por linha que a volta usa (esconder o que está acima de uma linha da pintura) nasce desligado quando o motor é criado, e também quando ele é criado de novo depois de o aparelho tomar o 3D. Sem isso, de frente e antes da primeira volta, tudo que passa do topo da pintura (chapéu grande, laço, chifre de unicórnio) aparecia cortado: achado da revisão independente, defeito desta fatia. |

| Critério | Dado | Quando | Então |
|---|---|---|---|
| CM-7 | a menina da abertura, com um laço (desde a 0.36.0: sem nada na cabeça, meio de lado ela tem a pintura de três quartos da seção 25), na volta da abertura | conta os pontos de cabelo escuro atrás do ombro de longe (linhas 330 a 480) com a cabeça a 305, 311, 316 e 321 graus, e da mecha da ida a 33 e 38 graus | na volta, no máximo 4.500 (antes: 8.617, 7.848, 6.450 e 5.014); na ida, pelo menos 2.000 (2.544 e 2.700, como antes: a mecha continua lá) |
| CM-8 | a menina da abertura nas quatro trocas da cabeça (52 a 60, 119 a 127, 233 a 241 e 300 a 308 graus); o menino de cabelo crespo e a menina de chanel com laço e óculos de coração nas duas trocas da frente | olha o rosto de 960 em 960 avos de segundo e conta em quantos instantes ele muda mais de um décimo da maior mudança | em no máximo 2 instantes (antes: de 6 a 19 instantes seguidos, a cortina atravessando o rosto), e a maior mudança é de pelo menos 3.000 pontos (o rosto trocou mesmo) |
| CM-9 | a menina da abertura, cabeça a 126, 129 e 133 graus e, na volta, a 234, 231 e 227 | na ida, conta os pontos escuros nos 40 pontos de dentro da borda onde o rosto estava; na volta, os pontos que estão num trecho de 6 ou mais de quase a mesma cor ao longo da linha, na borda onde o rosto vai voltar | na ida, no máximo 900 (antes: 1.043 a 1.204; o que sobra é a sombra da própria pintura de trás); na volta, no máximo 100 (antes: 233 a 507) |
| CM-10 | a menina da abertura com o chapéu de palha no tamanho 4 e com o chifre de unicórnio no tamanho 4, numa página em que nada girou ainda | desenha ela de frente, parada; desenha a volta; desenha de novo o mesmo quadro de frente | os dois quadros de frente são iguais, ponto por ponto (antes: 3.706 pontos de diferença com o chapéu de palha e 596 com o unicórnio, nas linhas 0 a 30) |

Todo teste confere antes que a volta foi mesmo desenhada. Testes: `purpurina-nova/teste/giro.test.js`.

**Fora desta rodada, e por quê:**
- **O cabelo de trás do pescoço, a 3/4, é mais escuro e tem a borda de cima reta** (305 a 326 graus e 33 a 54): é a peça do cabelo de trás (uma pintura escura, o lado de dentro do cabelo), que começa na altura do queixo. Ficou menor, não sumiu.
- **A mecha da ida some um pouco antes** (de 49 a 54 graus): é o mesmo empurrão da RN-91 saindo, igual nos dois sentidos.
- **A saia rodada vista de lado continua espelhada na costura** (seção 23): foi feita uma tentativa só com código (a metade de trás usar a pintura da frente virada). De lado o espelho some, mas a pintura escorrega na metade de trás enquanto ela vai do lado para as costas, porque de costas a saia continua sendo a da frente espelhada; e nenhuma medida separou o antes do depois. Foi desfeita. Continua pedindo uma pintura da saia de lado ou de trás.
- **O rosto troca num quadro só**: é o que foi pedido (nenhum quadro com meio rosto de cada pintura); o cabelo em volta continua entrando aos poucos.

**Desempenho desde o desenho:** com a cabeça de costas, uma peça a mais é desenhada (a pintura de trás da cabeça na metade da frente); fora isso, nenhuma peça, textura ou desenho a mais por quadro. O limite da volta continua o da seção 13.

## 25. A cabeça de três quartos na volta (0.36.0)
Pedido do dono (01/Jan/2027, depois da 0.34.0): "eu quero que você faça o giro do rosto bom. Faz o quadro a quadro e tenha digamos uma análise humanizada para resolver. (...) eu tô com um crédito no Higgsfield, vamos em frente, eu quero um negócio decente".

**O que se vê hoje, olhando a volta da abertura quadro a quadro:** da frente até a cabeça estar a uns 20 graus, o rosto gira bem. De 25 a 55 graus o rosto é a pintura de frente numa cabeça redonda: ele só fica mais estreito, os dois olhos continuam olhando para quem vê e o nariz continua no meio, então parece que o rosto encolhe em vez de virar. Aos 58 graus ele pula, num quadro, para o perfil. Um desenhista resolve isso com uma pose no meio: a cabeça de três quartos (frente, três quartos, perfil, costas). É uma pintura a mais de cada cabeça; nenhum código faz um rosto de três quartos a partir do rosto de frente.

| Regra | O que vale |
|---|---|
| RN-95 | Cada uma das 12 cabeças tem a pintura de três quartos, `painted/quarter-<cabelo>.webp`: ela virada 40 graus, olhando para a direita da imagem, no mesmo formato da pintura de lado (a pintura à esquerda, a máscara de pele em cima à direita e a de cabelo embaixo), para receber a cor de pele e de cabelo escolhidas. No máximo 36 KB cada, 260 KB as doze. Guardadas no aparelho com o jogo. A linha de cores de cada uma (`REF`) é escrita pelo programa que recorta, nunca à mão |
| RN-96 | Na volta (nunca numa dança, nunca de costas), com a cabeça virada para quem olha e o seno do ângulo dela de 0,40 (uns 24 graus) até a pintura de lado ter entrado inteira (0,85, uns 58 graus), a cabeça é a pintura de três quartos, espelhada quando ela olha para a esquerda. A cabeça redonda (do queixo para cima; até mais embaixo nas cabeças de cabelo que desce em volta do pescoço; o cabelo comprido inteiro) sai no mesmo quadro em que a pintura entra |
| RN-97 | **O rosto é de uma pintura ou da outra, nunca metade de cada** (vale a RN-92): a troca da frente para os três quartos acontece num quadro; na troca dos três quartos para o lado, o cabelo da pintura de lado entra como cortina por cima dos três quartos e o rosto troca num quadro. Nada fica meio transparente |
| RN-98 | **Enquanto os três quartos estão lá, a cabeça continua virando:** o que está no redondo da cabeça (rosto, franja) anda para o lado conforme o ângulo passa dos 40 graus da pintura, para menos e para mais, como numa bola; o cabelo de fora só estreita um pouco. Nenhum quadro parado |
| RN-99 | Cabelo que desce em volta do pescoço (cachinhos, maria-chiquinha): o pescoço e o alto da blusa são desenhados de novo, como na pintura de lado (RN-72). Brinco: um só, pendurado na orelha da pintura, quando a cabeça tem orelha à mostra nos três quartos |
| RN-100 | Uma pintura de três quartos que não chega deixa a volta como era na 0.34.0. Só o que a pessoa usa é pedido |
| RN-101 | Muda o CK-5 da seção 21: a 45 graus o desenho agora é outro (os três quartos); "nada muda" passa a ser conferido a 0, 15 e 180 graus |
| RN-102 | **Nesta versão, só a cabeça como ela é pintada:** com chapéu, óculos, batom, sombra, blush ou pintura de rosto, a volta fica como na 0.34.0 (rosto de frente até o perfil). Os três quartos com essas coisas são a fatia seguinte |
| RN-118 | O que não é pele nem cabelo na pintura (os laços) fica inteiro, também quando está por cima do pescoço |
| RN-119 | **O pescoço é um só:** as duas beiras do pescoço da pintura vão até as do pescoço desenhado com o corpo, em todo ângulo e idade, e a cor de um passa aos poucos para o outro. A gola desenhada de novo cobre a emenda |
| RN-120 | Com o cabelo comprido solto, nada do cabelo de frente sobra debaixo do queixo nem em cima do pescoço, meio de lado e de lado (até a 0.35.0 ficava uma lasca de cabelo solta no ar) |

| Critério | Dado | Quando | Então |
|---|---|---|---|
| CN-1 | as 12 cabeças | olha os arquivos | cada uma tem a pintura de três quartos, com até 36 KB, na lista do `sw.js` e com a linha de cores; as doze somam até 260 KB |
| CN-2 | cada cabeça, pele e cabelo de outra cor, sem nada na cabeça nem no rosto | desenha a volta com a cabeça a 30, 40 e 50 graus e a 310, 320 e 330 | o desenho é outro (mais de 2.000 pontos diferentes do que era), com a pele e o cabelo nas cores escolhidas; a pintura daquela cabeça foi pedida |
| CN-3 | a mesma, com um ponto colorido posto no nariz da pintura | desenha a 30, 40 e 50 graus e a 330, 320 e 310 | o nariz está a pelo menos 30 pontos do eixo do pescoço, para o lado em que ela olha, e a 50 graus está mais para o lado do que a 30 (medido assim desde 02/Jan/2027: comparar o meio da pele com o meio do cabelo enganava nos cabelos volumosos) |
| CN-4 | a mesma | desenha a 0, 15, 100, 180, 260 e 345 graus | igual, ponto por ponto, ao que era |
| CN-5 | cada cabeça | da frente até o lado, de sessenta em sessenta avos de segundo, nos dois sentidos | acima dos ombros os pontos cheios são pelo menos 80 % do que havia (nada transparente) |
| CN-6 | a menina de cabelo solto, a de chanel e o menino de cachos | olha as quatro trocas (18 a 30, 50 a 62, 298 a 310 e 330 a 342 graus) de 960 em 960 avos de segundo; e, entre as trocas, de trinta em trinta avos | em cada troca o rosto muda de verdade e em no máximo 2 instantes; entre as trocas, todo quadro é diferente do anterior (mais de 400 pontos) |
| CN-7 | a pintura de três quartos não chega | desenha a 40 graus | não há a peça; a de lado continua; a menina é desenhada |
| CN-8 | a menina de coque | a 40 graus numa dança; a 140 graus na volta | igual ao que era; na volta a 40 graus, diferente |
| CN-9 | a menina de coque com óculos, com laço, com batom, com sombra, com blush, com pintura de rosto | monta o visual | não há a peça de três quartos; a de lado continua |
| CN-10 | a menina de coque com brinco | desenha a 40 e a 320 graus | o brinco aparece num lugar só |
| CN-11 | a menina de tranças e a de marias-chiquinhas | desenha a 40 e a 320 graus | os dois lacinhos estão inteiros (RN-118) |
| CN-12 | os penteados que deixam o pescoço à vista | desenha a 28, 40, 50, 310 e 332 graus | o contorno do pescoço não tem degrau de mais de 4 pontos de uma linha para a outra (RN-119) |
| CN-13 | cabelo que passa do queixo sobre a mesma blusa | compara a gola com a de quem tem o cabelo preso | nenhuma linha atravessa a gola (RN-119) |
| CN-14 | a menina de cabelo solto | desenha a 64 e a 296 graus | à frente do pescoço, logo abaixo do queixo (linhas 227 a 232 do desenho), o desenho não passa mais de 12 pontos da beira do pescoço (antes: lasca de cabelo solta) |

Testes: `purpurina-nova/teste/quarto.test.js` (vermelho antes das pinturas e do código) e `perfil.test.js` (CK-5 mudado).

**Desempenho desde o desenho:** uma pintura a mais por cabeça usada (até 36 KB), pedida junto com a de lado, depois que a frente já está no palco. Enquanto os três quartos estão lá, a cabeça redonda não é desenhada: menos peças por quadro do que antes naquele trecho. Nenhuma textura nova fora a da pintura.

**Fora desta versão:** os três quartos com chapéu, óculos, maquiagem e pintura de rosto (RN-102); ela piscar ou sorrir de três quartos (a pintura é uma só, como a de lado); três quartos de costas (entre o perfil e as costas a troca continua num quadro só).

## 26. Na Baladinha, o pé que a segura fica no chão e a cabeça não se deforma (0.35.0)
Pedido do dono de 02/Jan/2027, olhando a Baladinha: "dependendo da posição dos bonequinhos, a cabeça fica distorcida" e "os pés deslizam, eles vão
para um lado e para o outro, mas o chão fica imóvel"; sugestão dele: "os bonecos se deslocarem de verdade", de modo que o pé de apoio fique preso
ao chão. Nenhuma pintura nova, nenhum crédito. (A seção 25 fica guardada para a cabeça de três quartos na volta, que espera as pinturas.)

**O que se via e a causa de cada coisa (medido e olhado quadro a quadro; já era assim na 0.33.0):**
- Nos passos que viram e nos capturados de dançarinos (11 a 25, os de luz nos pés) o pé que está no chão escorregava de lado, de 190 a 1.000
  pontos por segundo, com o corpo parado no meio. Nos passos 0 a 10 os pés já ficam parados. Causa: o boneco é desenhado sempre no mesmo lugar
  do palco e só as pernas se mexem; o passo do dançarino de verdade levava o corpo junto.
- Com o tronco virado (até 57 graus) e a cabeça menos (até 28), o cabelo comprido abria um degrau reto na altura do ombro, com uma linha clara.
  Causa: o cabelo da pintura da cabeça acompanhava o tronco na sua parte de baixo, e o cabelo que cai atrás acompanhava a cabeça.
- Com a cabeça virada de 20 a 28 graus numa dança o rosto ficava estreito. Causa: a pintura de frente só estreita quando a cabeça vira (é o
  defeito que a seção 25 conserta na volta; numa dança não há pintura de lado nem de três quartos).

| Regra | O que vale |
|---|---|
| RN-103 | Nos passos 11 a 25, o boneco anda de lado no palco tanto quanto o pé que a segura teria escorregado: o corpo passa por cima do pé. O pé que a segura é um que está no chão (a até 16 pontos do mais baixo, vezes o tamanho da perna); com os dois no chão, o que menos se mexe debaixo dela, e ele continua sendo até o outro ser claramente o que segura. No ar (pulo) ninguém segura. Mede-se o que a tela mostra (o tornozelo já com a perspectiva) |
| RN-104 | A dança dá voltas e ela volta ao mesmo lugar: o que sobra ao fim de uma volta inteira do passo é tirado aos poucos, e ela dança em volta do meio. Ela anda no máximo 200 pontos para cada lado (vezes o tamanho da perna); um passo que pediria mais anda na mesma proporção, e o resto continua sendo escorregão. **Passo que é escorregão por natureza** (a corrida no lugar, em que o pé do chão vai para trás enquanto o outro sobe) continua escorregando: prender esse pé seria sair andando |
| RN-105 | O andar é o mesmo para quem dança o mesmo passo no mesmo tempo (as três figuras vão juntas, cada uma com as suas pernas). Entre dois passos ele passa de um para o outro sem pulo, junto com a pose. O rastro de luz dos pés fica onde o pé esteve |
| RN-106 | A figura do meio anda o caminho inteiro em qualquer palco. Cada amiga anda até onde o palco deixa: o meio dela nunca chega a menos de 70 pontos da borda. Onde o palco é estreito (celular em pé), enquanto dura um passo que anda as amigas chegam um pouco mais perto da do meio (nunca a menos de 150 pontos), o bastante para andarem pelo menos 65 % do caminho; o resto do caminho delas continua sendo escorregão. Em palco largo (largura da folha de 1.012 para cima) ficam onde estavam e andam o caminho inteiro. A mudança acompanha a troca de passo, sem pulo |
| RN-107 | Nos passos 0 a 10 nada muda: mesma pose, mesmo lugar |
| RN-108 | Numa dança a cabeça vira no máximo 18 graus para cada lado: até 12 graus como o passo pede, daí em diante cada vez menos. O tronco e o quadril viram como antes (ela olha para quem assiste) |
| RN-109 | Numa cabeça com cabelo que cai atrás (cabelo comprido solto), o cabelo da pintura da cabeça ao lado do pescoço (a mais de 76 pontos do eixo, da altura 284 para cima) acompanha só a cabeça, como o cabelo que cai; o pescoço (até 56 pontos do eixo) dobra como antes; entre 56 e 76 passa de um ao outro. Vale em toda tela, não só na dança. Cabeça sem cabelo que cai: nada muda |
| RN-110 | O caminho de lado de cada passo é calculado uma vez só, para um corpo de referência (menina da idade do meio), e cada corpo o usa na medida das suas pernas. É calculado antes, aos poucos (no máximo 16 poses por quadro), a partir do primeiro quadro do palco; nenhum passo que anda entra antes de todos os caminhos estarem prontos. Assim o primeiro quadro de um passo custa o mesmo que qualquer outro (o celular não engasga). |

### Critérios de aceite (teste `purpurina-nova/teste/balada-chao.test.js`)
- **CP-1** Dado um palco largo, em cada passo de 11 a 25, fora das trocas de passo: Quando se mede, a 60 quadros por segundo, quanto anda de lado na tela o pé que a segura (o que menos anda entre os que estão no chão), Então nos passos 12, 16, 18, 19, 20, 21, 23, 24 e 25 a média é no máximo 110 pontos por segundo e no máximo metade do que era sem o andar; nos passos 11, 14, 15, 17 e 22 é no máximo 70 % do que era; no 13 (corrida no lugar) não é maior do que era.
- **CP-2** Dado qualquer passo e qualquer momento, inclusive nas trocas: Então o andar não passa de 200 pontos vezes o tamanho da perna para cada lado, e entre dois quadros seguidos (1/60 s) não muda mais de 45 pontos.
- **CP-3** Dado um passo de 0 a 10: Então o andar é zero.
- **CP-4** Dado o palco da Baladinha largo (largura da folha de 1.024 para cima) e um passo que anda: Então as três figuras são desenhadas fora do seu lugar, as três para o mesmo lado, as amigas continuam a 300 pontos do meio e andam o caminho inteiro. Dado um palco estreito (largura da folha até 700): Então as três também andam, para o mesmo lado, a do meio o caminho inteiro e as amigas pelo menos 65 % dele, as amigas estão mais perto do meio do que nos passos 0 a 10 (e nunca a menos de 150 pontos), e o meio de nenhuma figura fica a menos de 70 pontos da borda do palco.
- **CP-5** Dado qualquer passo, a 30 quadros por segundo: Então a cabeça nunca está virada mais de 18 graus, e algum passo chega a mais de 14 (ela ainda vira).
- **CP-6** Dado o cabelo comprido solto: Então o ponto do cabelo ao lado do pescoço (a 110 pontos do eixo, altura 276) segue só o osso da cabeça, e o do pescoço (no eixo, altura 290) segue cabeça e tronco como antes. Dado um cabelo sem parte que cai (chanel): Então o mesmo ponto ao lado do pescoço segue cabeça e tronco como antes.
- **CP-7** Dado o cabelo comprido solto e os momentos em que o tronco está mais virado do que a cabeça (passos 11, 23 e 24): Então, na faixa da costura do cabelo (altura do ombro), não há linha clara atravessando o cabelo: nenhuma fileira de pontos bem mais claros que o cabelo acima e abaixo dela com mais de 20 pontos de comprimento.
- **CP-8** Dado o palco recém-aberto: Então nenhum caminho está pronto; cada quadro faz no máximo 16 poses dos caminhos; todos ficam prontos em no máximo 600 quadros; depois disso um quadro não faz mais nenhuma, e o primeiro quadro de qualquer passo que anda, em qualquer corpo, faz no máximo 4 poses.
- **CP-9** Dado adultos e adolescentes, de pernas mais compridas, em telas estreitas: Quando dançam os passos que
  andam: Então ninguém chega a menos de 70 pontos da borda (RN-106 em todas as idades; achado da revisão).
- **CP-10** Dado um passo que anda: Então o rastro de luz fica onde os tênis passaram; e, quando uma selfie começa no
  meio dele, nada do rastro pula (achado da revisão).
- **CP-11** Dado os desenhos das costas prontos e os caminhos ainda não: Então nenhum passo que anda aparece antes da
  hora; depois eles vêm (RN-110; achado da revisão).

**Fora desta versão:** o rosto de três quartos numa dança (depende das pinturas da seção 25); prender o pé nos passos que são escorregão por natureza; andar para a frente e para trás (só de lado); cenário que anda junto.

**Desempenho desde o desenho:** o andar de cada passo é calculado uma vez por passo e por corpo (uma volta inteira do passo, 16 poses por tempo: até 512 poses, cerca de 5 ms) e guardado; por quadro é só uma conta. Nenhuma peça, textura ou desenho a mais.

## 27. A plateia do desfile e a sombra embaixo de cada tênis (0.36.0)
Pedido do dono (02/Jan/2027, vendo o desfile com as cadeiras vazias): "que porra de desfile é esse que não tem ninguém assistindo? (...) Tá muito ruim isso"; quer a plateia cheia, com movimento (piscando, batendo palma, seguindo ela com o rosto, tirando foto), "inclusive os outros personagens do próprio Purpurina", "com um design decente (...) com a mesma qualidade dos bonequinhos". E um "mero detalhe": quando ela põe o pé para o lado, a sombra não fica embaixo do tênis.

| Regra | O que vale |
|---|---|
| RN-111 | No desfile, doze crianças assistem sentadas dos dois lados da passarela: são as doze cabeças do jogo, pintadas de corpo inteiro. Cada uma é um arquivo, `painted/crowd-<cabelo>.webp`: ela sentada e, ao lado, os pedaços que mudam (mãos, olhos fechados, cabeça virada). No máximo 46 KB cada, 480 KB as doze, guardadas no aparelho com o jogo. A tabela `CROWD` é escrita pelo programa que recorta |
| RN-112 | O fundo do desfile é o mesmo cenário, sem as cadeiras vazias e com a passarela mais estreita (`fundos/passarela-vazia.webp`), para caber gente ao lado dela num celular em pé. O cenário "Passarela" do estúdio não muda |
| RN-113 | **Ninguém senta na passarela nem na frente dela:** a ponta do pé encosta na beira. Quem está atrás aparece por cima de quem está na frente. Nenhuma criança repetida. Num celular em pé cabem pelo menos 6; na tela larga, as 12. Quem ficaria mais da metade fora da tela não entra |
| RN-114 | **Cada um no seu tempo:** uns batem palma (umas 3 a 4 vezes por segundo, com pausas), três levantam o celular e tiram foto com um flash pequeno, uma acena, um comemora de braços para cima. Todos piscam. Quando ela para na frente, todos aplaudem sem pausa |
| RN-115 | **O rosto segue ela:** quem ela já passou vira a cabeça para a frente, cada um com um pequeno atraso; a troca acontece atrás de uma piscada. De vez em quando alguém olha de volta para os amigos |
| RN-116 | O desfile nunca espera a plateia: as pinturas chegam depois, e a que não chega fica de fora. Com "menos movimento" a plateia fica parada. A foto e o GIF do desfile levam a plateia |
| RN-117 | A sombra de cada tênis fica embaixo da sola, para onde o pé está virado, em toda tela (parada, desfile e Baladinha) |
| RN-121 | Quando nada se mexe (menos movimento, ou aparelho sem WebGL) ela está parada na frente: quem já ficou para trás olha para ela (achado da revisão) |
| RN-122 | A plateia pesa pouco na memória: no máximo 36 desenhos prontos guardados ao mesmo tempo, e nenhum depois de sair do desfile (achado da revisão) |

| Critério | Dado | Quando | Então |
|---|---|---|---|
| PL-1 | as 12 crianças e o fundo | olha os arquivos | estão lá, no peso da RN-111, na lista do `sw.js`; cada pedaço cabe dentro do arquivo e dentro da criança |
| PL-2 | telas de 560 a 2.600 de largura (para 1.280 de altura) | calcula os lugares | pelo menos 6 (3 abaixo de 640, 12 de 1.200 em diante), sem repetir, dos dois lados, nenhum pé mais de 10 pontos dentro da passarela, nenhum mais da metade fora da tela, e do rosto de cada um pelo menos 30 % não está atrás de outra criança |
| PL-3 | cada criança, 40 segundos do desfile, de sessenta em sessenta avos | pergunta o que ela está fazendo | todas piscam pelo menos 5 vezes, nunca por mais de 0,3 s; quem bate palma junta as mãos pelo menos 40 vezes; as três dos celulares tiram pelo menos 4 fotos; a que acena e o que comemora mexem os braços; não fazem tudo ao mesmo tempo |
| PL-4 | cada criança | ela está longe; ela já passou | antes de passar, ninguém está virado para a frente; depois, quem bate palma fica virado na maior parte do tempo e os outros pelo menos 30 %; toda troca vem com os olhos fechados |
| PL-5 | o desfile num celular em pé | desenha com e sem a plateia | há gente dos dois lados, nada dela por cima da menina, e dois momentos seguidos são diferentes do lado de fora da passarela |
| PL-6 | as pinturas da plateia não chegam; menos movimento pedido | abre o desfile | o desfile acontece; parada, a plateia não muda de um momento para outro |
| PL-7 | o pé aberto para o lado, parada e no desfile, menina e menino | mede a sombra e a sola | o meio da sombra fica a no máximo 12 pontos do meio da sola desenhada (antes, mais de 25) |
| PL-8 | o desfile com a plateia | desenha 60 quadros | o tempo por quadro cresce no máximo 35 % sobre o mesmo desfile sem ela |
| PL-9 | o desfile com menos movimento e o desfile sem WebGL | compara com ninguém olhando para ela | os rostos mudam (RN-121) |
| PL-10 | a foto e o GIF do desfile | compara com a passarela vazia | a plateia está lá (RN-116) |
| PL-11 | o desfile numa tela larga, 40 segundos | conta os desenhos prontos | o mesmo meio segundo de novo não faz mais de 2 desenhos; no máximo 36 guardados; depois de fechar, nenhum (RN-122) |

Testes: `purpurina-nova/teste/plateia.test.js` (vermelho antes do código).

**Desempenho desde o desenho:** doze arquivos pequenos, pedidos só quando o desfile abre. Cada criança em cada estado é montada uma vez e guardada; num quadro são no máximo doze desenhos de imagem e doze sombras.

**Fora desta versão:** a plateia na Baladinha; gente em pé atrás; som de palmas (áudio é do SonarONE); a pessoa escolher quem assiste.
