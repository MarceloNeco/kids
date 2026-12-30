# Ficha · Mão na Massa: nada tapa nada (1ª fatia: passos da receita e mesa do fim)

- **App:** kids (Bolinho de Chuva) · **Unidade:** Mão na Massa (`cozinha/`)
- **Versão base:** 0.18.0 · **Entrega:** 0.19.0
- **Estado:** aprovada pelo dono (30/Dez/2026: "Mão na massa, pode fazer entrega, nada tapa nada [...] pode consertar")
- **Arquivos:** `cozinha/steps3d.js`, `dinner3d.js`, `stage3d.js` (o medidor), `passos.js`, `app.js`, `estilo.css`, `teste/sight*.js`
- **Pendência:** `PENDENCIAS.md` #155; `cozinha/PENDENCIAS.md` #41

## 1. Para que serve

O dono jogou a 0.18.0 e reclamou: "as coisas estão se sobressaindo, uma coisa aparece em frente da outra". Medido na tela
(30/Dez/2026, 15 receitas, 4 tamanhos): nos passos da receita o cozinheiro fica atrás do utensílio. No forno e na geladeira só
14 % a 57 % da cabeça dele aparece; ao pôr os ingredientes no liquidificador, cerca de metade (a cabeça aparece dentro do
copo); ao servir um suco, 61 % a 84 %. Em quase todo passo o chapéu encosta na faixa da instrução. À mesa, o nome fica em
cima do prato do meio e o prato cobre parte de quem senta na cabeceira. Nenhum teste media isso.

Esta fatia cuida dos **passos da receita** e da **mesa do fim**. A cidade, os lugares por dentro e o menu são a 2ª fatia.

## 2. Regras de negócio

| # | Regra | Certeza |
|---|---|---|
| R1 | Em todo passo da receita, a cabeça do cozinheiro (rosto, cabelo e chapéu) aparece inteira: quando o passo abre, enquanto a criança faz o passo e quando ele termina. Vidro também conta como "na frente". | 🟢 |
| R2 | Quando o que está na bancada taparia a cabeça, o cozinheiro continua atrás da bancada se bastar a câmera olhar um pouco mais de cima; se não bastar, fica ao lado das coisas, o mais perto possível (primeiro à esquerda). O corpo dele pode ficar atrás da bancada. | 🟢 |
| R3 | Nada da página fica em cima da cabeça: faixa da instrução, mãozinha de dica (ela desvia da cabeça), botões do passo, bolinha da música, barra 🏠 🚪 e a aba "Tela inteira". | 🟢 |
| R4 | A cabeça não é cortada pela borda da cena, e o personagem não encolhe para caber: a cabeça com o chapéu tem pelo menos 20 % do lado menor da cena. | 🟡 (o número foi escolhido antes de ver o resultado; se precisar mudar, muda-se aqui primeiro) |
| R5 | Com as animações ligadas, o que se mexe (jarra que despeja, tampa que sobe, panqueca que vira, bolinhas de massa) não passa na frente da cabeça. Faíscas, vapor e o ingrediente que voa até o recipiente são passageiros e não contam. | 🟡 |
| R6 | À mesa, o rosto de cada pessoa aparece inteiro, de 1 a 6 pessoas, e a comida dos outros (o prato do meio e a porção de cada um dos outros) cobre no máximo 6 % de cada pessoa; a porção da própria pessoa, parada na mesa, também cobre no máximo 6 % dela (levar o próprio copo ou garfo à boca é natural e não conta). A própria mesa cobrir as pernas de quem senta atrás dela é natural e não conta. | 🟢 |
| R7 | À mesa, o nome de cada pessoa não fica em cima do prato do meio nem da cabeça de ninguém. | 🟢 |
| R8 | Tudo o que já funcionava continua: os botões do passo, o toque, as regras, as 15 receitas até o fim, sem internet, em pé e deitado. | 🟢 |
| R9 | A mãozinha de dica que aparece é a do passo da vez, uma só, e nunca fica em cima da cabeça. A mãozinha de um passo que já acabou não aparece no passo seguinte (defeito antigo, da 0.17.0, achado em 30/Dez/2026: ao sair do passo o relógio da mãozinha era armado de novo). | 🟢 |

## 3. Critérios de aceite

| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dado o conjunto de receitas do teste, então ele passa por todos os tipos de passo com todos os utensílios (27 ou mais, contados na lista de receitas) | `teste/sight-tablet.test.js` |
| CA-2 | Dado um tablet (962 × 601 e 601 × 962) ou um celular (390 × 844 e 844 × 390), quando cada passo de cada receita do conjunto abre, então pelo menos 98 % da cabeça do cozinheiro aparece, medida na imagem, ela não está cortada e tem pelo menos 20 % do lado menor da cena | `teste/sight-tablet.test.js`, `teste/sight-phone.test.js` |
| CA-3 | Nas mesmas telas, do começo ao fim de cada passo (a criança despejando, batendo, esperando o forno), então a cabeça nunca fica com menos de 98 % à vista | os mesmos |
| CA-4 | Nas mesmas telas, quando o passo abre, então nenhuma coisa pintada da página (instrução, botões, música, barra, aba) está em cima da cabeça | os mesmos |
| CA-5 | Dado o jogo com as animações ligadas, quando se cozinham duas receitas em cada arquivo, então a cabeça nunca fica com menos de 90 % à vista | os mesmos |
| CA-6 | Dada a mesa com 1 a 6 pessoas e três pratos (um alto, um baixo e uma bebida), nas 4 telas, então cada cabeça aparece 98 % ou mais, sem corte, a comida dos outros cobre no máximo 6 % de cada pessoa e a porção dela, parada na mesa, também | `teste/sight-table.test.js` |
| CA-7 | Na mesma mesa, então nenhum nome está em cima do prato do meio nem da cabeça de alguém | `teste/sight-table.test.js` |
| CA-8 | As outras 7 receitas são cozinhadas uma vez cada, numa das 4 telas, com as mesmas medidas | os dois arquivos dos passos |
| CA-9 | Tudo de antes continua verde: `passos3d`, `passos3d-receitas`, `mesa3d`, `touch`, `comfort`, `receitas` e os demais | bateria da pasta `cozinha/teste` e `teste/` |
| CA-10 | Fluidez e aparência no tablet Fire de verdade | sem teste (só com o aparelho na mão) |
| CA-11 | Dado um passo de cortar seguido de um passo com outro gesto, no celular deitado, quando o segundo passo abre e a criança fica parada, então aparece uma mãozinha só, com o gesto do segundo passo, e ela não está em cima da cabeça | `teste/sight-phone.test.js` |
| CA-12 | Dado um celular pequeno em pé (360×640 e 375×667) e os passos com mais cartões de ingrediente, então os cartões não ficam em cima da cabeça e a cabeça continua com 20 % ou mais do lado menor da cena. Tela com menos de 360 pontos de largura: fora desta versão | `teste/sight-phone.test.js` |
| CA-13 | Dada a mesa com todos pedindo mais ao mesmo tempo, então nenhum balão 🙋 fica em cima de um nome | `teste/sight-table.test.js` |
| CA-14 | Dada a mesa, quando a criança toca no prato de uma pessoa, então é essa pessoa que é servida (a área de toque de cada um cobre o rosto e o prato) | `teste/sight-table.test.js` |
| CA-15 | Os testes dos passos falham se um passo (fora a lavagem das mãos, o primeiro de toda receita) não abrir em 3D, e medem a aba "Tela inteira" de verdade (ela é escondida nos testes para não receber os toques) | `teste/sight.js` (`faults`, `look`) |

Como se mede: `Stage3D.seen(objeto)` desenha o objeto sozinho e depois com todo o resto na frente, e conta os pontos
(`Steps3D.rosto()` para a cabeça do cozinheiro, `Dinner3D.vista()` para a mesa). O resto do corpo de quem é dono da cabeça
não conta como "na frente" (o garfo vai à boca de propósito).

## 4. Fora desta versão

A cidade (nomes em cima dos bichos, carros por cima do cozinheiro), os lugares por dentro (o cozinheiro na frente do ninho e
da parreira), o botão "Cozinhar" do menu no tablet em pé, o lavar as mãos e a cozinha da escolha do utensílio: 2ª fatia.
Mudar o desenho do cozinheiro ou dos utensílios. Áudio.

## 5. Dados, segurança e LGPD

Nada novo guardado, nada sai do aparelho. Nenhuma imagem gerada, nenhum crédito gasto. Nenhum áudio novo.

## 6. Desempenho

O medidor só roda quando um teste chama; o jogo não chama. A posição do cozinheiro é calculada uma vez por passo e a cada
mudança de tamanho da tela, sem custo por quadro. Limite de desenhos por quadro dos passos (90) continua conferido em
`passos3d-receitas`.

## 7. Histórico

| Data | Mudança |
|---|---|
| 30/Dez/2026 | Criada depois da reclamação do dono; números de hoje medidos antes do conserto |
| 30/Dez/2026 | Antes do conserto, três acertos na própria ficha e nos testes: CA-1 conta 27 tipos de passo (a lista de receitas tem 27; o 28 vinha de uma contagem no nível Médio); R6 separa a comida dos outros da porção da própria pessoa (o próprio copo a caminho da boca é natural); R2 diz a ordem em que o lugar do cozinheiro é procurado; R3 nomeia a mãozinha de dica |
| 30/Dez/2026 | R9 e CA-11 acrescentadas: a bateria completa mostrou a mãozinha do passo anterior aparecendo no passo seguinte |
| 30/Dez/2026 | Revisão independente, uma vez: "não pode publicar", 7 achados reproduzidos (1 alto, 3 médios, 3 baixos), mais que o limite de 5 do método, então a fatia foi quebrada: aqui entram, com teste vermelho antes, CA-12 a CA-15 (celular pequeno em pé, balão sobre o nome, toque no prato, dois testes que não conseguiam falhar); ficam para a segunda fatia a porção de gelatina que cobre 8 % a 11 % de quem come e a mesa com irmão e irmã (cabelo da irmã cortado pela borda): `cozinha/PENDENCIAS.md` 44 |
| 30/Dez/2026 | Construída na 0.19.0 (estante 234). Testes verdes: tablet 7 de 7, celular 6 de 6, mesa 4 de 4 |
