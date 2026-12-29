# Peluqueria, cortar cabelo — fatia 3: sons, máquina de cortar e volta à entrada

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #37 (som e volta à entrada) e #39 (máquina).
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, itens 4, 11 e 19; página 2, tabela "SonarONE").
Pedido do dono (28/Dez/2026): "você já tinha que fazer todas as features, todos os instrumentos de um cabeleireiro".
Esta fatia traz o que não precisa de pintura nova nem de crédito. As pinturas (trança, pia, outras vistas) têm ficha própria.

## 1. O que é

1. **Sons.** O módulo de cortar cabelo passa a ter som: tesoura, máquina, pente, tônico, desfazer, cabelo caindo, cabelo
   arrumado e a musiquinha do cabelo pronto. Quem toca é a peça do SonarONE, copiada igual à do `motor-audio`.
2. **Máquina de cortar.** Uma ferramenta nova na gaveta: por onde passa, corta as três camadas de uma vez.
3. **Volta à entrada.** Na tela de escolher o cliente, um botão leva de volta à entrada da Peluqueria.

## 2. Quem vê o quê

Celular, tablet e computador. Na TV o módulo continua sem aparecer. O jogo dos itens que caem não muda em nada.

## 3. Números

| O quê | Valor |
|---|---|
| Peça de som | `motor-audio-efeitos.js` 1.0.0 (15 KB), cópia idêntica |
| Sons | 16 arquivos e `sons.json`, 0,37 MB no total, cópia idêntica de `motor-audio/sons/peluqueria/` |
| Tesourada | no máximo uma a cada 160 ms |
| Cabelo caindo | no máximo um som a cada 350 ms |
| Tônico | no máximo um som a cada 500 ms |
| Som do pente | para 250 ms depois da última bagunça penteada |
| Máquina | corta as 3 camadas numa passada |
| Botão de som e botão de voltar | 44 pontos de lado, no alto da tela |

## 4. Regras

- **RN-1** Todo som sai pela peça do SonarONE (`MotorAudioEfeitos`). Os arquivos da peça e dos sons são cópias idênticas
  do `motor-audio` e nunca são editados aqui: um teste compara a impressão digital de cada um. O código do módulo não tem
  áudio próprio.
- **RN-2** O som de cada ferramenta está na lista de ferramentas (`clients.js`): `sound` toca quando a ferramenta muda o
  cabelo, `rub` soa enquanto ela está mudando o cabelo e `hum` soa enquanto o dedo está na tela com ela. A tela não
  cita ferramenta nenhuma pelo nome.
- **RN-3** Sons: a tesoura dá uma tesourada a cada passada que corta; o cabelo que cai faz o som de cair; o tônico faz o
  seu som quando o cabelo cresce; o desfazer faz o seu quando traz algo de volta; o pente soa enquanto tira bagunça; a
  máquina zune enquanto o dedo está na tela; o cabelo que fica arrumado tem a comemoração; o botão Pronto toca a
  musiquinha do cabelo pronto.
- **RN-4** Som contínuo para quando o dedo levanta, quando o toque é cancelado, quando a ferramenta volta para a gaveta e
  quando a tela muda. Nenhum fica tocando sozinho.
- **RN-5** Botão de som, no alto à direita, em todas as telas do módulo depois de carregar. Um toque cala tudo na hora;
  outro toque liga. O desenho muda e o nome diz o que o toque faz, nos três idiomas. A escolha fica guardada no aparelho
  (a peça guarda; é a única coisa que o módulo guarda). Num aparelho sem áudio o botão não aparece.
- **RN-6** Sem som o jogo é o mesmo. Se a peça ou um som não chegam, nada trava, nada dá erro e nenhuma tela espera
  por eles: os sons carregam depois das pinturas.
- **RN-7** Máquina de cortar: na gaveta do cabelo arrumado, entre a tesoura e o tônico, com nome nos três idiomas. Por
  onde o dedo passa, as três camadas das mechas são cortadas naquela altura de uma vez e o cabelo cai. No alto da cabeça
  o cliente se assusta, como com a tesoura. O desfazer traz de volta a passada inteira e o tônico faz crescer.
- **RN-8** Botão de voltar, no alto, ao lado da portinha, só na tela de escolher o cliente: leva à entrada da Peluqueria.
  Nome nos três idiomas. A tela de escolher continua sem rolar, do menor celular em pé ao menor deitado.
  O botão não deixa tela para trás: quem veio da entrada volta para ela pelo histórico, e o Voltar do celular, na entrada,
  nunca abre o corte de cabelo de novo, nem depois de várias idas e voltas. Quem abriu o módulo direto pelo endereço chega
  à entrada do mesmo jeito.
- **RN-9** Os dois botões novos não ficam em cima da barra do jogo, dos cartões, do dado, da gaveta nem do cabelo.
- **RN-10** Muda o que a fatia 1 dizia: o módulo agora tem som (era "sem som") e guarda no aparelho só se o som está
  desligado (era "nada guardado").

## 5. Critérios de aceite

