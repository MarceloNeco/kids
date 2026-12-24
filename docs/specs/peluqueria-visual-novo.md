# Ficha: visual novo da Peluqueria (personagens, fundos e itens novos, sem misturar desenho com foto)

App: kids (Bolinho de Chuva) · Unidade: `peluqueria-visual-novo` · Versão base: Peluqueria 0.6.20 (09/Dez/2026) · Estado: **aprovada pelo dono em
23/Dez/2026** (ele viu a amostra e respondeu "Pode"; valeu também para as três perguntas da seção 10)
Arquivos: só a pasta `peluqueria/` (lista por fatia na seção 9), mais a linha `atualizado` do jogo no `catalogo.js` da raiz ·
Origem: pedido do dono em 23/Dez/2026, depois de jogar a 0.6.20 ("horrível", "muito ridículo") · Pendência: Peluqueria #19 ·
Amostra aprovada (protótipo): https://claude.ai/artifact/NQzXzo6cZWEFZSsXAhoLUP (descartável; só o dono abre)

## 1. Para que serve
Hoje um item em desenho cai em cima de foto de verdade, nada se mexe, a imagem ocupa só um quadrado no meio do celular, o
lugar certo só aparece depois do toque e alguns itens tampam o rosto. O visual novo troca tudo o que se vê na rodada: cada
personagem pisca, o fundo ocupa a tela toda e se mexe, o lugar certo brilha desde o começo no formato do item, e entra a
modalidade de pessoas. As regras do jogo (pontos, níveis, 10 quedas, "UHUL!", TV, controle, dois jogadores, gesto, música)
não mudam. Um acerto fino, visto ao construir: as imagens novas são mais altas que largas, e com a conta antiga da
distância (pelo lado menor da imagem) a janela de tempo para o PERFEITO ficaria um quarto mais curta. Para o jogo continuar
com a mesma dificuldade, a distância passa a ser medida pela altura da imagem (CA-14): nas imagens quadradas e deitadas
nada muda.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Nunca misturar: personagem em desenho só recebe item em desenho e fundo em desenho; personagem realista só recebe item realista e fundo realista | 🟢 | dono, 23/Dez/2026 |
| RN-2 | Realista é só para bicho. Pessoa só existe em desenho. Nenhuma foto de pessoa de verdade entra no repositório | 🟢 | dono, 23/Dez/2026 ("Só pessoas em desenho"); AGENTS.md |
| RN-3 | Cada item tem um grupo: só homem (bigode, barba, gravata-borboleta, gravata, cartola), só mulher (laço, tiara, colar, peruca loira comprida) ou todos (óculos, boné, chapéu de festa, coroa, nariz de palhaço, peruca colorida, sorvete, pirulito). Item de homem nunca cai em mulher e item de mulher nunca cai em homem. Bicho aceita todos os que cabem nele | 🟢 a regra; 🟡 a lista | dono, 23/Dez/2026 ("coisa séria, minhas filhas são crianças") |
| RN-4 | Antes de jogar a pessoa escolhe quem aparece, em um passo só, com quatro botões: Bichos em desenho, Bichos de verdade, Pessoas, Tudo. "Tudo" troca de modalidade a cada queda, sempre respeitando a RN-1. Começa em Tudo | 🟢 escolher ou misto; 🟡 quatro botões | dono, 23/Dez/2026; regra "escolhas em passos, Jogar sempre à vista" |
| RN-5 | O personagem pisca de tempos em tempos. Só os olhos mudam: o resto do personagem e o lugar do item ficam parados | 🟢 | dono, 23/Dez/2026 |
| RN-6 | O fundo ocupa a tela inteira no celular e na TV, anda devagar e tem peças que se mexem no mesmo estilo dele (desenho: nuvens, pétalas, bolhas, brilhos; realista: luzes desfocadas e poeira). Com "reduzir movimento" ligado no aparelho ou no modo leve da TV, o fundo fica parado | 🟢 animado e bonito; 🟡 o detalhe | dono, 23/Dez/2026 |
| RN-7 | O lugar certo aparece desde o começo da queda como um contorno que brilha no formato do item. Em Criança e Normal fica até o toque; em Maluco aparece no primeiro segundo e some | 🟢 dar para ver o lugar; 🟡 Maluco | dono, 23/Dez/2026 ("você não sabe onde é a boca") |
| RN-8 | No lugar certo o item não tampa o rosto: sorvete encosta na boca e fica para baixo, bigode entre o nariz e a boca, chapéu acima da testa, peruca deixa o rosto livre | 🟢 | dono, 23/Dez/2026 |
| RN-9 | O visual antigo sai do jogo (10 fotos, 12 desenhos e 16 itens); o histórico guarda. "Minhas imagens" continua: a foto do dono entra como bicho de verdade, sem piscar. Vale para este caso no lugar da regra "versão nova grande é jogo novo ao lado" (19/Nov/2026) | 🟢 | dono, 23/Dez/2026 ("Sim, no mesmo jogo") |
| RN-10 | Jogo inteiro no aparelho: toda imagem nova entra na lista do `sw.js` e o jogo abre sem internet | 🟢 | AGENTS.md |
| RN-11 | Toda imagem nova tem a origem anotada no `CREDITOS.md` | 🟢 | `CREDITOS.md`, `meus/LEIA-ME.md` |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | qualquer semente e qualquer modalidade | 300 quedas são sorteadas | em toda queda o estilo do personagem, do item e do fundo é o mesmo | `peluqueria/teste/jogo.test.js` |
| CA-2 | quedas com pessoas | 300 são sorteadas | nenhum item só de homem cai em mulher, nenhum só de mulher cai em homem; bicho recebe de todos os grupos | `peluqueria/teste/jogo.test.js` |
| CA-3 | os catálogos | são lidos | nenhuma pessoa tem estilo realista; todo item tem grupo e estilo; todo personagem tem tipo, estilo e os lugares que os itens dele pedem | `peluqueria/teste/catalogo.test.js` |
| CA-4 | cada um dos quatro botões | é escolhido e 10 quedas acontecem | só aparece aquela modalidade; em Tudo aparecem pelo menos duas | `peluqueria/teste/jogo.test.js` |
| CA-5 | a tela de início num celular de 360×640 | abre | os quatro botões existem, têm nome em PT, EN e ES, mudam o que é sorteado quando tocados, e o Jogar está à vista sem rolar | `peluqueria/teste/pagina.test.js`, `teste/jogar-a-vista.test.js` |
| CA-6 | uma queda em Criança ou Normal | o item começa a cair | o contorno já está na tela, no lugar certo, antes de qualquer toque; em Maluco está no primeiro segundo e depois não | `peluqueria/teste/pagina.test.js` |
| CA-7 | um personagem com imagem de olhos fechados | passam 10 s de jogo com o fundo parado | ele piscou pelo menos uma vez e nenhum ponto fora da região dos olhos mudou | `peluqueria/teste/pagina.test.js` |
| CA-8 | celular 390×844 e TV 1280×720 | a rodada abre | o fundo cobre a tela toda, sem faixa escura; dois quadros com 2 s de diferença são diferentes no fundo; com "reduzir movimento" ou modo leve são iguais | `peluqueria/teste/pagina.test.js` |
| CA-9 | todo par permitido de personagem e item | o item está no lugar certo | o item não cobre ao mesmo tempo os olhos e a boca; só o que vai nos olhos fica em cima dos olhos; só o que vai na boca, no bigode ou no queixo fica em cima da boca (a boca é medida como uma zona em volta do lugar dela, 10 % da largura por 2,4 % da altura do personagem; dos outros itens, no máximo 1 % dessa zona fica debaixo); o que vai no nariz fica em cima do nariz (o ponto de encaixe está a no máximo 15 % do meio da imagem do item); todo lugar cai em cima do personagem, não no vazio | `peluqueria/teste/encaixe.test.js` (novo) |
| CA-10 | cada personagem | as duas imagens são lidas | a de olhos fechados é só o recorte dos olhos: tem o tamanho da região `olhos` do personagem, e essa região fica dentro da imagem, cobre os dois olhos, não passa de 75% da largura nem de 30% da altura e o recorte tem a beirada macia | `peluqueria/teste/encaixe.test.js` (novo) |
| CA-11 | os catálogos | são lidos | todo arquivo existe, está dentro do peso da seção 6, está no `sw.js` e no `CREDITOS.md`; nenhuma imagem antiga continua citada | `peluqueria/teste/arquivos.test.js`, `peluqueria/teste/sw.test.js` |
| CA-12 | a palavra do resultado ("UHUL!", "Quase!") no celular e na TV | aparece | não fica em cima do rosto do personagem | `peluqueria/teste/pagina.test.js` |
| CA-13 | os testes de pontos, níveis, partida, TV, controle e gesto de hoje | rodam | passam sem mudar (63 de 63 em 23/Dez/2026) | `peluqueria/teste/jogo.test.js`, `partida.test.js`, `gesto.test.js`, `mensagens.test.js` |
| CA-14 | um personagem novo (imagem 768 × 1024) e uma imagem quadrada, no nível Criança | o item é parado 0,19 s antes ou depois do ponto certo; depois, 0,22 s | com 0,19 s dá PERFEITO nas duas imagens, como nos desenhos antigos; com 0,22 s dá BOM nas duas | `peluqueria/teste/jogo.test.js` |
| CA-15 | um aparelho que não abre imagem WebP (iPad ou iPhone anterior ao iOS 14) | o jogo abre e a pessoa toca em Jogar | os 22 personagens, as piscadas, os 27 itens e as figuras dos botões abrem pela cópia em PNG e a rodada começa; se nenhuma imagem abrir, aparece um aviso em vez de o botão não fazer nada | `peluqueria/teste/pagina.test.js` |
| CA-16 | uma queda em andamento, fora do modo leve | passam os dois primeiros quadros | cada quadro seguinte só copia desenhos prontos: não cria degradê nem sombra borrada (medido em computador, tablet de 800×1280: o quadro em "Bichos de verdade" caiu de 32 para 18 milésimos de segundo; falta medir no tablet de verdade, PENDENCIAS #26 do jogo) | `peluqueria/teste/pagina.test.js` |
| CA-17 | celular deitado, 844×390 e 640×360 | a tela de início abre | o Jogar aparece inteiro, sem rolar, e os quatro botões de "Quem aparece?" têm pelo menos 44 px de altura | `peluqueria/teste/pagina.test.js` |

## 4. Telas e fluxo
- **Início:** depois do nível (Criança, Normal, Maluco) entra uma linha "Quem aparece?" com os quatro botões da RN-4, cada um
  com uma figura. O Jogar continua à vista. Nada de "em breve".
- **Rodada:** fundo na tela toda; personagem do peito para cima, encostado embaixo, com até 80% da altura da tela e nunca
  mais largo que ela (a regra da amostra aprovada); item caindo; contorno brilhando no lugar. A palavra do resultado fica
  acima dos olhos e o "UHUL!" abaixo da boca (CA-12).
- **Resultado, TV, controle e tela dividida:** como hoje, com as imagens novas.

## 5. Dados
- `personagens/personagens.json` (no lugar de `cenarios/cenarios.json`): `id`, `nome` (PT, EN, ES), `tipo` (bicho, homem,
  mulher), `estilo` (desenho, real), `arquivo`, `pisca`, `largura`, `altura`, `olhos` (retângulo dos olhos, onde o recorte de olhos fechados é pintado) e `lugares`. Lugares que
  existem: `cabeca` (chapéu, boné, coroa, tiara), `peruca` (peruca redonda, que emoldura o rosto), `cabelo` (peruca comprida),
  `enfeite` (laço no lado da cabeça), `olhos`, `nariz`, `bigode`, `boca`, `queixo` (barba) e `pescoco`. Cada personagem só tem os
  lugares em que o item fica bonito nele (ex.: bicho de olhos muito afastados não tem `cabelo`). Tudo em fração da imagem do
  personagem; largura do item = `tam` do lugar × `escala` do item × largura do personagem.
- `itens/itens.json`: os campos de hoje mais `estilo` e `grupo` (homem, mulher, todos).
- `fundos/fundos.json` (novo): `id`, `arquivo`, `estilo`, `enfeite` (nuvens, bolhas, luzes…).
- Nenhum dado de pessoa. Nada vai para a internet. A escolha da modalidade fica guardada só no aparelho, junto com o nível (CA-5).

## 6. Desempenho desde o desenho
- Quantidade (aprovada): 8 bichos em desenho, 8 bichos de verdade, 3 homens e 3 mulheres em desenho (adultos), 10 fundos
  (6 em desenho, 4 realistas), 27 itens (17 em desenho, 10 realistas). Em 3 anos: até o dobro.
- Peso por imagem: personagem até 160 KB, recorte dos olhos até 25 KB, fundo até 100 KB, item até 110 KB. Total novo até
  6 MB (o CA-11 confere). Medido com as 81 imagens prontas: 4,5 MB.
- Cópia em PNG (256 cores) dos personagens, das piscadas e dos itens, para aparelho que não abre WebP (CA-15): 71 arquivos,
  4,0 MB. Ficam fora da lista do `sw.js`: quem abre WebP nunca baixa; o aparelho antigo baixa ao abrir o jogo com internet e
  a peça comum guarda no aparelho para jogar sem internet depois.
- As imagens dos personagens e dos itens são lidas ao abrir o jogo, como hoje (o jogo inteiro já fica no aparelho); os fundos
  são lidos junto. Na rodada, personagem, contorno e item viram desenho pronto uma vez por queda, e cada quadro só copia.
- Meta: a primeira queda começa em menos de 1 s com as imagens já guardadas no aparelho. No modo leve da TV o fundo fica
  parado e sem peças soltas.

## 7. Segurança, LGPD e diretrizes
Nenhum dado pessoal, nenhuma chave, nenhuma chamada nova para fora. As pessoas são desenhos de adultos inventados. Definição de
pronto: (1) testes; (3) novidades da versão em PT, EN e ES; (8) registro; (11) versão do jogo; (12) documentos. Arquitetura: sem
mudança (só imagens e dados do próprio jogo). Áudio: não muda (é do SonarONE). As imagens servem só a este jogo; se outro jogo
quiser os mesmos personagens, eles passam para o motor-pixel antes. Os outros pontos: não aplicável hoje.

## 8. Fora desta versão
Pessoa realista; foto pessoal com edição por IA (pendência #5); Spotify (#6); som ou música novos; personagem com mais
movimentos (orelha, língua, careta); mudar pontos, níveis ou o pareamento da TV; mudar "Minhas imagens".

## 9. Fatias (cada uma: teste vermelho antes, código, bateria, publicação)
Corrigido em 23/Dez/2026 antes de começar o código: o desenho novo não consegue mostrar as fotos e os desenhos antigos, então
publicar só os bichos em desenho deixaria o jogo pela metade. As três modalidades entram juntas.
1. **Visual novo inteiro no celular e na TV:** formato novo dos dados, RN-1 a RN-11, as três modalidades, os quatro botões no
   celular, e a TV, o controle e a tela dividida usando o mesmo desenho novo, sempre em "Tudo". Todo o visual antigo sai.
   Arquivos: `jogo.js`, `desenho.js`, `cenarios.js`, `partida.js`, `app.js`, `tv.js` (só a linha que passa os fundos),
   `index.html`, `estilo.css`, `sw.js`, `versoes.json`, `CREDITOS.md`, `LEIA-ME.md`, `PENDENCIAS.md`, `personagens/`,
   `itens/`, `fundos/`, `teste/`; saem `cenarios/` e os itens antigos. `itens.js` não precisou mudar. A ferramenta de marcar
   do dono (`marcar.js`, `marcar.html`) ficou como estava: ela só conhece os lugares antigos (pendência do jogo).
2. **Escolher a modalidade pela TV e pelo controle** (hoje a TV só escolhe o nível). Arquivos: `tv.js`, `controle.js`,
   `jogo.js` (mensagem nova) e os testes deles. Só com novo "pode" do dono.

## 10. Lacunas e perguntas
- **Respondido pelo dono em 23/Dez/2026 ("Pode"):** (a) as quantidades da seção 6; (b) quatro botões em um passo só; (c) em
  Maluco o contorno aparece no primeiro segundo e some.
- **Conferido antes de publicar (23/Dez/2026):** a conta onde as imagens foram geradas está num plano pago e ativo, que dá
  direito de uso comercial do que é gerado; as imagens podem ficar no site.
- Custo real, em créditos da conta do dono: personagem 237, olhos fechados 315, fundo 63, item de 73 a 98 (o preço por
  imagem dobrou depois da amostra; os olhos, os fundos e os itens foram feitos no nível médio de qualidade). Conjunto
  inteiro: 81 imagens, 15,1 mil créditos (perto de 3 dólares). Nenhuma refeita.
- O coelho de verdade: a imagem de olhos fechados veio com o bicho inteiro redesenhado; o recorte dos olhos dele foi
  montado à mão a partir das duas imagens, sem gerar outra.

## 11. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | base 0.6.20 | Rascunho da ficha, feito junto com a amostra do visual; esperando o dono | Dono (23/Dez/2026) |
| 23/Dez/2026 | 0.7.0 | Ao construir: CA-14 (a distância passa a usar a altura da imagem, para o tempo de acerto ficar igual ao de antes com as imagens mais altas); regra do tamanho do personagem na tela e do lugar das palavras; a modalidade fica guardada no aparelho; lista de arquivos da fatia 1 corrigida; termos do plano conferidos | Realidade (teste do gesto na TV falhou com as imagens altas) |
| 23/Dez/2026 | 0.7.0 | Depois da revisão independente: CA-15 (aparelho sem WebP joga com cópia em PNG; aviso se nenhuma imagem abrir), CA-16 (cada quadro só copia desenhos prontos, como a seção 6 já dizia) e CA-17 (Jogar à vista com o celular deitado) | Revisão independente (3 achados) |
| 23/Dez/2026 | base 0.6.20 | Dono aprovou ("Pode"). Ficha corrigida antes do código: uma fatia só para celular e TV com as três modalidades; lugares novos (`peruca`, `cabelo`, `enfeite`, `bigode`, `queixo`); olhos fechados como recorte; custo real | Dono (23/Dez/2026) |
| 24/Dez/2026 | 0.8.1 | CA-9 passa a medir a boca como zona para todos os itens, não um ponto só (Peluqueria #28, achado da revisão do pacote de Natal); o nariz de palhaço ficou menor e um pouco mais alto | Dono ("Conserta o nariz de palhaço também") |
| 24/Dez/2026 | 0.8.1 | Depois da revisão independente: CA-9 ganha a guarda do item de nariz; o teste dos arquivos do jogo confere que a novidade da estante não é mais velha que a versão do topo | Revisão independente |
