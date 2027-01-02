# Slide (antes Descida 3D) na estante

**Desde 02/Jan/2027 o Slide mora no Kids, em `slide/` (`docs/specs/slide-no-kids.md`): a RN-1, a RN-2, a RN-3 e o CA-1 abaixo valem com o endereço `/kids/slide/`, e o card não diz mais "versão de teste". Continua só em português e só com internet até a etapa 2.**

**Pedido do dono (28/Dez/2026):** publicar no Bolinho de Chuva, como um card, a versão que ainda não está pronta, para as filhas jogarem e testarem o quanto antes.

- **RN-1:** o card abre `/FeatureTesting/descida-3d/`, onde o jogo mora enquanto é protótipo. Nada é copiado para cá: versão nova lá aparece aqui sozinha. O aviso na janela "Novidades da semana" não: quem publica troca a data e a frase do `atualizado` no `catalogo.js` (`docs/specs/novidades.md`, RN-5).
- **RN-2:** o card diz que é versão de teste e que precisa de internet (o jogo ainda não se guarda no aparelho).
- **RN-3:** quando ficar pronto, o dono decide onde o jogo vai morar; só então ele ganha pasta, três idiomas e uso sem internet, como os outros.

Fora do padrão, de propósito, enquanto for teste: o jogo só fala português e não tem os botões Início e Saída da estante (volta-se pelo botão Voltar do aparelho).

- **RN-4** (dono, 28/Dez/2026: "O nome do jogo é Slide. E aqueles ícones de features tem o da TV também, né?"): o card se chama Slide, tem os ícones da TV, do corpo e de dois, e abre na TV direto nas letras (`?tv`).

- **CA-1:** Dado a estante, quando ela abre, então há um card "Slide" cujo Jogar leva a `/kids/slide/` (até 02/Jan/2027: `/FeatureTesting/descida-3d/`). Teste: `teste/descida-3d-card.test.js`.
- **CA-2:** Dado o filtro "Com o corpo", então o card continua à vista; no "Na TV" e no "Em dois" também; no "Sem internet", some. Mesmo teste.

- **RN-5** (01/Jan/2027, Slide 0.13.0: o quarto cenário, a bicicleta na trilha, estreou para todos): o texto do card conta os quatro jeitos de descer (papelão, esqui, skate e bicicleta) nos três idiomas, e a frase da semana conta a bicicleta.
- **CA-3:** Dado o `catalogo.js`, então o texto do card e a frase da semana falam da bicicleta em português, inglês e espanhol, e cada frase da semana tem até 180 letras. **Não pode:** um idioma ficar sem a novidade. Teste sem navegador, no mesmo arquivo.

