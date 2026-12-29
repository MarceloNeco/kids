# Ficha · Prova do bebê vivo (jogo novo "Cuidar do Bebê")

Item: PENDENCIAS #153. Quadro: `docs/quadro-de-projeto/cuidar-do-bebe/` (etapa 0 aprovada; prova pedida em `pesquisa-4-visual.md`,
seção 8, passo 2). Página descartável: `prova-bebe/` (endereço solverone.com.br/kids/prova-bebe/), fora da estante e de todo `sw.js`.
Pedido do dono (29/Dez/2026): "Seguir com os dois", em resposta a fazer os dois bebês, começando pelo de touca, com os sete ajustes.

## 1. Para que serve

Responder a duas perguntas antes de construir o jogo: **o bebê pintado parece vivo, e o tablet das meninas aguenta?** O dono e as
meninas abrem no celular e no tablet e dizem se dá vontade de cuidar. Não é o jogo: não guarda nada, não tem som.

## 2. Regras de negócio

- **RN-1.** O bebê é a pintura do estilo 1 (recém-nascido de touca), deitado no tapete visto de cima. Nenhuma parte dele é desenhada
  por código, a não ser a íris, para poder olhar em volta. As carinhas são pinturas encaixadas no mesmo rosto.
- **RN-2.** Parado, ele respira, pisca e olha em volta. Com "menos movimento" ligado no aparelho, só pisca e respira de leve; a
  cabeça não balança sozinha, e a fome aparece só na boca.
- **RN-3.** Os olhos seguem o dedo, o mouse apertado e o objeto na mão.
- **RN-4.** A boca abre **antes** de a mamadeira chegar. Ao encostar na boca, ela encaixa e ele mama; o leite desce. Dura de 2 a 5
  segundos; a partir de 90% termina sozinho, mesmo se a criança soltar. Soltou antes, a mamadeira volta ao lugar e o leite que falta
  continua igual.
- **RN-5.** Satisfeito, ele sorri. Se a mamadeira volta, ele fecha a boca e vira o rosto. A fome volta depois de um tempo, ou no dia
  seguinte.
- **RN-6.** Com fome, primeiro ele mostra com o corpo, depois aparece o balão, depois a mamadeira brilha. Não chora, e nunca boceja nem dorme com a mamadeira na boca:
  primeiro termina de mamar ou solta.
- **RN-7.** Carinho: esfregar o bebê sem objeto faz ele fechar os olhos e rir, sempre, e o riso dura cerca de 1 segundo depois que
  o dedo para. Vale devagar, depressa ou em círculo. Um toque só, ou um risco reto, não faz rir.
- **RN-8.** Puxar o sol até a lua escurece o quarto; no caminho ele boceja, e no fim dorme, de barriga para cima. Puxar de volta
  acorda. Solto a partir de 90% do caminho, completa sozinho; antes disso, volta.
- **RN-9.** Dois botões trocam a cor do macacão e o tom de pele, por código, sem mexer na touca, no cabelo e no branco dos olhos.
- **RN-10.** Cabe inteira, sem rolar, de 320 x 568 até 1024 x 600. Funciona com dedo e mouse; o sol também pelas setas do
  teclado. Um dedo parado no tapete não impede de pegar a mamadeira.
- **RN-11.** Sem palavras na tela; o nome dos botões para leitor de tela existe nos três idiomas. A engrenagem mostra os quadros por
  segundo, para medir no tablet.
- **RN-12.** Nada é guardado nem sai do site. Aparelho sem WebP recebe PNG; sem WebGL, ou quando ele falha ao começar, o bebê aparece parado e a mamadeira e o sono
  continuam funcionando pelas carinhas.

