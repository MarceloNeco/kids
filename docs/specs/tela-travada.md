# Ficha: música com a tela travada

App: kids (Bolinho de Chuva) · Unidade: `lock-screen.js` (usado por `radio.js` e `biblioteca.js`) · Versão: estante 197 · Pendências: #142 e #128
Origem: dono, 26/Dez/2026 ("Quando eu travo a tela do celular, ele continua tocando até o final da música e não vai para a próxima (...) às vezes
ele vai para a próxima, toca um pouquinho da música e para. Tem como persistir para não parar?")
Estado: aprovada pelo dono (26/Dez/2026).

## 1. O que acontecia
A próxima música só começava a baixar quando a atual acabava. Com a tela apagada (e mais ainda com a economia de bateria ligada, como no celular do dono), o
sistema corta a internet da página e, no silêncio, a põe para dormir. E os botões da tela de bloqueio comandavam sempre a rádio, mesmo com o Bolinho FM tocando (#128).

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Tocando, a próxima música é guardada inteira na memória antes da hora: 1 depois de 10 s, 3 depois de 40 s ou assim que a tela trava. Com economia de dados ligada, só 1 | 🟢 | dono |
| RN-2 | Procura primeiro nas gavetas do aparelho ("Guardar todos"); só baixa o que não estiver lá. No máximo 5 músicas na memória | 🟢 | técnica |
| RN-3 | Tela travada e a próxima não chegou: toca outra que já esteja no aparelho, na ordem da lista, em vez de parar. Com a tela acesa, a ordem não muda | 🟢 | dono ("persistir para não parar") |
| RN-4 | Tela travada e a música parou no meio por falta de internet: depois de 5 s, passa para uma que esteja no aparelho | 🟢 | dono |
| RN-5 | A tela de bloqueio mostra o nome da música, a posição, e anterior, pausa e próxima, sempre de quem está tocando (rádio ou Bolinho FM) | 🟢 | dono; #128 |
| RN-6 | Se o sistema recusar a música com a tela travada, ela volta a tocar sozinha quando a pessoa destrava. Quem pausou de propósito não é surpreendido | 🟢 | técnica |
| RN-7 | `trilha.js`, `clipe.js` e os jogos não mudam | 🟢 | dono |

## 3. Critérios
| # | Critério | Teste (`teste/lock-screen.test.js`) |
|---|---|---|
| CA-1 | Rádio: com a tela travada e a internet cortada, a próxima música toca, e depois outra, sem parar | sim |
| CA-2 | Bolinho FM: o mesmo, só com músicas da lista escolhida | sim |
| CA-3 | Sem nada baixado antes, com a internet cortada, toca o que estiver nas gavetas do aparelho | sim |
| CA-4 | Música que trava no meio com a tela apagada passa para outra que está no aparelho | sim |
| CA-5 | Tela de bloqueio: nome, posição, anterior, pausa e próxima de quem está tocando | sim |
| CA-6 | Tela acesa: a ordem não muda, e quem só abriu a página não baixa música a mais | sim |
| CA-7 | Recusada com a tela travada: volta ao destravar; pausada pela pessoa: não volta | sim |

O teste imita a tela travada no navegador do computador; o celular de verdade só o dono confirma.

## 4. Fora desta ficha
Música dentro dos jogos. Celular que fecha o Chrome inteiro por conta própria: nenhum site consegue impedir.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 26/Dez/2026 | estante 197 | Primeira versão | Dono |
