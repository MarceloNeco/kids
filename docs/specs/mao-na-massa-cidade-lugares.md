# Mão na Massa — nada tapa nada na cidade e dentro dos lugares (terceira fatia)

Ficha da pasta `cozinha/`. Itens: `cozinha/PENDENCIAS.md` 47 (o que sobrou do 42). Continua as fichas
`mao-na-massa-nada-tapa-nada.md` (passos e mesa) e `mao-na-massa-telas.md` (comandos sempre na tela).

## Pedido do dono (30/Dez/2026)

"As coisas estão se sobressaindo, uma coisa aparece em frente da outra (...) Tem que fazer o teste pra se nada sobrepõe
nada." E depois: "faço a segunda parte, cidade, lugares e cardápio. Sim, pode fazer, não vou ter tempo de testar."

## O que foi visto antes de mexer (fotos em 390 × 844, 844 × 390 e 1024 × 768, com o 3D ligado e o jogo no ritmo normal)

- **Horta:** o cozinheiro fica parado em cima dos canteiros, na frente de uma verdura que a criança precisa tocar.
- **Pomar:** fica na frente do pé de morango e debaixo da parreira.
- **Galinheiro:** fica entre os ninhos, na frente de uma galinha.
- **Cidade de perto:** parado na porta de um lugar, o cozinheiro some atrás de um telhado (Dona Cida, Casa), fica colado
  no próprio carro ou cortado pela borda de baixo da cena.
- Feira, mercadinho, padaria, fazenda, rio e vizinha: o cozinheiro fica ao lado; nada a mudar.

## Regras

- **L1. Dentro de um lugar, parado, o cozinheiro não tapa o que se toca.** Em repouso (sem andar, sem colher), a figura
  do cozinheiro na tela cobre no máximo 10 % da área de toque de cada coisa do lugar (verdura, fruta, ninho, produto).
- **L2. Ele volta para o seu canto.** Depois de colher ou pegar, o cozinheiro volta ao lugar de repouso, onde vale L1.
- **L3. Inteiro na cena.** Em repouso, o cozinheiro aparece inteiro dentro da cena do lugar (nada dele cortado pela borda).
- **Exceção de L1 e L3: fazenda e rio.** Ali o cozinheiro faz parte da cena (ordenha a vaca, pesca no píer) e não espera
  num canto: só se mede que ele aparece pelo menos 90 % e que não ficou menor. No rio ele já era cortado pela borda antes
  desta fatia (`cozinha/PENDENCIAS.md` 50). Na vizinha e no rio não há coisa para tocar em 3D: L1 não tem o que medir.
- **L4. Ninguém fica menor.** O tamanho do cozinheiro dentro dos lugares não diminui.
- **C1. Na cidade, parado numa porta, o cozinheiro aparece.** Com a vista de perto e a cidade sem girar (com a cidade
  girada pelo botão ⟳ ainda não vale em todas as portas: `cozinha/PENDENCIAS.md` 50), parado na porta de cada um dos 10
  lugares, pelo menos 90 % do cozinheiro está à vista: nem telhado, nem árvore, nem o carro dele na frente (medido com
  `seen` de `stage3d.js`, o medidor dos testes da primeira fatia).
- **C2. Inteiro acima da cesta.** Parado numa porta, o cozinheiro está inteiro dentro da cena, acima da barra da cesta e
  abaixo da faixa do alto.
- **C3. O nome do lugar não fica em cima dele.** Parado numa porta, nenhum nome de lugar cobre a cabeça do cozinheiro.
- **C5. Os carros da rua não param em cima do carro do cozinheiro** (achado da revisão): param antes dele, na mesma faixa,
  e só encostam onde a guia está livre.
- **C6. O medidor não mente:** `seen` nunca diz mais que 100 % do cozinheiro (a névoa da cidade não conta como ele).
- **C4. Nada muda nas regras do jogo:** as mesmas portas, os mesmos caminhos, as mesmas moedas; no máximo 120 desenhos por
  quadro na cidade; a vista da cidade inteira e os botões de girar continuam como são.
