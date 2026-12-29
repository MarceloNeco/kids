# Janela "Novidades da semana"

**Pedido do dono (29/Dez/2026, com print de 2 jogos na janela):** "faz tempo que não aparece essas atualizações (...) não tá mais mostrando as novidades (...) tá seletiva? O que que foi?"

**O que era:** na estante 223 a janela tinha 14 jogos, mas (1) um toque em "Não mostrar mais" escondia 12 e deixava 2, os que eram novos e atualizados ao mesmo tempo; (2) novidade publicada no mesmo dia do toque ficava escondida, porque só a data era lembrada; (3) a ordem era a da estante, com a novidade de hoje no fim da lista; (4) o Slide não tinha o campo `atualizado`, então as versões novas dele nunca eram anunciadas; (5) com a lista comprida, a janela abria rolada até o fim, nas novidades mais antigas.

Vale o que já valia (jogo novo e jogo atualizado por 7 dias, a cada abertura da estante, não ao voltar de um jogo, não na TV; regras no alto do `novidades.js`), mais:

- **RN-1:** "Não mostrar mais esta mensagem" esconde tudo o que está na janela, sem sobrar jogo.
- **RN-2:** o que fica escondido é aquela frase daquele dia. Frase nova, mesmo no mesmo dia, aparece de novo, só com o jogo que mudou. As marcas do jeito antigo (só com a data) não valem para as atualizações: a janela volta uma vez.
- **RN-3:** a novidade mais recente vem primeiro, nos dois grupos. Na mesma data, vale a ordem da estante.
- **RN-4:** jogo novo que já ganhou atualização mostra a descrição e, embaixo, a frase do que mudou.
- **RN-5:** quem publica versão que a pessoa nota troca a data **e a frase** no `catalogo.js`. Vale também para o Slide, que mora no FeatureTesting.
- **RN-6:** a janela abre no começo da lista.

Critérios de aceite (`teste/news-window.test.js`):

- **CA-1** (RN-1): Dado um jogo novo e atualizado e outro só atualizado, quando a pessoa toca em "Não mostrar mais" e recarrega, então a janela não abre.
- **CA-2** (RN-2): Dado o toque, quando um dos jogos ganha outra frase no mesmo dia, então a janela abre só com ele.
- **CA-3** (RN-3): Dadas datas diferentes, então a ordem é da mais recente para a mais antiga, nos dois grupos.
- **CA-4** (RN-4): Dado um jogo novo com atualização, então aparecem a descrição e a frase, nos 3 idiomas.
- **CA-5** (RN-5): Dado o catálogo, então o Slide tem o campo `atualizado`.
- **CA-6** (RN-6): Dada uma lista maior que a tela do celular, quando a janela abre, então o título está à vista.
