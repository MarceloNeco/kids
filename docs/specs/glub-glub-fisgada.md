# GLUB GLUB 0.2.0 — a pescaria ganha peso (Pacote 1)

Pedido do dono (24/Dez/2026): "tem mais melhorias pra jogabilidade e aparência usando melhores práticas?" e, sobre a
proposta de três pacotes, "Pode fazer todos pacotes inteiros e publicar". Esta ficha é o Pacote 1.

## O que foi medido na 0.1.10

- Celular em pé: de 23 a 30 % dos lances voltavam vazios por sair pela borda do lago (400 partidas simuladas por nível).
- O fim dizia "Muito bem!" até para 0 ponto; nada ficava guardado de uma partida para a outra.
- No começo, os números dos bichos apareciam por trás das opções e o tocador de música cobria os botões 🕒 ❓ 🔊.

## Regras

- RN-1 **Fisgada.** Com um bicho no anzol, a vara desenhada dobra, quem pesca se inclina para trás, o bicho se debate, a
  linha treme e saem bolhas. A força vai de fraca (peso 1) a forte (peso 5) e o tranco é maior no primeiro meio segundo.
  As regras do jogo não mudam: é desenho.
- RN-2 **Vibração.** O celular de quem pescou vibra uma vez na fisgada, de 22 ms (peso 1) a 70 ms (peso 5). Desligou os
  sons (🔈) ou pediu menos movimento no aparelho: não vibra. Aparelho sem vibração (iPhone): nada acontece.
- RN-3 **Balanço dentro do lago.** De cada lado, o anzol só balança até o ângulo em que a linha ainda chega a 60 % da
  fundura antes da borda (e nunca além do ângulo do nível). O movimento continua contínuo, sem pulo na volta.
- RN-4 **Linha pontilhada no fácil.** Com o anzol balançando, quem joga no fácil vê por onde ele vai descer; na rodada
  das boias, vê onde a boia vai cair. No médio e no difícil não aparece. No online, vale o nível de cada um.
- RN-5 **Estrelas.** 0 ponto: nenhuma; de 1 ponto em diante: uma; duas e três conforme o nível: fácil 100 e 200, médio 90
  e 180, difícil 75 e 150 (calibrado para que quem mira ganhe três em cerca de metade das partidas; a 0.3.0 mudou os
  números por causa da sequência, ver `glub-glub-missoes.md`, RN-2).
- RN-6 **Fim.** O título segue o resultado (0 ponto não é "Muito bem!"); aparecem as estrelas de cada um, o maior bicho da
  partida e o recorde.
- RN-7 **Recorde** guardado no aparelho (`bolinho:glub-glub:recordes`), um por nível para quem joga sozinho e um por nível
  para a dupla (a soma dos dois). Bateu um recorde que já existia: festa (confete e som). O primeiro fica anotado sem festa.
- RN-8 **Últimos 10 segundos.** O relógio pulsa e faz "tique" a cada segundo.
- RN-9 **Começo.** Painel de opções firme, sem os números dos bichos por trás, e o tocador de música longe dos botões.

## Quem vê o quê

Tudo aparece para todos; o recorde é do aparelho (sem login, nada sai dele).

## Critérios de aceite (testes em `glub-glub/teste/regras.test.js` e `pagina.test.js`, blocos "0.2.0")

- CA-1 Dado o Juca com uma baleia no anzol, quando ela sobe, então a ponta da vara desce pelo menos 14 pontos do lago em
  média, mais que com um lambari, e saem bolhas.
- CA-2 Dado um celular que vibra, quando fisga uma baleia, então vibra mais que com um lambari; com os sons desligados,
  não vibra.
- CA-3 Dado o celular em pé, quando se pesca no acaso em 60 partidas por nível, então no máximo 12 % dos lances saem pela
  borda; e o ângulo nunca pula entre um passo e outro (nem na volta do anzol).
- CA-4 Dado o fácil, quando o anzol balança, então a linha pontilhada aponta para o mesmo lugar onde o anzol desce; no
  médio ela não existe.
- CA-5 Dado cada nível, quando se fazem 0, 1, os pontos de duas e os de três estrelas, então saem 0, 1, 2 e 3 estrelas.
- CA-6 Dado o fim com 0 ponto, então nenhuma estrela acende e o título não diz "Muito bem".
- CA-7 Dado um recorde guardado, quando a partida passa dele, então o fim diz "Novo recorde", há confete e o número novo
  fica guardado; quando não passa, mostra o recorde antigo, sem confete.
- CA-8 Dado que um tubarão e um lambari foram pescados, então o fim mostra o tubarão como o maior.
- CA-9 Dado que faltam menos de 10 s, então o relógio pulsa e toca um "tique" por segundo.
- CA-10 Dado o começo (390×844, 360×640 e 844×390), então o tocador não encosta em nenhum botão e os números dos bichos
  não são desenhados; na partida, são.
- CA-11 Dado o fim com tudo preenchido (360×640 e 844×390), então o botão "Pescar de novo" está inteiro na tela.

## Desempenho

Nenhum arquivo novo. As bolhas da fisgada são no máximo 60 círculos; a dobra da vara usa a malha que já existe; o confete
são 36 elementos que a tela anima sozinha, só no fim e só com recorde.

## Fora desta versão

Dica guiada, sequência, missão do dia e prêmios do álbum (Pacote 2); peixes com malha, fuga, fundo organizado e ondas na
água (Pacote 3); placar entre aparelhos.

## Histórico

| Data | Versão | O quê |
|---|---|---|
| 24/Dez/2026 | 0.2.0 | Ficha criada (pedido do dono) |
