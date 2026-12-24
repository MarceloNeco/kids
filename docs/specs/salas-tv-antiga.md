# Ficha: os jogos com sala na TV de 2021 (navegador antigo)

App: kids (Bolinho de Chuva) · Unidade: `salas-tv-antiga` · Estado: aprovada pelo dono (23/Dez/2026, "Pode")
Arquivos: `old-browser.js` (peça comum nova), `sala-rede.js`, `purpurina-nova/sala.js`, e a página e o `sw.js` de Bagunçolândia,
Peluqueria, Rabiscolândia, Purpurina 80's, Purpurina Nova Era, Batalha Naval, Quem é? e GLUB GLUB · Teste: `teste/old-browser.test.js`
Origem: PENDENCIAS #95 · Irmãs: `danca-tv-antiga.md` (#94) e `vruuum-volante-tv.md` (Vruuum! 1.44.0)

## 1. Para que serve
A TV LG do dono (webOS 6.5) roda um navegador da geração Chromium 79. Medido em 23/Dez/2026 num Chromium 79 de verdade:
a biblioteca das salas não é lida (a TV nunca conecta) e as telas saem do lugar (a TV da Bagunçolândia ocupa um quarto da tela,
a da Purpurina some). O conserto mora em peças comuns e não muda nada para quem joga em aparelho novo.

## 2. Regras de negócio
| # | Regra | Fonte |
|---|---|---|
| RN-1 | A `sala-rede.js` carrega `libs/supabase-es2019.js` só em navegador antigo (sem `String.replaceAll`, Chromium até 84) e `libs/supabase.js` nos outros | dono, 23/Dez/2026 |
| RN-2 | A peça `old-browser.js` só age quando o navegador não conhece `inset`; nos outros ela não faz nada | dono, 09/Dez/2026 ("não estrague os joguinhos") |
| RN-3 | No navegador antigo ela reescreve os estilos da página: `inset` vira os quatro lados, `gap` em caixa flex vira margem, `dvh` vira `vh`, `:focus-visible` vira `:focus` (o anel que mostra onde o controle remoto está) `aspect-ratio` vira altura pela largura e grade num botão vira coluna centrada | medido no Chromium 79 |
| RN-4 | Nenhum desenho, texto ou estilo dos jogos muda; a Purpurina 80's só ganha a peça e a biblioteca | dono, 23/Dez/2026 ("a versão antiga, como está") |
| RN-5 | Vruuum! e Dança na Sala já têm o próprio conserto de estilo e não carregam a peça | PENDENCIAS #94, #59 |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | um navegador sem `replaceAll` | uma sala abre | só a cópia ES2019 é pedida; num navegador novo, só a de sempre |
| CA-2 | os 8 jogos | a página e o `sw.js` são lidos | a peça vem depois do estilo e antes dos programas do jogo, está guardada no aparelho, e nenhuma página carrega a biblioteca direto |
| CA-3 | exemplos de estilo | a peça traduz | sai o resultado certo para cada caso da RN-3; `gap` em grade, `@keyframes` e `data:` ficam como estão |
| CA-4 | a tela de TV (ou a de início) de cada jogo num navegador novo | a página abre em "modo antigo", só com o estilo traduzido, sem `gap` nem `inset` | as caixas ficam no mesmo lugar do original (até 16 px: a margem que imita o `gap` numa caixa que quebra linha dá alguns pixels a mais em volta) |
| CA-5 | todo programa que as páginas dos 8 jogos carregam | é lido | nenhum usa `?.`, `??` ou `??=` |
| CA-6 | um navegador novo | a página abre | nenhum estilo é tocado |

## 4. Desempenho desde o desenho
Aparelho novo: um arquivo de cerca de 8 KB, que sai na primeira linha. TV antiga: uma leitura do estilo já guardado e uma tradução ao
abrir (meta: menos de 150 ms no computador). Nada roda durante o jogo. A biblioteca antiga (180 KB) só é baixada pela TV antiga.

## 5. Fora desta versão
TV de verdade não testada nesta sessão (o Chromium 79 de computador não é o da LG). Os jogos sem sala e a estante não mudam.

## 6. Segurança e LGPD
Nada muda: nenhuma chave, endereço ou dado novo; mesma CSP; a peça só lê os estilos do próprio site.

## 7. Histórico
| Data | O que mudou | Quem pediu |
|---|---|---|
| 23/Dez/2026 | Ficha criada | dono |
| 23/Dez/2026 | Feita (estante 141; Bagunçolândia 0.8.54, Peluqueria 0.6.21, Rabiscolândia 0.1.25, Purpurina 80's 1.1.5, Purpurina Nova Era 0.9.23, Batalha Naval 0.4.7, Quem é? 0.6.10, GLUB GLUB 0.1.9) | dono |

## 8. Medido na sessão (23/Dez/2026)
Chromium 79 de computador como TV e navegador atual como celular, ligados por um servidor de salas local com o mesmo protocolo (o de
verdade não é alcançável da sessão): Bagunçolândia (com o vídeo da câmera do celular chegando na TV), Peluqueria, Rabiscolândia e as duas
Purpurinas pareiam e mostram o nome do celular. Batalha Naval, Quem é? e GLUB GLUB abrem e jogam nele sem erro; a sala deles usa a mesma
peça e não foi ligada em dupla nesse navegador.
