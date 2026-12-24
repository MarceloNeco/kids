# Vruuum! 2.0 — a corrida em 3D de verdade

Endereço: https://solverone.com.br/kids/vruuum-3d/ · cartão logo ao lado do Vruuum! na estante. Ficha: `docs/specs/vruuum-3d.md`.

É a mesma corrida do [Vruuum!](../vruuum/LEIA-ME.md): regras, menus, garagem, músicas, duelo, TV e celular como volante vêm dos arquivos
de `vruuum/` (uma cópia só no aparelho). Só o desenho do mundo é outro, feito na placa de vídeo com o Three.js do motor-pixel.
Nome, foto, carro e recordes são os mesmos nos dois jogos.

| Arquivo | O que faz |
|---|---|
| `index.html`, `sw.js` (lista e impressão digital), `config.js` | **Gerados** por `node ferramentas/vruuum-3d.js` a partir de `vruuum/index.html`. Mudou qualquer coisa em `vruuum/`? Rode a ferramenta e suba a versão deste jogo também |
| `extras.js` | Regras da copa, do álbum de figurinhas e da missão (sem tela) |
| `extras-screen.js` | O que a copa, o álbum e a missão mostram no menu e no fim da corrida |
| `garage.js` | A garagem: rodas, adesivos e aerofólios, em que veículo cada um cabe e o desenho das peças |
| `garage-screen.js` | Os botões da garagem na etapa do veículo |
| `ghost.js` | O carro fantasma: grava a corrida, guarda a melhor de cada nível no aparelho (`vruuum.fantasma`) e a repete |
| `replay.js` | O replay: guarda na memória os últimos segundos, escolhe o melhor momento e diz onde cada um estava; quem desenha é o `desenho.js`, no quadro do pódio |
| `world3d.js` | O mundo: céu, estrada, enfeites, túneis, luzes, veículos na pista e os degraus de detalhe do aparelho lento |
| `track3d.js` | A pista em blocos, dobrada na placa de vídeo por uma tabela de posições (curvas, morros, looping, paredões) |
| `vehicle3d.js` | Transforma os veículos de `vruuum/modelos3d.js` em peças com volume, luz e sombra |
| `batch3d.js` | Enfeites, moedas e brilhos juntos num desenho só |
| `versoes.json`, `manifest.webmanifest`, ícones | Novidades da versão e instalação |

- **Aparelho sem 3D** (ou TV antiga): a corrida acontece com o desenho do Vruuum! de antes.
- **Aparelho lento:** perde primeiro as sombras, depois nitidez, depois distância. Se ainda assim travar, volta ao desenho de antes. Não volta ao 3D nessa vez.
- **Sem placa de vídeo** (3D feito pelo processador): desenho de antes. Para ver o 3D assim mesmo (testes): `window.VruuumForce3D = true` antes de abrir.
- **Não há `app.js` nesta pasta de propósito:** o programa do jogo é o `../vruuum/app.js`.
- Testes: `node --test vruuum-3d/teste/files.test.js` (rápido) e `node --test vruuum-3d/teste/game3d.test.js` (navegador). O
  jogo precisa da cópia do `motor-pixel` na raiz, como a H-rraaa e a Mão na Massa.

Pendências: `PENDENCIAS.md` desta pasta.
