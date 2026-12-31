# Ficha: testes das peças comuns que não tinham teste

App: kids (Bolinho de Chuva) · Unidade: `testes-pecas-comuns` · Versão base: estante 126 (09/Dez/2026) · Estado: aprovada pelo dono (09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `teste/tela-cheia.test.js`, `teste/carrossel.test.js`, `teste/diagnostico.test.js`, `teste/tv-lg.test.js` ·
Origem: revisão de organização de 08/Dez/2026 (seção 6, testes) · Pendência: #90

## 1. Para que serve
Algumas peças da raiz não tinham teste: a tela cheia da estante (`tela-cheia.js`), a abinha "Tela inteira" dos jogos
(`telacheia.js`), a roda dos joguinhos (`carrossel.js`), a página de diagnóstico (`diagnostico.html` + `diagnostico.js`) e
os atalhos da TV LG (`tv-lg*/`). Agora cada uma tem o seu vigia. Nenhum jogo muda.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só testes: nenhuma peça nem jogo muda, nenhuma versão sobe | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |
| RN-2 | `tela-cheia.js` (estante) e `telacheia.js` (jogos) continuam com os nomes de hoje: trocar o nome mudaria o endereço guardado no aparelho de cada pessoa e faria todos os jogos baixarem de novo | 🟢 | revisão de 08/Dez/2026, item 12 (reavaliado) |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a estante num celular | o primeiro toque | pede tela cheia uma vez; o botão de instalar não pede; no computador, no Silk (Fire) e como aplicativo não pede | `teste/tela-cheia.test.js` |
| CA-2 | um jogo num celular | abre | a abinha "Tela inteira" aparece, fala o idioma da página e pede tela cheia ao tocar; no computador e como aplicativo não aparece | `teste/tela-cheia.test.js` |
| CA-3 | a roda dos joguinhos | fica parada | gira sozinha um passo a cada 3 s, em rodízio, e avisa quem chegou na frente | `teste/carrossel.test.js` |
| CA-4 | a roda | a pessoa toca num item de trás | ele vem para a frente e a roda para de girar sozinha | `teste/carrossel.test.js` |
| CA-5 | "reduzir movimento" ou a roda desligada | abre | não gira sozinha; desligada, os itens voltam ao lugar normal | `teste/carrossel.test.js` |
| CA-6 | um jogo guardado no aparelho | abre o diagnóstico e toca em "Consertar" | some só a cópia daquele jogo (gavetas e service worker); os recordes ficam; aparece o link para abrir o jogo | `teste/diagnostico.test.js` |
| CA-7 | o idioma da estante | abre o diagnóstico | a página fala esse idioma | `teste/diagnostico.test.js` |
| CA-8 | cada atalho da TV LG | é lido | é um app válido da LG (id único, página e ícones existem) e abre uma página que existe no site | `teste/tv-lg.test.js` |
| CA-9 | os arquivos da raiz, depois de juntar versões | são lidos | todo `.js` da raiz é código válido, toda etiqueta de script do `index.html` está inteira e não sobrou marca de junção | `teste/shelf-syntax.test.js` (rápido, sem navegador) |

## 4. Telas e fluxo
Nenhuma tela muda.

## 5. Dados
Nenhum dado novo.

## 6. Segurança e LGPD
O teste dos atalhos da TV confere que nenhum endereço leva chave ou senha.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (12) documentos. Os outros pontos: não aplicável hoje (só testes).

## 8. Lacunas e perguntas
- Dança na Sala: a ligação celular→TV ganhou teste em 09/Dez/2026 (`teste/danca-ligacao.test.js`: código, nome na TV,
  câmera do celular na TV, saída), junto com a passagem dela para `sala-rede.js`. Os pontos durante a música ainda não têm
  teste.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 126 (sem mudar) | Ficha criada; 4 vigias novos | Dono (09/Dez/2026) |
| 31/Dez/2026 | estante 248 | CA-9: ao juntar duas versões, uma letra sumiu do `sw.js` e os testes rápidos não viram | Defeito achado antes de publicar |
