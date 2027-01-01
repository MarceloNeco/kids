# Ficha: Meu Pequeno Amiguinho, encher sem achatar

App: kids (Bolinho de Chuva) · Unidade: `meu-amiguinho/` · Versão: 0.3.3 · Pendência: #115 · Origem: dono, 24/Dez/2026
("o bichinho quando enche ele fica achatado, feio pra caramba")
Estado: pedida pelo dono (24/Dez/2026).

## 1. Para que serve
Antes, encher esticava ou amassava o desenho inteiro, com o rosto junto. Agora só o corpo engorda.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Encher muda só o corpo (barriga, braços, pernas e a roupa em cima); a cabeça desce quando está murcho e sobe junto, sem mudar de forma | 🟢 | dono, 24/Dez/2026 |
| RN-2 | Segurando o botão, nada é redesenhado: só muda a posição das peças (tablet fraco) | 🟢 | regra do jogo desde a 0.1.0 |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dado qualquer bichinho, quando a fofura vai de 0 a 120, então ele é uma peça só, no chão e inteiro na imagem | `teste/enchimento.test.js` |
| CA-2 | Dado o mesmo, então os olhos (ou a telinha do robô) mantêm a proporção | idem |
| CA-3 | Dado o mesmo com roupa inteira, filhote no colo e cadeira de rodas, então vale o CA-1 e o CA-2 | idem |
| CA-4 | Dado o corpo, quando enche, então nunca emagrece; murcho é mais fino e baixo, cheio demais é mais gordinho | idem |
| CA-5 | Dado o botão segurado, então a tela mostra o mesmo que um desenho feito de novo | idem |
| CA-6 | Dado o conserto, então a bateria de alinhamento continua sem falha, sem afrouxar nada | `teste/alinhamento.test.js` |

## 4. Fora do escopo
O desenho novo: virou o jogo em 3D ao lado deste (pendência #116).

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.3.3 | Encher só no corpo; bichinhos do começo apoiados na prateleira | Dono |
| 01/Jan/2027 | 0.3.7 | Nada muda no encher deste jogo. No jogo 3D a RN-1 deixou de valer: lá o bichinho inteiro cresce (`amiguinho-balao-e-tamanho.md`, RN-5). Aqui o balão ganhou um lugar só dele (mesma ficha, RN-1 a RN-4) | Dono |
