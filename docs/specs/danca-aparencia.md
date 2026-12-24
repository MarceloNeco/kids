# Ficha: Dança na Sala, aparência e animação (pacote 1)

App: kids (Bolinho de Chuva) · Unidade: `danca-aparencia` · Versão base: Dança na Sala 1.3.14 (24/Dez/2026) · Estado: aprovada pelo dono (24/Dez/2026, "Faça ambos": aparência e jogabilidade)
Arquivos: `danca-na-sala/` (`index.html`, `app.js`, `estilo.css`), `teste/danca-aparencia.test.js` (novo) · Pendência: #109

## 1. Para que serve
Deixar a tela da TV com cara de jogo: gente dançando na tela de espera, contagem antes da música, jogadora que entra
com animação e pódio animado. Tudo com animação leve (só mover, girar e sumir), que a TV de 2021 aguenta.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Na tela de espera da TV (a do código) há figuras dançando ao fundo, desenhadas pelo próprio jogo: silhuetas coloridas, **sem rosto**, sem foto e sem imagem de fora | 🟢 | dono, out/2026 ("sem mostrar rosto de criança", "não amador") |
| RN-2 | Quando uma música pedida pelo celular começa a tocar, a TV mostra "3, 2, 1, DANÇA!" por cima, sem parar a música. Os pontos só começam a contar no "DANÇA!" | 🟡 | proposta aceita pelo dono em 24/Dez/2026 (pacote 1) |
| RN-3 | Entre duas músicas de uma playlist não há contagem: o pódio já faz a passagem | 🟡 | proposta desta ficha |
| RN-4 | Cada jogadora entra na tela da TV com uma animação curta | 🟡 | pacote 1 |
| RN-5 | No pódio, os nomes entram um depois do outro | 🟡 | pacote 1 |
| RN-6 | O jogo nunca pausa o YouTube por causa de animação (ficha `danca-podio-sem-pausa.md`) e nada disto usa `inset` ou `gap` em flex (ficha `danca-tv-antiga.md`) | 🟢 | fichas anteriores |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a TV na tela do código | abre | há pelo menos 3 figuras desenhadas em SVG, animadas, sem imagem externa, sem texto e com uma só forma de cabeça cada (sem olhos nem boca) | `teste/danca-aparencia.test.js` |
| CA-2 | uma música pedida pelo celular | começa a tocar | a TV mostra 3, depois 2, depois 1, depois DANÇA! (na língua da tela), e some; o jogo não pausou o YouTube | `teste/danca-aparencia.test.js` |
| CA-3 | a contagem na tela | chega energia de uma jogadora | os pontos ficam em 0 até o "DANÇA!" e sobem depois | `teste/danca-aparencia.test.js` |
| CA-4 | uma playlist | passa de uma música para a outra com o pódio | não aparece contagem | `teste/danca-aparencia.test.js` |
| CA-5 | a TV | entra uma jogadora | o cartão dela tem a animação de entrada | `teste/danca-aparencia.test.js` |
| CA-6 | duas jogadoras com pontos | a música acaba | o pódio tem uma linha por jogadora, cada uma com a animação de entrada e com atraso maior que a anterior | `teste/danca-aparencia.test.js` |
| CA-7 | os arquivos da Dança | são lidos | continuam sem `?.`, `??`, `inset` e sem `gap` em flex sem reserva | `teste/danca-old-tv.test.js` (já existia) |

## 4. Telas e fluxo
Nenhuma tela nova. Mudam a tela de espera da TV, o começo da música, a entrada das jogadoras e o pódio.

## 5. Dados, segurança e LGPD
Nenhum dado novo. As figuras são desenho do jogo: nenhuma foto, nenhum rosto, nenhum arquivo de fora.

## 6. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (3) novidades da versão; (8) registro; (11) versão; (12) documentos. `arquitetura.json`:
sem mudança. Os outros pontos: não aplicável hoje (não muda dado nem acesso).

## 7. Lacunas e perguntas
- Não testado na TV de verdade.
- A contagem cobre os primeiros 3 segundos da música; se o dono achar demais, encurta-se.

## 8. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | Dança na Sala 1.4.0 | Ficha criada; figuras na espera, contagem, entrada das jogadoras, pódio animado | dono, 24/Dez/2026 |
