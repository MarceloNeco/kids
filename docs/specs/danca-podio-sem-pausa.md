# Ficha: Dança na Sala, pódio entre músicas sem pausar o YouTube

App: kids (Bolinho de Chuva) · Unidade: `danca-podio-sem-pausa` · Versão base: Dança na Sala 1.3.13 (23/Dez/2026) · Estado: aprovada pelo dono (24/Dez/2026, "pode fazer o passo 2 enquanto eu testo na TV")
Arquivos: `danca-na-sala/app.js`, `teste/danca-podio.test.js` (novo) · Pendência: #106

## 1. Para que serve
Numa playlist, quando uma música acaba, a TV mostra o pódio. Até a 1.3.13 o jogo pausava a música seguinte por 8 segundos
para todo mundo ver o pódio e depois mandava tocar de novo. Pausar e tocar por código é o que o navegador da TV LG de 2021
trata mal (foi a causa do "parado em 0%" de outubro). Esta ficha tira essa pausa.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O jogo nunca pausa o YouTube sozinho. Só pausa quando alguém aperta pausa no celular ou no controle | 🟢 | dono, 24/Dez/2026 ("não travar quando carregar e tocar YouTube"); regra já valia para a tela de carregamento desde a 1.3.2 |
| RN-2 | O pódio aparece quando a música acaba e some sozinho 6 segundos depois, com a música seguinte já tocando por baixo | 🟡 | proposta desta ficha (eram 8 s com a música parada) |
| RN-3 | Se a música seguinte demorar mais que isso para começar, o pódio some assim que ela começa (antes ficava na tela para sempre) | 🟢 | defeito achado ao ler o código |
| RN-4 | Na última música (não há seguinte), o pódio fica na tela até alguém escolher outra música, como hoje | 🟢 | comportamento atual |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | uma playlist tocando na TV | uma música acaba e a seguinte começa 2 s depois | o pódio está na tela, o jogo não chamou "pausar" nenhuma vez, e o pódio some sozinho quando fecham os 6 s | `teste/danca-podio.test.js` |
| CA-2 | o mesmo | a seguinte só começa depois dos 6 s | o pódio some na hora em que ela começa, sem "pausar" | `teste/danca-podio.test.js` |
| CA-3 | a última música | acaba e nada começa | o pódio continua na tela | `teste/danca-podio.test.js` |
| CA-4 | o código do lado da TV que cuida do estado do YouTube | é lido | não tem nenhuma chamada de pausar | `teste/danca-podio.test.js` |

## 4. Telas e fluxo
Nenhuma tela nova. O pódio é o mesmo; muda só que a música não para.

## 5. Dados
Nenhum.

## 6. Segurança e LGPD
Nada muda.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro; (11) versão; (12) documentos. `arquitetura.json`: sem mudança. Os outros
pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- Não testado na TV de verdade. O teste usa um tocador de mentira; mede o que o jogo pede ao YouTube, não o que a TV faz.
- Os primeiros segundos da música seguinte ficam atrás do pódio. Se o dono preferir, o pódio pode virar uma faixa pequena.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | Dança na Sala 1.3.14 | Ficha criada; pódio sem pausar o YouTube | dono, 24/Dez/2026 |
