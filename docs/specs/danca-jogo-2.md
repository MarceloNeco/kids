# Ficha: Dança na Sala, segunda rodada de jogo e aparência (sons, celular, pódio, conforto)

App: kids (Bolinho de Chuva) · Unidade: `danca-jogo-2` · Versão base: Dança na Sala 1.5.0 (24/Dez/2026) · Estado: aprovada pelo dono (24/Dez/2026, "Sim tudo", sobre a lista de cinco itens que não dependem da TV)
Arquivos: `danca-na-sala/` (`index.html`, `app.js`, `estilo.css`), `teste/danca-jogo-2.test.js` (novo), `teste/danca-util.js` · Pendência: #120

## 1. Para que serve
Cinco melhorias que o dono consegue ver sem a TV: as regras novas também no modo "só o celular", sons do jogo,
o celular mostrando o que acontece na partida, pódio mais caprichado e conforto (menos movimento, desligar desafios).

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | As regras de pontos (sequência x2/x3, desafio relâmpago, bônus de 500) são as mesmas na TV e no modo "só o celular": um código só para as duas | 🟢 | dono, 24/Dez/2026 (item 1) |
| RN-2 | Sons feitos pelo próprio jogo, sem arquivo de fora: bipe em cada número da contagem, som no "DANÇA!", no começo do desafio, em quem ganha o desafio e no pódio. Se o aparelho não liberou som, o jogo segue calado, sem erro | 🟡 | item 2 |
| RN-3 | O recado de estado que a TV manda aos celulares leva o multiplicador de cada jogadora e o desafio da vez; o celular mostra os dois. A TV manda o recado na hora em que o desafio começa e acaba | 🟡 | item 3 |
| RN-4 | No pódio os pontos sobem contando até o valor final (cerca de 1,2 s), a primeira colocada aparece em destaque, e a TV guarda o recorde da casa **só naquele aparelho** (pontos e o nome digitado). Bateu o recorde: "Novo recorde da casa!"; não bateu: mostra o recorde | 🟡 | item 4 |
| RN-5 | Quem pediu "reduzir movimento" no aparelho não vê as animações de enfeite (figuras, entrada, pódio, contagem, faixa pulsando); o conteúdo aparece igual | 🟢 | boa prática de acessibilidade (item 5) |
| RN-6 | O celular tem um botão para desligar e ligar os desafios relâmpago; a escolha fica guardada no celular | 🟡 | item 5 |
| RN-7 | Nada disto pausa o YouTube nem usa `inset` ou `gap` em flex sem reserva | 🟢 | fichas anteriores |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | as regras comuns | uma jogadora pontua com o fator do modo "só o celular" (0,3) | 2,4 por medida, 4,8 depois de 5 s; e o passo do desafio dá começo, e no fim a ganhadora | `teste/danca-jogo-2.test.js` |
| CA-2 | o código do modo "só o celular" | é lido | usa as mesmas funções de regra da TV | `teste/danca-jogo-2.test.js` |
| CA-3 | uma música na TV | passa a contagem, um desafio vencido e o fim | os sons pedidos, em ordem: 3 bipes, "vai", desafio, prêmio, pódio | `teste/danca-jogo-2.test.js` |
| CA-4 | uma jogadora em x2 e um desafio na tela | a TV monta o recado de estado | o recado tem `mult: 2` para ela e o tipo do desafio; mostrado no celular, aparecem "x2" e o nome do desafio | `teste/danca-jogo-2.test.js` |
| CA-5 | uma música que acaba com 2 jogadoras | o pódio abre | os pontos começam em 0 e chegam ao valor final; a primeira linha é a de destaque; aparece "Novo recorde da casa!" | `teste/danca-jogo-2.test.js` |
| CA-6 | um recorde guardado maior | outra música acaba com menos pontos | o pódio mostra o recorde guardado, sem "novo" | `teste/danca-jogo-2.test.js` |
| CA-7 | os desafios desligados pelo celular | passa 1 minuto de música | nenhum desafio; ligando de novo, o desafio volta | `teste/danca-jogo-2.test.js` |
| CA-8 | um aparelho com "reduzir movimento" | a TV abre | as figuras da espera não têm animação | `teste/danca-jogo-2.test.js` |

## 4. Telas e fluxo
Nenhuma tela nova. No celular: uma linha com o multiplicador e o desafio, e um botão "Desafios" junto dos efeitos.

## 5. Dados, segurança e LGPD
Um dado novo, só no aparelho da TV: `danca:recorde` (pontos e o nome que a pessoa digitou ao entrar). Não sai do aparelho
e some limpando os dados do site. O celular guarda `danca:desafios` (ligado ou desligado).

## 6. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (3) novidades da versão; (8) registro; (10) privacidade (o dado novo, acima); (11) versão;
(12) documentos. `arquitetura.json`: o dado novo cabe na linha que já existe, "progresso e escolhas de cada jogo, no aparelho"; nenhum endereço, serviço ou dependência nova. Os outros pontos: não aplicável hoje.

## 7. Lacunas e perguntas
- Não testado em TV nem em celular de verdade: som e câmera só se conferem no aparelho.
- No modo "só o celular" não há contagem "3, 2, 1" nem pódio com estrelas nesta versão.
- Fora desta versão: mais tipos de desafio (pula, abaixa), duelo e times, figuras mais caprichadas, ajuste dos números.

## 8. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | Dança na Sala 1.6.0 | Ficha criada; regras comuns TV e celular, sons, estado no celular, pódio, conforto | dono, 24/Dez/2026 |
