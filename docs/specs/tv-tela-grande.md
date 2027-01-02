# Ficha: na TV, tudo grande, usando a tela, e cada seta para o seu lado

App: kids (Bolinho de Chuva) · Unidades: estante (`kids.js`, `novidades.js`, `estante.css`), peça comum `tv-keys.js`, Labirinto · Pendência: #174
Estado: aprovada pelo dono em 01/Jan/2027 ("Pode consertar na televisão sim") · Irmãs: `setas-na-tv.md`, `estante-tv-antiga.md`, `tv-de-verdade.md`, `novidades.md`

## 1. Para que serve
O dono abriu a estante 258 e o Labirinto 0.4.3 na TV da casa (quatro fotos): a estante fica numa coluna estreita no meio, com letras pequenas para
quem está no sofá; a seta para baixo anda para o cartão do lado; a janela "Novidades da semana" abre estreita e alta, "parece que foi feito para
celular"; o menu do Labirinto fica pequeno no meio da tela e a linha da versão encosta no ▶ Jogar. Pedido dele: cada aparelho do seu jeito (celular,
tablet, notebook, tela larga, TV).

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | **Tamanho na TV.** Numa TV de verdade (a regra da `tv-de-verdade.md`), a letra-base da página cresce com a tela: a largura da tela dividida por 72, sem passar da altura dividida por 40,5 e nunca menor que 16 (1920 × 1080 dá 26,7; 1280 × 720 dá 17,8). Tudo o que é medido pela letra cresce junto. Fora da TV, nada muda |
| RN-2 | **Estante na TV:** os cartões ocupam a largura da tela (pelo menos 85 %), em 3 colunas |
| RN-3 | **Setas na estante (TV e computador):** cada seta leva ao botão Jogar mais perto naquele lado: baixo desce na mesma coluna, direita anda na mesma fileira. Sem cartão para cima ou para baixo, a escolha fica onde está; no fim de uma fileira, a direita segue para a fileira de baixo (ordem de leitura), e a esquerda volta, como a estante sempre fez. A rádio e o aviso de versão continuam alcançáveis |
| RN-4 | **Novidades em tela larga:** a partir de 960 pontos de largura a janela é larga e a lista vem em 2 colunas; na TV, em 3. No celular e no tablet em pé, 1 coluna, como era |
| RN-5 | **Novidades na TV:** ao abrir, um botão da janela está escolhido; as setas andam por todos os botões dela (jogos, "Legal!", "Não mostrar mais", fechar) e não saem dela; OK aperta. Fechada, a escolha volta para a estante |
| RN-6 | **Labirinto na TV:** o menu usa a RN-1 (a letra cresce), e a linha da versão fica afastada do ▶ Jogar: o contorno da escolha não encosta nela |
| RN-7 | A peça `tv-keys.js` ganha: `big: true` no `start` (liga a RN-1 na página), `window: função` (a página diz qual janela prende as setas; sem isso, vale a regra de antes) e um terceiro parâmetro em `from(el, lado, lista)` (anda só entre os elementos dados, mesmo fora da tela) |
| RN-8 | **Na TV, as setas chegam aos botões de cima da estante:** Bolinho FM e os filtros (dono, na TV, 01/Jan/2027: "você não consegue ir lá no bolinho FM sem ser com o mouse"). OK aperta |
| RN-9 | **Bolinho FM na TV:** com a janela aberta, as setas andam pelos botões dela (abas, músicas, fechar, a barra do que toca) e não saem dela; OK aperta. A tela da letra (pausar, próxima, anterior, misturar, repetir) também (dono: "no módulo de música só o mouse funciona"). Com o clipe por cima, as teclas são dele, como antes |

## 3. Critérios de aceite
Testes em `teste/tv-big.test.js`. "Na TV" = navegador com nome de TV, sem toque.

