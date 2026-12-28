# Peluqueria — módulo de cortar cabelo, segunda fatia: chega bagunçado e o pente arruma

Estado: construída com o "segue" do dono (27/Dez/2026) e o "Pode sim, vai em frente" das duas pinturas (28/Dez/2026).
Item: PENDENCIAS #145; do jogo, #36. Quadro: `docs/quadro-de-projeto/estudio-de-corte/`, página 0, itens 3, 21 e 22.
Vem depois de `docs/specs/estudio-fatia-1.md`, que continua valendo no que esta ficha não muda.

## 1. O que é

O cliente senta na cadeira com o cabelo todo bagunçado. A criança pega o pente e passa: onde o pente passa, o cabelo
fica arrumado. Quando está quase tudo penteado, o resto se ajeita sozinho, o cliente sorri, e aí aparecem a tesoura e
o tônico, como na primeira fatia. É um passo de cada vez: primeiro pentear, depois cortar.

## 2. Quem vê o quê

Site aberto, sem cadastro. Todo mundo vê igual. Nada é guardado nem enviado.

## 3. Números

| O quê | Hoje | Limite |
|---|---|---|
| Clientes com cabelo bagunçado | 2 de 2 | todos os da lista |
| Ferramentas | 3 (pente, tesoura, tônico) | 8 na gaveta |
| Pinturas por cliente | até 9 | 9 |
| Quanto precisa pentear para ficar pronto | 80 % do cabelo bagunçado | — |
| Largura do pente | 140 pontos da pintura (a tesoura tem 60) | — |
| Peso novo no aparelho | cerca de 0,27 MB | — |

## 4. Regras

- **RN-1** Só muda `peluqueria/estudio/`; fora dele, a lista de arquivos e a versão (`sw.js`, `app.js`,
  `versoes.json`) e a novidade do cartão da estante (`catalogo.js`). Nada do Desafio Rápido muda.
- **RN-2** O cliente pode ter uma pintura de cabelo bagunçado (`messy`, em `clients.js`). Quando ele senta, o cabelo
  está inteiro e bagunçado: a pintura bagunçada aparece por cima do cabelo arrumado. Cliente sem essa pintura senta
  arrumado, como na primeira fatia.
- **RN-3** Com o cabelo bagunçado, a gaveta mostra só o pente, e ele pulsa até ser pego. Tesoura, tônico, desfazer e
  pronto não aparecem.
- **RN-4** O pente arruma onde passa: a bagunça some numa roda em volta do dedo, com a beirada macia, e aparece o
  cabelo arrumado. Nada cai e nada é cortado. Sem o pente na mão, o dedo não muda nada.
- **RN-5** Quando 80 % da bagunça foi penteada, o resto some sozinho, o cliente sorri por um instante, o pente volta
  para a gaveta e a gaveta passa a mostrar tesoura, tônico, desfazer e pronto. O pente sai da gaveta.
- **RN-6** Com o pente na mão a câmera mostra o cabelo bagunçado inteiro, o pente aparece no dedo e balança enquanto
  se move, e a mãozinha mostra onde passar até o primeiro toque. A mãozinha da tesoura continua como na primeira fatia.
- **RN-7** Na tela de escolher, o cartão mostra o cliente como ele chega: bagunçado.
- **RN-8** Escolher o cliente de novo traz a bagunça de volta. "Voltar a cortar", na revelação, não traz.
- **RN-9** Pentear não entra no desfazer: desfazer continua valendo só para os cortes.
- **RN-10** A pintura bagunçada é só cabelo: não cobre olhos, nariz nem boca, fica presa à cabeça e nenhum fio é
  cortado pela beirada da pintura. Vale para a cópia WebP e para a cópia PNG.
- **RN-11** O pente tem nome em português, inglês e espanhol. Sem texto para ler, sem som, nada guardado.
- **RN-12** Listas como dados: o pente é uma entrada de `clients.js` que diz quando aparece (`when: 'messy'`) e o que a
  câmera mostra com ele na mão (`view`); cada cliente diz a sua pintura bagunçada (`messy`) e onde a mãozinha mostra o
  pente (`comb`). O motor e a tela não têm nome de cliente.

## 5. Critérios de aceite

- **CA-1** Dado a tela de escolher, então a figura de cada cliente com pintura bagunçada mostra essa pintura por cima.
- **CA-2** Dado um cliente que acabou de sentar, então a pintura bagunçada está à vista por cima do cabelo e o cabelo
  arrumado está inteiro por baixo; a gaveta mostra só o pente, com nome nos três idiomas, pulsando; tesoura, tônico,
  desfazer e pronto não estão à vista.
