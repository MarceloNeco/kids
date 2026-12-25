# Vruuum! e Vruuum! 2.0: 1 ou 2 jogadores, e depois onde

Pendência #136 · pedida pelo dono em 25/Dez/2026: "tem que ter uma etapa aí. Se for um jogador ou dois, aí sim, com dois tem que ter uma
etapa que é na televisão, dividir na tela, ou cada um no seu celular. E um jogador, se é para jogar no celular com controle e a televisão só
mostrar". As peças já existiam (duelo de 16/Nov/2026 e celular de controle da TV); estavam soltas no fim da tela e a tela dividida aparecia no celular.

## Regras

- **RN-1** Primeiro "Quantos vão correr?": 1 jogador ou 2 jogadores. Logo embaixo, "Onde?", com duas opções que mudam conforme a resposta:

  | | Opções |
  |---|---|
  | 1 jogador | 📱 Neste aparelho · 📺 Na TV, com o celular de controle |
  | 2 jogadores | 📺 Na TV, tela dividida · 🌐 Cada um no seu celular |

- **RN-2** O jogo abre em "1 jogador, neste aparelho". Ao tocar em "2 jogadores", vem marcado "Cada um no seu celular" em aparelho de toque e
  "Na TV, tela dividida" nos outros. Quem já estava em "Na TV" continua na TV ao trocar o número.
- **RN-3** "Na TV" abre um quadro com "📺 Esta é a TV" e "🎮 Este é o controle". Em aparelho de toque vem marcado o controle (campo do código);
  nos outros, a TV (quadrado para a câmera e código). A tela só se divide com 2 jogadores e "Esta é a TV".
- **RN-4** "Cada um no seu celular" abre o quadro do duelo que já existia. Mudar para outra opção fecha o quadro e sai do duelo ou da TV.
- **RN-5** Correr sem ter conectado (duelo ou controle) não começa uma corrida sozinho: volta à etapa 1 e diz o que falta.
- **RN-6** Na TV, o segundo celular que entra liga 2 jogadores; se um some com o menu aberto, volta a 1. Se a pessoa pediu 2 e só um celular
  entrou, tocar em Começar no celular avisa na TV que falta o outro.
- **RN-7** Nenhuma opção aparece duas vezes. Ajuda, estante e manual dizem o mesmo que o menu. O convite do duelo abre já em "Cada um no seu celular".

Quem vê o quê: igual para todos. Desempenho: nenhum desenho, busca ou tabela nova; a sala só é aberta quando a pessoa escolhe TV ou duelo, como antes.

## Critérios de aceitação (`vruuum/teste/players.test.js`, nos dois jogos)

- **CA-1** Dado o menu em PT, EN e ES num celular de 360 × 740, quando toco em 1 e em 2 jogadores, então aparecem só as duas opções da RN-1, no
  idioma, inteiras e à vista.
- **CA-2** Dado um celular, quando toco em cada opção, então abre o quadro certo e só ele; dado um computador, "2 jogadores" vem na tela dividida.
- **CA-3** Dados dois aparelhos em "Cada um no seu celular", quando quem criou toca em Correr, então os dois entram na mesma corrida, um em cada tela.
- **CA-4** Dada a TV e um celular pelo código, quando ele toca em Começar, então corre 1 jogador; com 2 celulares, 2 jogadores; se um some no menu, volta a 1.
- **CA-5** Dado "Cada um no seu celular" ou "Este é o controle" sem conectar, quando toco em Correr (em qualquer etapa), então não começa corrida e o
  recado do que falta fica à vista.
- **CA-6** Dado o convite `?duelo=CODIGO`, quando abro, então está em 2 jogadores, cada um no seu celular, com o código escrito.
- **CA-7** Dado o duelo aberto, quando escolho 1 jogador, então saio do duelo e Correr começa a corrida sozinho.
- **CA-8** Dado um celular deitado (640 × 360 e 568 × 320), quando escolho 1 ou 2 jogadores, então as opções de "Onde?" ficam inteiras, lado a lado,
  e o quadro abre embaixo delas, com a mesma largura.

## Fora desta versão

Mudar o duelo ou o controle por dentro; mais de dois jogadores; lembrar a escolha para a próxima vez.

## Histórico

- 25/Dez/2026: ficha criada e publicada na 2.8.0 (Vruuum! 1.45.0, estante 189). Não testado em celular ou TV de verdade.
