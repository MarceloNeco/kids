# Pesquisa: como desenhar cabelo bonito que a criança mexe (27/Dez/2026)

Pedido do dono: "faz um bench aí de como que vai ser o desenho", "não deixa os cabelos feios". Feita por um ajudante só com resumos de busca: nenhuma página abriu inteira e nenhum jogo foi visto. O texto original está em inglês, abaixo. Resumo em português:

- O melhor relato técnico é o do salão do Talking Hank (Outfit7): cerca de 30 mechas largas, cada uma uma tira com **textura pintada** sobre uma curva; a tesoura encurta a curva e a ponta mantém o desenho.
- Cabelo bonito em 2D: primeiro a massa grande, depois mechas largas sobrepostas e afiladas, uma faixa de brilho; sem contorno escuro em cada mecha.
- Crespo não se desenha fio a fio: é um volume com borda macia e textura de cachinhos; cortar é esculpir o volume.
- Criança que não lê: figura do corte pedido, mão ou seta mostrando o gesto, repetir ao tocar, nada de texto.
- O que a nossa prova mostrou (ver a ficha `docs/specs/estudio-prova-do-cabelo.md`): mechas desenhadas por código, mesmo afiladas e com brilho, ficam longe das pinturas da Purpurina Nova Era; o crespo fio a fio ficou feio em duas tentativas.

---

# Bench: good-looking interactive hair

Method: web-search summaries only; no page was opened and no game screenshot seen. Direct fetch failed for katreilly.design, joanganzcooneycenter.org and design.tutsplus.com.

## 1. Existing games
- Toca: found no developer talk or art breakdown on hair tech or look.
- Original Toca Hair Salon: like rooted doll hair, small tufts in symmetrical rows; combing takes getting used to. https://www.148apps.com/toca-hair-salon/toca-hair-salon-review/
- Hair Salon 4 lists curling, straightening, texturizing, trimming, shaving and regrowing. https://apps.apple.com/us/app/toca-boca-hair-salon-4/id1485387513
- Best technical source, Outfit7 (Talking Hank): each strand is a 2D line-renderer strip on a Catmull-Rom spline with 6-8 spring knots, some pinned to the head; about 30 strands. Scissors intersect the swipe with the strand, drop the dangling knots and move the last knot to the cut; texture UVs are shifted so the tip keeps its shape; a growth potion adds knots back. https://outfit7.com/blog/tech/the-tech-behind-my-talking-hanks-hair-salon
- Pazu: many cut/colour tools; nothing found on rendering. https://apps.apple.com/US/app/id917683741
- TutoTOONS, CrazyLabs, barber games: nothing on hair look. Clumps, outlines, cut edges and coily behaviour in these games remain unverified.

## 2. Techniques
- Big silhouette first, then medium clumps, strands last. https://cgcookie.com/articles/how-to-model-hair-in-blender
- Group into 3-5 directional masses (bangs, sides, back). https://grasp.study/courses/0189e466-417e-4b44-bdcd-170c32c99764/modules/28b32df7-d2bb-4cb4-8e4a-aa312613015e/lessons/3f427551-7cb3-41d8-9395-2e69fa3d7df9
- Layer strand shapes over a solid base, varying width and length. https://design.tutsplus.com/articles/the-art-of-vectoring-hair--vector-5497
- Overlap clumps; hard separate curves look rigid. https://studio.blender.org/training/stylized-character-workflow/5d3a1c874980f083715e40f4
- Highlights form bands across the strand direction. https://budgetpixel.com/blog/how-to-render-realistic-hair-fur-and-strands-layering-volume-and-specular-highlights
- Anime rendering: toon shading, strand outlines, zigzag highlight. https://typeset.io/pdf/a-stylized-cartoon-hair-renderer-3pcum8guf3.pdf
- Coily/afro: large pillowy shapes, soft organic contour, texture variation, not a plastic sphere. https://design.tutsplus.com/tutorials/how-to-paint-natural-afro-textured-hair-in-adobe-photoshop--cms-31700 and https://design.tutsplus.com/tutorials/how-to-draw-natural-textured-afro-hairstyles-afros-locs-braids-twists--cms-31686
- Type 4 texture is very small curls/kinks, paintable with a custom brush. https://design.tutsplus.com/tutorials/how-to-create-tight-curly-hair-brushes-in-photoshop-type-4-hair--cms-41897

## 3. Teaching pre-readers
- Preschoolers usually can't read: pair context-specific spoken prompts with visuals; tap is easiest, pinch and flick hard; respond instantly on touch-down; keep hotspots out of bottom corners. https://joanganzcooneycenter.org/?p=19607
- Offer an example animation or arrows. https://joanganzcooneycenter.org/wp-content/uploads/2020/02/SesameWorkshop-2012.pdf
- Animated instructions should be replayable (study summarised here). https://medium.com/digital-whimsy-lab/review-early-literacy-apps-for-young-children-cc828af3e41a
- Pok Pok uses no text, levels or points. https://podcasts.apple.com/us/podcast/the-pok-pok-interview-a-kids-app-for-calm-play/id1787478622?i=1000681802897
- Ghost finger is a proposal in a small project's spec, not evidence. https://github.com/NoahWright87/LevelUpLearning/issues/46
- Found no tested example of "customer shows a photo" or ghost haircut outline, and nothing from Sago Mini or Duplo on either.

## 4. Recommendations (all inference), by visual impact
1. Draw one continuous painted mass per region (back, sides, fringe) with soft shadow where it meets the face. Clumps sit inside it, so gaps never show strings.
2. Replace thick strokes with 30-60 overlapping filled ribbons: wide root, pointed tip, root-to-tip gradient, random width/length/hue. No per-lock dark outline; at most a soft darker edge on the whole silhouette.
3. One broken highlight band following the head curve, across all clumps, plus darker underlayer and a few thin flyaways.
4. Cutting: shorten the clump's spline and rebuild a tapered tip (Outfit7 idea), with slight random length so the edge is soft. Fallen pieces reuse the ribbon.
5. Coily: not strands. A volume mask with an irregular fine-scalloped edge, 3-tone radial shading, then hundreds of small coil stamps clipped inside, denser at the edge. Cutting carves the mask; combing/wetting changes size and stamp.
6. Wavy/curly: same ribbons with sine or S offset; curls as a few large overlapping corkscrew ribbons with light/dark alternation.
7. Buns, ties, braids: authored shapes (braid = repeated overlapping plait stamp on a spline) with elastic/bow on top.
8. Pre-render stamps and static layers to offscreen canvases for phones.
9. Goal: customer's thought bubble with a picture of the same face wearing the finished style; on idle, a hand demonstrates on the actual lock with a faint dashed target line; tap the picture to replay; spoken cue optional. Accept rough matches, never fail.
10. Before building everything, mock one straight and one coily head as stills and get the owner's approval.
