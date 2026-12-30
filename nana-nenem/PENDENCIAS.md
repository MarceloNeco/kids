# Nana Neném — pendências do jogo

Os números nunca mudam nem são reaproveitados.

| # | O quê | Estado |
|---|---|---|
| 1 | Abrir a página de cada uma das nove músicas no OpenGameArt e conferir a licença CC0 com os próprios olhos (`musicas/LICENCAS.md`) | ✅ 30/Dez/2026: o dono liberou o site; as nove são CC0 na própria página e os arquivos são idênticos aos do site |
| 2 | Canções de ninar de verdade (Brahms, Brilha Brilha Estrelinha) com gravação de licença aberta | ✅ em parte, 30/Dez/2026 (0.1.1): a de Brahms, Clair de Lune, Schumann e Ave Maria em caixinha de música, de Gregor Quendel, CC BY 4.0. Falta uma "Brilha Brilha Estrelinha" e uma "Nana Neném" brasileira com licença aberta |
| 3 | O dono e as filhas ouvirem as músicas e dizerem quais ficam | aberto: ninguém da equipe ouviu |
| 4 | Testar em celular, tablet Fire e iPhone de verdade (velocidade, a manta dobrando, o som) | aberto |
| 5 | Trocas de cena com movimento no colo, no ombro, no trocador e no berço (ficha `bebe-fatia-3.md`) | ✅ 0.2.0, 30/Dez/2026 (o dono: "não precisa esperar meu teste"). Fica de fora: as mãos da mamãe quando ela o pega no tapete (pintura nova) |
| 6 | Conferir fontes de saúde, o ECA Digital e o texto inteiro dos termos do serviço de imagem (quadro, página 0, seção 11) | aberto: o jogo entrou na estante antes, a pedido do dono (30/Dez/2026) |
| 7 | Vozes, choro, risada e efeitos: pedir ao SonarONE | aberto |
| 8 | Segunda idade, velinha, banho, papinha, álbum, o bebê clarinho (quadro, página 3, seção 9) | aberto |
| 9 | Aparelho sem WebP e sem internet não abre: as cópias PNG ficam fora do `sw.js` e a página recarrega a cada 5 s, sem aviso (achado da revisão de 30/Dez/2026) | aberto |
| 10 | A ponta da manta gira como um cartão duro; cortes retos na manta aberta durante as dobras (revisão da dobra, 30/Dez/2026) | aberto: ficou fora da fatia 3 (que foi só as trocas de cena) |
| 11 | A caminho do trocador a manta aberta muda de tamanho enquanto sai com o tapete (ela acompanha o tamanho dele). Achado pequeno da revisão das trocas de cena, 30/Dez/2026 | aberto |
| 12 | Em pé, a caminho dos braços da mamãe o rosto dele passa por trás da gaveta por um instante: ela o espera na beira de baixo da tela. Ou o encontro sobe, ou fica assim (revisão das trocas de cena, 30/Dez/2026) | aberto: decidir vendo no celular |
| 13 | As mãos da mamãe aparecendo quando ela o pega no tapete (pintura nova: pede crédito de imagem, dentro do teto de 40) | aberto |
| 14 | TV antiga (pedido da conversa da TV LG, `frentes/recados/2026-12-30-de-tv-lg-para-kids.md`): carregar `../old-browser.js` na página e pôr na lista do `sw.js`; depois, carregar as pinturas por cena e limitar as tentativas de recarregar (ver também o item 9) | aberto: vai num pedido só dele |
| 15 | Botão de ajuda: duas mãos abertas com a interrogação; tocou, a mãozinha mostra na hora onde tocar (pedido do dono, 30/Dez/2026; ficha `bebe-fatia-4.md`) | ✅ 0.3.0, 30/Dez/2026. Fica de fora: voz explicando o passo (SonarONE) e escurecer o resto da tela |
| 16 | Deitado, o botão de ajuda fica no canto de baixo à esquerda, onde a mão que segura o tablet descansa: cada toque recomeça os 6 segundos e a mãozinha pode ficar na tela o tempo todo (nota da revisão de 30/Dez/2026; não muda nada do neném) | aberto: decidir vendo no tablet |
| 17 | Teste que falha de vez em quando: CA-89 em 1024 × 600 (`moves.test.js`) mediu 66 pontos em 36 ms no caminho do colo, 2 % acima do limite de 3 alturas por segundo. Falhou 1 vez em 5 rodadas em 30/Dez/2026 (com a máquina cheia), passou 3 de 3 sozinho. A fatia 4 não mexe nesse caminho | aberto: medir o pico de velocidade nesse tamanho e ver se o limite está justo demais ou se a troca corre demais ali |
| 18 | A coisa arrastada até ele e solta voltava para a gaveta: era preciso segurar o dedo perto de um ponto pequeno pelo passo inteiro (o dono, jogando no celular, 30/Dez/2026: "parece que ele não aceita quando você arrasta para cima. Tem que ser exatamente ali, deixar um tempo"; ficha `bebe-soltar-vale.md`) | ✅ 0.3.1, 30/Dez/2026: solta em cima dele, o passo segue sozinho; vale nele inteiro. O que é feito com a mão (carinho, tapinhas, segurar, embalo) continua parando ao soltar |
| 19 | O botão da engrenagem na primeira tela (medidor de velocidade) parece um sol e confunde: o dono tocou e perguntou o que era o "FPS" (30/Dez/2026) | aberto: pergunta feita ao dono (tirar da tela e deixar só num endereço de teste?) |
| 20 | Dois casos pequenos da coisa solta em cima dele (revisão independente da 0.3.1): se a janela muda de tamanho enquanto o passo segue sozinho, a coisa aparece de novo na gaveta e a cópia fica no lugar antigo até o passo acabar; um toque na coisa apagada da gaveta enquanto o passo segue faz a que está em cima dele sumir na hora | aberto |
| 21 | Teste que falha de vez em quando com a máquina cheia: CA-75 (`game.test.js`), rodando o arquivo inteiro: uma vez tirou só 1 foto do desenho aparecendo em vez de 3, outra vez viu um quadro escuro (166 entre 203 e 223) com a manta aparecendo. Sozinho passou 5 vezes em 5, e a 0.3.1 não mexe nessa tela. A conferir: se é só lentidão da máquina de teste ou um quadro escuro de verdade em aparelho lento. Mesma família do #17 | aberto |
