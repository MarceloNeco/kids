# Peluqueria, cortar cabelo — fatia 4: borrifador de água e secador

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #43.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, itens 5 e 11; página 2, "molhado e seco").
Pedido do dono (28/Dez/2026): "dar uma borrifada com água para facilitar o penteado"; "todos os instrumentos de um
cabeleireiro". Esta fatia não precisa de pintura nova nem de crédito. A tinta tem ficha própria, depois de uma prova a olho.

## 1. O que é

1. **Borrifador.** Uma ferramenta nova: por onde passa no cabelo, o cabelo vai ficando molhado, mais escuro e brilhante.
   Cabelo molhado é mais fácil de pentear: o pente arruma uma faixa mais larga.
2. **Secador.** Outra ferramenta nova: com o dedo no cabelo, o cabelo molhado seca em pouco tempo, mesmo com o dedo parado.
3. **Gaveta maior.** Com mais ferramentas, a gaveta passa a ter duas fileiras no celular em pé.

## 2. Quem vê o quê

Celular, tablet e computador. Na TV o módulo continua sem aparecer. O jogo dos itens que caem não muda em nada.

## 3. Números

| O quê | Valor |
|---|---|
| Molhar | cada movimento do dedo sobre o cabelo molha 4 %; o cabelo fica todo molhado com 25 movimentos (duas ou três passadas) |
| Secar | de todo molhado a seco em 1,5 s de dedo no cabelo |
| Cabelo molhado na tela | até 45 % mais escuro e 30 % mais cor, só no cabelo |
| Pente no cabelo molhado | a partir de meio molhado, a faixa do pente é 1,5 vez mais larga (105 pontos em vez de 70) |
| Som do borrifador | no máximo um a cada 250 ms |
| Botões da gaveta | 60 pontos de lado, como hoje; no mínimo 44 |

## 4. Regras

- **RN-1** O borrifador e o secador estão na lista de ferramentas (`clients.js`), com nome nos três idiomas e o som de
  cada um. Uma ferramenta pode dizer `when: 'both'`: está na gaveta com o cabelo bagunçado e com o cabelo arrumado. A
  tela e o motor não citam nenhum cliente; a tela não cita nenhuma ferramenta.
- **RN-2** Borrifador: cada movimento do dedo sobre o cabelo deixa o cabelo um pouco mais molhado, até ficar todo
  molhado. Fora do cabelo não molha nada. O cabelo molhado aparece mais escuro e brilhante; o rosto, o corpo e o fundo
  não mudam. O que cai do cabelo molhado cai molhado. A pintura do cabelo tem, aqui e ali, tinta da cor da pele (a testa
  dela embaixo da linha do cabelo, uma orelha entre as mechas): essa tinta não escurece com a água. Cor sozinha não
  separa essa tinta do cabelo (as mechas claras dela são tão claras quanto a pele): o que separa é o lugar. A linha do
  cliente na lista traz o contorno da pele do rosto e das orelhas (`face`), e só dentro dele a tinta parecida com o corpo
  conta como pele. Todo o resto do cabelo escurece por igual, e o cabelo escuro continua com o desenho dos fios.
- **RN-3** Secador: com o dedo sobre o cabelo, o cabelo molhado vai secando sozinho, mesmo com o dedo parado, e para de
  secar quando o dedo levanta ou sai do cabelo. Seco, o cabelo volta a ser exatamente como era. Em cabelo seco o
  secador não muda nada.
- **RN-4** Cabelo molhado é mais fácil de pentear: do meio molhado para cima, a mesma passada do pente tira uma faixa
  mais larga de bagunça. A regra do fio inteiro (fatia 2, RN-18) continua valendo.
- **RN-5** Molhar e secar não entram no desfazer e não mudam o corte: tesoura, máquina, tônico e desfazer fazem no
  cabelo molhado o mesmo que no seco. Cliente escolhido de novo chega seco. O cabelo pronto é mostrado como ficou,
  molhado ou seco.
- **RN-6** Sons: o borrifador faz o seu som quando molha; o secador zune enquanto o dedo está na tela. Nada soa
  sozinho (fatia 3, RN-4).
