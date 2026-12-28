# Peluqueria — entrada com dois botões iguais e carregamento com a tesoura

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #47.
Pedido do dono (28/Dez/2026, com uma foto da tela de entrada no celular): "o ícone de carregamento ele está muito
infantil, muito simples [...] alguma coisa mexendo, um cabelinho cortando"; "os dois botões estão estranhos [...] com
botões do mesmo tamanho [...] que são os dois joguinhos que tem lá [...] alguma coisa que cabe numa linha. Não quero que
duas linhas não".

## 1. O que é

1. **Dois botões iguais na entrada.** "✂️ Cortar cabelo" e "🎩 Provar perucas", do mesmo tamanho, cada nome numa linha.
   O segundo é a brincadeira dos itens que caem; só o nome do botão muda, a brincadeira não muda em nada.
2. **Carregamento.** No lugar do ícone parado e da rodinha, uma tesoura que corta uma mecha: a ponta cai e o cabelo
   cresce de novo. Vale na tela de carregando do jogo e na espera do módulo de cortar cabelo.

## 2. Quem vê o quê

Qualquer pessoa que abre o jogo, sem login. Na TV o botão de cortar cabelo continua escondido, como hoje.

## 3. Números

| O quê | Valor |
|---|---|
| Botões da entrada | 330 pontos de largura, no máximo 84 % da tela; deitado, 250 pontos, no máximo 42 % da tela, lado a lado |
| Nomes | pt "✂️ Cortar cabelo", "🎩 Provar perucas"; en "✂️ Cut hair", "🎩 Try on wigs"; es "✂️ Cortar el pelo", "🎩 Probar pelucas" |
| Desenho do carregamento | `peluqueria/loading.svg` (se mexe, uma volta a cada 1,8 s) e `peluqueria/loading-still.svg` (parado), menos de 4 kB cada, sem script |

## 4. Regras

- **RN-1. Iguais.** Os dois botões têm a mesma largura e a mesma altura, em pé e deitado.
- **RN-2. Uma linha.** O nome de cada botão cabe inteiro numa linha, nos três idiomas, a partir de 320 pontos de largura.
- **RN-3. Ordem.** Cortar cabelo vem primeiro (em cima; deitado, à esquerda).
- **RN-4. O que fazem.** Cada botão faz o que já fazia: o primeiro abre o cortar cabelo, o segundo abre a brincadeira
  dos itens que caem.
- **RN-5. Carregamento.** A tela de carregando do jogo e a espera do módulo mostram o desenho da tesoura, que se mexe
  sozinho. Para quem pediu menos movimento, a página mostra o desenho parado (um desenho usado como fundo não fica
  sabendo desse pedido, por isso são dois arquivos).
- **RN-6. O resto não muda.** Nenhuma regra, desenho, som ou partida muda. A peça comum `carregando.js` não é mexida.

## 5. Critérios de aceite

- **CA-1.** Dada a tela de entrada, em cinco tamanhos de tela (320 × 568, 360 × 640, 390 × 844, 844 × 390, 568 × 320) e
  nos três idiomas, Então os dois botões estão inteiros na tela, têm a mesma largura e a mesma altura (diferença de no
  máximo 1 ponto), cada nome está numa linha só e inteiro, e o cortar cabelo vem primeiro.
- **CA-2.** Então os nomes são os da tabela, nos três idiomas.
- **CA-3.** Quando toco em "Cortar cabelo", Então abre a escolha do cliente. Quando toco em "Provar perucas", Então
  abre a tela de começo da brincadeira dos itens que caem.
- **CA-4.** Dada a tela de carregando do jogo, Então o desenho é `loading.svg`, e dois retratos dela com 0,4 s de
  intervalo são diferentes (o desenho se mexe). Com menos movimento pedido, o desenho é `loading-still.svg` e os dois
  retratos são iguais.
- **CA-5.** Dada a espera do módulo de cortar cabelo, Então o desenho é o mesmo `loading.svg`; com menos movimento
  pedido, `loading-still.svg`.
- **CA-6.** Os dois desenhos existem, estão na lista que o aparelho guarda e não têm script; só o primeiro se mexe.
- **CA-7.** Dada a página em modo TV, Então o botão de cortar cabelo não é desenhado nem recebe foco. Teste que já
  existia: CA-2 de `peluqueria/teste/estudio-pagina.test.js` ("not on the TV"). (Revisão independente, achado 1.)

## 6. Desempenho desde o desenho

Dois arquivos de desenho de menos de 4 kB cada, guardados no aparelho com o jogo. A animação é do navegador, sem código do jogo.

## 7. Fora desta versão

Mudar a peça comum de carregando dos outros jogos; nova tela de começo da brincadeira dos itens que caem.

## 8. Testes

`peluqueria/teste/entrada.test.js` (CA-1 a CA-6). `peluqueria/teste/estudio-arquivos.test.js` deixa de fixar o nome
antigo do segundo botão ("Toque para começar a festa!"): o dono pediu a troca do nome.

## 9. Histórico

- 28/Dez/2026: ficha escrita, a pedido do dono.
- 28/Dez/2026, 0.15.0: construída. Os testes entraram vermelhos em commit próprio (4 de 5 falhavam). Um desenho
  usado como fundo não fica sabendo do pedido de menos movimento (medido): por isso o desenho parado é um segundo
  arquivo, escolhido pela página.
- 28/Dez/2026, revisão independente (uma rodada): a regra nova dos botões vencia a que esconde o cortar cabelo na TV, e
  ele voltava a aparecer lá (o teste que já existia ficou vermelho: `the haircut is offered on the TV`). Consertado e
  escrito como CA-7. O mapa dos arquivos do jogo (`peluqueria/LEIA-ME.md`) ganhou a linha dos dois desenhos.
