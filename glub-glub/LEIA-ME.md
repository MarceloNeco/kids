# GLUB GLUB — Bolinho de Chuva

Pescaria da família **Bolinho de Chuva** (SolverONE · kids). O **Juca**, no barquinho, e a **Lili**, na ilhota, pescam no
**lago encantado**: em cima é a represa da roça; quanto mais fundo, mais mágico, e lá embaixo moram tubarões, baleia,
orca, sereia Iara e o raríssimo **Pirarucu Dourado**. Sem login e **sem internet** depois de aberto uma vez (pode ser
instalado). Endereço: https://solverone.com.br/kids/glub-glub/

## Como brincar

- **🎣 Pescar**: o anzol balança sozinho, de um lado para o outro. Ao apertar, ele **mergulha em linha reta na direção em
  que estava** e pega o **primeiro** bicho que encostar. Sem nada até o fundo ou a borda, volta vazio. Tocar no lago
  também pesca (sozinho: em qualquer lugar; em dois: cada um no seu lado da tela). Teclado: espaço (sozinho), A e L (em dois).
- **⬆️ Subir**: segurando, a linha recolhe mais rápido (o bicho grande sobe devagar); na descida, desiste.
- **Pontos**: quanto mais fundo, mais vale (o número fica em cima de cada bicho), e quem vale mais nada um pouco mais
  rápido (na medida do nível). Prêmios: bota velha (1), garrafa com bilhete (10) e baú (15). Pirarucu Dourado: 500.
- **✨ Gigantes que brilham**: de vez em quando passa bem no fundo uma lula-gigante (70), uma água-viva gigante (65) ou um
  peixe-dragão (75), com luzes neon.
- **🐟 Piranhas**: às vezes um cardume atravessa o meio do lago. Se a linha encostar nelas, **elas cortam a linha**: o
  bicho preso foge e a vara fica 2 segundos sem anzol. No fácil passam poucas e de vez em quando; no difícil, mais.
- **🪣 Balde**: cada um tem um pedido desenhado (ex.: 2 lambaris e 1 pacu). Encheu: **+10 segundos** e pedido novo.
- **Bolhas de poder**: 🕸️ rede da vovó (pega até 3 juntos), ⚡ anzol ligeiro (10 s mais rápido), 🪱 minhoca dourada (um
  bicho grande sobe até o meio por 6 s).
- **Rodada especial**: quando faltam 32 s, por 15 s, uma rodada sorteada a cada partida:
  - **♻️ Limpa o Rio!**: cai lixo (PET, lata, sacolinha, chinelo, pneu) e o anzol vira uma **rede**, que pega até 3 de uma vez.
  - **🛟 Socorro na Água!**: um menino e uma menina acenam na água; a vara joga uma **boia** (quanto mais inclinada a
    linha, mais longe ela cai). Caiu perto, a pessoa fica boiando, sorrindo, e vai para a margem (10 pontos).
  - **🐢 Leva os Filhotes**: pesque um filhote de tartaruga e, no próximo mergulho, leve até a mamãe, lá no fundo (15).
  - **⭐ Chuva de Estrelas**: estrelas-do-mar douradas caem do céu e afundam devagar (5 cada).
  - **🐉 O Gigante**: o Dragão-do-mar atravessa o fundo; cada acerto do anzol vale 10, e no **terceiro** ele é pescado (100).
- **Partida**: 60 segundos (nos últimos 10 o relógio pulsa e faz tique). No fim, os pontos e as estrelas de cada um (duas e três
  conforme o nível: `estrelas` em `NIVEIS`), o maior bicho e o **recorde** do aparelho, um por nível (e um para a dupla), com festa
  quando é batido (v0.2.0).
- **Fisgada** (v0.2.0): com um bicho no anzol a vara dobra, quem pesca se inclina para trás, o bicho se debate, saem bolhas e o
  celular vibra (desligou os sons 🔈, não vibra). **Linha pontilhada**: só no fácil, mostra por onde o anzol desce. O anzol só
  balança até onde ainda há lago (`limites` em `regras.js`). Ficha `docs/specs/glub-glub-fisgada.md`.
- **📒 Álbum**: cada bicho pescado vira figurinha (fica no aparelho). São 6 páginas (`PAGINAS` em `regras.js`); página completa dá um
  **prêmio** de vestir, chapéu ou vara, para o Juca e a Lili (v0.3.0). O `roupa.js` pinta o próprio desenho pela máscara
  `img/roupa-*.webp`, então a arte é a mesma. Ficha `docs/specs/glub-glub-missoes.md`.
- **🎯 Missão do dia** (v0.3.0): um bicho e uma quantidade, iguais para todos no mesmo dia; soma entre partidas e recomeça no outro
  dia. Três missões cumpridas dão a vara arco-íris.
