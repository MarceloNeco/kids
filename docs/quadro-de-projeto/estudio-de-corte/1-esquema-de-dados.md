# Estúdio de Corte da Peluqueria · 1 · Esquema de dados

[← 0 · Para que serve](0-para-que-serve.md) · **estamos aqui: etapa 1** · [2 · Fluxo de dados →](2-fluxo-de-dados.md)

**Estado:** proposta de 27/Dez/2026, esperando o "pode" do dono. Nenhum crédito foi gasto.

**De onde vem:** a página 0 aprovada, os acréscimos 1 a 15 do dono e a prova do cabelo pintado, que ele testou no
celular e aprovou em 27/Dez/2026 ("Testei, ficou ótimo [...] tá muito bom o desenho, ficou bem legal, o cabelo caindo").

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro.

---

## 1. Onde o jogo guarda as coisas

**Fato:** a Peluqueria não tem cadastro, não tem banco na internet e não manda nada para fora do aparelho. Ela guarda no
aparelho só duas coisas: as escolhas da pessoa (`peluqueria-pref`) e o recorde (`peluqueria-recorde`). Essas duas ficam
como estão. A prova do cabelo não guarda nada.

**Proposta:** o módulo de cortar cabelo continua assim. Ele tem dois tipos de dado:

- **Listas do jogo.** Vêm junto com o jogo, em arquivos de lista dentro de `peluqueria/estudio/`. Quem muda é quem
  constrói o jogo. O código lê as listas e não tem nenhuma delas escrita dentro das regras: cliente novo, ferramenta
  nova ou corte novo é uma linha a mais na lista.
- **O que a criança fez.** Fica só no aparelho dela, numa gaveta nova do módulo (`peluqueria-estudio`), separada das
  duas de hoje. Nada sobe para a internet.

**Dado de pessoa:** nenhum, em nenhuma lista. Os clientes são desenhos, o jogo não pede nome, foto nem idade de ninguém.
Por isso a coluna "dado de pessoa" não aparece nas tabelas abaixo: a resposta é "não" em todas as linhas.

## 2. Mapa das chaves

Como ler: cada lista tem um número de identificação com o nome dela. A seta mostra para qual lista o campo aponta.

```
Cliente (id do cliente)
  ├─ id do tipo de cabelo →  Tipo de cabelo (id do tipo de cabelo)
  ├─ ids do jeito de chegar →  Jeito de chegar (id do jeito de chegar)
  └─ é apontado por:  Pintura (id do cliente →, id do tipo de cabelo →)

Ferramenta (id da ferramenta)
  └─ id do som →  Som (id do som)

Estilo (id do estilo)
  └─ passos da ajuda: id da ferramenta →

Atendimento em andamento
  ├─ id do cliente →
  └─ estado do cabelo (ver seção 4)

Cabelo pronto (id do cabelo pronto)
  ├─ id do cliente →
  ├─ id do estilo → (só no modo Pedido)
  └─ estado do cabelo
```

## 3. As listas do jogo

Tamanho: quantas linhas na primeira fatia jogável e quantas na versão final. Os números da versão final são estimativa.

| Lista | O que é | Linhas (1ª fatia → final) | Campos principais |
|---|---|---|---|
| **Cliente** | Quem senta na cadeira | 2 → cerca de 12 | id do cliente; nome nos três idiomas, sempre um papel ("a menina", "o moço", "o vovô", "a princesa"), nunca nome de gente; de quem é (feminino, masculino ou neutro); faixa de idade; id do tipo de cabelo →; ids do jeito de chegar →; medidas do rosto (linha das sobrancelhas, alto da cabeça, orelhas, queixo, ombros), que dizem onde cada ferramenta pode agir; fatia em que entra |
| **Tipo de cabelo** | Liso, ondulado, cacheado, crespo | 2 → 4 | id do tipo de cabelo; nome nos três idiomas; quanto encolhe quando seca; como a ponta termina depois do corte; como o pedaço cortado cai |
| **Pintura** | Cada imagem pintada de um cliente | 9 → cerca de 150 | id da pintura; id do cliente →; papel (rosto, piscando, sorrindo, susto, olhos fechados, cabelo da frente, cabelo de trás, cabelo curtinho de baixo, barba, de lado, de costas, de cima na pia); id do tipo de cabelo →; arquivo e a cópia para aparelho antigo; onde encaixa; **conferida de perto** (sim e a data; regra do dono, item 10); de onde veio; quanto custou |
| **Ferramenta** | Tesoura, máquina, pente, borrifador e as outras | 5 → cerca de 20 | id da ferramenta; nome nos três idiomas; desenho; grupo (cortar, preparar, finalizar, prender, cor, lavar); o que ela muda no cabelo; só em cabelo seco ou só em molhado; opções (os pentes da máquina, com os milímetros); só em quem (barba: só masculino); id do som →; fatia em que entra |
| **Estilo** | Corte ou penteado que o cliente pede | 0 → cerca de 40 | id do estilo; nome nos três idiomas; figura da colinha; para quem; em quais tipos de cabelo; forma que se quer (comprimento em cima, na franja, dos lados, na nuca e nas pontas); passos da ajuda (id da ferramenta →, gesto, região) |
| **Jeito de chegar** | Como o cliente chega: embaraçado, franja no olho, barba de uma semana | 2 → cerca de 12 | id do jeito de chegar; nome; o que põe no cabelo; com o que se resolve |
| **Cor** | Tintas naturais e de fantasia | 0 → cerca de 20 | id da cor; nome nos três idiomas; natural ou fantasia; os valores da cor |
| **Som** | Sons do salão | 0 → 16 | id do som; arquivo; quando toca. O dono desta lista é o SonarONE: o módulo só usa |
| **Texto de tela** | Toda palavra que aparece | poucas | os três idiomas, pela peça comum de idioma da estante |

