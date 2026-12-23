# Ficha: a tela durante a partida da Bagunçolândia

App: kids (Bolinho de Chuva) · Unidade: `baguncolandia` · Versão base: 0.8.51 · Estado: aprovada pelo dono (23/Dez/2026, "Pode sim, o máximo de itens possíveis")
Arquivos: `baguncolandia/jogo.js`, `desenho.js`, `app.js`, `estilo.css` · Origem: revisão de 23/Dez/2026 (os 8 modos abertos no celular em pé e deitado) · Pendências: #55 a #59 do jogo

## 1. Para que serve
Com o celular em pé, a partida ocupava só 25 % a 27 % da tela. Deitado, a barra 🏠 🚪 cobria os pontos. O boneco que a
criança montou começava escondido no Fácil. A Bagunça total mostrava a piscina de bolinhas em partes onde ela não serve.
E o jogo ainda dizia "−1 vida", embora ninguém morra desde a 0.8.42.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Em pé, no dedo e com 1 pessoa, os 6 modos ao ar livre (Corta-corta, Pega-pega, Chuta-chuta, Pula e abaixa, Bagunça de bolas, Bagunça total) usam a tela toda abaixo dos botões | 🟢 | dono, 20/Nov/2026 ("espaço mal aproveitado") e 23/Dez/2026 |
| RN-2 | Botões nunca ficam em cima da área do jogo em pé | 🟢 | dono, 06/Nov/2026 |
| RN-3 | O palco em pé é mais estreito (720) e mais alto; as pessoas e as coisas ficam maiores na tela do que antes | 🟢 | RN-1 |
| RN-4 | Deitado, na TV, com a câmera, com 2 pessoas e nos modos da casa, o palco continua 1280 × 720 | 🟡 | a casa é desenhada para tela larga; a câmera espera o "Can TV" (kids #60) |
| RN-5 | Girar o celular no meio da partida troca o palco sem perder pontos, tempo nem o que está em jogo | 🟡 | consequência da RN-1 |
| RN-6 | Os pontos e os corações nunca ficam atrás da barra 🏠 🚪 | 🟢 | dono, 23/Dez/2026 |
| RN-7 | O boneco da criança começa à vista em todos os modos; o 🧍 esconde e a escolha fica guardada | 🟢 | dono, 23/Dez/2026 |
| RN-8 | Na Bagunça total, a piscina de bolinhas só aparece na parte do Chuta-chuta | 🟢 | dono, 23/Dez/2026 |
| RN-9 | Machucou mostra só "Ai!"; os corações ficam menores | 🟢 | dono, 14/Nov/2026 ("não morre") e 23/Dez/2026 |
| RN-10 | O aviso "Fica melhor com o aparelho deitado" só aparece quando é verdade (RN-4) | 🟡 | consequência da RN-1 |
| RN-11 | Durante a partida e no fim dela, nada escrito fica por cima do jogo além do que é do jogo (o aviso de deitar só existe no lobby) | 🟢 | defeito da 0.8.52 |
| RN-12 | Fim de jogo no aparelho: troféu, nome e pontos sem nada atrás nem por baixo dos botões; o botão diz "Jogar de novo"; em pé, o boneco comemora. Instrução de controle remoto só na TV | 🟡 | revisão de 23/Dez/2026 ("Nada mais pra melhorar?") |
| RN-13 | No dedo, a tela do nome pergunta "Quem vai jogar?" e não fala de câmera, TV nem sala | 🟡 | idem |
| RN-14 | A fala dos pais serve para menino e menina, sem "(a)" | 🟡 | idem |
| RN-15 | Empate: as duas crianças ganham ouro | 🟡 | revisão de 23/Dez/2026 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | celular em pé, no dedo, 1 pessoa | começa cada um dos 6 modos | o jogo ocupa pelo menos 85 % da tela e não passa por baixo dos botões | `baguncolandia/teste/tela-jogo.test.js` |
| CA-2 | celular em pé | começa 🧸, 🧹 ou uma partida de 2 pessoas | o palco continua 16:9 e o aviso de deitar aparece | idem |
| CA-3 | celular deitado | começa a partida | nome, pontos e corações ficam fora da barra 🏠 🚪 | idem |
| CA-4 | primeira vez no aparelho | começa no Fácil | o boneco está à vista; escondido pelo 🧍, continua escondido na próxima vez | idem |
| CA-5 | partida em pé com pontos | gira o celular (e volta) | pontos e tempo continuam e nada fica fora do palco | idem e `jogo.test.js` |
| CA-6 | Bagunça total | passam as partes | só na do Chuta-chuta existe piscina | `baguncolandia/teste/jogo.test.js` |
| CA-7 | palco em pé, cada modo | joga 60 s | frutas sobem até mais da metade, bichos e pais ficam dentro, dá para fazer gol e acertar os dois alvos | `baguncolandia/teste/jogo.test.js` |
| CA-8 | a criança se machuca | aparece o texto | diz "Ai!", sem "vida", nos três idiomas | `baguncolandia/teste/tela-jogo.test.js` |
| CA-9 | em pé, casa ou 2 pessoas | começa e termina a partida | o aviso de deitar some; volta no lobby | `baguncolandia/teste/tela-jogo.test.js` |
| CA-10 | partida no aparelho | acaba o tempo | nenhum texto sobre controle, celular ou TV; pontos inteiros acima dos botões; botão "Jogar de novo" (3 idiomas) começa outra partida | idem |
| CA-11 | toque em "Com o dedo" | abre a tela do nome | título "Quem vai jogar?" e sem a frase da câmera; em "Com a TV" continua "Entrar na sala" com a frase | idem |
| CA-12 | qualquer fala dos pais | aparece | não tem "(a)" nem "(o)" | `baguncolandia/teste/jogo.test.js` |
| CA-13 | 2 pessoas com os mesmos pontos | acaba o tempo | as duas aparecem com 🥇 | `baguncolandia/teste/tela-jogo.test.js` |

## 4. Telas e fluxo
Nenhuma tela nova e nenhum botão novo.

## 5. Dados
Nada novo. `bagunca:bonecoDedo` no aparelho: antes só "1" mostrava o boneco; agora só "0" esconde.

## 5a. Desempenho desde o desenho
O palco em pé tem até 1,6 milhão de pontos desenhados por quadro (deitado: até 2,1 milhões). Meta: não ligar o modo leve
sozinho no teste e manter 50 quadros por segundo ou mais no navegador de teste.

## 6. Segurança e LGPD
Não aplicável hoje: nada sai do aparelho e nenhum dado novo é guardado.

## 7. Fora desta versão
Câmera (kids #60), palco em pé para a casa e para 2 pessoas, modos mais diferentes entre si (jogo #25).

## 8. Histórico
| Data | Versão | O que mudou |
|---|---|---|
| 23/Dez/2026 | 0.8.52 | Ficha criada; itens RN-1 a RN-10 |
| 23/Dez/2026 | 0.8.53 | RN-11 (aviso de deitar por cima do jogo, defeito da 0.8.52) a RN-15 |
