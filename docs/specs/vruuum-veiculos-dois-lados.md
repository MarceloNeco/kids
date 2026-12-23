# Ficha: Vruuum!, veículos certos dos dois lados

App: kids (Bolinho de Chuva) · Unidade: `vruuum/modelos3d.js` · Versão base: Vruuum! 1.41.4 · Estado: aprovada pelo dono (23/Dez/2026, "Pode fazer todas as fases possíveis")
Pendência: raiz #93 · Teste: `vruuum/teste/lados.test.js`

## 1. Para que serve
Nas curvas o veículo aparece meio de lado. Desenhando os 37 veículos virados para os dois lados, apareceram defeitos que só
existem num deles. Esta ficha conserta e cria o teste que não deixa voltar. Junto, três acertos de realismo.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Roda no meio do veículo (motos, carrinho de bebê) aparece inteira dos dois lados | 🟢 | defeito reproduzido em 23/Dez |
| RN-2 | A roda do lado de lá mostra a face de dentro; nunca parece oca | 🟢 | idem (hambúrguer, monstrão, pipoca, sorvete) |
| RN-3 | A lateral da van é uma peça só, sem faixa escura atravessada, e não tem buraco no canto de trás | 🟢 | idem |
| RN-4 | As 8 costuras da bola se juntam num ponto em cada polo | 🟢 | dono, "divisões, igual uma bola" |
| RN-5 | A sombra dos veículos no chão é arredondada, com a borda suave | 🟢 | proposta aceita |
| RN-6 | A bola amassa ao bater no chão e estica ao subir (até 12% e 5%), sem furar o chão | 🟢 | proposta aceita |
| RN-7 | A viatura é sempre preta e branca, qualquer que seja a cor escolhida | 🟢 | proposta aceita; dono, "tem que ser realista" |
| RN-8 | O palhaço olha para trás de vez em quando na corrida (1,6 s a cada 5 s), um ombro de cada vez | 🟢 | proposta aceita |
| RN-9 | A costura da bola passa mais clarinha na frente da criança | 🟡 | revisão visual |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | as duas motos e o carrinho de bebê | viram para a esquerda e para a direita | um contorno é o espelho do outro (diferença abaixo de 8%) |
| CA-2 | hambúrguer, monstrão, pipoca e sorvete | viram para os lados | o meio da roda de trás do lado de lá está pintado |
| CA-3 | a van virada | olho a lateral, da janela para baixo | não há faixa escura entre a janela e a faixa cinza |
| CA-4 | a bola | é desenhada | dois pontos recebem 8 costuras cada um |
| CA-5 | carros e motos vistos de trás | olho a sombra | a beira de baixo é bem mais estreita que o meio |
| CA-6 | a bola | bate no chão / está subindo | fica mais larga que alta / mais alta que larga |
| CA-7 | a viatura | escolho rosa ou azul | o desenho é idêntico |
| CA-8 | o palhaço visto de trás | passam 5 s | em parte do tempo o nariz vermelho aparece, na outra parte não |
| CA-9 | o Drácula visto de trás | olho a capa | as duas asas têm a mesma cor |

## 4. Desempenho
Mesmo número de desenhos por quadro, com no máximo uma face a mais por roda. Nenhum arquivo novo para baixar.

## 5. Dados, segurança e LGPD
Não aplicável: só desenho, nenhum dado.

## 6. Fora desta versão
Rodas mais redondas, postes da sirene da moto, novo desenho da criança dentro da bola.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 1.42.0 | Ficha criada | Dono |
