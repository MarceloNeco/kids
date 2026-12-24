# Backlog da Purpurina Nova Era (veio do backlog da Purpurina, 15/Nov/2026)

> **24/Dez/2026: este backlog é da boneca desenhada em código, que saiu da Nova Era na 0.11.0** (continua na Purpurina 80's).
> Fica como registro. O que vem agora está em `docs/specs/purpurina-personagem-pintada.md`.

> Andamento: v0.1.0 (19/Nov) rosto natural pela idade e sem "barba" ✅ · v0.2.0 (19/Nov) combinações prontas no estúdio e
> setinha de "tem mais para o lado" ✅ · v0.3.0 (19/Nov) desenho de ilustração (olhos, sobrancelhas, nariz, lábios, fios no
> cabelo) e, no lugar do giro de 360° (dono escolheu "Ilustração, sem giro 360°"), vistas de três-quartos e de lado ✅ ·
> v0.4.0 (19/Nov) sem 3D (cor lisa, sombra e luz de corte reto), corpo de moda por idade e telas claras na paleta da pesquisa ✅ ·
> **próximo: arte pintada por IA (pesquisa "Anamnese Bolinho × Poki", no Drive): primeiro os fundos pintados, depois a
> personagem em camadas.** Dono aprovou o Higgsfield (RTX PRO 6000, 98 créditos/h, até 1 h); em 19/Nov faltaram créditos
> (nada gasto); o lembrete de sexta 20/Nov tenta de novo.

Pedido do dono (15/Nov/2026): anotar tudo, com as mídias, num lugar fácil de achar (não perdido no histórico da
conversa). **Retomar depois de quinta-feira (19/Nov), quando os créditos renovarem.** Antes disso, nada de trabalho
pesado. Ordem sugerida: P1 primeiro.

## Onde estão as mídias (fotos, GIFs, prints)

- **Google Drive do dono, pasta "Purpurina - backlog e referencias"** (particular, só o dono vê):
  - `Purpurina - 2-capturas-do-app (ate 15-Nov-2026).zip`: 37 prints do jogo com o que estava errado. ✅ no Drive.
  - `Purpurina - 1-referencias-desfile parte 1 de 2` e `parte 2 de 2 (ate 15-Nov-2026).zip`: 53 GIFs, vetores e fotos
    de desfile (adulto, infantil, masculino). ✅ no Drive.
  - `Purpurina - 3-fotos-pessoais-PRIVADO parte 1 de 2` e `parte 2 de 2 (ate 15-Nov-2026).zip`: 35 fotos da família,
    só referência de rosto, cabelo e traços. ✅ no Drive. **Nunca no repositório**: o repositório é público.
  - `Purpurina - referencia Poki Diva Makeup Studio rosto natural (15-Nov-2026).jpg`: foto da tela do Poki (jogo "Diva
    Makeup Studio"), a referência de rosto natural. ✅ no Drive.
- Cada .zip tem um `INDICE.txt` com a data e a hora de cada mídia. As fotos de câmera e os prints foram reduzidos para 1280 px
  (as originais continuam no celular do dono).

## P1 — giro 3D com defeito (prioridade do dono)

- "Quando você gira o bonequinho, o 3D não tá legal, tem alguns defeitos. Se você tirar o frame ângulo por ângulo,
  você vai ver que o negócio distorce."
- Como fazer: gerar a volta inteira quadro a quadro (0° a 360°, de 10 em 10°) com vários cabelos, roupas e personagens,
  olhar cada quadro e corrigir todo pulo ou deformação. Depois, um teste que compara quadros vizinhos.
- Talvez precise do Higgsfield (créditos) para uma solução 3D de verdade; avaliar antes.

## P1 — rosto feminino natural (não "queixudo" nem "cabeçudo") e sem "barba"

- Nas personagens prontas, o rosto ficou masculino, com queixo grande e cabeça grande. "Tem que ser natural."
- Referência: as fotos da família (Drive, pasta 3): rosto oval e suave, queixo pequeno e arredondado, bochechas de
  criança, testa proporcional.
- Pode continuar havendo vários formatos de rosto, mas o feminino não pode ser queixudo.
- **Referência do dono (15/Nov, foto do Poki, "Diva Makeup Studio"): rosto muito mais natural.** Olhos amendoados com
  cílios, nariz fino e delicado com luz, lábios cheios e suaves, maxilar fino, queixo pequeno, sombreado leve só nas
  laterais (nada escuro embaixo), cabelo com volume e mechas.
- **Ter esse rosto natural em 4 idades, ligado à escolha Eu → Idade:** 5 anos (bochechas cheias, rosto redondinho, olhos
  maiores, nariz pequenino), 10 anos (menininha), 15 anos (adolescente, traços mais definidos) e adulto (como a
  referência). Muda o rosto e a proporção, não só o jeito de andar.
- **A parte de baixo do rosto está escurecida e parece barba ("ficou horrível").** Provável causa: o degradê de volume
  do rosto (`volRosto` no `boneca.js`), que escurece as bordas. Tirar o escuro do queixo e da mandíbula, como já foi
  feito antes (pendência #5).
- Print do dono (Drive, pasta 2, 15/Nov ~11h58): a tela de estilos com a personagem de praia.

## P2 — combinações prontas dentro do estúdio (não só o look inteiro)

- Os estilos prontos (look completo) agradaram. Falta ter combinações prontas **dentro de cada parte**, enquanto ela
  está montando, sem desfazer o resto:
  - maquiagem: base + blush + sombra + delineado + cílios + batom combinando;
  - roupa: combinações de peças (blusa + saia, vestido + sapato…);
  - penteado com brincos e acessórios de cabelo;
  - acessórios combinando.
- Aplica só aquela parte por cima do que já está. O look completo continua existindo.

## P2 — celular primeiro, para crianças de 5 a 15 anos

- Funciona no computador e no tablet, mas tem que estar otimizado para celular: sem empilhar opções.
- Onde a lista continua para o lado, tem que ficar óbvio que tem mais: seta, a próxima opção aparecendo pela metade,
  um brilho na borda.
- Benchmark: **Poki (poki.com)**, uma excelente referência. Olhar os jogos de vestir e maquiar e trazer as melhores
  práticas de interface, de tamanho de botão e de "tem mais para o lado".

## P2 — roupas, looks e penteados mais caprichados (pendência #56)

- "Tem muita oportunidade para melhorar." Referências nas fotos de desfile (Drive, pasta 1): saias rodadas e
  assimétricas, babados em camadas, cropped, conjuntos, tranças, laços, tiaras.

## P3 — já na agenda (`AGENDA.md`)

- Músicas compostas no Higgsfield (14) e ícones 3D (42): esperam os créditos do Higgsfield. A checagem diária fica
  parada até sexta, 20/Nov (para não gastar), e volta depois.
- Ideia (#57): duas crianças desfilando juntas, de mãos dadas (fotos de referência). Perguntar antes.

## O que o dono já aprovou (não precisa perguntar de novo)

- Publicar (pull request + merge) depois de testar.
- Usar o Higgsfield (L40S, 71 créditos/h, até 3 h) quando houver créditos.
