# Módulo de cortar cabelo da Peluqueria — 3 · Telas da primeira fatia jogável

Estado: **em construção com o "segue" do dono** (28/Dez/2026: "Segue todas as recomendações para melhor jogabilidade e
depois a gente ajusta se for necessário"). A tela publicada é o protótipo: o dono ajusta jogando.

Esta página cobre só a primeira fatia jogável (página 2, seção 9): **chegada, cortar e arrumar, revelação de frente**.
A ficha com os critérios é `docs/specs/estudio-fatia-1.md`.

## 1. Entrada da Peluqueria (tela que já existe, ganha uma escolha)

```
        Peluqueria
   o provador maluco da família

   [ ✂️  Cortar cabelo ]        ← novo, em cima: é o módulo principal
   [ 🎵 Toque para começar a festa! ]   ← o de hoje, sem mudar: leva ao Desafio Rápido
        Aumente o volume 🔊
```

- O que busca: nada. Um toque em "Cortar cabelo" abre a página do módulo (`peluqueria/estudio/index.html`).
- O botão de hoje continua igual, no mesmo lugar da ordem, fazendo a mesma coisa.

## 2. Quem vai cortar o cabelo? (chegada)

```
  🏠 🚪
     ┌─────────┐  ┌─────────┐
     │ menina  │  │ menino  │      um cartão por cliente da lista,
     │ (figura)│  │ (figura)│      com a figura dele como chega
     └─────────┘  └─────────┘
              [ 🎲 ]                 sortear
```

- O que busca: a lista de clientes do jogo (`clients.js`; hoje 2, limite da tela 12). Filtro: nenhum.
- Sem texto para ler: cada cartão é a figura do cliente. O dado sorteia um.
- Pedido do dono (item 22 da página 0): perguntar como é o cliente (cabelo comprido ou curto, liso, cacheado, crespo,
  cor, tom de pele) ou sortear. Com dois clientes, a pergunta é a escolha entre os dois; os filtros por tipo entram
  quando entrarem os personagens da Purpurina Nova Era.

## 3. Salão (cortar e arrumar)

Gaveta aberta (sem ferramenta na mão): o cliente aparece inteiro, mais longe.

```
  🏠 🚪
            (cliente, de longe)

  [ ✂️ ] [ 🧴 ]            [ ↩ ] [ ✓ ]      gaveta: tesoura, tônico · desfazer, pronto
```

Com uma ferramenta na mão: a gaveta some e a câmera chega perto do cabelo.

```
  🏠 🚪
         (cabeça e cabelo, de perto)
              ✂  ← a tesoura aparece no dedo, abrindo e fechando
  ( ✂️⌄ )                         ( ↩ )      guardar a ferramenta · desfazer
```

- O que busca: as pinturas do cliente escolhido (até 8) e a lista de ferramentas (2 nesta fatia).
- Tesoura: corta aos poucos, em camadas (três passadas para tirar tudo de um lugar), como na quarta prova. O que é
  cortado cai. Cortar em cima da cabeça deixa bem curtinho e o cliente faz cara de susto.
- Tônico: faz crescer de volta onde o dedo passa. Desfazer: volta o último gesto (até 10).
- Uma mãozinha mostra onde passar o dedo até o primeiro corte. Enquanto nenhuma ferramenta foi pega, a tesoura da
  gaveta pulsa.
- "Pronto" (✓) leva à revelação.

## 4. Revelação (de frente)

```
  🏠 🚪
        ✨ (cliente de frente, sorrindo) ✨

  [ ✂️ voltar a cortar ]        [ 👤 outro cliente ]
```

- O que busca: nada novo (o cabelo como ficou e o sorriso do cliente).
- "Outro cliente" volta à tela 2, com o cabelo inteiro de novo.

## 5. O que não está nestas telas (vem em fatias seguintes)

Cabelo bagunçado na chegada e o pente (precisam de duas pinturas novas, que esperam o "pode" do dono), água e pia,
máquina, finalização, as outras vistas, galeria, pedido com colinha, penteados (entre eles o de trancinhas do item 20),
sons e a musiquinha do cabelo pronto (SonarONE), guardar o atendimento no aparelho.

## Histórico

- 28/Dez/2026: primeira versão, junto com a ficha da fatia.
- 28/Dez/2026 (acréscimo, sem mudar o texto acima): a tela de escolher comporta 4 clientes e o dado, não 12
  (`docs/specs/estudio-fatia-2.md`, RN-16). Mais clientes entram com a escolha por tipo de cabelo, item 22 da página 0.
- 28/Dez/2026 (acréscimo, sem mudar o texto acima; dono): na entrada do jogo, os dois botões têm o mesmo tamanho, uma
  linha cada, e o de hoje passa a se chamar "🎩 Provar perucas" (era "🎵 Toque para começar a festa!"). Leva ao mesmo
  lugar. Ficha `docs/specs/peluqueria-entrada-e-carregando.md`.
- 28/Dez/2026 (acréscimo, sem mudar o texto acima; dono): **tela da pia.** No salão, com o cliente recém-chegado, a
  gaveta tem um botão de pia. A tela mostra o cliente visto de cima, de cabeça para baixo, com o paninho nos olhos e o
  cabelo dentro da pia; embaixo, chuveirinho, shampoo e voltar para a cadeira. O dedo segura a base do chuveirinho e a
  água bate acima dele; onde a água bate o cabelo se abre e se mexe. O que busca: duas pinturas por cliente, uma vez.
  Ficha `docs/specs/estudio-fatia-7.md`.
- 28/Dez/2026 (acréscimo, sem mudar o texto acima; dono, item 20): **trança com ajuda, no salão.** Com o cabelo
  penteado, a gaveta da cliente que tem a pintura da trança ganha o botão da trança. Com ele na mão, a câmera chega
  perto, a mãozinha mostra o alto do cabelo e a trança aparece por onde o dedo passa; com a maior parte feita, o resto
  se faz sozinho. Com trança no cabelo a gaveta fica só com pente (desfaz), trança, desfazer e pronto (borrifador e
  secador com trança ficam para a fatia seguinte). O que busca: uma pintura por cliente, uma vez. Ficha `docs/specs/estudio-fatia-8.md`.
- 28/Dez/2026, noite (acréscimo, sem mudar o texto acima; dono, item 14, com o vídeo de exemplo dele): **na pia, a
  água escorre.** Quando a água bate no cabelo, fios claros correm dali pelo cabelo até a ponta, no caminho do ralo;
  por onde escorre o cabelo molha, a espuma sai e o cabelo se abre um pouco; na ponta, gotas vão para o ralo. Nenhuma
  tela nova, nenhum botão novo, nada buscado a mais. Ficha `docs/specs/estudio-fatia-9.md`.
