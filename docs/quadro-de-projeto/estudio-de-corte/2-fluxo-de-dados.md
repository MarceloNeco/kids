# Estúdio de Corte da Peluqueria · 2 · Fluxo de dados

[← 1 · Esquema de dados](1-esquema-de-dados.md) · **etapa 2** · 3 · Telas (ainda não escrita)

**Estado:** proposta de 27/Dez/2026, esperando o "pode" do dono. Só fecha depois do esquema (página 1).

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro. Os nomes são os da página 1.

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
o rosto reage (olhos seguem, pisca, susto, sorriso) ──► só desenho; não é guardado
```

**Fato:** é assim que a prova já funciona, menos guardar e desfazer. O corte acontece enquanto o dedo anda, e a ponta
bonita é feita quando o dedo levanta.

Três regras deste caminho:

- **As regras não conhecem a tela.** Cada ferramenta é uma regra que recebe o estado do cabelo e o gesto e devolve o
  estado novo. O desenho só lê o estado. É o que permite testar cada ferramenta sem abrir tela e trocar o desenho sem
  mexer nas regras.
- **Nada do que a tela mostra de passagem é guardado:** pedaço caindo, brilho, cara de susto.
- **Toda ferramenta respeita as medidas do cliente.** A tesoura só corta onde as medidas deixam.

## 2. As estações do salão

```
Chegada ──► Lavar na pia ──► Cortar e arrumar ──► Finalizar ──► Revelação ──► Galeria
(como o cliente   (molha, espuma,    (cadeira: tesoura,     (secador, chapinha,   (cliente sorrindo,
 chegou)           enxágua)           máquina, pente,        creme, pomada)        música curta)
                                      presilha, tônico)
```

- A criança pode pular a pia e ir direto para a cadeira. Nenhuma estação é obrigatória e nenhuma tem relógio.
- **Modo Livre:** a criança escolhe o cliente e faz o que quiser. **Modo Pedido:** o cliente mostra a figura do
  **Estilo** que quer, a ajuda mostra os passos com a mão e as setas, e no fim ele conta o que achou. Não existe nota ruim.
- **Primeira fatia jogável:** só Chegada, Cortar e arrumar e Revelação de frente. A pia, a finalização, as quatro
  vistas da revelação e a galeria entram nas fatias seguintes, cada uma com a sua ficha.

## 3. Cortar em cima e a cara de susto (item 15 do dono)

**Fato:** na prova, a tesoura não corta acima da linha das sobrancelhas, porque ali só existe a pintura de cabelo preso
e cortar deixava emenda.

**Proposta:** no módulo, pode cortar em cima. Por baixo aparece a pintura de cabelo bem curtinho. Quando o corte deixa
o alto da cabeça bem curto, o cliente faz cara de susto por um instante e depois ri. O **Desfazer** e o **Tônico de
Crescer Cabelo** trazem o cabelo de volta. O susto é brincadeira: nunca cara de choro, nunca castigo, nunca perda de ponto.

## 4. O que cada tela busca

| Tela | O que busca | Filtro | Máximo de cada vez |
|---|---|---|---|
| Entrada da Peluqueria | os dois módulos (cortar cabelo e Desafio Rápido) | nenhum | 2 |
| Escolher o cliente | a lista **Cliente**, com o retrato pequeno de cada um | os da fatia que está no ar | 12 |
| Salão (todas as estações) | as **Pinturas** de um cliente, as **Ferramentas** da estação, o **Atendimento em andamento** | o cliente da cadeira; a estação da vez | 8 pinturas, 8 ferramentas, 1 atendimento |
| Colinha do pedido | um **Estilo** | o estilo pedido | 1 |
| Revelação | as pinturas do cliente que já estão na tela | o cliente da cadeira | 8 |
| Galeria | os retratos pequenos dos **Cabelos prontos** | os do aparelho, do mais novo para o mais antigo | 30 |

Nenhuma tela busca a lista inteira de pinturas. A pintura de um cliente só é baixada quando ele senta na cadeira; o
jogo inteiro continua chegando completo ao aparelho, como manda a regra da estante.

## 5. Onde entram as outras frentes

| Frente | O que faz aqui | Situação |
|---|---|---|
| **SonarONE** (som) | é o dono dos sons e da peça que toca. O módulo só chama "toque o som tal" | 16 sons prontos fora do jogo; a peça que toca foi pedida por recado. O módulo nasce e é testado sem som |
| **Pixel** (motor gráfico) | recebe o motor do cabelo se outro jogo também for usar | enquanto só a Peluqueria usa, o cabelo mora no módulo; aviso ao Pixel por recado quando o desenho for aprovado |
| **Purpurina Nova Era** | recebe o personagem pronto, no fim | pela peça de personagens que já existe; última fatia |
| **Estante** | cartão único da Peluqueria, idioma, navegação, guardar o jogo no aparelho | peças que já existem, sem mudança |

O módulo não chama nenhum serviço de fora: nem inteligência artificial, nem voz, nem internet.

## 6. Quando algo dá errado

| O que acontece | O que o jogo faz |
|---|---|
| O aparelho não deixa guardar (cheio, modo privado, navegador antigo) | o jogo funciona igual; só não continua de onde parou nem tem galeria. Nenhum aviso de erro para a criança |
| O que estava guardado veio estragado ou de uma versão antiga | é ignorado e o atendimento começa do zero; nada trava |
| Uma pintura de um cliente não chegou | esse cliente não é oferecido; os outros funcionam |
| Aparelho lento | o jogo desenha menos pedaços caindo de cada vez; o corte em si nunca espera |
| Aparelho sem o formato novo de imagem | usa a cópia no formato antigo, como a Peluqueria de hoje |

## 7. O que muda nos arquivos de hoje

**Fato:** a regra de ouro do dono vale: o jogo dos itens que caem não é reescrito, removido nem alterado.

**Proposta:** só duas mudanças fora da pasta nova, como a página 0 já previa, cada uma com ficha e teste e mostrada ao
dono antes: a tela de entrada da Peluqueria ganha a escolha entre cortar cabelo e Desafio Rápido, e a lista de arquivos
que o aparelho guarda ganha os do módulo. Todo o resto mora em `peluqueria/estudio/`.

A prova (`prova-cabelo/painted.html`) fica guardada como está, a pedido do dono (27/Dez/2026), e tem um cartão no
laboratório do FeatureTesting. O módulo de verdade nasce do desenho dela, em pasta própria, sem mexer nela.

## 8. Perguntas para o dono

Nenhuma além das três da página 1.

## Revisão

Ainda não revisada. O resultado da revisão de quem não escreveu é escrito aqui e na página 1, antes do "pode" do dono.

## Histórico

- 27/Dez/2026: página escrita.