- **CA-3** Dado o cabelo bagunçado e nenhuma ferramenta na mão, quando passo o dedo no cabelo, então nada muda.
- **CA-4** Dado o cabelo bagunçado, quando pego o pente, então a gaveta some, "guardar" aparece, o cliente fica maior
  e a bagunça inteira cabe na tela, da ponta de cima à de baixo e de um lado ao outro.
- **CA-5** Dado o pente na mão, quando passo o dedo uma vez num lugar, então a bagunça some ali e continua onde o pente
  não passou; o cabelo arrumado não muda; nada cai.
- **CA-6** Dado o pente na mão, então a mãozinha está à vista em cima do cabelo; depois do primeiro toque ela some. A
  figura do pente está no dedo enquanto ele está na tela e some quando ele sai.
- **CA-7** Dado o pente na mão, quando penteio quase tudo (80 %), então o resto da bagunça some, o cliente sorri e
  depois volta ao normal, a gaveta volta sozinha e mostra tesoura, tônico, desfazer e pronto, sem o pente; a tesoura
  pulsa. Daí em diante a tesoura corta como na primeira fatia.
- **CA-8** Dado que penteei só um pedaço e guardei o pente, então a gaveta ainda mostra só o pente e o pedaço
  penteado continua penteado.
- **CA-9** Dado o cabelo penteado e cortado, quando toco em desfazer, então o corte volta e a bagunça não volta.
- **CA-10** Dado a revelação, quando toco em "voltar a cortar", então o cabelo continua arrumado. Quando escolho o
  mesmo cliente de novo, então ele senta bagunçado outra vez.
- **CA-11** Dado o menino (cabelo crespo), então vale o mesmo: senta bagunçado, o pente arruma, depois corta.
- **CA-12** Dado as telas em 320×568, 390×844 e 844×390 com o cabelo bagunçado, então o pente da gaveta e o "guardar"
  estão inteiros na tela e livres da barra 🏠 🚪.
- **CA-13** Dado cada pintura bagunçada, na cópia WebP e na PNG, então: não tem tinta em cima dos olhos, do nariz e da
  boca do cliente; tem tinta em cima da cabeça dele; e não encosta na beirada da pintura.
- **CA-14** Dado os arquivos, então as pinturas novas estão na lista do `sw.js` (WebP e PNG), o pente tem os três
  idiomas, e `hair.js` e `studio.js` continuam sem nome de cliente.
- **CA-15** Dado um gesto longo de pente, então o trabalho de cada movimento fica, na média, abaixo de 8 ms na máquina
  de teste, e a página não pede nada de fora nem tem erro no console.
- **CA-16** Dado um aparelho sem WebP, então a pintura bagunçada abre pela cópia PNG e o pente funciona.
- **CA-17** Os critérios da primeira fatia continuam valendo com o cabelo já arrumado: os testes dela sentam o cliente e
  arrumam o cabelo de uma vez pelo gancho de teste (`tidy`), que usa o mesmo caminho do fim do pente, sem o sorriso.

## 6. Desempenho desde o desenho

- A bagunça é uma pintura só por cliente, vista por uma máscara de 260 × 350 casas (um número por casa). O pente muda
  só as casas em volta do dedo e repinta só essa faixa.
- Orçamento: trabalho por movimento abaixo de 8 ms na média (CA-15). Não medido em celular de verdade.
- As duas pinturas novas carregam junto com as outras do cliente (cerca de 0,22 MB em WebP).

## 7. Fora desta versão

Cortar o cabelo ainda bagunçado; nós e embaraços que prendem o pente; pente em cabelo já arrumado; água, pia,
máquina, finalização; penteados e tranças; som; galeria; outros clientes; TV.

## 8. Definição de pronto (o que se aplica)

Manual: LEIA-ME do jogo. AssistONE, termos, e-mails, RootifyONE: não aplicável hoje, o módulo não tem conta nem dado.
ArchONE: sem mudança de arquitetura. Novidades: `versoes.json`. Segurança e LGPD: nenhum dado. Qualidade: testes
abaixo. Registro: `AGENTS.md`, `PENDENCIAS.md`, `frentes`.

## 9. Testes

`peluqueria/teste/estudio-pente.test.js` (CA-1 a CA-12, CA-15, CA-16), `estudio-rosto.test.js` (CA-13),
`estudio-arquivos.test.js` (CA-14), `estudio-pagina.test.js` (CA-17).

## 10. De onde vêm as pinturas

`long-messy` e `coily-messy`: geradas a partir dos próprios clientes com o cabelo arrumado e recortadas para o palco
por `messy.py`, em `frentes/passagens/materiais/estudio-bagunca/` (960 créditos, com o "pode" do dono). São desenhos.

## Histórico

- 28/Dez/2026: ficha escrita, antes do código.
