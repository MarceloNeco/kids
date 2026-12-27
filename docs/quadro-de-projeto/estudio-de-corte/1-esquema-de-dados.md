# Estúdio de Corte da Peluqueria · 1 · Esquema de dados

[← 0 · Para que serve](0-para-que-serve.md) · **estamos aqui: etapa 1** · [2 · Fluxo de dados →](2-fluxo-de-dados.md)

**Estado:** aprovada pelo dono em 27/Dez/2026 ("Segue todas as recomendações para melhor jogabilidade e depois a gente
ajusta se for necessário. Agora eu não vou ter tempo de ficar revisando."), em resposta às quatro perguntas da seção 8:
sim para as quatro. Página congelada nessa data: muda só por acréscimo datado no Histórico. Antes do "pode" ela foi
revisada uma vez por quem não escreveu (seção "Revisão").

**De onde vem:** a página 0 aprovada, os acréscimos 1 a 16 do dono e a prova do cabelo pintado, que ele testou no
celular e aprovou em 27/Dez/2026 ("Testei, ficou ótimo [...] tá muito bom o desenho, ficou bem legal, o cabelo caindo").

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro. **Aposta** é o que ainda precisa ser provado.

---

## 1. Onde o jogo guarda as coisas

**Fato:** a Peluqueria não tem cadastro, não tem banco na internet e não manda nada para fora do aparelho. Ela guarda no
aparelho duas coisas pequenas: as escolhas da pessoa (`peluqueria-pref`) e o recorde (`peluqueria-recorde`). Essas duas
ficam como estão. A prova do cabelo não guarda nada.

**Proposta:** o módulo de cortar cabelo continua assim. Ele tem dois tipos de dado:

- **Listas do jogo.** Vêm junto com o jogo, em arquivos de lista dentro de `peluqueria/estudio/`. Todo mundo que joga
  vê; só quem constrói o jogo muda, por uma publicação nova. O código lê as listas e não tem nenhuma delas escrita
  dentro das regras: cliente novo, ferramenta nova ou corte novo é uma linha a mais na lista. Nada é apagado de uma
  lista: o que sai fica marcado como "fora de uso", para um cabelo guardado antigo continuar abrindo.
- **O que a criança fez.** Fica só no aparelho dela, num banco do próprio navegador chamado `peluqueria-estudio`
  (IndexedDB, o mesmo tipo que a peça de personagens da estante já usa), com duas gavetas: o atendimento em andamento
  e os cabelos prontos. As escolhas pequenas ficam numa chave `peluqueria-estudio-pref`. Só quem usa o aparelho vê e
  muda. Nada sobe para a internet.

**Dado de pessoa:** nenhum, em nenhuma lista. Os clientes são desenhos, o jogo não pede nome, foto nem idade de ninguém,
e não existe campo de digitar. Por isso as tabelas abaixo não repetem a coluna "dado de pessoa": a resposta é "não" em
todas as linhas.

## 2. Mapa das chaves

Como ler: cada lista tem um número de identificação com o nome dela. A seta mostra para qual lista o campo aponta.

```
Cliente (id do cliente)
  ├─ id do tipo de cabelo →  Tipo de cabelo
  ├─ ids do jeito de chegar →  Jeito de chegar
  └─ medidas de cada região →  Região

Pintura (id da pintura)
  ├─ id do cliente →  Cliente
  ├─ id do tipo de cabelo →  Tipo de cabelo
  ├─ id da vista →  Vista
  └─ id do estilo →  Estilo (só nas pinturas de penteado pronto)

Ferramenta (id da ferramenta)
  └─ id do som →  Som

Estilo (id do estilo)
  ├─ ids dos tipos de cabelo em que fica bom →  Tipo de cabelo
  ├─ comprimento pedido em cada região →  Região
  └─ passos da ajuda: id da ferramenta →  Ferramenta, id da região →  Região

Jeito de chegar (id do jeito de chegar)
  └─ ids das ferramentas que resolvem →  Ferramenta

Atendimento em andamento
  ├─ id do cliente →  Cliente
  ├─ id do estilo →  Estilo (só no modo Pedido)
  └─ estado do cabelo: cor de cada região →  Cor; penteado feito →  Estilo

Cabelo pronto (id do cabelo pronto)
  ├─ id do cliente →  Cliente
  ├─ id do estilo →  Estilo (só no modo Pedido)
  └─ estado do cabelo (igual ao do atendimento)
```

## 3. As listas do jogo

"Hoje" é o que já existe na prova. Os números da versão final são estimativa, e é ela que vale como tamanho daqui a
três anos: estas listas só crescem quando o jogo ganha versão nova.

| Lista | O que é | Hoje | 1ª fatia | Final | Campos principais |
|---|---|---|---|---|---|
| **Cliente** | Quem senta na cadeira | 1, escrita no código | 2 | cerca de 12 | id do cliente; nome nos três idiomas, sempre um papel ("a menina", "o moço", "o vovô", "a princesa"), nunca nome de gente; de quem é (feminino, masculino ou neutro); faixa de idade; id do tipo de cabelo; ids do jeito de chegar; medidas de cada região; fatia em que entra |
| **Região** | Os pedaços do cabelo e do rosto que o jogo conhece | não existe | 6 | 11 | id da região: franja, alto, lado esquerdo, lado direito, nuca, pontas; depois bigode, queixo, costeleta, sobrancelha e orelha. O contorno de cada região em cada cliente fica nas medidas do **Cliente** |
| **Vista** | De onde se olha o cliente | 1 (de frente) | 1 | 5 | id da vista: de frente, de costas, de um lado, do outro, de cima na pia |
| **Tipo de cabelo** | Liso, ondulado, cacheado, crespo | 1, escrita no código | 2 | 4 | id do tipo de cabelo; nome nos três idiomas; quanto encolhe quando seca; como a ponta termina depois do corte; como o pedaço cortado cai e em quanto tempo |
| **Pintura** | Cada imagem pintada | 4 | 13 | cerca de 300 | id da pintura; id do cliente; id da vista; papel (rosto, piscando, sorrindo, susto, olhos fechados, cabelo da frente, cabelo de trás, cabelo curtinho de baixo, cabelo molhado, barba, penteado pronto); id do tipo de cabelo; id do estilo (só penteado pronto); arquivo e a cópia para aparelho antigo; onde encaixa; **conferida de perto** (sim e a data; regra do dono, item 10); de onde veio; quanto custou |
| **Ferramenta** | Tesoura, máquina, pente, borrifador e as outras | 1, escrita no código | 4 | cerca de 20 | id da ferramenta; nome nos três idiomas; desenho; grupo (cortar, preparar, finalizar, prender, cor, lavar); o que ela muda no estado do cabelo; só em cabelo seco ou só em molhado; opções (os pentes da máquina, com os milímetros); só em quem (barba: só masculino); id do som; fatia em que entra |
| **Estilo** | Corte ou penteado que o cliente pede | não existe | 0 | cerca de 40 | id do estilo; nome nos três idiomas; figura da colinha; para quem; em quais tipos de cabelo; comprimento pedido em cada região; se é preso (maria-chiquinha, trança, coque); passos da ajuda |
| **Jeito de chegar** | Como o cliente chega: embaraçado, franja no olho, barba de uma semana | não existe | 2 | cerca de 12 | id do jeito de chegar; nome; o que põe no estado do cabelo; ids das ferramentas que resolvem |
| **Cor** | Tintas naturais e de fantasia | não existe | 0 | cerca de 20 | id da cor; nome nos três idiomas; natural ou fantasia; os valores da cor |
| **Som** | Sons do salão | não existe | 0 | 16 | id do som; arquivo; quando toca. O dono desta lista é o SonarONE: o módulo só usa |
| **Texto de tela** | Toda palavra que aparece | poucas | poucas | poucas | os três idiomas, pela peça comum de idioma da estante |

O retrato pequeno de cada cliente, usado na tela de escolher e na galeria, não é pintura nova: sai do rosto, diminuído
por programa.

O que hoje está escrito dentro do código da prova e vira dado destas listas: a linha das sobrancelhas (medidas do
**Cliente**), a altura do esfumado da ponta, a distância que junta duas mechas num corte só e o tempo da queda (os três
no **Tipo de cabelo**).

## 4. O que fica no aparelho da criança

| Guardado | O que é | Tamanho hoje → daqui a 3 anos | Teto |
|---|---|---|---|
| **Atendimento em andamento** | O cliente da cadeira, o modo (Livre ou Pedido), o estilo pedido, a estação em que parou e o estado do cabelo, para a criança fechar o jogo e continuar depois | 0 → 1 por aparelho | 1, sempre o último |
| **Cabelo pronto** (galeria) | Cada cabelo terminado: o cliente, o estado do cabelo, um retrato pequeno, a data, o estilo pedido e o coração de "gostei" | 0 → até 30 por aparelho | 30 |
| **Escolhas** | Som ligado ou não, vibração, e quais ajudas a criança já viu | 0 → 1 por aparelho | 1 |

**Como a galeria não passa de 30:** entra o novo e sai o mais antigo sem coração. No máximo 20 cabelos podem ter
coração; no vigésimo primeiro, a tela mostra os que têm e a criança escolhe de qual tira. Assim sempre sobra lugar.

**O estado do cabelo** é o coração do módulo. Para cada vista em que o cliente foi mexido, ele guarda:

| Parte do estado | O que guarda | Provado? |
|---|---|---|
| Onde há cabelo | a grade de quadradinhos de 4 pontos, 260 por 350, do cabelo da frente e do de trás | **Fato:** é a da prova |
| Linha do corte | em cada mecha, onde foi cortada e se a ponta já foi feita | **Fato:** é a da prova |
| Comprimento por região | os milímetros de cada região; é o que a máquina com pente muda, e o que as outras vistas leem | **Aposta** |
| Forma por região | embaraçado, penteado, liso de chapinha, cacheado, armado | **Aposta** |
| Molhado por região | de seco a encharcado | **Aposta** |
| Preso | o que está preso com presilha para cortar outra parte, e o penteado feito (id do estilo) | **Aposta** |
| Cor por região | id da cor | **Aposta** |
| Desbaste por mecha | o quanto foi afinado | **Aposta** |
| Pelos do rosto | barba, bigode, costeleta, sobrancelha e pelo da orelha, cada um com o seu comprimento | **Aposta** |

O comprimento de verdade é o da linha "comprimento por região". O que aparece na tela é esse comprimento vezes o quanto
aquele tipo de cabelo encolhe seco. Assim molhar e secar não mudam o comprimento de verdade (pedido do dono, ponto 5).
Para o cacheado e o crespo isso pede uma pintura a mais, a do cabelo molhado e esticado, que entra junto com a água.

O **Desfazer** guarda os últimos 10 gestos só enquanto o jogo está aberto. Cada gesto guarda só o pedaço que mudou.

**Personagem que viaja para a Purpurina** (para o fim, item 4 do dono): não pede nada novo. Vai o retrato do cabelo
pronto, pela peça que já existe na estante (`personagens.js`), com o id "peluqueria:" na frente e o papel do cliente
como nome. O corpo inteiro, que a peça aceita mas não exige, não vai: as pinturas dos clientes param na coxa.

## 5. O que a prova provou e o que ainda é aposta

**Fato, provado pela prova que o dono aprovou:** cabelo liso pintado, cortado pela linha do dedo abaixo das
sobrancelhas, o pedaço caindo, a ponta macia, e recomeçar do zero.

**Aposta, ainda sem prova:** cabelo crespo, cortar em cima, máquina com pente em milímetros, molhar e secar, prender,
cor, desfazer gesto a gesto, tônico, e abrir de novo um cabelo guardado. Dois motivos concretos, medidos na revisão:

- Na prova, o cabelo acima das sobrancelhas é o que segura todo o resto. Cortar em cima pede uma âncora separada (o
  couro cabeludo) e a linha "comprimento por região".
- A prova pinta direto na tela e só sabe voltar ao começo. Desfazer, tônico e continuar depois pedem que ela aprenda a
  redesenhar o cabelo a partir do estado guardado.

**Proposta:** antes da primeira fatia jogável, uma **terceira prova**, na mesma página de teste, que mostre no celular
do dono: o crespo cortado, o corte em cima com a cara de susto, o desfazer e o tônico. Se uma dessas apostas falhar, o
esquema desta página muda antes de qualquer tela do jogo ser construída. A terceira prova precisa das pinturas 2, 3, 4,
8 e 9 da seção 7.

## 6. Tamanho e velocidade desde o desenho

| O quê | Medido hoje | Limite proposto |
|---|---|---|
| Pinturas abertas na memória ao mesmo tempo | 4 | as do cliente da cadeira, na vista e na estação da vez: até 8 |
| Peso das pinturas de um cliente | 180 mil bytes (a menina, 4 pinturas, de frente) | até 600 mil bytes por vista; até 1,5 milhão com todas as vistas |
| Um cabelo pronto guardado | não existe; a grade comprimida da prova dá cerca de 2 mil bytes | até 60 mil bytes, com o retrato |
| Galeria inteira no aparelho | não existe | até 2 milhões de bytes (30 cabelos) |
| Trabalho de um gesto de corte | dentro do limite na prova, em processador freado; nunca medido em celular de verdade | até 8 milésimos de segundo por movimento em média, nenhum acima de 25 |
| Tela do salão abrir | não existe | menos de 1 segundo com o jogo já guardado no aparelho |
| Peso que o jogo inteiro baixa | 134 arquivos, 9,4 milhões de bytes | primeira fatia: mais 0,5 milhão. Versão final: ver página 2, seção 4 |

Não há lista que cresce sozinha: tudo o que cresce tem teto escrito acima. O teste de volume da construção enche a
galeria com 300 cabelos (dez vezes o teto) e confere que o jogo guarda só 30 e continua abrindo dentro do limite.

## 7. As pinturas da primeira fatia jogável e o custo

**Fato:** a menina de cabelo liso já tem quatro pinturas, tiradas das da Purpurina sem gastar nada: o rosto de cabelo
preso, o rosto piscando, o cabelo comprido da frente e o de trás.

**Proposta:** nove pinturas novas, feitas com o gerador de imagens da conta do dono. Com as quatro que existem, a
primeira fatia fica com treze.

| # | Pintura | Para quê |
|---|---|---|
| 1 | A menina sorrindo | fim do atendimento |
| 2 | A menina com cara de susto | quando o corte fica bem curto em cima (item 15 do dono) |
| 3 | A menina de cabelo bem curtinho, quase carequinha | o que aparece por baixo quando se corta em cima |
| 4 | Um menino de cabelo crespo, rosto de cabelo bem curtinho | o segundo cliente; o crespo entra desde a primeira fatia |
| 5 | O menino piscando | personagem vivo |
| 6 | O menino sorrindo | fim do atendimento |
| 7 | O menino com cara de susto | corte bem curto em cima |
| 8 | O cabelo crespo cheio do menino, parte da frente | o que a criança corta |
| 9 | O cabelo crespo cheio do menino, parte de trás | o que a criança corta |

Custo, pelo que as pinturas anteriores desta conta custaram: de 120 a 240 créditos cada, que dá de 2 a 4 centavos de
dólar. As nove ficam entre 1.100 e 2.200 créditos. Pintura com defeito é refeita, então o teto que peço é de 4.500
créditos, menos de 1 dólar. Antes de gerar, mostro o valor exato que o gerador informar. Cada pintura é conferida de
perto antes de entrar, e o dono vê o crespo parado antes de ele ser animado (risco 3 da página 0).

As pinturas das outras vistas, do cabelo molhado, da barba e dos penteados prontos entram com a fatia de cada uma, com
a lista e o custo mostrados antes.

## 8. Perguntas para o dono

1. **Os dois primeiros clientes.** Proponho a menina de cabelo liso comprido, que já existe, e um menino de cabelo
   crespo cheio. Recomendo sim.
2. **A galeria.** Proponho guardar os últimos 30 cabelos prontos, com até 20 corações. Recomendo sim.
3. **As nove pinturas da seção 7**, com teto de 4.500 créditos. Recomendo sim.
4. **A terceira prova** (seção 5) antes das telas do jogo. Recomendo sim: é ela que mostra se o crespo e o corte em
   cima ficam bonitos.

## Revisão

Uma revisão, em 27/Dez/2026, por quem não escreveu as páginas 1 e 2, sem receber resumo, medindo no código e nos
arquivos. Catorze achados: doze reproduzidos e dois incertos. Todos foram tratados nesta versão.

| # | Gravidade | Achado | O que mudou |
|---|---|---|---|
| 1 | crítica | O estado do cabelo não guardava forma (embaraçado, penteado, preso, trança), nem barba, bigode e pelo da orelha | seção 4: forma por região, preso, pelos do rosto; papel "penteado pronto" na **Pintura** |
| 2 | alta | Cortar de outros ângulos (item 13 do dono) não tinha lugar | lista **Vista**; estado por vista; comprimento por região é o que liga as vistas; página 2, seção 3 |
| 3 | alta | Cortar em cima quebra o jeito da prova, e a linha de corte não sabe dizer milímetros de pente | seção 5: âncora separada e comprimento por região, como aposta a provar na terceira prova |
| 4 | alta | O comprimento de verdade não tinha pintura para o crespo | seção 4: pintura do cabelo molhado e esticado, junto com a água |
| 5 | alta | A galeria podia encher só de corações e não deixar sair ninguém | seção 4: até 20 corações |
| 6 | alta | "Baixar a pintura só quando o cliente senta" contradiz a regra de o jogo chegar inteiro | página 2, seção 4 |
| 7 | média | Um Pedido interrompido perdia o pedido | seção 4: modo, estilo e estação no atendimento |
| 8 | média | Mapa das chaves incompleto; "região" usada sem estar definida | seção 2 e lista **Região** |
| 9 | média | Contas das pinturas erradas (13 e não 9 na primeira fatia; 150 era pouco; 600 mil bytes não cabia com as vistas) | seções 3, 6 e 7 |
| 10 | média, incerto | O lugar de guardar não estava dito | seção 1: IndexedDB, com retrato e estado separados |
| 11 | média, incerto | Desfazer e abrir de novo a partir do estado não estão provados | seção 5 e página 2, seção 1 |
| 12 | média | Faltava o retrato pequeno; "olhos que seguem" e "corpo inteiro" não tinham pintura | seção 3 (retrato por programa), seção 4 (só o retrato viaja), página 2, seção 1 |
| 13 | baixa | "Só duas mudanças" nos arquivos de hoje estava curto | página 2, seção 8 |
| 14 | baixa | Faltavam, por lista, quem vê e muda, o tamanho em três anos e o "como é hoje" | seções 1, 3 e 4 |

Conferido sem defeito: a grade da prova e o peso de um cabelo guardado; nenhum dado de pessoa; as duas chaves de hoje; a
regra de ouro, o som e o motor gráfico respeitados; a conta dos créditos. O limite de velocidade nunca foi medido em
celular de verdade.

## Histórico

- 27/Dez/2026: página escrita, depois de o dono aprovar a prova do cabelo pintado.
- 27/Dez/2026: corrigida depois da revisão independente (tabela acima).
- 27/Dez/2026, depois: aprovada pelo dono (as quatro respostas são "sim": menina de liso e menino de crespo primeiro;
  galeria de 30 com até 20 corações; pinturas novas com teto de 4.500 créditos; terceira prova antes das telas).
- 27/Dez/2026, acréscimo depois da aprovação (item 17 da página 0): os clientes vêm da Purpurina Nova Era (rosto, tom
  de pele, idade, roupa); a lista "Cliente" da seção 3 passa a apontar para o boneco da Purpurina em vez de trazer
  pintura própria. Das nove pinturas da seção 7 só três precisaram ser geradas (menina de cabelo curtinho e as duas
  caras de susto: 1.110 créditos); o crespo e o menino vieram das pinturas que já existiam, e os sorrisos ficam para a
  fatia da revelação. Detalhe na ficha `docs/specs/estudio-prova-salao.md`.