- **G1.** Sem som novo, sem imagem gerada, sem arquivo novo no jogo (só testes). Desenho simples (sem 3D) não muda.

## Critérios de aceite

- **CA-1** Dado um lugar em 3D aberto em 390 × 844, 844 × 390 e 1024 × 768, Quando o cozinheiro está em repouso, Então
  ele cobre no máximo 10 % da área de toque de cada coisa, nos 9 lugares (L1).
- **CA-2** Dado a horta, o pomar e o galinheiro, Quando a criança colhe uma coisa e espera, Então o cozinheiro volta ao
  repouso e vale CA-1 de novo (L2).
- **CA-3** Dado os mesmos lugares e tamanhos, Quando em repouso, Então o cozinheiro está inteiro dentro da cena (L3) e a
  altura dele na tela não é menor que a da versão 0.20.0 no mesmo lugar e tamanho (L4).
- **CA-4** Dado a cidade em 3D na vista de perto, em 390 × 844, 844 × 390 e 1024 × 768, Quando o cozinheiro para na porta
  de cada um dos 10 lugares, Então pelo menos 90 % dele está à vista (C1) e ele está inteiro na cena, acima da cesta (C2).
- **CA-5** Nas mesmas paradas, nenhum nome de lugar cobre a cabeça do cozinheiro (C3).
- **CA-6** A cidade continua com no máximo 120 desenhos por quadro e os testes que já existiam passam sem mudança (C4).
- **CA-7** Um erro plantado em cada regra (o cozinheiro de volta ao meio dos canteiros; a câmera da cidade como era) faz
  o teste correspondente falhar.

- **CA-8** Dado a cidade de perto, Quando o cozinheiro chega andando a uma porta e os carros rodam por meio minuto, Então
  nenhum carro da rua fica a menos de 2 (de meio a meio) do carro dele (C5).
- **CA-9** Dado a cidade girada uma, duas e três vezes e a cidade inteira, Quando se mede o cozinheiro, Então o medidor
  nunca passa de 102 % (C6).
- **CA-10** Dado a cidade de perto, Quando o cozinheiro aparece de uma vez na porta de um lugar (como ao sair dele) e os
  carros rodam, Então nenhum carro da rua fica a menos de 2 do carro dele, de meio a meio. Não pode: um carro que já
  estava ali atravessar o carro estacionado. Teste: `town-sight.test.js`.

## Desempenho desde o desenho

Nenhuma consulta, nenhum dado novo. A medida `seen` desenha a cena duas vezes e só roda nos testes. Na cidade, qualquer
troca de câmera é uma conta por quadro, sem desenho a mais (teto de 120 desenhos por quadro, medido no teste).

## Fora desta versão

- Andar pelos botões com o controle da televisão; telas com menos de 360 pontos de largura.
- O que a revisão da 0.20.0 deixou (`cozinha/PENDENCIAS.md` 48).
- Carros e pessoas que passam pela rua enquanto o cozinheiro anda (só a parada na porta é medida).

## Histórico

- 30/Dez/2026: ficha escrita depois das fotos da cidade de perto e dos 9 lugares em três tamanhos.
- 30/Dez/2026: testes gravados vermelhos antes do código. Lugares (`cozinha/teste/places-sight.test.js`): na horta em
  1024 × 768 o cozinheiro cobria 50 % a 83 % de uma verdura, no pomar 100 % do pé de morango, no galinheiro 20 % a 37 % de
  uma galinha; na padaria deitada ele era cortado pela borda. **O primeiro teste de "volta ao seu canto" não provava nada:
  o clique de mentira (`el.click()`) não faz o cozinheiro andar; trocado por um toque de verdade no meio da coisa, e o
  teste exige que ele saia do lugar antes de medir a volta.** Cidade (`cozinha/teste/town-sight.test.js`): na pior porta o
  cozinheiro aparecia 25 % a 28 % (atrás do próprio carro ou de um telhado), e um nome cobria até 67 % da cabeça.
