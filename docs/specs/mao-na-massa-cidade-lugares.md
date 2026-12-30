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
- **L4. Ninguém fica menor.** O tamanho do cozinheiro dentro dos lugares não diminui.
- **C1. Na cidade, parado numa porta, o cozinheiro aparece.** Com a vista de perto, parado na porta de cada um dos 10
  lugares, pelo menos 90 % do cozinheiro está à vista: nem telhado, nem árvore, nem o carro dele na frente (medido com
  `seen` de `stage3d.js`, o medidor dos testes da primeira fatia).
- **C2. Inteiro acima da cesta.** Parado numa porta, o cozinheiro está inteiro dentro da cena, acima da barra da cesta e
  abaixo da faixa do alto.
- **C3. O nome do lugar não fica em cima dele.** Parado numa porta, nenhum nome de lugar cobre a cabeça do cozinheiro.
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

## Desempenho desde o desenho

Nenhuma consulta, nenhum dado novo. A medida `seen` desenha a cena duas vezes e só roda nos testes. Na cidade, qualquer
troca de câmera é uma conta por quadro, sem desenho a mais (teto de 120 desenhos por quadro, medido no teste).

## Fora desta versão

- Andar pelos botões com o controle da televisão; telas com menos de 360 pontos de largura.
- O que a revisão da 0.20.0 deixou (`cozinha/PENDENCIAS.md` 48).
- Carros e pessoas que passam pela rua enquanto o cozinheiro anda (só a parada na porta é medida).

## Histórico

- 30/Dez/2026: ficha escrita depois das fotos da cidade de perto e dos 9 lugares em três tamanhos.
