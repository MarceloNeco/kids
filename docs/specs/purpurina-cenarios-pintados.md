# Ficha: todos os cenários pintados na Purpurina Nova Era

App: kids (Bolinho de Chuva) · Unidade: `purpurina-nova` (cenários) · Versão base: 0.9.21 · Estado: aprovada pelo dono (23/Dez/2026, "Pode fazer o máximo de coisas possíveis")
Arquivos: `purpurina-nova/fundos/*.webp`, `boneca.js` (`cenario`), `app.js` (`PurpurinaFundos`), `sw.js`, `teste/cenarios.test.js` · Pendência: #99

## 1. Para que serve
Dos 13 cenários, 5 já eram pintados (0.9.18) e 8 ainda eram desenho chapado: quarto, praia, castelo, palco, jardim, neve,
festa e fundo do mar. Os 8 passam a ser pintados, no mesmo estilo.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só na Nova Era. A Purpurina 80's é a versão antiga e não muda | 🟢 | dono, 23/Dez/2026 |
| RN-2 | Todo cenário é uma pintura em `fundos/`; cenário novo já nasce pintado | 🟢 | dono, 24/Nov/2026 (fundos aprovados) |
| RN-3 | O meio e o chão ficam livres para a personagem; sem gente, sem bicho e sem letra na pintura | 🟡 | estilo dos 5 aprovados |
| RN-4 | O cenário vai junto na foto e no GIF | 🟢 | dono, 24/Nov/2026 |
| RN-5 | As pinturas ficam guardadas no aparelho e funcionam sem internet | 🟢 | dono, 15/Nov/2026 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a lista de cenários (`pecas.js`) | confere a pasta `fundos/` | há um WebP para cada um e nenhum sobrando | `teste/cenarios.test.js` |
| CA-2 | o `sw.js` | lê a lista de arquivos | os 13 estão lá | idem |
| CA-3 | os 13 arquivos | soma o tamanho | até 900 KB no total, nenhum acima de 110 KB | idem |
| CA-4 | cada cenário | desenha a personagem com ele | o fundo é a pintura, cobrindo o quadro inteiro | idem |
| CA-5 | estúdio aberto, aba do cenário | espera as miniaturas | as 13 carregam, e tocar numa troca o cenário da personagem | idem (navegador) |
| CA-6 | estúdio aberto | monta a foto com cada cenário | a pintura vai embutida (nenhum endereço de fora no desenho) | idem (navegador) |

## 4. Desempenho desde o desenho
13 imagens, cerca de 770 KB, baixadas uma vez com a versão (os 8 novos têm 720 × 1280, na proporção do quadro). Sem consulta,
sem banco. O desenho chapado dos 8 sai do código.

## 5. Segurança e LGPD
Sem chave e sem chamada externa no jogo: são arquivos do próprio site, gerados uma vez. Nenhuma foto e nenhuma pessoa real.

## 6. Fora desta versão
Cenário que se mexe, hora do dia e personagem pintada.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 0.9.22 | Ficha criada | Dono |