- **RN-7** A ferramenta aparece desenhada no dedo, como as outras.
- **RN-8** Gaveta: todas as ferramentas da vez, o desfazer e o Pronto ficam inteiros na tela, sem rolar, do menor
  celular em pé (320 por 568) ao menor deitado (568 por 320); em pé a gaveta pode ter duas fileiras. Nenhum botão fica
  em cima de outro nem em cima do rosto do cliente.
- **RN-9** Desempenho: o trabalho de um movimento do dedo com o borrifador ou o secador fica dentro do limite de hoje
  (8 ms num processador 6 vezes mais lento).

## 5. Critérios de aceite

- **CA-1** Dado o módulo, quando leio as listas, então borrifador e secador estão nelas com nome nos três idiomas, na
  gaveta do cabelo bagunçado (pente, borrifador, secador) e na do arrumado (tesoura, máquina, tônico, borrifador,
  secador), e o som de cada um é um som da pasta, do tipo certo.
- **CA-2** Dado um cliente seco, quando passo o borrifador no cabelo, então o cabelo fica mais molhado a cada movimento,
  fica todo molhado em até três passadas, aparece mais escuro na tela, e a pele e o fundo ficam iguais: da pele à
  vista no rosto, na testa e junto das orelhas, menos de 0,8 % fica nitidamente mais escura (a beirada macia do cabelo).
- **CA-3** Dado o borrifador, quando passo fora do cabelo, então nada molha e nada soa.
- **CA-4** Dado o cabelo molhado, quando encosto o secador no cabelo e fico parado, então em até 2,5 s o cabelo está
  seco e a tela é igual, ponto a ponto, à de antes de molhar; quando levanto o dedo no meio, para de secar.
- **CA-5** Dado o cabelo seco, quando uso o secador, então nada muda e nada fica trabalhando.
- **CA-6** Dado um cliente bagunçado, quando faço a mesma passada do pente com o cabelo molhado e com o cabelo seco,
  então a molhada tira pelo menos 1,3 vez a bagunça da seca, e não sobra pedaço solto.
- **CA-7** Dado o cabelo molhado, quando corto, desfaço e uso o tônico, então o cabelo muda como mudaria seco; o
  desfazer não seca nem molha; cliente escolhido de novo chega seco.
- **CA-8** Dado o borrifador, quando molha, então faz o seu som, no máximo um a cada 250 ms; dado o secador, então zune
  só com o dedo na tela e para quando o dedo levanta, quando a ferramenta é guardada e quando a tela muda.
- **CA-9** Dado o borrifador ou o secador na mão, então o desenho dele aparece no dedo.
- **CA-10** Dado o menor celular em pé e o menor deitado, nos três idiomas, então todos os botões da gaveta estão
  inteiros na tela, com 44 pontos ou mais, sem ficar um em cima do outro nem em cima do rosto.
- **CA-11** Dado um processador 6 vezes mais lento, então o trabalho de um movimento com o borrifador ou com o secador
  fica abaixo de 8 ms, e o primeiro movimento do borrifador num cliente seco também, medido sozinho.
- **CA-12** Dado um cliente todo molhado, arrumado ou bagunçado, então no alto da cabeça menos de 1 % dos pontos de
  cabelo ficam como eram secos.
- **CA-13** Dado o menino todo molhado, então o cabelo dele fica mais escuro e continua com o desenho dos fios: a
  variação de claro e escuro entre os pontos é pelo menos 40 % da do cabelo seco.
- **CA-14** Dado o cabelo molhado e o secador secando, quando o dedo vai do cabelo para o rosto sem levantar, então o
  cabelo para de secar; quando o dedo volta ao cabelo, seca de novo.
- **CA-15** Dado o cabelo molhado, então todas as camadas de cabelo escurecem, a do cabelo que cai e a do cabelo
  bagunçado também, e o corpo e a camada da pele não; o cabelo cortado cai na camada do cabelo que cai.

## 6. Como é feito

