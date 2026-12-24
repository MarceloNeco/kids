# Ficha: tela de pintar arrumada e pincel que não sai da linha (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.26 · Estado: aprovada pelo dono (24/Dez/2026:
"Pode fazer a arrumação da tela e o pincel"); os detalhes marcados 🟡 são propostas para ele confirmar brincando
Arquivos: `rabiscolandia/region.js` (a parte do desenho onde o traço começou), `pintura.js`, `life.js`, `folha.js`, `app.js`,
`index.html`, `estilo.css`, `tour.js` · Pendência: Rabiscolândia #22

## 1. Para que serve
Medido em 24/Dez/2026 num celular de 412 pontos: das cores, só **uma** aparecia inteira; o resto ficava escondido atrás de uma
rolagem que a criança não percebe. Quatro botões (👀 🎨 🪄 ⤢) só tinham desenho, sem nome, e cobriam a folha. No livro de colorir
sobrava folha vazia. E pintar à mão livre sem borrar o vizinho era difícil: só o balde respeitava o contorno.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Todas as cores, as 5 grossuras e todas as ferramentas ficam inteiras à vista, sem rolar, em pé e deitado. Os números da pintura por números também | 🟢 | dono |
| RN-2 | A bolinha de cor é a maior que couber: o jogo mede a tela e escolhe o tamanho | 🟢 | dono ("em bolinhas maiores") |
| RN-3 | O desenho de colorir não fica menor do que era na 0.1.26 | 🟢 | dono ("sem diminuir o desenho") |
| RN-4 | Ajuda, Colinha, Outras cores, Dica e Ver tudo têm o nome escrito (PT, EN, ES) e ficam fora da folha | 🟢 | dono |
| RN-5 | "Mais cores" sai da fila de ferramentas: fazia a mesma coisa que a bolinha arco-íris, que fica no fim das cores e mostra no meio a cor inventada que está em uso | 🟡 | proposta, abre espaço para a ferramenta que ficava cortada |
| RN-6 | No livro de colorir, cor do jogo quase igual a uma cor do desenho não aparece duas vezes | 🟡 | proposta |
| RN-7 | A colinha aberta sai de baixo do dedo: pintou embaixo dela, ela vai para o outro lado | 🟡 | proposta (a folha agora é justa) |
| RN-8 | Livro de colorir: a tinta de qualquer pincel fica só na parte onde o traço começou. Vale para dedo, mão na câmera e celular da TV | 🟢 | dono |
| RN-9 | O botão com nome **Não sai da linha** liga e desliga; começa ligado e o jogo lembra a escolha | 🟢 | dono ("dá para desligar") |
| RN-10 | "Parte" é a mesma do balde: o que está fechado pelo contorno. Começou em cima da linha: vale a parte mais perto. Começou fora do desenho: a tinta fica fora dele | 🟡 | proposta |
| RN-11 | A borracha, os adesivos, o balde, o desenho livre e a pintura por números não mudam | 🟡 | proposta |
| RN-12 | Os pincéis que se mexem (arco-íris, neon, purpurina, minhoca) também respeitam a linha, inclusive depois de guardar, abrir de novo, na foto e no ✨ Dar vida | 🟡 | proposta |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | telas de 360×740, 412×780, 412×915, 768×1024, 740×360, 860×412 e 1024×768 | abro o desenho livre, o livro de colorir ou os números | cada cor, número, grossura e ferramenta está inteiro na tela, por cima de tudo, com pelo menos 30 pontos | `teste/tela-pintar.test.js` |
| CA-2 | celular de 412×915 | abro o livro ou o desenho livre | as bolinhas têm pelo menos 40 pontos | `teste/tela-pintar.test.js` |
| CA-3 | qualquer desenho do livro | conto as cores | toda cor do jogo está lá, ou uma quase igual do desenho | `teste/tela-pintar.test.js` |
| CA-4 | as mesmas telas | abro um desenho de colorir | ele aparece inteiro e do tamanho de antes ou maior | `teste/tela-pintar.test.js` |
| CA-5 | PT, EN e ES | olho os botões de ajuda | nome escrito, sem corte, fora da folha; cada um faz o que diz | `teste/tela-pintar.test.js` |
| CA-6 | as mesmas telas | abro cada painel | ele cabe inteiro na tela | `teste/tela-pintar.test.js` |
| CA-7 | uma cor inventada no painel | fecho o painel | a bolinha arco-íris mostra essa cor e fica marcada | `teste/tela-pintar.test.js` |
| CA-8 | colinha aberta | pinto embaixo dela | ela muda de lado | `teste/tela-pintar.test.js` |
| CA-9 | os 33 desenhos, com vários começos | rabisco por cima do desenho todo | a tinta fica só na parte do começo, e chega até o contorno sem deixar beirada branca | `teste/inside-lines.test.js` |
| CA-10 | cada um dos 9 pincéis | rabisco saindo da parte | nada muda fora dela | `teste/inside-lines.test.js` |
| CA-11 | o botão desligado | rabisco | a tinta passa da linha; ao abrir o jogo de novo continua desligado | `teste/inside-lines.test.js` |
| CA-12 | traço preso à parte | desfaço | volta como era; borracha e desenho livre funcionam como antes | `teste/inside-lines.test.js` |
| CA-13 | começo em cima da linha, ou fora do desenho | rabisco | pinta a parte mais perto; fora do desenho não entra nele | `teste/inside-lines.test.js` |
| CA-14 | arco-íris preso à parte | guardo e abro, dou vida ou apago ao lado | continua preso; a borracha só o apaga onde ele aparece | `teste/inside-lines.test.js` |

## 4. Telas e fluxo
Em pé, de cima para baixo: folha · botões de ajuda com nome (e o **Não sai da linha**) · grossuras · ferramentas · cores. Deitado e na TV,
as mesmas filas viram colunas. No ✨ Dar vida, só as escolhas de movimento.

## 5. Dados
`rabiscolandia.pref` ganha `linha` (0 = desligado). Cada traço vivo guardado ganha `inside` (um ponto de dentro da parte); desenho antigo,
sem isso, abre igual a antes.

## 6. Desempenho desde o desenho
A parte é achada uma vez por região e fica guardada enquanto o desenho está aberto (malha de 700 × 700). O primeiro traço numa parte nova tem de
começar em menos de 150 ms num computador comum; os seguintes, na hora. O recorte é um contorno simplificado, não uma imagem por quadro.

## 7. Segurança e LGPD
Tudo no aparelho; nenhum dado novo da pessoa. Definição de pronto: testes, novidades PT/EN/ES, passo a passo e documentos. Não aplicável hoje:
termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Continuar o desenho pelo menu; mais festa ao terminar; botão de ligar e desligar no celular que controla a TV (a TV tem o dela).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.27 | Ficha criada e primeira versão | Dono (24/Dez/2026) |
