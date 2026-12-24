# Ficha: Vruuum! 2.0, tela limpa, emoção ao dirigir e motivo para voltar

App: kids (Bolinho de Chuva) · Unidade: `vruuum-3d/` (código em `vruuum/`, ligado por `VruuumEdicao.plus`) · Versão base: 2.0.0 ·
Estado: aprovada pelo dono (24/Dez/2026, "Pode tudo") · Teste: `vruuum-3d/teste/plus.test.js` e `vruuum-3d/teste/plus-rules.test.js`

## 1. Para que serve
Melhorar a corrida do Vruuum! 2.0 em fases, uma publicação por fase. O **Vruuum! original não muda** para quem joga.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Tudo desta ficha só vale no 2.0 | 🟢 | dono (jogo novo ao lado do antigo) |
| RN-2 | Fase 1, tela limpa: nada escrito ou desenhado no placar encosta em outro item, em nenhum tamanho de tela | 🟢 | dono (24/Dez/2026) |
| RN-3 | O mapa redondo sai: a barra do caminho já diz onde cada um está | 🟢 | dono |
| RN-4 | A lista de rostos mostra quem está na frente, eu e quem está atrás, em tamanho grande | 🟢 | dono |
| RN-5 | "segure: virar" e "toque: pular" somem no aparelho depois que a criança já virou e já pulou numa corrida | 🟢 | dono |
| RN-6 | No menu, com o celular deitado, a escolha de rivais aparece inteira, sem rolar | 🟢 | dono |
| RN-8 | Fase 2, largada turbo: quem aperta ⬆ (ou OK) no verde sai com turbo; apertar antes ou não apertar não tira nada | 🟢 | dono |
| RN-9 | Carona do vento: ficar 1 segundo logo atrás de alguém, na mesma linha, dá um empurrão | 🟢 | dono |
| RN-10 | Atalho: uma faixa dourada ao lado da estrada, em alguns trechos; nela se corre mais, mas há cones para pular. No duelo com o Vruuum! 1 a pista de verdade é a mesma | 🟢 | dono |
| RN-11 | Câmera viva (1 jogador): abre no turbo, inclina de leve nas curvas, dá um solavanco na batida; com "reduzir movimento" no aparelho ela fica parada. O carro fica um pouco menor | 🟢 | dono |
| RN-12 | Fase 3, copa: 3 corridas seguidas contra os mesmos rivais; o lugar em cada uma vale pontos (10, 8, 6, 5, 4, 3); no fim, o pódio da copa. Sair para o menu acaba a copa. No duelo não há copa | 🟢 | dono |
| RN-13 | Álbum de 24 figurinhas: 11 mundos e 13 façanhas. Ganha-se jogando, fica no aparelho, vê-se pelo 📒 do menu e do fim da corrida. A que falta mostra como ganhar. Nada fica trancado por causa dele | 🟢 | dono |
| RN-14 | Missão da corrida: um pedido curto no começo, aviso ao cumprir (+500 pontos) e o resultado no fim. Não cumprir não tira nada | 🟢 | dono |
| RN-15 | Fase 4, clima: cada mundo tem o seu no ar (neve, folhas, garoa, brasas, pó de deserto, luzinhas, confeitos…), só no mundo em 3D. Nada dentro do túnel, nada com "reduzir movimento"; aparelho lento desenha menos | 🟢 | dono |
| RN-16 | Pódio em 3D: os três primeiros em cima de blocos com volume, girando devagar, com o piloto sorrindo. Sem o mundo em 3D, fica o pódio de antes | 🟢 | dono |
| RN-7 | Ninguém perde a corrida e nada fica trancado | 🟢 | regra do Vruuum! |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | 1 ou 2 jogadores, em 5 tamanhos de tela | a largada conta e a corrida corre | a frase, os botões, as setas, o velocímetro, a lista e as pílulas não se encostam e cabem na tela |
| CA-2 | o Vruuum! original | meço do mesmo jeito | o mapa e as três partes da frase continuam lá (e o teste acusa a frase em cima do botão) |
| CA-3 | alguém que ainda não virou nem pulou | corre | vê as dicas; depois de virar e pular, a próxima corrida não mostra mais |
| CA-4 | celular deitado (640×360 e 780×360) e em pé (360×740) | abro o menu | os botões "Com rivais" e "Sem rivais" estão inteiros acima do Correr |
| CA-5 | a contagem | aperto ⬆ no verde (até 0,2 s antes ou 0,4 s depois) | saio com turbo e vejo "LARGADA TURBO!"; fora disso, ou apertando sem parar, saio normal; no Vruuum! 1 nada muda |
| CA-6 | um rival de 2 a 14 pedaços à frente, na minha linha | fico 1 s atrás dele | ganho um empurrão, uma vez a cada 3 s |
| CA-7 | as pistas dos três níveis, 40 sorteios | comparo com a do Vruuum! 1 | tudo igual, menos 2 a 6 atalhos, nunca em túnel, rio, looping, paredão, portal, largada ou chegada; no atalho o carro não freia, passa da velocidade da estrada, e o cone freia |
| CA-8 | turbo, curva e batida | a câmera se mexe | os limites são respeitados e a tela nunca mostra canto vazio; com "reduzir movimento", nada se mexe |
| CA-9 | um atalho à frente | olho a tela em 3D e no desenho simples | a faixa dourada aparece do lado certo |
| CA-10 | o menu do 2.0 com "🏆 Copa" escolhida | corro 3 vezes | os rivais são os mesmos, os pontos somam, o botão diz "Próxima corrida", e depois da terceira aparece o campeão da copa; correr de novo começa outra copa |
| CA-11 | o álbum vazio | jogo e faço uma façanha | a figurinha aparece como nova no fim da corrida e fica no álbum depois de recarregar; nunca vem repetida |
| CA-12 | cada missão | cumpro na corrida | o aviso vem uma vez só e soma 500; missão que a corrida não permite (sem rivais, quem voa) não é pedida |
| CA-13 | o álbum aberto, em PT, EN e ES, no celular em pé e deitado e na TV | olho e fecho | as 24 cabem ou rolam, o ✕ e o Voltar fecham, e o Vruuum! 1 não tem álbum nem copa |
| CA-14 | cada um dos 11 mundos | corro | o clima dele aparece (praia: brisa com respingos), de 20 a 90 pedacinhos, no mesmo desenho dos enfeites (nenhuma chamada a mais); no túnel e com "reduzir movimento" some; no aparelho lento cai para menos da metade |
| CA-15 | o fim da corrida no mundo em 3D | olho o pódio | três veículos em 3D em cima dos blocos, que giram; todos os veículos do jogo cabem no quadro; sem 3D, o pódio de antes |

