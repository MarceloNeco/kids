# Cuidar do Bebê · pesquisa 4: o visual e como produzi-lo

Escrito em 28/Dez/2026. Nenhuma imagem foi gerada e nenhum crédito foi gasto.

Como ler: **FATO** = está num arquivo da casa (caminho ao lado) ou numa página da internet (link ao lado). **MEDI** = medido ou
consultado hoje, aqui. **PROPOSTA** = ideia minha, que você aprova ou não. As páginas da internet foram lidas só pelo resumo da
busca, porque os sites não abrem deste ambiente. Preço e licença têm de ser conferidos na página antes de comprar ou assinar.

## 1. A resposta em poucas linhas

- **Caminho recomendado: bebê pintado, cortado em camadas e dobrado por malha.** É o que já está no ar na Purpurina Nova Era e no
  GLUB GLUB. O ponto de partida do estilo é o do Juca e da Lili: arredondado, macio, com cara de filme de animação.
- **A economia vem de três ideias:** (1) 3 posturas para 6 idades; (2) o mesmo ângulo de cabeça em todas as idades, para cabelo,
  touca e expressão servirem de novo; (3) macacão que troca de cor e estampa por código.
- **Prova antes de tudo:** 4 imagens paradas e, se você gostar, um bebê só se mexendo. Teto proposto: **25 créditos do Higgsfield**
  (perto de 1 dólar).
- **Primeira versão:** cerca de 45 pinturas, 68 contando as refeitas. Teto proposto: **150 créditos do Higgsfield**.
- **Aviso sobre a ElevenLabs:** os créditos do mês não dão para a prova inteira com a qualidade usada na Peluqueria (MEDI). Os do
  Higgsfield dão com folga (MEDI).

## 2. O que a casa já ensinou

Abri as pinturas e olhei. O que cada jogo prova:

| Jogo | Como é feito | O que você disse | Lição para o bebê |
|---|---|---|---|
| **GLUB GLUB**, Juca e Lili (`glub-glub/img/`, `glub-glub/molejo.js`) | Imagem inteira por pose, dobrada por malha | "movem pouco e os movimentos NÃO são suaves" (antes da malha) | **A melhor referência de rosto da casa**: bochecha, bocejo e cochilo cheios de graça. Troca de pose sem malha parece pulo |
| **Purpurina Nova Era** (`purpurina-nova/painted-rig.js`, `painted-stage.js`, `painted-look.js`) | Pintura cortada em peças sobre um esqueleto | "Pode tirar tudo do antigo" | Uma roupa pintada uma vez serve em 4 idades. Pele, cabelo e tecido mudam por máscara, sem pintura nova |
| **Peluqueria**, módulo de corte (`peluqueria/estudio/`) | Pinturas em camadas | Sobre o cabelo pintado: "ficou ótimo". O cabelo feito por código foi abandonado: "não deixa os cabelos feios" | Bebê, cabelo e roupa são **pintura**. O código move, pinta de outra cor e faz água e espuma |
| **Meu Pequeno Amiguinho 3D** (`meu-amiguinho-3d/LEIA-ME.md`) | 3D nosso "fotografado" em imagens; no aparelho não há 3D | "Pode seguir com o 3D" | Ótimo para pelúcia. Nunca fizemos um rosto humano assim |
| **Mão na Massa** (`cozinha/`) | 3D ao vivo | Notas 1,5 e 3 para versões antigas (`cozinha/PENDENCIAS.md`, 30 e 31) | 3D ao vivo de gente pede muita melhoria até agradar |
| **Descida 3D** (`frentes/passagens/descida-3d.md`) | 3D ao vivo | "muito, muito inferior"; "que continue parecendo um desenho, não um filme" | Seu gosto: **desenho bem acabado**, nem chapado nem realista |

Outras lições já pagas (FATO):

- "Os meninos estão muito femininos" (Purpurina): cílio comprido e batom fazem isso. No bebê, cílio curtinho para todos.
- Nada pode piscar ao trocar roupa ou cor. Você filmou esse defeito no Amiguinho 3D (`docs/specs/amiguinho-3d.md`, RN-9).
- Um teste de **vídeo** com personagem criança foi bloqueado pelo filtro do gerador e gastou cerca de 580 créditos sem entregar
  nada (`AGENTS.md`, GLUB GLUB 0.1.10). **Para o bebê, só imagem parada; o movimento é nosso.**