- **CA-1** Dado o repositório, quando confiro os arquivos, então a peça e os 17 arquivos da pasta de sons têm a mesma
  impressão digital dos originais, estão na lista que o aparelho guarda, e o código do módulo não tem áudio próprio.
- **CA-2** Dada a lista de ferramentas, então ela é pente, tesoura, máquina e tônico, cada uma com nome nos três
  idiomas, e a tela não cita nenhuma pelo nome.
- **CA-3** Dado um cliente arrumado, quando corto com a tesoura, então sai a tesourada e o som do cabelo caindo.
- **CA-4** Dado um corte, quando passo o tônico, então sai o som do tônico; quando toco em desfazer, sai o som de desfazer.
- **CA-5** Dado um cliente bagunçado, quando penteio, então o som do pente soa enquanto a bagunça sai e para depois que
  o dedo levanta; quando o cabelo fica arrumado, sai a comemoração e o som do pente não continua.
- **CA-6** Dado o salão, quando toco em Pronto, então sai a musiquinha do cabelo pronto.
- **CA-7** Dado o módulo aberto, então o botão de som está à vista na escolha, no salão e na revelação, com nome nos três
  idiomas; quando toco nele, o nome e o desenho mudam e nenhum som sai mais; quando abro o módulo de novo, continua
  calado; quando toco de novo, o som volta.
- **CA-8** Dado que os sons não chegam, quando jogo (pentear, cortar, desfazer, Pronto), então tudo funciona e a página
  não dá erro.
- **CA-9** Dado um cliente arrumado, então a máquina está na gaveta entre a tesoura e o tônico; quando passo a máquina
  uma vez, some naquele lugar tanto cabelo quanto três passadas da tesoura, o cabelo cai e o som da máquina soa só
  enquanto o dedo está na tela; um desfazer traz tudo de volta.
- **CA-10** Dada a máquina no alto da cabeça, então o cliente se assusta.
- **CA-11** Dada a tela de escolher, então o botão de voltar está à vista com nome nos três idiomas; quando toco, abre a
  entrada da Peluqueria. No salão e na revelação ele não aparece.
- **CA-12** Dados os tamanhos 320 × 568, 390 × 844, 568 × 320 e 844 × 390, então os dois botões novos estão inteiros na
  tela e não encostam na barra do jogo, nos cartões, no dado nem na gaveta; a tela de escolher não rola.
- **CA-13** Dado um som contínuo ligado, quando guardo a ferramenta ou a tela muda com o dedo ainda na tela, então o som para.
- **CA-14** Dado que vim da estante para a entrada e dela para o corte de cabelo, quando toco no botão de voltar à entrada
  e aperto o Voltar do celular, então o corte de cabelo não abre de novo e chego à estante com o mesmo número de toques de
  quem voltou pelo Voltar do celular; com duas idas e voltas, só um toque a mais.
- **CA-15** Dado a máquina zunindo ou o pente soando com o dedo na tela, quando o toque é cancelado, então o som para.
- **CA-16** Dado uma passada longa da máquina, e depois uma do tônico sobre o cabelo cortado, então o som do cabelo caindo
  toca no máximo uma vez a cada 350 ms e o do tônico uma vez a cada 500 ms.

## 6. Desempenho desde o desenho

- Os sons são pedidos depois que as pinturas chegaram; a tela de escolher não espera por eles.
- 0,37 MB a mais no que o aparelho guarda do jogo. Abertos na memória: medido no teste (limite 8 MB).
- Tocar um som não faz trabalho por movimento do dedo: é uma conta de tempo e um pedido à peça.
- A máquina usa o mesmo caminho da tesoura; o orçamento por movimento continua 8 ms na média.

## 7. Fora desta versão

Música de fundo (chegou na fatia 15, `estudio-fatia-15.md`), voz, vibração. Borrifador, secador, chapinha, creme, navalha e tesoura de desbaste (os sons deles já
vêm na pasta; as ferramentas têm ficha própria). Pentes da máquina com alturas. Sons na brincadeira dos itens que caem.
Ninguém ouviu os sons ainda: foram feitos por programa; o dono ouve e diz o que troca.

## 8. Definição de pronto (o que se aplica)

Manual e AssistONE: não aplicável hoje (o jogo não tem). Novidades da versão: sim. ArchONE: sim, `arquitetura.json`
ganha a peça de som. Segurança e LGPD: nada de pessoa é guardado; só "som desligado". Qualidade verificável: testes abaixo.

## 9. Testes

`peluqueria/teste/estudio-sons.test.js` (CA-3 a CA-16), `estudio-arquivos.test.js` (CA-1, CA-2).

## Histórico

- 28/Dez/2026: ficha escrita depois do pedido do dono por todas as ferramentas, rápido. Primeira parte do pacote.
- 28/Dez/2026 (segunda): revisão independente da fatia, uma rodada, veredito "pode publicar". Três achados, todos
  reproduzidos, cada um com teste antes do conserto: o botão de voltar à entrada deixava o corte de cabelo no histórico
  (RN-8 completada, CA-14); o toque cancelado não tinha teste (CA-15); os limites de 350 ms e 500 ms não tinham teste (CA-16).
