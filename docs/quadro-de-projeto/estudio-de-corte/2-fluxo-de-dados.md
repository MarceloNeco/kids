# Estúdio de Corte da Peluqueria · 2 · Fluxo de dados

[← 1 · Esquema de dados](1-esquema-de-dados.md) · **etapa 2** · 3 · Telas (ainda não escrita)

**Estado:** aprovada pelo dono em 27/Dez/2026, junto com a página 1 ("Segue todas as recomendações para melhor
jogabilidade e depois a gente ajusta se for necessário."). Página congelada nessa data: muda só por acréscimo datado no
Histórico.

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro. **Aposta** é o que ainda precisa ser
provado. Os nomes são os da página 1.

---

## 1. O caminho de um gesto

```
dedo na tela
   │  (a ferramenta que está na mão vem da lista Ferramenta)
   ▼
regra da ferramenta ──► muda o estado do cabelo ──► a tela redesenha só a faixa que mudou
   │                          │
   │                          ├──► pedaço cortado cai e some (só desenho; não é guardado)
   │                          ├──► entra na fila do Desfazer (só o pedaço que mudou)
   │                          └──► ao soltar o dedo: guarda o Atendimento em andamento no aparelho
   ▼
o rosto reage (pisca, fecha os olhos, susto, sorriso) ──► só desenho; não é guardado
```

**Fato:** a prova já faz o começo deste caminho: o corte acontece enquanto o dedo anda, o pedaço cai, e a ponta bonita
é feita quando o dedo levanta. Ela pinta direto na tela.

**Aposta:** redesenhar o cabelo a partir do estado guardado, que é o que o Desfazer, o Tônico e o "continuar depois"
pedem. A terceira prova (página 1, seção 5) mostra se funciona.

Três regras deste caminho:

- **As regras não conhecem a tela.** Cada ferramenta é uma regra que recebe o estado do cabelo e o gesto e devolve o
  estado novo. O desenho só lê o estado. É o que permite testar cada ferramenta sem abrir tela e trocar o desenho sem
  mexer nas regras.
- **Nada do que a tela mostra de passagem é guardado:** pedaço caindo, brilho, cara de susto.
- **Toda ferramenta respeita as medidas do cliente.** A tesoura só corta onde as medidas deixam.

Os olhos que seguem a ferramenta e a cabeça que inclina, pedidos na página 0, não têm pintura hoje. Entram na etapa 3
(telas), que diz se saem das pinturas que existem ou se pedem pintura nova.

## 2. As estações do salão

```
Chegada ──► Lavar na pia ──► Cortar e arrumar ──► Finalizar ──► Revelação ──► Galeria
(como o cliente   (molha, espuma,    (cadeira: tesoura,     (secador, chapinha,   (cliente sorrindo,
 chegou)           enxágua)           máquina, pente,        creme, pomada,        música curta)
                                      presilha, tônico)      prender, tinta)
```

- A criança pode pular a pia e ir direto para a cadeira. Nenhuma estação é obrigatória e nenhuma tem relógio.
- **Modo Livre:** a criança escolhe o cliente e faz o que quiser. **Modo Pedido:** o cliente mostra a figura do
  **Estilo** que quer, a ajuda mostra os passos com a mão e as setas, e no fim ele conta o que achou. Não existe nota ruim.
- **Primeira fatia jogável:** só Chegada, Cortar e arrumar (tesoura, pente, tônico e desfazer) e Revelação de frente.
  A água, a pia, a máquina, a finalização, as outras vistas e a galeria entram nas fatias seguintes, cada uma com a
  sua ficha.

## 3. Cortar de outros ângulos, sem girar (item 13 do dono)

**Proposta:** a criança toca num botão de vista e o cliente aparece de costas, de um lado ou do outro, como outra
pintura. Não há giro. Cada vista tem as suas pinturas e a sua grade de cabelo.

O que liga uma vista à outra é a linha "comprimento por região" do estado do cabelo. Cortar a nuca de costas muda o
comprimento da nuca; ao voltar para a frente, o jogo aplica esse comprimento na pintura da frente. O que foi cortado de
frente aparece de costas do mesmo jeito.

**Aposta:** que o corte passado de uma vista para a outra fique bonito e pareça o mesmo corte. Isso é provado numa
prova própria quando a fatia das vistas chegar, antes de pedir as pinturas de todos os clientes. A Revelação de vários
lados (item 7 do dono) usa as mesmas pinturas.

## 4. Cortar em cima e a cara de susto (item 15 do dono)

**Fato:** na prova, a tesoura não corta acima da linha das sobrancelhas. Ali só existe a pintura de cabelo preso, e é
esse cabelo de cima que segura todo o resto.

**Proposta:** no módulo, pode cortar em cima. Por baixo aparece a pintura de cabelo bem curtinho. Quando o corte deixa
o alto da cabeça bem curto, o cliente faz cara de susto por um instante e depois ri. O **Desfazer** e o **Tônico de
Crescer Cabelo** trazem o cabelo de volta. O susto é brincadeira: nunca cara de choro, nunca castigo, nunca perda de ponto.

**Aposta:** a âncora separada e o comprimento por região, provados na terceira prova.

## 5. O que cada tela busca

| Tela | O que busca | Filtro | Máximo de cada vez |
|---|---|---|---|
| Entrada da Peluqueria | os dois módulos (cortar cabelo e Desafio Rápido) | nenhum | 2 |
| Escolher o cliente | a lista **Cliente**, com o retrato pequeno de cada um | os da fatia que está no ar | 12 |
| Salão (todas as estações) | as **Pinturas** de um cliente, as **Ferramentas** da estação, o **Atendimento em andamento** | o cliente da cadeira, a vista e a estação da vez | 8 pinturas, 8 ferramentas, 1 atendimento |
| Colinha do pedido | um **Estilo** | o estilo pedido | 1 |
| Revelação | as pinturas do cliente, uma vista de cada vez | o cliente da cadeira | 8 |
| Galeria | os retratos pequenos dos **Cabelos prontos** | os do aparelho, do mais novo para o mais antigo | 30 |

**Fato:** a regra da estante manda o jogo chegar inteiro ao aparelho, e a peça que cuida disso baixa todos os arquivos
da lista do jogo; se um falha, a versão nova não entra e a anterior continua valendo. Hoje a Peluqueria são 134
arquivos e 9,4 milhões de bytes.

**Proposta:** as pinturas do módulo entram nessa mesma lista. "Só as do cliente da cadeira" quer dizer abertas na
memória, não baixadas. Na primeira fatia isso soma meio milhão de bytes. Na versão final, 12 clientes com todas as
vistas podem somar perto de 18 milhões de bytes, baixados de novo a cada versão. Quando o número de clientes crescer,
as pinturas passam para uma gaveta que não é apagada a cada versão, do jeito que a Purpurina Nova Era já faz com as
músicas. Essa mudança tem ficha própria e é medida antes.

## 6. Onde entram as outras frentes

| Frente | O que faz aqui | Situação |
|---|---|---|
| **SonarONE** (som) | é o dono dos sons e da peça que toca. O módulo só chama "toque o som tal" | 16 sons prontos fora do jogo; a peça que toca foi pedida por recado. O módulo nasce e é testado sem som |
| **Pixel** (motor gráfico) | recebe o motor do cabelo se outro jogo também for usar | enquanto só a Peluqueria usa, o cabelo mora no módulo; aviso ao Pixel por recado quando o desenho for aprovado |
| **Purpurina Nova Era** | recebe o retrato do personagem pronto, no fim | pela peça de personagens que já existe; última fatia |
| **Estante** | cartão único da Peluqueria, idioma, navegação, guardar o jogo no aparelho | peças que já existem, sem mudança |

O módulo não chama nenhum serviço de fora: nem inteligência artificial, nem voz, nem internet.

## 7. Quando algo dá errado

| O que acontece | O que o jogo faz |
|---|---|
| O aparelho não deixa guardar (cheio, modo privado, navegador antigo) | o jogo funciona igual; só não continua de onde parou nem tem galeria. Nenhum aviso de erro para a criança |
| O que estava guardado veio estragado ou de uma versão antiga | é ignorado e o atendimento começa do zero; nada trava |
| Uma pintura não chegou | a versão nova não entra; a anterior continua valendo e a tela de carregar avisa, como já é hoje em todos os jogos |
| Aparelho lento | o jogo desenha menos pedaços caindo de cada vez; o corte em si nunca espera |
| Aparelho sem o formato novo de imagem | usa a cópia no formato antigo, como a Peluqueria de hoje |

## 8. O que muda nos arquivos de hoje

**Fato:** a regra de ouro do dono vale: o jogo dos itens que caem não é reescrito, removido nem alterado.

**Proposta:** todo o módulo mora em `peluqueria/estudio/`. Fora dessa pasta, só o que a entrada e a publicação pedem,
cada mudança com ficha e teste e mostrada ao dono antes:

- a tela de entrada da Peluqueria (`index.html`, `app.js`, `estilo.css`) ganha a escolha entre cortar cabelo e Desafio
  Rápido;
- a lista de arquivos e a versão (`sw.js`, `versoes.json`), como toda versão nova do jogo;
- o cartão da Peluqueria na estante (`catalogo.js`), só o texto de novidade;
- na última fatia, a página passa a carregar a peça de personagens da estante.

Nenhuma regra, desenho, som ou partida do Desafio Rápido muda, e os testes de hoje continuam passando sem alteração.

A prova (`prova-cabelo/painted.html`) fica guardada como está, a pedido do dono (27/Dez/2026), e tem um cartão no
laboratório do FeatureTesting. A terceira prova é uma página nova ao lado dela. O módulo de verdade nasce do desenho
delas, em pasta própria.

## 9. Perguntas para o dono

Nenhuma além das quatro da página 1.

## Revisão

O resultado da revisão de quem não escreveu está na seção "Revisão" da página 1, com o que mudou em cada página.

## Histórico

- 27/Dez/2026: página escrita.
- 27/Dez/2026: corrigida depois da revisão independente: vistas (seção 3), o que é baixado e o que é só aberto na
  memória (seção 5), o que muda nos arquivos de hoje (seção 8), o que é fato e o que é aposta.
- 27/Dez/2026, depois: aprovada pelo dono. Acréscimo (item 17 da página 0): o cliente que senta na cadeira é um boneco
  da Purpurina Nova Era; a tela de chegada busca rosto e tom de pele de lá.
