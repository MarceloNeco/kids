# Ficha: Meu Pequeno Amiguinho com desenho de pelúcia de verdade (e sem achatar ao encher)

App: kids (Bolinho de Chuva) · Unidade: `meu-amiguinho/` · Versão base: 0.3.2 · Pendência: #106 · Origem: dono, 24/Dez/2026
("deixar mais realista, não super realista, mas tá muito WhatsApp (…) desenhos melhores, com mais precisão, o bichinho quando
enche ele fica achatado, feio pra caramba")
Estado: pedida pelo dono; no ar na 0.4.0 (publicar é sempre autorizado); falta ele dizer se gostou do desenho novo.

## 1. Para que serve
Hoje, ao encher, o jogo estica ou amassa o desenho inteiro, com o rosto junto. E a pelúcia parece figurinha: contorno grosso,
cor lisa, braço e perna sem volume. O bichinho passa a encher só no corpo e a parecer de pelo.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Encher muda só o corpo (barriga, braços, pernas e a roupa em cima); a cabeça desce quando está murcho e sobe junto, sem mudar de forma | 🟢 | dono, 24/Dez/2026 |
| RN-2 | Segurando o botão, nada é redesenhado: só muda a posição das peças (tablet fraco) | 🟢 | regra do jogo desde a 0.1.0 |
| RN-3 | Pelo na borda, volume e sombra em todos os 26 bichinhos, em pé e de 4 patas; nenhuma peça muda de lugar (roupas e acessórios continuam encaixando) | 🟢 | dono, 24/Dez/2026 |
| RN-4 | Tudo feito por código: sem imagem comprada, sem filtro pesado, sem biblioteca nova | 🟢 | regra R$ 0 e aparelho fraco |
| RN-5 | Amiguinhos guardados abrem iguais (mesmas escolhas), só com o desenho novo | 🟢 | regra da plataforma: nada se apaga |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dado qualquer bichinho, quando a fofura vai de 0 a 120, então ele é uma peça só, no chão e inteiro na imagem | `teste/enchimento.test.js` |
| CA-2 | Dado o mesmo, então os olhos (ou a telinha do robô) mantêm a proporção | idem |
| CA-3 | Dado o mesmo com roupa inteira, filhote no colo e cadeira de rodas, então vale o CA-1 e o CA-2 | idem |
| CA-4 | Dado o corpo, quando enche, então nunca emagrece; murcho é mais fino e baixo, cheio demais é mais gordinho | idem |
| CA-5 | Dado o botão segurado, então a tela mostra o mesmo que um desenho feito de novo | idem |
| CA-6 | Dado o desenho novo, então a bateria de alinhamento (todas as combinações) continua sem falha, sem afrouxar nada | `teste/alinhamento.test.js` |
| CA-7 | Dado qualquer bichinho, então a borda tem pelinho, os membros têm volume e o desenho pronto não usa filtro | `teste/pelucia.test.js` |

## 4. Fora do escopo
3D, bichinhos ou roupas novas, mudança nas etapas, vozes.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | base 0.3.2 | Ficha criada; teste do enchimento vermelho (428 falhas) antes do código | Dono |
| 24/Dez/2026 | 0.4.0 | Encher só no corpo; desenho de pelúcia nos 26 bichinhos e tecido nas roupas; bichinhos do começo apoiados na prateleira | Dono |
