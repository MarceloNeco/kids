# Ficha: Dança na Sala, jogabilidade (pacote 2): sequência, desafios relâmpago e estrelas

App: kids (Bolinho de Chuva) · Unidade: `danca-jogo` · Versão base: Dança na Sala 1.4.0 (24/Dez/2026) · Estado: aprovada pelo dono (24/Dez/2026, "Faça ambos": aparência e jogabilidade)
Arquivos: `danca-na-sala/` (`index.html`, `app.js`, `estilo.css`), `teste/danca-jogo.test.js` (novo) · Pendência: #109

## 1. Para que serve
Dar mais jogo à dança sem reconhecimento novo: tudo usa só a "energia" (0 a 100) que cada celular já manda para a TV.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | **Sequência:** quem fica com a energia em 60 ou mais sem parar ganha multiplicador: x2 depois de 5 s, x3 depois de 10 s (máximo). O cartão mostra "x2" ou "x3" | 🟡 | pacote 2 aceito pelo dono em 24/Dez/2026 |
| RN-2 | A sequência cai para x1 quando a energia fica abaixo de 35 por mais de 1,5 s. Entre 35 e 60 ela não sobe nem cai | 🟡 | proposta desta ficha |
| RN-3 | **Desafio relâmpago:** com música tocando e alguém na tela, a TV lança um desafio de 4 s: o primeiro 25 s depois do "DANÇA!", os seguintes a cada 30 s. Dois tipos, sorteados: "CONGELA!" (ganha quem ficar com média de energia abaixo de 20) e "MAIS RÁPIDO!" (ganha quem ficar com média acima de 60) | 🟡 | pacote 2 |
| RN-4 | Quem cumpre o desafio ganha 500 pontos de bônus e um "+500 ⭐" no cartão. Quem não mandou energia durante o desafio não ganha | 🟡 | proposta desta ficha |
| RN-5 | Não há desafio com a música parada, na contagem nem no pódio | 🟢 | consequência das fichas anteriores |
| RN-6 | **Estrelas da música:** no pódio, cada jogadora recebe de 0 a 3 estrelas pela média de energia da música: 20 ou mais = 1, 40 ou mais = 2, 60 ou mais = 3 | 🟡 | pacote 2 |
| RN-7 | Tudo zera quando começa outra música | 🟢 | comportamento atual do placar |
| RN-8 | Nada disto pausa o YouTube nem usa `inset` ou `gap` em flex | 🟢 | fichas anteriores |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | uma jogadora com energia 80 | passam 5 s e depois 10 s sem parar | os pontos por medida dobram e depois triplicam; o cartão mostra x2 e x3; não passa de x3 | `teste/danca-jogo.test.js` |
| CA-2 | a jogadora em x3 | a energia fica em 10 por mais de 1,5 s | volta a x1 e o selo some | `teste/danca-jogo.test.js` |
| CA-3 | música tocando e duas jogadoras | chegam os 25 s e sai "CONGELA!" | a faixa aparece por 4 s; quem ficou parada ganha 500 de bônus, quem dançou não | `teste/danca-jogo.test.js` |
| CA-4 | o mesmo | sai "MAIS RÁPIDO!" | ganha quem dançou forte, não quem ficou parada | `teste/danca-jogo.test.js` |
| CA-5 | a música pausada | passa 1 minuto | nenhum desafio aparece | `teste/danca-jogo.test.js` |
| CA-6 | três jogadoras com médias 80, 45 e 5 | a música acaba | o pódio mostra 3, 2 e 0 estrelas | `teste/danca-jogo.test.js` |
| CA-7 | qualquer um dos casos acima | termina | o jogo não pausou o YouTube nenhuma vez | `teste/danca-jogo.test.js` |

## 4. Telas e fluxo
Nenhuma tela nova. Na TV: selo x2/x3 no cartão, faixa do desafio no alto, estrelas no pódio.

## 5. Dados, segurança e LGPD
Nenhum dado novo; nada sai do aparelho além do que já saía.

## 6. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (3) novidades da versão; (8) registro; (11) versão; (12) documentos. `arquitetura.json`:
sem mudança. Os outros pontos: não aplicável hoje.

## 7. Lacunas e perguntas
- Os números (60, 35, 5 s, 500 pontos, 25 s, 30 s) são um primeiro palpite: só jogando com as crianças dá para acertar.
- Fora desta versão: duelo e times; contar pulos, braços e coreografia (precisa do Motor CamTV).
- O modo "só o celular" não ganha estas regras nesta versão.

## 8. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | Dança na Sala 1.5.0 | Ficha criada; sequência, desafios relâmpago e estrelas | dono, 24/Dez/2026 |
