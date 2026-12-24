# Ficha: um objetivo para o Corta-corta e para a Bagunça de bolas

Pedido do dono: 02/Nov/2026 ("modos muito parecidos", nota 0,6 de 10) e 24/Dez/2026 ("Pode fazer tudo agora").
Jogo: Bagunçolândia. PENDENCIAS do jogo #25. Arquivos: `baguncolandia/goals.js` (regras e desenho), `jogo.js`, `desenho.js`, `app.js`.

## 1. Por que

Pega-pega tem os bichos e o cantinho; Chuta-chuta, o gol e as cadeirinhas; Pula e abaixa, os troncos. Corta-corta e
Bagunça de bolas só somavam pontos: era tocar no que aparece, sem chegar a lugar nenhum.

## 2. Regras

| # | Regra | Certeza |
|---|---|---|
| RN-1 | 🍉 Corta-corta: cada criança tem um liquidificador no canto de baixo. Cada fruta ou doce cortado cai nele e o nível sobe com a cor da fruta | 🟡 escolha da conversa |
| RN-2 | Com 8, ele bate (1,4 s) e sai um copo de suco: +30. Os copos feitos ficam contados ao lado. O que for cortado enquanto bate vale para o próximo | 🟡 |
| RN-3 | Vilão não estraga o suco e nada tira o que já entrou (o jogo não castiga; dono, 14/Nov/2026) | 🟢 |
| RN-4 | 🎳 Bagunça de bolas: cada criança tem 6 pinos no canto de baixo. Bola que alguém tocou derruba pino: +5 cada. Cada toque vale por 0,6 s e derruba no máximo 3 pinos: é preciso mandar a bola para lá. Bola que ninguém tocou passa sem derrubar | 🟡 |
| RN-5 | Os 6 no chão: STRIKE, +30, e em 1,6 s eles levantam. Os strikes ficam contados ao lado | 🟡 |
| RN-6 | O bônus "✖2" vale para suco, pino e strike | 🟡 |
| RN-7 | 🎪 Bagunça total: cada objetivo só aparece na parte do modo dele e continua de onde parou | 🟡 |
| RN-8 | Vale no dedo, na câmera e na TV, com 1 ou 2 pessoas, deitado e em pé, no Fácil e no Difícil. Nos primeiros segundos um balão diz o que fazer, em PT, EN e ES | 🟡 |
| RN-9 | Com 2 pessoas no celular em pé, o aviso do começo diz "uma em cima e outra embaixo" | 🟢 defeito da 0.8.55 |

## 3. Critérios

| CA | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | Corta-corta | corta 7 coisas; corta a 8ª | nada; depois de bater, 1 copo e +30 | `teste/goals.test.js` |
| CA-2 | o liquidificador batendo | corta mais 2 | o próximo começa com 2 | idem |
| CA-3 | Corta-corta | encosta num vilão | o nível não muda | idem |
| CA-4 | Bagunça de bolas | uma bola passa pelos pinos sem ninguém tocar; depois tocada | nenhum cai; cai, +5 | idem |
| CA-5 | 5 pinos no chão | cai o 6º | strike, +30 e os 6 de pé de novo | idem |
| CA-6 | 2 pessoas | a 1ª corta ou derruba | só o dela muda | idem |
| CA-7 | 🎪 Bagunça total | troca de parte e volta | o suco continua com o mesmo nível | idem |
| CA-8 | outros modos | joga | não há objetivo desenhado | idem |
| CA-9 | celular em pé (1 e 2 pessoas) e deitado | joga | liquidificador e pinos inteiros na tela, sem botão por cima, sem erro de desenho | `teste/tela-goals.test.js` |
| CA-10 | criança que toca nas bolas sem mirar | 60 s de jogo simulado | de 1 a 8 strikes | `teste/goals.test.js` |
| CA-11 | 2 pessoas, em pé e deitado | abre o começo | o aviso diz como a tela é dividida | `teste/tela-goals.test.js` |

## 4. Desempenho

No máximo 12 pinos e 2 liquidificadores desenhados; nenhuma imagem nova, nada baixado.

## 5. Fora desta versão

Pedidos ("faça um suco de morango"), sabores com nome, pinos diferentes, mudança nos outros modos.

## 6. Histórico

| Data | Versão | O que mudou |
|---|---|---|
| 24/Dez/2026 | 0.8.56 | Ficha criada e feita |
