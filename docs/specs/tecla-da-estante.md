# Ficha: a tecla que fecha uma janela não aperta o que está atrás

App: kids (Bolinho de Chuva) · Unidade: `kids.js` · Versão: estante 192 · Pendência: #137 · Origem: achado nos testes, aprovado pelo dono (25/Dez/2026, "Pode")

## 1. Para que serve
Na TV e no computador, fechar o clipe, o Bolinho FM, a letra ou um aviso com Enter (OK no controle) abria um jogo sem querer: a janela
fechava ao apertar a tecla e, ao soltar, a página de trás também a recebia.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Tecla apertada com uma janela aberta é só da janela, até ser solta | 🟢 | dono |
| RN-2 | O resto do controle fica igual: setas andam pelos jogos, OK abre o jogo marcado; nada muda no toque | 🟢 | dono |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste (`teste/shelf-keys.test.js`) |
|---|---|---|
| CA-1 | Enter no ✕ do clipe, no ✕ do Bolinho FM, na setinha da letra e em "Depois": fecha, e a página inicial continua lá, sem nada aberto | sim |
| CA-2 | O mesmo segurando a tecla | sim |
| CA-3 | Depois de fechar, a seta anda para outro jogo e Enter abre o jogo marcado | sim |
| CA-4 | Numa TV de verdade, com o OK do controle | sem teste: só simulado, com o nome de TV no navegador |

## 4. Quem vê o quê, dados e segurança
Todo mundo vê igual. Nada é gravado.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | estante 192 | Primeira versão | Dono |
