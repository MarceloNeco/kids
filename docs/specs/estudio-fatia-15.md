# Peluqueria, cortar cabelo — fatia 15: música

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #57 (e a parte de música do #37).
De onde vem, palavras do dono em 29/Dez/2026: "Não tá tocando música na peluqueria, não pode colocar as músicas do coiso
que já existem, não?". Muda a ficha da fatia 3, seção 7, que deixava a música de fundo fora.

## 1. O que é

O corte de cabelo passa a tocar as 15 músicas gravadas que a Peluqueria já tem (`peluqueria/musicas/`), pelo tocador comum
dos jogos do Bolinho (`trilha.js`). Nada novo é gerado. A brincadeira dos itens que caem continua com o tocador dela, sem
nenhuma mudança.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Fica guardado no aparelho só o que já ficava: se o som está desligado (pela
peça de sons) e a música favorita da Peluqueria, que o tocador comum guarda para tocar sem internet.

## 3. Números

| O quê | Valor |
|---|---|
| Músicas | 15, as mesmas de `musicas/musicas.json` |
| Volume da música | 0,3 (os sons das ferramentas ficam em 0,7) |
| Pausa para a musiquinha do cabelo pronto (4,6 s) | 5 s |

## 4. Regras

- **RN-36. As músicas da casa.** Todas as músicas do jogo, em ordem sorteada, a favorita no fim da volta; as desligadas na
  biblioteca da estante ficam de fora. A lista do módulo é igual à do jogo: um teste compara as duas.
- **RN-37. Quando começa.** Depois que as pinturas chegam, para não atrasar nenhuma tela. Vindo da entrada, toca sozinha;
  aberto direto pelo endereço, no primeiro toque (regra dos navegadores).
- **RN-38. Um botão só.** O botão de som que já existe cala os sons e a música juntos, e liga os dois juntos. Quem deixou
  desligado abre em silêncio e nenhuma música é baixada. Aparelho sem botão de som não toca música. O toque que
  desliga o som não pede música nenhuma. Quem aperta o botão de som na brincadeira dos itens que caem encontra o corte de
  cabelo do mesmo jeito (ligado ou desligado); lá dentro o botão do corte vale por si.
- **RN-39. A musiquinha do cabelo pronto é só dela.** Na revelação a música para por 5 s e volta sozinha; quem sai antes
  da revelação ouve a música voltar na hora.
- **RN-40. Fora da tela, silêncio.** Trocar de aplicativo ou apagar a tela para a música; na volta ela continua.
- **RN-41. Nome de quem fez.** A licença pede o crédito: na tela de escolher o cliente, embaixo, uma linha pequena diz o
  nome da música, o autor e a licença. Ela não é botão, não encosta em nada e não aparece nas outras telas. Os botões do
  tocador comum não aparecem.
- **RN-42. Sem internet** toca só a favorita guardada. Sem ela, silêncio, mesmo que o aparelho tenha
  outras músicas; quem perde a internet no meio ouve a música até o fim e depois fica em silêncio. Se o tocador ou as músicas não
  chegam, o jogo é o mesmo, em silêncio e sem erro.

## 5. Desempenho desde o desenho

Uma música por vez, tocada enquanto chega (cerca de 2,4 MB cada). Nenhum trabalho por movimento do dedo. Hoje e em 3 anos: a
mesma lista, a do jogo.

## 6. Critérios de aceite

- **CA-84** Dado o repositório, então a lista do módulo tem as mesmas músicas, nomes, autores e licenças do jogo; a página
  carrega o tocador comum antes das telas e aceita a música guardada no aparelho.
- **CA-85** Dado o módulo aberto direto, então nada toca; quando escolho o cliente, então toca uma música da Peluqueria, com
  volume 0,3.
- **CA-86** Dada a entrada da Peluqueria, quando toco em "Cortar cabelo", então a música toca sem outro toque.
- **CA-87** Dada a música tocando, quando toco no botão de som, então ela para e os sons calam; quando toco de novo, volta.
  Uma música que falha com o som desligado não liga outra.
  Dado que deixei desligado, quando abro de novo e jogo, então nada toca e nenhuma música é pedida; quando ligo, toca.
- **CA-88** Dado o módulo aberto direto, quando o primeiro toque é no botão de som, então fica em silêncio, também nos
  toques seguintes, e nenhuma música é pedida.
- **CA-89** Dado o corte pronto, quando toco em Pronto, então a música para e a musiquinha sai; a música volta sozinha em
  até 7 s. Quando saio antes, ela volta na hora.
- **CA-90** Dada a música tocando, quando a página some da tela, então para; quando aparece, continua. Se o som está
  desligado, a volta não toca nada.
- **CA-91** Dados 320 × 568, 390 × 844, 568 × 320 e 844 × 390, então na tela de escolher, com a música tocando, a linha do crédito está inteira, com
  a maior música da lista, sem encostar em cartão, dado, bolinha, botão nem barra e sem receber toque; nas outras telas
  não aparece, e nenhum botão do tocador aparece em tela nenhuma.
- **CA-92** Dado o aparelho sem internet com a favorita guardada, quando toco, então toca a favorita; sem ela
  guardada, silêncio, mesmo com outras músicas no aparelho.
- **CA-93** Dado que o tocador, ou as músicas, não chegam, quando jogo, então tudo funciona sem erro.
- **CA-94** Dado um aparelho sem áudio, em que o botão de som não aparece, então nenhuma música é pedida nem toca.
- **CA-95** Dado que desliguei o som na brincadeira dos itens que caem, quando entro no corte de cabelo, então está em
  silêncio; quando ligo ali, toca, e continua ligado na próxima vez. Ligar de novo na brincadeira liga o corte também.

## 7. Fora desta versão

Escolher ou pular a música dentro do módulo; música nova; música que muda com a ferramenta. No iPhone o navegador não
deixa o jogo mudar o volume: lá a música toca no volume do aparelho, como nos outros jogos do Bolinho.

## 8. Histórico

- 29/Dez/2026: pedido do dono; ficha e testes escritos antes do código.
- 29/Dez/2026: um teste antigo mudou por causa do CA-84: o CA-19 da fatia 1 (`estudio-arquivos.test.js`) exige a regra de
  segurança da página letra por letra, e ela ganhou `media-src 'self' blob:`, para tocar a favorita guardada no aparelho. O
  teste continua exigindo a regra exata, agora com esse trecho, e confere também que a página carrega o tocador comum.
- 29/Dez/2026: revisão independente ("pode publicar", 1 achado médio e 4 baixos): RN-38, RN-42, CA-88, CA-91, CA-92, CA-94 e
  CA-95 escritos ou completados antes do conserto.