- `clients.js`: duas entradas novas na lista de ferramentas (`spray`, `dryer`) e o valor `when: 'both'`.
- `hair.js`: cada cliente guarda um número, de 0 a 1, de quanto o cabelo está molhado. O borrifador soma, o secador
  tira com o tempo. O motor avisa a tela quando o número muda. O pente lê o número para saber a largura da faixa.
- `studio.js` e `studio.css`: a tela põe o número numa variável do desenho do cliente, e só as camadas de cabelo
  escurecem com ela. A gaveta quebra em duas fileiras quando não cabe numa.
- Pele: enquanto o cabelo está molhado, uma camada por cima do cabelo mostra de novo, como é, a tinta da cor da pele que
  a pintura do cabelo tem. O motor acha essa tinta uma vez, quando monta o cliente: dentro do contorno `face` da linha do
  cliente, a tinta do cabelo que é clara e perto da cor que o corpo tem no mesmo ponto, com beirada suave. Cliente sem
  `face` não tem essa camada. Ela é pintada junto com o cabelo, acompanha o corte, e a tela só a mostra com o cabelo
  molhado.
- `index.html`: o desenho das duas ferramentas.

## 7. Desempenho desde o desenho

Nada novo é guardado nem buscado. Molhar e secar mudam um número e uma variável de estilo, e nada mais é pintado no
movimento do dedo: a camada da pele é feita quando o cliente é montado e fica pronta, escondida enquanto o cabelo está
seco.
O escurecimento é um filtro do navegador nas camadas de cabelo, feito pela placa de vídeo.

## 8. Fora desta versão

Tinta e mechas (ficha própria, depois de uma prova a olho: cabelo preto não pega cor só com filtro). Chapinha e
"a água devolve o cacho". Lavar na pia. Molhar só uma parte do cabelo. Gotinhas e vento desenhados.
Cabeça raspada: o cabelo curtinho que sobra faz parte do desenho do corpo e não molha nem seca; nela o borrifador não
molha e não soa, e o secador só zune. O cabelo que o tônico faz crescer volta como estava, molhado ou seco.

## 9. Testes

`peluqueria/teste/estudio-agua.test.js` (CA-1 a CA-15), e as listas de `estudio-arquivos`, `estudio-pente` e
`estudio-sons` que conferem a gaveta ganham as duas ferramentas.

## 10. Histórico

- 28/Dez/2026: ficha escrita. Pedido do dono de 28/Dez/2026 ("todos os instrumentos de um cabeleireiro").
- 28/Dez/2026 (segunda): achado a olho na primeira foto: a água escurecia também a testa e as orelhas da menina, porque a
  pintura do cabelo dela traz tinta da cor da pele. Teste primeiro (a medida da pele à vista, no CA-2: 1,98 % com o
  defeito, 0,25 % sem), depois a camada da pele. O efeito de molhado ficou mais forte (de 25 % para 40 % mais escuro),
  porque com 25 % quase não se via. O teste antigo que dizia que só o pente tem hora de aparecer (fatia 2, CA-14) passa
  a aceitar `both` no borrifador e no secador.
- 28/Dez/2026 (terceira, depois da revisão independente): seis achados, todos reproduzidos. (1) A menina molhada ficava
  com placas secas no alto da cabeça: a procura da tinta de pele era só pela cor, e as mechas claras dela passavam. Agora
  é pelo lugar (contorno `face`), CA-12. (2) O primeiro toque do borrifador fazia essa procura dentro do movimento do
  dedo (155 ms num processador 6 vezes mais lento): passou para a montagem do cliente, e o CA-11 mede o primeiro
  movimento sozinho. (3) Três promessas sem teste ganharam teste: CA-12 (bagunçado), CA-14, CA-15. (4) Cabeça raspada:
  escrito na seção 8. (5) O cabelo do menino molhado virava uma mancha preta: saiu o passo de contraste do efeito
  (de 40 % mais escuro com 20 % de contraste para 45 % mais escuro sem contraste), CA-13. (6) Comentário velho no estilo
  da gaveta, acertado.
