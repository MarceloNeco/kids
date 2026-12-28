# Descida 3D na estante (versão de teste)

**Pedido do dono (28/Dez/2026):** publicar no Bolinho de Chuva, como um card, a versão que ainda não está pronta, para as filhas jogarem e testarem o quanto antes.

- **RN-1:** o card abre `/FeatureTesting/descida-3d/`, onde o jogo mora enquanto é protótipo. Nada é copiado para cá: versão nova lá aparece aqui sozinha.
- **RN-2:** o card diz que é versão de teste e que precisa de internet (o jogo ainda não se guarda no aparelho).
- **RN-3:** quando ficar pronto, o dono decide onde o jogo vai morar; só então ele ganha pasta, três idiomas e uso sem internet, como os outros.

Fora do padrão, de propósito, enquanto for teste: o jogo só fala português e não tem os botões Início e Saída da estante (volta-se pelo botão Voltar do aparelho).

- **CA-1:** Dado a estante, quando ela abre, então há um card "Descida 3D (teste)" cujo Jogar leva a `/FeatureTesting/descida-3d/`. Teste: `teste/descida-3d-card.test.js`.
- **CA-2:** Dado o filtro "Com o corpo", então o card continua à vista; no "Sem internet", some. Mesmo teste.
