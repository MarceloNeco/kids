# Ficha: Meu Pequeno Amiguinho, o balão fora do bichinho e o encher que se vê

App: kids (Bolinho de Chuva) · Unidades: `meu-amiguinho/` (0.3.7) e `meu-amiguinho-3d/` (0.1.4) · Pendência: #163
Origem: dono, 01/Jan/2027, testando o jogo 3D no celular, com 3 retratos da tela ("aquele texto ele tampa os bichinhos, tá
péssimo. E quando você enche ou diminui, ele não fica grande ou pequeno, ele não faz nada.")
Estado: pedida pelo dono (01/Jan/2027).

## 1. Para que serve
O balão com a frase do bichinho ficava por cima da barriga e das pernas dele, em 5 linhas estreitas. E, na máquina de fofura do
jogo 3D, só a barriga mudava um pouco: num bichinho de 107 pontos de largura, a diferença era de 1 ponto até "no ponto".
Agora o balão tem um lugar só dele e o bichinho inteiro cresce enquanto enche.

## 2. Como era e como fica (medido num celular de 384 × 730)
| O quê | Antes | Agora |
|---|---|---|
| Balão do elefantinho, etapa 1 | 184 de largura (metade do palco), 5 linhas, em cima da barriga | 339 de largura, 2 linhas, embaixo dos pés |
| Bichinho 3D na máquina: vazio, no ponto, cheio demais (largura) | 107, 108, 125 | 73, 107, 125 |
| Bichinho 3D na máquina: vazio, no ponto (altura) | 143, 151 | 99, 151 |

## 3. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O balão nunca fica em cima do bichinho: em nenhuma tela, tamanho de tela ou idioma. Vale nos dois jogos. Continua sumindo sozinho e fechando num toque | 🟢 | dono, 01/Jan/2027; o resto, dono, 22/Nov/2026 |
| RN-2 | O balão tem um lugar guardado, onde o bichinho não entra. Palco alto: uma faixa embaixo dos pés. Palco largo: o bichinho fica no meio do palco e o balão na sobra à direita dele. Na máquina de fofura: em cima da máquina | 🟡 | decisão técnica, medida em 7 tamanhos de tela |
| RN-3 | O bichinho não muda de tamanho nem de lugar quando o balão aparece ou some: o lugar fica guardado enquanto a tela é a mesma. Só um texto mais alto que o lugar guardado faz o lugar crescer, uma vez | 🟡 | decisão técnica |
| RN-4 | O balão usa a largura que tem (até 92% do palco), em vez de quebrar em linhas curtas | 🟢 | retrato do dono: 5 linhas |
| RN-5 | Jogo 3D: encher muda o tamanho do bichinho inteiro. Vazio ele é pequeno (66% do tamanho); chega ao tamanho dele com 45 de fofura, quando a máquina diz "no ponto"; daí em diante só o corpo engorda, como antes (até 17% mais largo: mais que isso o rabo e o que ele segura saem da imagem). **Troca a RN-5 de `amiguinho-3d.md` e a RN-1 de `amiguinho-encher.md` para o jogo 3D**: lá só o corpo mudava | 🟢 | dono, 01/Jan/2027 |
| RN-5b | O tamanho só muda onde o bichinho está vivo no palco: na oficina, no pulo para fora da caixa e na tela do amiguinho pronto. Nos retratos (cartão da coleção, miniaturas, certidão, figurinhas que vão para os outros jogos) ele aparece sempre do tamanho dele, com o corpo mais magro ou mais gordo como antes | 🟡 | decisão técnica, depois de ver um bichinho vazio cortado no cartão da coleção e pequenininho na certidão |
| RN-5c | Apertão num bichinho que ainda não foi enchido não muda nada: ele ganha o abraço e continua como está (vale nos dois jogos; antes ele pulava de vazio para quase cheio sem ninguém encher) | 🟢 | revisão independente, 01/Jan/2027 |
| RN-6 | O rosto nunca muda de forma: o bichinho cresce igual para os dois lados (a cabeça fica menor ou maior junto, sem achatar nem esticar) | 🟢 | dono, 24/Dez/2026 ("fica achatado, feio pra caramba") |
| RN-7 | Bichinho guardado com 45 ou mais de fofura fica igual ao de antes. Com menos de 45 ele aparece menor | 🟡 | decisão técnica: não mexer em quem já está "no ponto" |
| RN-8 | Segurando o botão nada é desenhado de novo: só muda o tamanho das peças (tablet fraco), e a tela mostra o mesmo que um desenho novo | 🟢 | regra do jogo desde a 0.1.0 |
| RN-9 | O coração do amiguinho pronto fica no peito dele com qualquer fofura, também em cima do skate | 🟡 | consequência da RN-5 |

## 4. Critérios de aceite
Balão: `meu-amiguinho-3d/teste/balloon.test.js` (roda os dois jogos). Encher: `meu-amiguinho-3d/teste/stuffing.test.js` e
`meu-amiguinho-3d/teste/buddies.test.js`. "Nenhum ponto do bichinho embaixo do balão" se mede na tela: um retrato do lugar do
balão com o bichinho e outro sem; os dois têm de ser iguais.

| # | Dado / Quando / Então | Não pode | Teste |
|---|---|---|---|
| CA-1 | Dado a etapa 1 em 7 tamanhos de tela e 3 idiomas, com o bichinho de frase mais comprida, o de orelhas largas e o de orelhas altas, quando o balão aparece, então não há nenhum ponto do bichinho embaixo dele, o balão está inteiro dentro do palco e o texto inteiro aparece | balão cortado; texto em mais de 3 linhas num celular de 360 ou mais de largura | `balloon` |
| CA-2 | Dado a máquina de fofura, quando aparecem "Desejo feito", "No ponto" e "Gordinho", então vale o CA-1 | — | `balloon` |
| CA-3 | Dado a etapa da voz, com nome de criança de 20 letras, quando toca cada frase pronta e uma frase escrita de 60 letras, então vale o CA-1 | — | `balloon` |
| CA-4 | Dado o amiguinho pronto, quando o coração é tocado, então vale o CA-1 | — | `balloon` |
| CA-5 | Dado a etapa 1, quando o balão some (toque) e quando outro bichinho é escolhido, então o desenho do bichinho está no mesmo lugar e do mesmo tamanho | bichinho pulando ou encolhendo | `balloon` |
| CA-6 | Dado o balão na tela, quando é tocado, então some; sem toque, some sozinho em 5 segundos | — | `balloon` |
| CA-7 | Dado o jogo 3D num celular, na máquina, quando a fofura vai de 6 a 70, então o bichinho pintado na tela fica pelo menos 1/3 mais largo e mais alto e ocupa pelo menos o dobro de área; de 70 a 120 a barriga fica pelo menos 12% mais larga, sem ele ficar mais alto que 6% | mudança que não se vê | `stuffing` |
| CA-8 | Dado o botão de encher segurado por 1,5 segundo, então o bichinho na tela cresce pelo menos 80% em área | — | `stuffing` |
| CA-9 | Dado cada um dos 26 bichinhos, quando a fofura vai de 0 a 120, então ele é uma peça só, no chão, inteiro na imagem, nunca diminui, e o rosto mantém a proporção entre largura e altura | rosto achatado ou esticado | `buddies` (CA-2 de lá) |
| CA-10 | Dado fofura de 45 a 120, ou sem fofura, então o tamanho do bichinho inteiro é o de sempre; com 70 nenhuma peça muda | bichinho guardado "no ponto" diferente de antes | `stuffing` |
| CA-11 | Dado o botão segurado, então as peças ficam como num desenho feito de novo, em 6 níveis, com e sem skate | — | `buddies` (CA-2 de lá) |
| CA-12 | Dado o amiguinho pronto com fofura 0, 30, 70 e 120, sem nada e em cima do skate, então o coração está em cima do peito | coração no rosto | `stuffing` |
| CA-13 | Dado um bichinho com fofura 0 ou 30, quando é desenhado como retrato (cartão da coleção, miniatura da cabeça, certidão, desenho simples), então o bichinho inteiro não é diminuído e a cabeça está onde estaria com 70; desenhado vivo, é diminuído | cabeça cortada no cartão; bichinho pequeno na certidão | `buddies` (CA-13) |
| CA-14 | Dado a máquina com o bichinho ainda não enchido, quando o Apertão é tocado, então o tamanho na tela, a dica e a fofura guardada (70) não mudam, e o primeiro enchimento ainda começa do vazio | bichinho crescendo sem encher | `stuffing` |
| CA-15 | Dado um palco largo (celular deitado, tablet deitado, computador), na etapa 1 e no amiguinho pronto, com balão e sem balão, então o meio do bichinho está no meio do palco (até 2 pontos) | bichinho encostado num lado com um vazio do outro | `balloon` |

## 5. Fora desta versão
- Ficou da revisão independente (anotado em `meu-amiguinho-3d/PENDENCIAS.md` #9 a #12 e `meu-amiguinho/PENDENCIAS.md` #13): o bichinho ficou um pouco menor para o balão ter lugar; bichinho 3D muito vazio fica pequeno embaixo do botão do coração no celular deitado; no jogo de antes, o bichinho de 4 patas que rola passa por cima do balão; frase escrita sem espaços sai do balão (já saía).
- Encher no jogo de antes (`meu-amiguinho/`): lá o bichinho já muda de altura (de 133 para 153 pontos no mesmo celular). Não mexi.
- Balão com rabicho apontando para a boca.
- Nada de som novo.

## 6. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 01/Jan/2027 | 0.3.7 e 3D 0.1.4 | Balão num lugar só dele; no 3D, encher muda o tamanho do bichinho inteiro | Dono |
| 01/Jan/2027 | 0.3.7 e 3D 0.1.4 | Antes de publicar: RN-5b e CA-13 (retrato sempre do tamanho dele), depois de ver um bichinho vazio cortado na coleção. Revisão independente, uma rodada: "pode publicar", 5 achados reproduzidos (2 médios, 3 baixos); consertados com teste vermelho antes: RN-5c e CA-14 (Apertão antes de encher), CA-15 (bichinho no meio em palco largo) e o teste da frase escrita, que não media nada | Revisão |