## 3. Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | a página em 320 x 568, 390 x 844, 844 x 390 e 1024 x 600 | olho a tela | o bebê aparece inteiro, sem ser coberto por botão, e nada rola |
| CA-2 | o bebê parado | espero | a imagem muda sozinha (respira) e ele pisca pelo menos uma vez em 8 segundos |
| CA-3 | o bebê acordado | aperto o dedo à esquerda e depois à direita dele | os olhos vão para cada lado, e o desenho dos olhos muda na tela |
| CA-4 | o bebê com fome | trago a mamadeira para perto, sem encostar | a boca já está aberta |
| CA-5 | o bebê com fome | seguro a mamadeira na boca | ele mama, o leite desce, e termina entre 2 e 5 segundos com sorriso |
| CA-6 | a mamada em mais de 90% | solto | termina sozinho |
| CA-7 | a mamada no meio | solto e trago de novo | o leite continua de onde parou |
| CA-8 | o bebê satisfeito | ofereço a mamadeira de novo | boca fechada, rosto virado para o outro lado, e ele não mama |
| CA-9 | o bebê acordado, sem objeto | esfrego | ri de olhos fechados e para cerca de 1 segundo depois; um toque só não faz rir |
| CA-10 | o dia | puxo o sol até a lua | boceja no caminho, a tela escurece e ele dorme; puxando de volta, acorda |
| CA-11 | o sol | solto no meio do caminho | volta para o dia; solto a partir de 90%, completa |
| CA-12 | o bebê com fome | espero sem fazer nada | aparece o balão, e só depois a mamadeira brilha |
| CA-13 | os botões de cor | toco | o macacão muda e a pele não; a pele muda e o macacão, a touca e o branco dos olhos não |
| CA-14 | um aparelho sem WebP; outro sem WebGL | abro | o bebê aparece, e dá para dar a mamadeira |
| CA-15 | as três línguas | abro em cada uma | os nomes dos botões mudam; sem erro, sem aviso da regra de segurança, nada pedido fora do site, nada guardado |
| CA-16 | o repositório | olho os arquivos | a página não está na estante nem em `sw.js`; não usa arquivo de outro jogo; imagens até 400 KB em WebP, cada uma com cópia PNG |
| CA-17 | as carinhas | comparo cada uma com o rosto parado | nenhuma emenda: na borda de cada carinha, a cor bate com a do rosto |
| CA-18 | o bebê acordado | esfrego em círculo; depois bem devagar; depois faço um risco reto | ri nos dois primeiros, e no risco reto não |
| CA-19 | um dedo parado no tapete | pego a mamadeira com outro dedo | ela vem para a mão |
| CA-20 | o bebê mamando | puxo o sol até a lua com outro dedo | não boceja nem dorme enquanto mama; depois de mamar, dorme |
| CA-21 | o WebGL existe, mas falha ao começar | abro | o bebê aparece e dá para dar a mamadeira |
| CA-22 | "menos movimento" ligado e o bebê com fome | espero 7 segundos | a cabeça não vira de um lado para o outro |
| CA-23 | a tela de 320 x 568 | toco na engrenagem | a medida aparece inteira, sem nada por cima |

Testes: `prova-bebe/teste/files.test.js` (CA-16, CA-17) e `prova-bebe/teste/baby.test.js` (os outros).
**Sem teste automático:** se parece vivo e se dá vontade de cuidar (dono e meninas); velocidade no tablet de verdade (engrenagem).

## 4. Fora desta versão

Mamadeira pelo teclado (fica para o jogo), o bebê clarinho, os 7 meses, outros cuidados, som, guardar, arrotar, braço que se solta do rosto (pede pintura separada), TV.

## 5. Histórico

- 29/Dez/2026: ficha criada.
- 29/Dez/2026: revisão independente ("não pode publicar"): 7 achados reproduzidos, 1 alto. Acima do limite de 5, a fatia foi
  dividida: seis consertados aqui, cada um com teste antes (CA-18 a CA-23; RN-2, RN-6, RN-7, RN-10 e RN-12 acertadas primeiro), e a
  mamadeira pelo teclado ficou para o jogo.