- 30/Dez/2026: código. Lugares: o canto do cozinheiro mudou na horta deitada (corredor entre os canteiros), no pomar (à
  esquerda) e no galinheiro deitado (à esquerda dos ninhos); nas lojas deitadas ele fica um pouco mais perto das
  prateleiras, fora da borda; em todo lugar ele volta ao canto depois de colher. Onde ele ficou um passo mais longe da
  câmera (horta deitada, pomar) o tamanho dele subiu de 1,05 para 1,09, para não aparecer menor na tela (L4); a área de
  toque de cada canteiro, deitado, passou de 2,1 para 1,7 de largura (continua bem maior que o dedo), para caber o corredor.
  Cidade: a câmera sobe só o quanto precisa para o cozinheiro aparecer (grade de alturas do que não se mexe, feita uma vez
  por cidade), o carro dele estaciona atrás dele, carros e pessoas não param entre a câmera e ele, o nome que cobriria a
  cabeça dá um passo para o lado. Depois: 98 % à vista na pior porta, nos três tamanhos; no máximo 95 desenhos por quadro.
  **Preço escrito:** com a cesta vazia a câmera sobe no máximo até perto do ângulo da cidade inteira; com a cesta cheia e
  longe de casa ela chega quase à vista de cima (anotado em `cozinha/PENDENCIAS.md` 49).
- 30/Dez/2026: erros plantados, um de cada vez, todos pegos: o cozinheiro de volta ao meio dos canteiros (CA-1 falha:
  62 % da alface); sem a volta ao canto (CA-2 falha); a câmera da cidade como era, os nomes sem desviar, o carro na frente e
  os pés sem medir (CA-4 e CA-5 falham). Bateria completa do jogo e da estante: 86 arquivos, 540 testes, nenhuma falha.
- 30/Dez/2026: revisão independente, uma rodada (outro modelo, sem contexto): "pode publicar", sem achado crítico nem
  alto; 7 achados reproduzidos (2 médios, 5 baixos), acima do limite de 5 do método, então a fatia foi dividida.
  Consertados aqui, cada um com teste vermelho antes: (1) **regressão desta fatia:** o carro do cozinheiro passou a
  estacionar na faixa onde os carros da rua esperam, e eles paravam em cima dele (a 0,86 de meio a meio); agora param
  antes, na mesma faixa (`STOP`), e só encostam onde a guia está livre (C5, CA-8: 2,8 ou mais); (2) **o medidor `seen`
  dizia até 227.102 %**: a névoa da cidade clareava o preto das coisas de longe, que contavam como o cozinheiro; os dois
  materiais do medidor não recebem mais névoa, e os testes recusam mais de 102 % (C6, CA-9); (3) o teste de "volta ao
  canto" ganhou o pomar e o celular deitado (12 casos); (4) a exceção da fazenda e do rio, que o teste pulava calado, está
  escrita em L1/L3 e no nome do teste. Ficou para depois (`cozinha/PENDENCIAS.md` 50): cidade girada, rio cortado pela
  borda, cozinheiro menor com a cesta cheia, área de toque da horta, falso "cortado" no pomar em telas grandes, custo da
  grade de alturas no tablet.
- 31/Dez/2026: achado nas fotos da 0.22.0 (o carro azul da rua dentro do carro vermelho do cozinheiro, na porta da
  padaria e da feira): o CA-8 só media a chegada andando; ao sair de um lugar o cozinheiro aparece de uma vez na porta,
  e um carro que já estava naquele trecho seguia por dentro do carro estacionado. Agora, nessa hora, o carro da rua
  recua na própria faixa até ficar a `STOP` do carro dele (a tela está trocando, ninguém vê o recuo). CA-10, teste
  vermelho antes do conserto.