| # | Dado / Quando / Então | Não pode | Teste |
|---|---|---|---|
| CA-1 | Dada a estante na TV de 1920 × 1080, então a letra-base é 26,7 (meio ponto para mais ou para menos), os cartões vão de um lado ao outro (85 % da largura ou mais) em 3 colunas, e a página não rola para o lado. Em 1280 × 720, a letra-base é 17,8 | estante estreita no meio; rolar para o lado | sim |
| CA-2 | Dado um celular, um tablet e um computador, então a letra-base continua 16 na estante e no Labirinto | página maior fora da TV | sim |
| CA-3 | Dada a estante na TV e no computador, quando aperto baixo, então o Jogar escolhido é o de baixo, na mesma coluna; direita, o do lado, na mesma fileira; cima e esquerda voltam. Indo só para baixo chego ao último da coluna e paro | baixo andar para o lado; escolha sumir | sim |
| CA-4 | Dadas 10 novidades: na TV a janela ocupa 60 % da largura ou mais, com 3 colunas, e cabe inteira sem rolar; no computador de 1280, 2 colunas; no celular, 1 | janela estreita e alta na TV | sim |
| CA-5 | Dada a janela de novidades na TV, então um botão dela está escolhido, as setas alcançam todos os botões dela e nenhum de fora; OK no fechar fecha e um Jogar da estante fica escolhido | seta mexer na estante atrás da janela | sim |
| CA-6 | Dado o Labirinto na TV de 1920 × 1080, então a letra-base é 26,7, as escolhas do menu ocupam 40 % da largura ou mais, tudo cabe sem etapas e sem rolar, e entre o ▶ Jogar e a linha da versão há 20 pontos ou mais | versão encostada no botão; menu cortado | sim |
| CA-7 | A estante guarda e carrega a peça `tv-keys.js` antes do `kids.js` | sem teste de arquivo | sim |
| CA-8 | Dada a estante na TV, quando subo com as setas a partir dos jogos, então chego aos filtros e ao botão Bolinho FM; OK no Bolinho FM abre a janela | botão de cima que só o ponteiro alcança | sim |
| CA-9 | Dado o Bolinho FM aberto na TV, então um botão dele está escolhido, as setas alcançam as abas, as músicas e o fechar, sem sair da janela; OK no fechar fecha e a estante volta a ter a escolha | seta mexer na estante atrás | sim |
| CA-10 | Dada a tela da letra aberta na TV, então as setas alcançam pausar, próxima, anterior, misturar, repetir e fechar, sem sair dela; OK aperta; fechada, a escolha volta para o Bolinho FM | só o ponteiro alcançar os botões da música | sim |
| CA-11 | Dado o Bolinho FM na TV: OK numa música toca a música; a busca filtra; o OK que abriu a janela não aperta nada lá dentro; a marca da escolha não muda o nome de nenhum botão | música virar "Fora"; um OK valer por dois | sim |
| CA-12 | Depois de ligar um filtro (com OK na TV, com o mouse no computador), as setas continuam andando só pelos jogos que sobraram e o OK abre o jogo escolhido | setas presas; jogo escondido escolhido; erro da página | sim |
| CA-13 | Na TV de 1920 × 1080 e de 1280 × 720 o botão "Músicas com letra" da rádio fica dentro da tela, fora da barra da rádio; a letra-base acompanha a tela se ela mudar de tamanho; com o clipe aberto a peça solta as teclas | botão fora da tela | sim |

## 4. Desempenho
A RN-1 é uma conta por página e a cada mudança de tamanho. A RN-3 mede os botões da estante uma vez por tecla.

## 5. Fora desta versão
Os outros jogos grandes na TV (cada um, quando carregar a peça); 4 colunas em telas muito largas; o clipe pelas setas; o botão do idioma e os outros botões pequenos da estante pelas setas; o clipe que engasga ao carregar (pendência #175); a TV real (só o dono testa).

## 6. Histórico
| Data | O que mudou |
|---|---|
| 01/Jan/2027 | Ficha escrita a partir das quatro fotos do dono na TV e do "pode" dele |
| 02/Jan/2027 | Pedidos do dono durante o teste na TV: setas até o Bolinho FM e dentro dele, e na tela da letra (RN-8, RN-9, CA-8 a CA-10). Revisão independente, uma rodada: "não pode publicar", 4 achados reproduzidos, todos altos (a marca da escolha mudava o nome do botão e a música não tocava; um OK valia por dois; setas presas depois de um filtro; botão da letra fora da tela), cada um com teste vermelho antes do conserto: CA-11 a CA-13. A marca da escolha passou a ser um atributo (`data-tvk`), não uma classe |
| 02/Jan/2027 | Juntado com os tipos de jogo e o arquivo de versões antigas da estante 260: as setas passam por eles também, na ordem da tela |
