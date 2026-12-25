# Ficha: aviso de versão nova na página inicial

App: kids (Bolinho de Chuva) · Unidade: `shelf-update.js` · Versão: estante 190 · Pendência: #136 (estante) · Origem: dono, 25/Dez/2026
("Sim, pode colocar o aviso de versão nova")
Estado: aprovada pelo dono (25/Dez/2026).

## 1. Para que serve
O aplicativo fica aberto dias na lista de recentes do celular. Sem aviso, a pessoa continua na versão antiga e não acha o que acabou de entrar.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Confere 5 s depois de abrir, ao voltar para a página, quando a internet volta e a cada 30 minutos | 🟢 | igual aos jogos (`atualizar.js`) |
| RN-2 | Só avisa se a versão do site for maior que a da página aberta; sem internet, não faz nada | 🟢 | técnica |
| RN-3 | Nunca recarrega sozinho: quem decide é a pessoa (Atualizar ou Depois). Depois = não pergunta de novo por aquela versão até reabrir | 🟢 | igual aos jogos |
| RN-4 | Atualizar espera a cópia nova chegar ao aparelho (no máximo 20 s) e recarrega já nela | 🟢 | técnica |
| RN-5 | Com o Bolinho FM, a letra ou o telão abertos, o aviso fica atrás e só se vê ao fechar: não atrapalha a música | 🟢 | técnica |
| RN-6 | Na TV, as setas chegam ao aviso (depois do Clipe) e o OK aperta | 🟢 | padrão da estante |
| RN-7 | Peça só da estante: `atualizar.js` e os jogos não mudam | 🟢 | dono ("não mexa nos joguinhos") |

## 3. Critérios
| # | Critério | Teste (`teste/shelf-update.test.js`) |
|---|---|---|
| CA-1 | Mesma versão, versão menor no site ou sem internet: nenhum aviso e nenhum erro | sim |
| CA-2 | Saiu versão nova com a página aberta: ao voltar, o aviso aparece inteiro, de 320 a 1366 px, nos 3 idiomas, com botões de 44 px ou mais | sim |
| CA-3 | Atualizar recarrega na versão nova (número no rodapé), que abre também sem internet, e o aviso some | sim |
| CA-4 | Depois fecha; a mesma versão não pergunta de novo; uma mais nova pergunta | sim |
| CA-5 | Com o Bolinho FM aberto o aviso não aparece por cima; ao fechar, está lá | sim |
| CA-6 | Na TV, setas e OK chegam ao Atualizar | sim |
| CA-7 | Sem voltar nem tocar em nada, o aviso aparece sozinho 5 s depois de abrir uma cópia antiga | sim |

## 4. Fora desta ficha
Aviso dentro dos jogos (já existe). Quem está numa versão anterior à 190 ainda precisa fechar e abrir uma vez, porque o aviso só existe a partir dela.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | estante 190 | Primeira versão | Dono |
