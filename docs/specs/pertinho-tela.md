# Ficha: telas do "📶 Jogar pertinho" numa peça só (`pertinho-tela.js`)

App: kids (Bolinho de Chuva) · Unidade: `pertinho-tela` · Versão base: estante 125 (09/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, ordem da revisão de organização; 09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `pertinho-tela.js` (raiz), `batalha-naval/app.js`, `quem-e/app.js` · Origem: revisão de organização de 08/Dez/2026
(seção 3, repetição 6) · Pendência: #89

## 1. Para que serve
O "📶 Jogar pertinho" liga dois celulares sem internet trocando dois códigos QR. A Batalha Naval e o Quem é? tinham, cada
um, a mesma sequência de telas copiada (mostrar o código, ler o do outro, avisos, tentar de novo, deixar a tela acesa),
cerca de 150 linhas em cada jogo. Agora a sequência mora numa peça só, na raiz. Cada jogo continua com as próprias palavras
(um fala "aparelho", o outro "celular"), os próprios sons e o que fazer quando liga ou quando a ligação cai.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | A troca dos códigos e as telas do pertinho ficam só em `pertinho-tela.js` | 🟢 | revisão de 08/Dez/2026, seção 3 |
| RN-2 | Cada jogo mantém as palavras que já tinha, em PT, EN e ES, sem mudar nenhuma | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |
| RN-3 | O código do Quem é? continua com "QE" na frente; código da Batalha Naval lido no Quem é? avisa em vez de ligar | 🟢 | `quem-e/app.js` |
| RN-4 | A ligação e o formato do código não mudam (`pertinho.js` e `qr.js` ficam como estão) | 🟢 | revisão de 08/Dez/2026 |
| RN-5 | A peça fica guardada no aparelho dos dois jogos, para funcionar sem internet | 🟢 | AGENTS.md, "jogo inteiro no aparelho" |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | os dois jogos | são lidos | carregam `../pertinho-tela.js` depois de `../qr.js` e guardam a peça no `sw.js` | `teste/pertinho-tela.test.js` |
| CA-2 | os dois jogos | são lidos | não têm mais a sequência própria; dão as próprias palavras à peça | `teste/pertinho-tela.test.js` |
| CA-3 | quem cria | toca em criar | aparece o código e o QR, com as palavras do jogo | `teste/pertinho-tela.test.js` |
| CA-4 | um código com o prefixo do jogo, de outro jogo ou estragado | é lido | o certo passa; o outro avisa e não liga | `teste/pertinho-tela.test.js` |
| CA-5 | um jogo sem prefixo | lê um código | o código vai como foi lido | `teste/pertinho-tela.test.js` |
| CA-6 | cancelar | no meio da troca, ou de uma partida que caiu | volta para a partida (o jogo cuida) ou para a tela do pertinho | `teste/pertinho-tela.test.js` |
| CA-7 | os dois não se acham | passa o tempo | aviso do jogo com "Tentar de novo" e "Voltar" | `teste/pertinho-tela.test.js` |
| CA-8 | dois celulares (duas abas sem internet) | jogam pertinho, a ligação cai e volta, ou não liga | jogam como antes | `batalha-naval/teste/pertinho.test.js`, `quem-e/teste/pertinho.test.js` |

## 4. Telas e fluxo
Nenhuma tela muda. As mesmas telas (`pertoCodigo`, `pertoLer`) e os mesmos botões, com os mesmos nomes nos dois jogos.

## 5. Dados
Nenhum dado novo.

## 6. Segurança e LGPD
Nada muda: o código só tem o necessário para os dois aparelhos se acharem na rede local; nada vai para a internet.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão em cada jogo; (12) documentos e `arquitetura.json`.
Idiomas: a nota de versão de cada jogo nasce em PT, EN e ES. Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- O que acontece quando os dois ligam (abrir a partida) e quando a ligação cai no meio continua em cada jogo: as partidas
  são diferentes.
- O botão "📋 Copiar" continua em cada jogo: um mostra o aviso flutuante, o outro escreve na linha de andamento.
- Linhas: cada jogo ficou com cerca de 100 linhas a menos; a peça tem cerca de 200. O ganho é a lógica numa cópia só
  (um conserto vale para os dois jogos), não o total de linhas.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 126; Batalha Naval 0.4.6, Quem é? 0.6.9 | Ficha criada; peça `pertinho-tela.js` na raiz e os 2 jogos usando ela | Dono (08 e 09/Dez/2026) |
