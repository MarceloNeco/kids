# Ficha: toque certo, botões com nome, refazer e pincel espelho (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.28 · Estado: aprovada pelo dono (24/Dez/2026: "Sim tudo",
em resposta à lista de seis melhorias; esta ficha cobre as quatro primeiras); os detalhes marcados 🟡 são propostas
Arquivos: `rabiscolandia/pintura.js`, `app.js`, `index.html`, `estilo.css`, `tour.js` · Pendência: Rabiscolândia #24

## 1. Para que serve
Medido nos 33 desenhos, em celular de 412 pontos: 32 têm partes com menos de 20 pontos (uns 3 mm), e o toque precisava ser exato. Onze
botões só tinham desenho, sem nome. Um toque a mais no ↩ perdia o pedaço para sempre. E faltava uma novidade para brincar.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Pintar por números: tocar perto de uma parte miúda do número escolhido, ainda sem pintar, pinta essa parte | 🟢 | dono |
| RN-2 | "Miúda" é a parte onde não cabe um círculo de 28 pontos na tela; "perto" é até 24 pontos. Chegando perto com o zoom, a parte deixa de ser miúda e o toque volta a ser exato | 🟡 | proposta |
| RN-3 | Parte grande não puxa o toque: tocar no número errado continua avisando | 🟡 | proposta (faz parte da brincadeira) |
| RN-4 | Todos os botões da tela de desenhar têm nome escrito, em PT, EN e ES, sem corte e sem diminuir o desenho | 🟢 | dono |
| RN-5 | **↪ Refazer** traz de volta o que o ↩ Desfazer tirou, passo a passo. Fez algo novo, não há mais o que refazer | 🟢 | dono |
| RN-6 | **🦋 Espelho**: ligado, o que se faz de um lado da linha aparece do outro: pincéis, pincéis vivos, balde, adesivos e borracha | 🟢 | dono |
| RN-7 | A linha do espelho fica no meio do que está à vista quando se liga, aparece na folha e não sai na foto nem no vídeo | 🟡 | proposta |
| RN-8 | ↩ desfaz os dois lados juntos | 🟡 | proposta |
| RN-9 | O balde do outro lado só pinta parte fechada: não troca o fundo da folha | 🟡 | proposta |
| RN-10 | Voltando ao desenho guardado, o espelho começa desligado, e ligar de novo usa a mesma linha se ela estiver à vista | 🟡 | proposta |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | cada uma das partes miúdas dos 33 desenhos, com o número dela escolhido | toco a uns 18 pontos dela | ela fica pintada | `teste/magnet.test.js` |
| CA-2 | número escolhido errado e nenhuma parte miúda dele por perto | toco numa parte | nada é pintado e o jogo avisa o número certo | `teste/magnet.test.js` |
| CA-3 | 7 tamanhos de tela, PT, EN e ES, desenho livre, livro e números | abro a tela | todos os botões têm nome inteiro, à vista, com pelo menos 40 pontos de altura e 44 de largura | `teste/named-tools.test.js` |
| CA-4 | traço, balde, pincel vivo, adesivo, fundo, borracha, limpar, Dar vida | desfaço tudo e refaço tudo | cada passo fica igual ao que era, na ida e na volta | `teste/redo.test.js` |
| CA-5 | desfiz e fiz um traço novo | olho o ↪ | está apagado; também começa apagado em cada desenho | `teste/redo.test.js` |
| CA-6 | espelho ligado | uso cada pincel, o balde, um adesivo e a borracha | os dois lados ficam iguais; ↩ tira os dois | `teste/mirror.test.js` |
| CA-7 | espelho ligado | tiro uma foto | a linha está na folha e não está na foto | `teste/mirror.test.js` |
| CA-8 | espelho ligado e folha arrastada | saio, volto e ligo de novo | a linha é a mesma | `teste/mirror.test.js` |
| CA-9 | livro de colorir ou números | olho os botões | não há espelho | `teste/mirror.test.js` |

## 4. Telas e fluxo
Em pé, o alto da tela tem duas linhas: Desfazer, Refazer, Limpar e Foto ao lado de 🏠 🚪; Mão, Música e ✨ Dar vida embaixo. O nome do
desenho aparece quando sobra lugar. Deitado, uma linha só. O 🦋 Espelho fica junto de Ajuda e Ver tudo, no desenho livre.

## 5. Dados
O desenho guardado ganha um número (onde fica a linha do espelho). Desenhos antigos abrem igual. O que dá para refazer não é guardado.

## 6. Desempenho desde o desenho
Refazer usa os mesmos quadradinhos do desfazer e conta no mesmo limite de memória (110 MB): passou, os mais distantes saem primeiro. O
ímã procura em volta do dedo só quando o toque errou. O espelho faz dois traços em vez de um.

## 7. Segurança e LGPD
Tudo no aparelho; nada é enviado. Não aplicável hoje: termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Refazer e espelho no controle da TV; espelho no livro de colorir; mais de uma linha (mandala); adesivo virado do outro lado.
Os outros dois itens aprovados (livro mostrando o que já foi começado e pincéis com amostra do traço) vêm na entrega seguinte.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.29 | Ficha criada e primeira versão | Dono (24/Dez/2026) |