- O GLUB GLUB não carregava num dos seus tablets Fire e ganhou um "modo leve" (`glub-glub/arte.js`, começo do arquivo).
- O quarto da Purpurina (`purpurina-nova/fundos/quarto.webp`) já tem a luz e a delicadeza que servem de ponto de partida.

## 3. O que faz um bebê desenhado encantar, e o que dá medo

**FATO**

- Rosto redondo, testa alta, olhos grandes, nariz e boca pequenos: bebês com esses traços reforçados foram achados mais fofos e
  deram mais vontade de cuidar ([Glocker, 2009](https://repository.upenn.edu/cog_neuro_pubs/11)). É o miolo deste jogo.
- Ao nascer, a cabeça é cerca de 1/4 do comprimento do corpo
  ([Lumen Learning](https://courses.lumenlearning.com/wm-lifespandevelopment/chapter/physical-development/)).
- No bebê, o crânio é bem maior que o maxilar, em desenho realista ou não ([Pencil Kings](https://www.pencilkings.com/?p=1650)).
- O estranho aparece quando o rosto é **quase real e tem um traço fora do normal**, como olho exagerado em pele realista
  ([Seyama e Nagayama, citado aqui](https://pmc.ncbi.nlm.nih.gov/articles/PMC5024669)).
- Exemplo famoso: o bebê Billy, do curta *Tin Toy* (Pixar, 1988), quase realista e duro, desagradou às plateias de teste
  ([NBC News](https://www.nbcnews.com/id/wbna46933495), [Animation Obsessive](https://animationobsessive.substack.com/p/pixars-believable-people?open=false)).
- Para *Os Incríveis 2*, a Pixar refez o bebê Zezé para ficar mais macio e fofinho, olhando bebês de verdade
  ([CGW](https://cgw.com/Press-Center/Web-Exclusives/2018/Incredibles-2-Jack-Jack-Attack.aspx)).
- Bebê pisca pouco: perto de 2 vezes por minuto nos primeiros 4 meses e 5 por minuto perto de 1 ano
  ([estudo de piscadas](https://pmc.ncbi.nlm.nih.gov/articles/PMC1571478)). Adulto: 10 a 15.
- Nos primeiros 2 meses, braços dobrados e mãos fechadas ([KidsHealth](https://kidshealth.org/CHOC/en/parents/movenewborn.html)). Seguir com os olhos vem por
  volta de 2 a 3 meses ([HealthLink BC](https://www.healthlinkbc.ca/healthwise/sensory-and-motor-growth-newborns)).

**PROPOSTA: as regras do rosto**

| Fazer | Não fazer |
|---|---|
| Olho **um pouco** abaixo do meio da cabeça, grande, íris larga, 2 brilhos | Olho gigante em pele com poro, veia ou brilho molhado |
| Bochecha é o ponto mais largo do rosto | Queixo marcado, maçã do rosto, pescoço à mostra |
| Nariz de botão, boca pequena, sobrancelha clarinha | Lábio pintado, cílio longo, dente cedo demais |
| Mão gordinha, covinhas, dobra no pulso | Dedo fino e comprido, unha comprida |
| Movimento lento, redondo, com um atraso entre cabeça e corpo | Parado demais, ou mexendo tudo junto, igual robô |
| Pele lisa com corado suave | Brilho de plástico ou de boneco de vinil |

## 4. Os caminhos comparados

"Fogo antigo" aqui é o Fire 7 de 2019: 1 GB de memória e tela de 1024 × 600; o de 2022 tem 2 GB
([Amazon](https://developer.amazon.com/docs/device-specs/ft-device-specifications-fire-models.html)). **Nenhum jogo nosso foi medido nele com o
aparelho na mão**, só com computador freado.

| | **A. Pintura em camadas com malha** | **B. 3D feito antes e guardado em imagens** | **C. 3D ao vivo** | **D. Uma pintura inteira por pose** |
|---|---|---|---|---|
| Exemplo da casa | Purpurina Nova Era | Meu Pequeno Amiguinho 3D | Mão na Massa | Poses do Juca e da Lili |
| Beleza do rosto | Alta, já provada | Boa em pelúcia; em gente, nunca provada | A mais difícil de acertar | A mais alta |
| Vida (respirar, olhar, chupar o dedo) | Alta; boca e mão trocam de peça | Média: cada movimento vira muitas imagens | A mais alta | Baixa sem malha |
| Trabalho | Médio | Alto no começo, baixo depois | Alto sempre | Baixo no código, enorme em pinturas |
| Peso | Purpurina: 2,9 MB (MEDI) | Amiguinho: 3,4 MB na pasta (MEDI) | Motor 0,77 MB, já guardado, mais os modelos | Cresce sem parar |
| Risco no Fire antigo | Baixo a médio | O mais baixo | O mais alto | Médio (memória) |
| Custo de pintura | Médio | Quase zero (estúdio nosso) | Quase zero, ou modelo pronto | Altíssimo |
| Vestir | Uma pintura por roupa e **postura**; cor e estampa de graça | Cada roupa modelada uma vez | Cada roupa modelada uma vez | Roupa × pose × idade: não fecha |
| Mudar a idade | Uma base por idade; a roupa se ajusta | Mudar números do modelo | Mudar números do modelo | Tudo de novo |
| Pele e cabelo | Por máscara, 6 peles já prontas | Por código, já pronto | Por código | Máscara em cada pose |
| Menino ou menina | O corpo e o rosto são os mesmos; só nome, roupa e enfeite | Igual | Igual | Igual |
| Maior risco | O bebê "mudar de cara" entre idades | Rosto sem graça | Ficar "inferior" aos seus olhos | Contas que explodem |

### Recomendação única: caminho A

1. É o único com beleza de rosto **e** movimento já aprovados por você.
2. Quase tudo que ele precisa já existe: malha, esqueleto, máscaras de cor, acessórios presos à cabeça.
3. Cabe no aparelho fraco: só o que o bebê está vestindo fica na memória.
4. O caminho D entra só como tempero, nos **grandes momentos** (batizado, primeiro passo, primeira palavra), que são cartões
   de álbum e não precisam trocar de roupa.

**Saída de emergência:** se na prova o bebê mudar de cara de uma idade para outra, o plano muda para o B: um modelo 3D pronto a
partir da pintura aprovada (29,5 créditos do Higgsfield) com esqueleto (mais 5), segundo a consulta de hoje (MEDI, só o preço),
arrumado no Blender, que é grátis e já foi usado na Descida 3D. Isso nunca foi testado aqui.

### E as ferramentas prontas de animação?

| Ferramenta | Preço e licença (resumo da busca) | Serve? |
|---|---|---|
| **Spine** | Compra única: Essential US$ 69, sem malha; Professional US$ 379, com malha. Dá direito de usar o tocador no jogo; empresa acima de US$ 500 mil por ano precisa de outra licença ([loja](https://esotericsoftware.com/spine-purchase)) | Muito boa, mas é gasto e exige alguém animando à mão |
| **Rive** | Tocador livre (MIT). No plano grátis, a exportação leva a tela de abertura deles; pago desde US$ 9 por mês ([preços](https://rive.app/docs/account-admin/pricing), [aviso](https://rive.app/blog/new-pricing)) | Mais indicada para desenho chapado, que não é o seu gosto |
| **Live2D** | Quem vende menos de 10 milhões de ienes por ano fica isento da taxa, com regras e contrato ([licença](https://www.live2d.com/en/sdk/license/)) | Feita para isto (pintura que vira viva), mas traz código fechado de terceiro |
| **Malha da casa** | Nossa, sem custo | **Recomendada** |

## 5. Guia de estilo em uma página (PROPOSTA)

**Em uma frase:** livro de história macio, com volume de filme de animação e luz de fim de tarde. Não é foto, não é vetor chapado.

**Proporções por idade** (altura do corpo contada em cabeças; bebê de verdade nasce com 4, o desenho exagera um pouco). A menina
pequena da Purpurina tem cerca de 4 cabeças, então todos os bebês ficam abaixo dela.

| Fase | Cabeças | Postura | Marca que faz reconhecer a idade |
|---|---|---|---|
| 1. Recém-nascido | 3 | Deitado, encolhido | Mãos fechadas, olho meio fechado, penugem |
| 2. Perto de 3 meses | 2,9 | Deitado, aberto | Mãos abertas, primeiro sorriso, bochecha maior |
| 3. Perto de 6 meses | 2,9 | Sentado com apoio | Dobras no braço, pega o brinquedo, papinha |
| 4. Perto de 9 meses | 3 | Sentado sozinho, engatinha | Dois dentinhos embaixo, cabelo crescendo |
| 5. Perto de 1 ano | 3,2 | Em pé, segurando | Pernas mais longas, primeiras sílabas |
| 6. Perto de 1 ano e meio | 3,5 | Em pé, anda | Barriguinha, passo aberto, cabelo com forma |

Base real (FATO, CDC): aos [4 meses](https://www.cdc.gov/act-early/milestones/4-months.html) firma a cabeça; aos [9](https://www.cdc.gov/act-early/milestones/9-months.html)
senta sem apoio; com [1 ano](https://health.ri.gov/publications/brochures/Milestone-Moments.pdf) fica em pé segurando e chama "mamã" ou "papá"; com
[1 ano e meio](https://www.cdc.gov/act-early/milestones/18-months.html) anda sem se segurar. Não há idade certa igual para todos.

**Para ser sempre o mesmo bebê, cinco coisas nunca mudam:** formato e cor do olho, distância entre os olhos, nariz, orelha
levemente aberta e um sinal próprio (proposta: um redemoinho no alto da testa, que cresce com o cabelo).

**Cores**

| Uso | Código |
|---|---|
| Parede e fundo claro | creme `#FFF6EA` |
| Calor, tapete | pêssego `#FFD9C2` |
| Delicado | rosa-chá `#F6B8B0` · menta `#BFE3D0` · céu `#BFDDF0` · lavanda `#CFC4EA` |
| Alegria, prêmio | manteiga `#FFE39A` |
| Berço e móveis | madeira clara `#C98F5A` |
| Texto (nunca preto) | chocolate `#4A3428` |
| Botão principal, letra branca | coral `#C8503A` |
| Botão secundário, letra branca | verde-água `#2E7D6B` |
| Noite | azul `#1F2A52` e `#34406F`; abajur `#FFCF87` |
| Peles | as 6 da Purpurina: `#F5CDB4` `#EAB892` `#DC9570` `#B87A52` `#8D5638` `#5F3825` |

Contraste das letras nessas combinações: de 4,5 a 13 (MEDI), dentro do mínimo usual de 4,5.

**Luz:** uma só, quente, de cima à esquerda, em todas as pinturas. Sombra marrom-rosada, nunca cinza. **De noite é a mesma pintura
do quarto** com véu azul e a luz do abajur por código, como o GLUB GLUB já faz com dia, tarde e noite.

**Contorno:** sem linha preta. Só uma beirada mais escura da própria cor, para o bebê se soltar do fundo.

**Fundo:** mais claro, menos contrastado e menos detalhado que o bebê. O meio e o chão ficam livres.

**Berço correto:** a pediatria recomenda berço só com lençol preso, sem travesseiro, manta solta, protetor ou bichinho
([HealthyChildren](https://www.healthychildren.org/English/ages-stages/baby/sleep/pages/a-parents-guide-to-safe-sleep.aspx)). Então ele é pintado **vazio** e o
bebê dorme de barriga para cima, com saquinho de dormir. Bichinhos ficam na prateleira.

**Fralda e banho:** o bebê está sempre de macacão ou body. A troca mostra a fralda dobrada, a mão, o lencinho e um paninho por cima;
no banho, espuma até o peito.

**Botões:** redondos, com objeto pintado e sem depender de texto. Para criança pequena, a referência é pelo menos 2 × 2 cm
([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/)). Poucos por vez, embaixo, e nunca sobre o rosto do bebê. Vontades do bebê aparecem como
um balão pequeno ao lado, com um desenho (mamadeira, lua, fralda).

**O que dá vida (tudo por código, sobre as mesmas pinturas)**

| Movimento | Como | Quando |
|---|---|---|
| Respirar | Malha no peito e na barriga | Sempre; mais fundo dormindo |
| Piscar | Peça de olhos fechados, descendo | 5 a 8 vezes por minuto, mais lento no recém-nascido (mais que o real, para não parecer parado) |
| Seguir o dedo | Íris e depois a cabeça, com atraso | Fraco na fase 1, bem visível da 2 em diante |
| Bocejar, chorar, rir | Boca e olhos trocados, com a malha esticando o rosto | Sono, fome, brincadeira |
| Chupar o dedo | Mão que sobe e boca que mexe | Sono ou calma |
| Mexer pés e mãos | Peças soltas com balanço | Solto na fase 1, com intenção depois |
| Reação ao toque | Bochecha afunda, risada | Em até um décimo de segundo |

Com "reduzir movimento" ligado, ficam só piscar e uma respiração leve.

## 6. O que produzir

### Quanto custa cada pintura (custo real, FATO)

| Onde | Peça | Créditos |
|---|---|---|
| ElevenLabs | Pintura detalhada de personagem a partir de uma referência, qualidade alta, fundo transparente | **480** (`materiais/estudio-bagunca`, `estudio-pia`, `estudio-tranca`) |
| ElevenLabs | Expressão a partir da cabeça, ou olhos fechados | **315** (`materiais/estudio-fatia-1`, `docs/specs/peluqueria-visual-novo.md`) |
| ElevenLabs | Personagem novo sem referência | **119 a 237** |
| ElevenLabs | Fundo | **63 a 95** |
| ElevenLabs | Objeto solto | **73 a 169** |
| ElevenLabs | Peluqueria inteira: 81 imagens, nenhuma refeita | 15.137, perto de US$ 3 (média 187) |
| Higgsfield | Uma imagem, histórico | **0,75** (`passagens/pixel-brazino-2026-12-24.md`) |
| Higgsfield | Uma imagem, preço consultado hoje, sem gerar (MEDI) | **0,75 a 2** conforme o gerador e o tamanho |
| Higgsfield, computador alugado | GLUB GLUB: cerca de 35 imagens 3D, gerador de licença aberta | 130 no total |

Os dois créditos **não valem o mesmo**: 1 do Higgsfield sai por US$ 0,03 a 0,04 (estimativa em `pixel-brazino-2026-12-24.md`); mil da
ElevenLabs, perto de US$ 0,20 (conta da Peluqueria). O preço de hoje do Higgsfield foi pedido sem imagem de referência; confirmar com
referência antes de gerar.

### Primeira versão: 3 idades (recém-nascido, 9 meses, 1 ano e meio)

| Peças | Pinturas |
|---|---|
| Bebê base, uma por idade | 3 |
| A mesma base com braços e pernas afastados, para o recorte | 3 |
| Expressões (2 folhas por idade: olhos; boca) | 6 |
| Poses especiais (no colo, com a mamadeira, dormindo sentado ou deitado) | 4 |
| Cabelos (penugem, topete, cachinhos, maria-chiquinha) | 4 |
| Roupas de formato diferente (pijama-saquinho, jardineira, vestidinho ou bermuda, batizado) × 3 posturas | 12 |
| Cenários (quarto, banho, cozinha, sala, batizado) | 5 |
| Folhas de objetos (higiene, banho, comida, brinquedo, sono, festa) | 6 |
| Capa e ícone | 2 |
| **Total** | **45** |
| Com folga de metade para refazer | **68** |

De graça, por código: 6 peles, cores de cabelo e de roupa, estampas, noite, água, espuma, bolhas, sujeirinha de papinha, brilho.
A folga existe porque na Purpurina 12 cabeças tiveram de ser refeitas (`docs/specs/purpurina-personagem-pintada.md`, seção 12).

### Completa: 6 idades

| Peças a mais | Pinturas |
|---|---|
| 3 idades novas (base, recorte, 2 folhas de expressão, 1 pose cada) | 15 |
| Segunda postura (bruços, engatinhando, em pé segurando, andando de lado) | 6 |
| Mais 4 cabelos | 4 |
| Mais 6 roupas × 3 posturas | 18 |
| Mais cenários (jardim, praia, aniversário, casa da avó, consulta, passeio, chuva, Natal) | 8 |
| Mais folhas de objetos | 8 |
| Grandes momentos do álbum | 8 |
| **Total somado à primeira** | **112** |
| Com folga de metade | **168** |

### Conta (ESTIMATIVA)

| | Higgsfield, a 2 por imagem (o mais caro consultado) | ElevenLabs, com os custos acima |
|---|---|---|
| Prova | teto 25 | perto de 1.000, sem folga |
| Primeira versão | 68 × 2 = 136; **teto 150** (US$ 5 a 6) | 16 mil; 24 mil com folga (perto de US$ 5) |
| Completa, tudo somado | 168 × 2 = 336; **teto 370** (US$ 12 a 16) | 41 mil; 61 mil com folga (perto de US$ 12) |

Conta da ElevenLabs: personagem, cabelo e roupa a 480; base nova a 240; cenário a 95; folha de objetos a 190 (suposição, o custo
de uma folha nunca foi anotado); capa a 240. A cota mensal de lá é dividida com o Contador de Histórias.

**Peso esperado (ESTIMATIVA pelos arquivos de hoje):** primeira versão perto de 2,5 MB, limite de 3 MB; completa, limite de 6 MB.
**Memória:** no máximo 8 peças de bebê de até 1024 × 1024 ao mesmo tempo, 34 MB, mais o cenário. No Fire antigo, peças pela metade do
tamanho gastam um quarto disso.

## 7. Os 4 pedidos de imagem, prontos

Nada foi enviado. A ordem importa: o segundo usa como referência a imagem **aprovada** do primeiro. A de recém-nascido deve ser
gerada em 2 opções.

**1. Bebê base, recém-nascido**

```text
Original storybook character for a gentle children's game: one newborn baby, fully dressed in a plain cream long-sleeved cotton
footed onesie with small wooden buttons. Seen straight from above, lying on the back, body centred and symmetrical, head at the top,
face turned to the viewer. Newborn posture: knees softly bent, arms bent beside the chest and slightly away from the body, tiny
closed fists. Calm, awake, tiny content closed-mouth smile.
Design: whole body about three heads long. Large round cranium, high forehead, very full cheeks that are the widest part of the
face, soft small chin, no visible neck. Eyes slightly below the middle of the head, large but believable, dark brown wide irises, two
soft highlights, very short light lashes. Button nose, small mouth, faint short eyebrows, slightly open small ears. Fine peach-fuzz
hair with one small swirl at the hairline. Chubby hands with dimples.
Style: high-end hand-painted digital illustration with soft sculpted volume, like a frame of an original animated film; matte smooth
skin with gentle rosy blush; clean simple shapes; no black outline, only a slightly darker edge of each local colour. One warm soft
light from the upper left, warm brown-pink shading. Pastel palette: cream, peach, tea rose, mint.
Technical: only the baby, complete, nothing cropped, wide empty margin, transparent background, no cast shadow, portrait 3:4.
Avoid: photorealism, skin pores, wet or plastic shine, doll look, oversized eyes, long lashes, make-up, adult features, teeth, bare
body, blanket, pillow, toys, hands of other people, text, logo, watermark, resemblance to any existing character, film, toy or brand.
```

**2. O mesmo bebê com 9 meses, sentado** (anexar a imagem 1 aprovada)

```text
Use the attached image as the identity reference. Draw the SAME baby, now about nine months old, clearly the same child: same eye
shape, eye colour and distance between the eyes, same button nose, same slightly open ears, same hair swirl at the hairline, same
skin tone, same painting style, same light from the upper left.
What changed with age: whole body about three heads tall when standing, stronger back, longer arms and legs, soft rolls at the
wrists and thighs under the clothes, slightly longer soft hair, eyes a little more open and curious.
Pose: sitting on the floor without support, facing the viewer, back straight, legs open in front with bent knees, both soles partly
visible, arms slightly away from the body, open relaxed hands resting near the knees. Head upright, front view, same angle as the
reference. Happy open smile showing only two tiny lower teeth.
Clothes: fully dressed in the same plain cream long-sleeved cotton footed onesie with small wooden buttons, fitted for this age.
Technical: only the baby, complete, nothing cropped, no overlap between arms and belly, wide empty margin, transparent background,
no cast shadow, portrait 3:4.
Avoid: a different child, photorealism, skin pores, wet or plastic shine, oversized eyes, long lashes, make-up, full set of teeth,
bare body, furniture, toys, text, logo, watermark, resemblance to any existing character, film, toy or brand.
```

**3. Quarto de dia**

```text
Original storybook background for a gentle children's game: a cosy baby bedroom in the morning, no people and no animals.
Portrait 9:16, straight front view at a low child-like height, simple perspective, the floor line at about two thirds of the height.
Centre and lower half kept open and calm, because the character and buttons go there: only a round cream and peach rug on a light
wood floor. Left: a window with thin curtains and soft morning sun. Right, at the back: a light wood crib that is completely empty,
only a fitted white sheet, no pillow, no blanket, no bumper, no toys inside, nothing hanging over it. On a high shelf: a fabric
bunny, two books and a small plant. A small lamp on a low chest of drawers, switched off. A few framed simple shapes on the wall.
Style: high-end hand-painted digital illustration, soft sculpted volume, rounded furniture, no black outlines, low contrast, less
detail than a character would have. One warm light from the upper left. Palette: cream walls #FFF6EA, peach #FFD9C2, mint #BFE3D0,
light wood #C98F5A, touches of butter yellow #FFE39A.
Avoid: photorealism, clutter, strong shadows, dark corners, text, letters, numbers, logo, watermark, any known character or brand.
```

**4. Folha de objetos**

```text
Original asset sheet for a gentle children's game: exactly six separate objects in a clean grid of three columns and two rows, with
wide empty space between them, nothing touching, nothing cropped, all at the same visual size and from the same slightly raised
front view.
1: a rounded baby bottle with milk and a mint cap. 2: a neatly folded clean white diaper with a small mint star. 3: a small soft
hairbrush with a wooden handle. 4: a cream bowl with orange fruit puree and a rounded spoon resting inside it. 5: a yellow bath sponge
with a few foam bubbles on it. 6: a simple wooden rattle with peach and mint rings.
Style: high-end hand-painted digital illustration, soft sculpted volume, matte surfaces with one gentle highlight, no black outline,
only a slightly darker edge of each local colour. One warm light from the upper left. Same pastel palette: cream, peach, tea rose,
mint, butter yellow, light wood.
Technical: transparent background, no cast shadows, no labels, square 1:1.
Avoid: photorealism, faces on objects, extra objects, text, letters, numbers, logo, watermark, resemblance to any existing product,
toy or brand.
```

## 8. A prova de visual

**Passo 1: quatro imagens paradas.** Recém-nascido (2 opções), 9 meses, quarto e objetos: 5 imagens, com folga para refazer 3. Na
qualidade mais cara consultada, 16 créditos do Higgsfield. Você recebe **uma imagem do celular montada**: bebê no quarto, com os
botões no lugar. Perguntas de sim ou não:

1. Este bebê dá vontade de cuidar?
2. Os dois são o mesmo bebê?
3. O estilo é este, ou mais próximo de desenho, ou de filme?

**Passo 2: só se você disser sim, um bebê vivo.** Página de teste fora da estante, com o bebê escolhido: respira, pisca, segue o
dedo, boceja e sorri; troca de pele e de cor de macacão; dia e noite. Precisa de mais 2 a 4 imagens (olhos e bocas): até 8 créditos.
O resto é código. **Vale abrir no seu tablet Fire**: é a primeira medida de verdade.

**Teto das duas partes: 25 créditos do Higgsfield, perto de 1 dólar.** O saldo de hoje cobre com folga.
Pela ElevenLabs, só caberia uma versão menor antes de 25/Jan.

**Regras para não desperdiçar:** uma imagem por vez; o preço é mostrado antes; se o filtro do gerador recusar duas vezes, parar e
contar para você; se depois de duas tentativas o bebê não for o mesmo, parar e discutir a saída de emergência (seção 4).

**Passa na prova se:** você responder sim às perguntas 1 e 2, nenhuma emenda aparecer com o bebê ampliado e o tablet não engasgar.

**Resultado do passo 1 (28/Dez/2026):** nove imagens, 6,75 créditos dos 25. Dois estilos, cada um com recém-nascido e 7 meses, mais
quarto, tapete visto de cima e objetos. O mesmo bebê se manteve entre as idades na primeira tentativa, usando a imagem anterior de
referência; o fundo transparente veio pronto; o contorno fino escuro continua aparecendo. O recém-nascido fica deitado, então a
tela dele é vista de cima. Imagens e códigos: repositório `frentes`, `passagens/materiais/cuidar-do-bebe/`. Falta a resposta do dono.

## 9. O que dá para reaproveitar da casa

| Peça | Para quê |
|---|---|
| `glub-glub/molejo.js` | Dobrar a pintura: respiração, cabeça, bochecha. Pequena (6 KB) e a mais fácil de levar |
| `glub-glub/arte.js` (`moverDe`, `CORPO`, `PERIODOS`, `LEVE`) | Olhar que se move, troca de pose macia, dia e noite, modo leve do Fire |
| `purpurina-nova/painted-stage.js` e `painted-look.js` | Máscaras de pele, cabelo e tecido, 6 peles, acessório preso, foto, tela menor se ficar lento |
| `purpurina-nova/painted-rig.js` | A ideia de ajustar uma pintura a várias idades. O esqueleto é de gente em pé: **não serve pronto** para bebê deitado ou sentado |
| `peluqueria/estudio/` (`hair.js`, `wash.js`, `studio.js`) | Molhado, espuma, chuveirinho, gaveta de ferramentas, câmera que chega perto, mãozinha que ensina |
| `meu-amiguinho-3d/tint.js` e `art3d.js` (`A.swap`) | Trocar cor e roupa sem piscar |
| `frentes/passagens/materiais/purpurina-pintada/scripts/` e `estudio-fatia-1/smiles.py` | Recortar, alinhar pelo rosto, fazer máscara e encaixar expressão |
| `purpurina-nova/fundos/quarto.webp`, `glub-glub/img/lili-boceja.webp`, `juca-dorme.webp` | Referências de estilo nossas |

Se a malha passar a servir a três jogos, o certo é pedir ao motor-pixel que vire peça comum, pela regra da casa.

## 10. Riscos

| Risco | O que fazer |
|---|---|
| O bebê mudar de cara entre as idades | Sempre partir da imagem aprovada, com as cinco marcas fixas; saída de emergência pronta |
| Fire antigo lento ou sem memória | Medir na prova; peças pela metade, modo leve, uma tela só de desenho |
| Filtro do gerador recusar bebê | Sempre vestido, sem fralda à mostra, nada de vídeo; parar em 2 recusas |
| **Regra da ElevenLabs:** proíbe produto para menores de 18 sem aprovação escrita, e pode valer para imagem (`passagens/kids.md`, 24/Dez) | Você já conhece e disse que fala com eles depois. Mais um motivo para usar o Higgsfield |
| Regra do Higgsfield para jogo infantil e imagem de criança: **não consegui ler** | Ler os [termos](https://higgsfield.ai/terms-of-use-agreement) antes da prova |
| Outra garantia de licença | O gerador aberto Qwen-Image-Edit-2511 ([Apache 2.0](https://huggingface.co/Qwen/Qwen-Image-Edit-2511)) edita mantendo o personagem; a família já fez o GLUB GLUB em computador alugado. A versão 2.1, mais nova, **não** seria livre para venda |
| Ficar parecido com personagem famoso | Olhar cada pintura com essa pergunta antes de usar |
| Purpurina separa roupa de menino e de menina | Aqui a pergunta é sua: o armário do bebê mostra tudo para os dois, ou separa? Recomendo mostrar tudo |

## 11. O que preciso de você

1. **Caminho A, bebê pintado em camadas?** Recomendo sim.
2. **Prova com teto de 25 créditos do Higgsfield, passo 1 primeiro?** Recomendo sim.
3. **Roupas do bebê: tudo para menino e menina?** Recomendo sim.

## 12. O que não foi feito

Nenhuma página da internet foi aberta por inteiro. Nenhum jogo da casa foi executado: olhei as imagens e li as fichas; o 3D ao vivo
foi julgado pelo que você escreveu. Nada foi medido em celular ou tablet. As proporções em cabeças, os limites de peso e a quantidade de
pinturas são propostas, não medidas.