- **🔥 Sequência** (v0.3.0): a partir do 3º lance certo seguido, pontos extras (2, 3 e depois 5).
- **👆 Primeira partida** (v0.3.0): com o álbum vazio e jogando sozinho, a mãozinha mostra a hora de apertar 🎣 e de segurar ⬆️; o
  relógio espera, por até 25 segundos.
- **Jeitos de jogar**: sozinho (desde a v0.1.8 o outro personagem não pesca nem concorre: fica olhando, acenando e
  cochilando), **em dois no mesmo aparelho** (tablet ou celular deitado, cada um com o seu nível; o lago segue o nível
  mais fácil dos dois) ou **📱 online, cada um no seu celular** (v0.1.8): um cria a sala, o outro digita o código de 6
  letras. O lago roda no celular de quem criou, que manda uma "foto" dele 10 vezes por segundo; o outro desenha a foto e
  manda só os toques (`rede.js`, ficha `docs/specs/glub-glub-dupla-online.md`).
- **Gente viva** (v0.1.8): o Juca e a Lili respiram, balançam com o barquinho/ilha e piscam; 5 poses de cada um
  (`img/<juca|lili>-<acena|boceja|coca|comemora|dorme>.webp`) entram devagar uma sobre a outra; a linha sai da ponta da
  vara desenhada em cada pose (tabela `POSES` no `arte.js`).
- **Lago vivo** (v0.4.0): cada bicho nada do seu jeito e vira aos poucos; se o anzol passa rente sem pegar, ele foge; os grandes nadam em
  pistas no fundo (`PISTAS` em `regras.js`); a superfície faz onda quando o anzol entra e sai. Ficha `docs/specs/glub-glub-lago-vivo.md`.
- **Molejo** (v0.1.10): o desenho entorta por uma malha WebGL (`molejo.js`, uma tela escondida para os dois): o corpo
  dobra a partir do assento, o peito respira, a cabeça inclina e vira, e os olhos olham para o lago, para a câmera e um para o
  outro; a troca de pose leva 0,7 s, macia (tabela `CORPO` e `moverDe` no `arte.js`; ficha `docs/specs/glub-glub-molejo.md`).
  Sem WebGL volta ao jeito da 0.1.8.
- **Níveis**: fácil (poucos peixinhos em cima, devagar), médio e difícil (muitos, rápidos, mudando de direção, e o anzol
  balança mais depressa).
- **🕒 Hora do dia**: segue o relógio (dia, entardecer, noite) ou escolha ☀️ 🌅 🌙. O lugar muda a cada partida: roça,
  mar aberto ou serra.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `regras.js` | Todas as regras, sem tela (roda no Node para os testes): bichos, níveis, pêndulo, mergulho, balde, poderes, bônus, robô, relógio. |
| `arte.js` | Desenho em canvas: cenário (3 lugares × 3 horas do dia), recife vivo, raios de sol, bolhas, personagens, linha e anzol; os bichos vêm das imagens 3D de `img/` (com o desenho do código de reserva) e ondulam ao nadar. |
| `som.js` | Efeitos sonoros feitos no WebAudio. |
| `roupa.js` | Pinta o chapéu e a vara do prêmio escolhido, pelas máscaras `img/roupa-*.webp` (geradas por `../ferramentas/roupa-glub-glub.py`). |
| `nado.js` | O jeito de nadar de cada bicho (v0.4.0): para onde vai cada ponto do desenho em cada momento do ciclo. Bicho novo: uma linha em `DE`. |
| `molejo.js` | Entorta o desenho do Juca e da Lili por uma malha (WebGL); quem diz para onde vai cada ponto é o `arte.js`. |
| `rede.js` | Dupla online: mensagens da sala (peça comum `../sala-rede.js`), o conferidor de tudo o que chega (`validar`) e a foto do lago (`foto`/`montar`). |
| `app.js` | Telas (começo, jogo, fim, álbum), botões, placar, baldes, faixas e o laço. `?teste` liga o `GlubDebug`; `?vitrine` põe todos os bichos no lago; `?rodada=limpa|socorro|filhotes|estrelas|gigante` escolhe a rodada especial. |
| `img/` | 42 imagens 3D (WebP com fundo transparente, ~1,9 MB ao todo); o filhote é a tartaruga pequena; a boia, a rede e a estrela são desenhadas no código. Créditos em `CREDITOS.md`. |
| `teste/` | `regras.test.js` (Node), `pagina.test.js` (Chromium) e `arquivos.test.js`. Rodar da raiz: `node --test glub-glub/teste/*.test.js`. |

Versão: `APP_VERSION` no `app.js` = `VERSAO` no `sw.js` = primeira entrada do `versoes.json`.
