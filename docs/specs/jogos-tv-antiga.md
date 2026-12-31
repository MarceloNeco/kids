# Ficha: os jogos sem sala na TV LG de 2021

App: kids (Bolinho de Chuva) · Unidade: `jogos-tv-antiga` · Estado: **pronta e junta com a `main` de 31/Dez/2026; não testada na TV de verdade**
Arquivos: `index.html` e `sw.js` de AQUA, H-rraaa, Jogoteca, FRUTA PODRE, TIJOLAÇO, Meu Pequeno Amiguinho, Meu Pequeno Amiguinho 3D, Campo Minado,
Enigmatic e Labirinto; `tijolaco/app.js`; `rabiscolandia/tv.js` · Teste: `teste/old-tv-games.test.js` · Irmãs: `salas-tv-antiga.md`, `estante-tv-antiga.md`

## 1. Para que serve
A peça `old-browser.js` só era carregada pelos 8 jogos com sala. Os outros abrem na TV com a tela desmontada: no Labirinto o labirinto não aparece, na
Jogoteca as capas ficam com altura zero, na FRUTA PODRE os botões ficam uns por baixo dos outros (medido num Chromium 79 de computador, 30/Dez/2026).

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | Os 10 jogos carregam a peça depois do estilo e antes dos programas, e a guardam no aparelho. Em navegador novo ela sai na primeira linha: nada muda |
| RN-2 | Rabiscolândia: o campo do código no celular aceita as 6 letras que a TV mostra (cortava em 4, resto da troca de `codigo-sala-6-letras.md`) |
| RN-3 | A estrelinha das fases do TIJOLAÇO e a setinha de "Começar do zero" do Enigmatic são desenhos, não letras: não dependem da fonte da TV |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | a página e o `sw.js` de cada um dos 10: a peça no lugar certo e na lista | sim |
| CA-2 | Rabiscolândia num celular: digitar ABCDEF deixa ABCDEF no campo | sim |
| CA-3 | Chromium 79 de verdade, quando está no computador: a tela de início dos 10 sem botão por baixo de outro e sem itens colados | sim (avisa quando o navegador não está) |
| CA-4 | Labirinto no Chromium 79: a tela do jogo tem altura e o labirinto aparece | sim (idem) |
| CA-5 | TIJOLAÇO e Enigmatic: nenhuma letra ★ ou ↺ nesses botões; no Chromium 79, nenhum quadradinho nos 10 jogos | sim |

## 4. Fora desta versão
- **Mão na Massa e Nana Neném** precisam da mesma peça e estão sendo mexidos por outras conversas: a receita está em `frentes/passagens/2026-12-30-guia-tv-lg.md`.
- O 3D (AQUA, H-rraaa, Mão na Massa, Vruuum! 2.0) não abre no Chromium 79: é do `motor-pixel`.
- Andar pelos botões com as setas. A versão de cada jogo sobe na hora de publicar. Não testado na TV de verdade.