O que hoje está escrito dentro do código da prova e vira dado destas listas: a linha das sobrancelhas (vai para as
medidas do **Cliente**), a altura do esfumado da ponta e a distância que junta duas mechas num corte só (vão para o
**Tipo de cabelo**), e o tempo da queda (vai para o **Tipo de cabelo**).

## 4. O que fica no aparelho da criança

| Guardado | O que é | Tamanho | Quem vê e muda |
|---|---|---|---|
| **Atendimento em andamento** | O cliente que está na cadeira e como o cabelo dele está agora, para a criança fechar o jogo e continuar depois | 1, sempre o último | só quem usa o aparelho |
| **Cabelo pronto** (galeria) | Cada cabelo terminado: o cliente, o estado do cabelo, um retrato pequeno, a data, o estilo pedido e o coração de "gostei" | até 30; passando disso sai o mais antigo sem coração | só quem usa o aparelho; a criança apaga o que quiser |
| **Escolhas** | Som ligado ou não, vibração, e quais ajudas a criança já viu | 1 | só quem usa o aparelho |

**O estado do cabelo** é o coração do módulo. Ele guarda, para o cabelo da frente e o de trás:

- onde ainda há cabelo, numa grade de quadradinhos de 4 pontos (a mesma da prova);
- em cada mecha, onde ela foi cortada e se a ponta já foi feita;
- o quanto está molhado, por região;
- o que está preso com presilha ou elástico, por região;
- a cor, por região;
- o quanto foi desbastado, por mecha.

O comprimento de verdade é o da pintura esticada. O que aparece na tela é esse comprimento vezes o quanto aquele tipo de
cabelo encolhe seco. Assim molhar e secar não mudam o comprimento de verdade (pedido do dono, ponto 5).

O **Desfazer** guarda os últimos 10 gestos só enquanto o jogo está aberto. Cada gesto guarda só o pedaço que mudou.

**Personagem que viaja para a Purpurina** (para o fim, item 4 do dono): não pede nada novo. O cabelo pronto vira um
retrato e um corpo inteiro e entra pela peça que já existe na estante (`personagens.js`), com o id "peluqueria:" na frente.

## 5. Tamanho e velocidade desde o desenho

| O quê | Limite proposto |
|---|---|
| Pinturas que a tela carrega | só as do cliente que está na cadeira (de 4 a 8), nunca a lista inteira |
| Peso das pinturas de um cliente | até 600 mil bytes |
| Um cabelo pronto guardado | até 60 mil bytes, com o retrato |
| Galeria inteira no aparelho | até 2 milhões de bytes (30 cabelos) |
| Trabalho de um gesto de corte | até 8 milésimos de segundo por movimento em média, nenhum acima de 25 (o mesmo limite da prova) |
| Tela do salão abrir | menos de 1 segundo com o jogo já guardado no aparelho |

Não há lista que cresce sozinha: tudo o que cresce tem teto escrito acima. O teste de volume da construção enche a
galeria com 300 cabelos (dez vezes o teto) e confere que o jogo guarda só 30 e continua abrindo dentro do limite.

## 6. As pinturas da primeira fatia jogável e o custo

**Fato:** a menina de cabelo liso já tem quatro pinturas, tiradas das da Purpurina sem gastar nada: o rosto de cabelo
preso, o rosto piscando, o cabelo comprido da frente e o de trás.

**Proposta:** nove pinturas novas, feitas com o gerador de imagens da conta do dono.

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

## 7. Perguntas para o dono

1. **Os dois primeiros clientes.** Proponho a menina de cabelo liso comprido, que já existe, e um menino de cabelo
   crespo cheio. Recomendo sim.
2. **A galeria.** Proponho guardar os últimos 30 cabelos prontos; os que ganharam coração nunca saem sozinhos.
   Recomendo sim.
3. **As nove pinturas da seção 6**, com teto de 4.500 créditos. Recomendo sim.

## Revisão

Ainda não revisada. A revisão de quem não escreveu acontece junto com a da página 2, antes do "pode" do dono, e o
resultado é escrito aqui.

## Histórico

- 27/Dez/2026: página escrita, depois de o dono aprovar a prova do cabelo pintado.