## 4. Desempenho desde o desenho
Fase 2: a câmera inclina o quadro pronto (o navegador faz isso na placa de vídeo) e o atalho usa a malha que já existe. Fase 1 desenha menos do que antes (sai o mapa). Nada novo é baixado. O que fica guardado no aparelho é pequeno e nunca tem dado pessoal: `vruuum.aprendeu` (marca), `vruuum.album` (quais das 24 figurinhas) e `vruuum.missao` (a última missão, para não repetir). Fase 3: dois arquivos pequenos (15 KB), nada novo é desenhado durante a corrida além do aviso da missão.

## 5. Fora desta fase
Enfeites da beira da estrada como objetos 3D inteiros: hoje são fotos de modelos 3D, que quase não se distinguem com o carro andando, e trocar todos pesaria no celular. A abertura já é a corrida em 3D atrás do menu.

## 6. Histórico
- 24/Dez/2026: ficha criada, fase 1.
- 24/Dez/2026: fase 1 publicada (2.1.0, Vruuum! 1.44.2, estante 153).
- 24/Dez/2026: fase 2 publicada (2.2.0, Vruuum! 1.44.3, estante 153).
- 24/Dez/2026: fase 3 publicada (2.3.0, Vruuum! 1.44.4, estante 153).
- 24/Dez/2026: fase 4 publicada (2.4.0, Vruuum! 1.44.5, estante 153).
