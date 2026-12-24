# GLUB GLUB 0.1.10 — molejo: Juca e Lili se mexendo bastante e suave

Pedido do dono (23/Dez/2026, noite), sobre a 0.1.8: "Eles se mexem pouco e os movimentos NÃO são suaves". Ele escolheu "os dois":
o boneco que entorta (sem créditos) agora e um teste de vídeo com IA para comparar (o teste foi bloqueado pelo filtro do
serviço de imagens; fica fora desta versão).

## Causa (medida no código da 0.1.8)

- **Pouco**: respiração de 1 % no tamanho e balanço de 0,7°; a cabeça anda uns 2 pontos do lago (menos de 1 px no
  celular); quem joga fica 6 a 11 s parado entre poses.
- **Não suave**: cada pose é outra imagem; a troca era um esmaecer de 0,35 s, que parece um pulo com fantasma.

## Regras

- RN-1 O desenho de cada um é entortado por uma malha (WebGL, uma tela escondida para os dois; `glub-glub/molejo.js`): o
  corpo dobra a partir do assento (quanto mais alto, mais dobra), o peito respira, a cabeça inclina, balança e vira em
  volta do pescoço, e no desenho base os olhos (íris) olham para um lado ou para o outro. Nada é cortado: a malha é
  contínua, então não aparece emenda.
- RN-2 Tudo é contínuo (soma de ondas lentas) e a cabeça segue um "olhar" que muda a cada 1,2 a 3,5 s (câmera, lago, o
  outro personagem, um lado qualquer), indo até lá devagar (sem pulo).
- RN-3 Amplitude: a cabeça de quem joga anda pelo menos 10 pontos do lago (de ponta a ponta) em 4 s.
- RN-4 A troca de pose dura 0,7 s, com entrada e saída macias, e o corpo dá uma "afundadinha" no meio da troca; a cabeça
  e os olhos voltam ao lugar antes de a pose nova aparecer e saem dele depois que a pose base volta.
- RN-5 Cada pose tem o seu molejo: acenando balança de um lado para o outro, coçando treme de leve, bocejando estica para
  cima, comemorando pula e balança, dormindo respira fundo e devagar e pende para a frente.
- RN-6 Quem joga fica parado menos tempo: a primeira pose vem em 3 a 6 s, as outras a cada 4 a 8 s.
- RN-7 A linha continua saindo da ponta da vara desenhada (que agora acompanha a dobra do corpo), perto da ponta das
  regras (menos de 30 pontos).
- RN-8 Sem WebGL (aparelho antigo ou erro), o desenho volta ao jeito da 0.1.8, sem erro.

## Critérios de aceite (teste: `glub-glub/teste/pagina.test.js`, bloco "molejo")

- CA-1 Dado o jogo sozinho com o Juca, quando a partida começa, então o molejo está ligado (WebGL) e não há erro no console.
- CA-2 Dado o Juca jogando parado, quando passam 4 s, então o centro da cabeça desenhada anda pelo menos 10 pontos de
  ponta a ponta (RN-3).
- CA-3 Dado o Juca, quando ele comemora, então a troca de pose leva pelo menos 0,45 s entre 10 % e 90 % (RN-4), e a cabeça
  nunca anda mais de 90 pontos por segundo (sem pulo).
- CA-4 Dado quem só olha (a Lili, sozinho com o Juca), quando passam 10 s, então o olhar dela muda de lado (vai a menos de
  -0,3 e a mais de 0,3) (RN-2).
- CA-5 Dado um navegador sem WebGL, quando a partida começa, então o molejo fica desligado, a linha sai da vara e não há
  erro no console (RN-8).
- CA-6 A linha sai da ponta desenhada, a menos de 30 pontos da ponta das regras (teste que já existia; RN-7).

## Desempenho

Cada quadro: 2 personagens × até 2 imagens (na troca) × malha 20 × 20 (441 pontos), uma tela WebGL escondida reaproveitada
e um `drawImage` por imagem. As texturas sobem uma vez por imagem.

## Fora desta versão

- Vídeo das poses feito com IA (o teste foi bloqueado pelo filtro do serviço; depende do dono).
- Cabeça mexendo dentro das poses (só no desenho base; nas poses mexe o corpo todo).

## Histórico

| Data | Versão | O quê |
|---|---|---|
| 23/Dez/2026 | 0.1.10 | Ficha criada (pedido do dono); a 0.1.9 foi de outra conversa (TVs antigas) |
| 24/Dez/2026 | 0.3.0 | A cabeça passou a acompanhar o corpo: antes os dois balanços às vezes se anulavam e ela andava menos de 10 pontos (CA-2). Medido em 18 partidas: de 14 a 28 pontos |
