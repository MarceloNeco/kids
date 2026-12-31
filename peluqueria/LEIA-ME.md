# Peluqueria — o provador maluco da família

Segunda brincadeira da família **Bolinho de Chuva** (Feature Tester · SolverONE). Um item (coroa, bigode,
peruca com óculos…) desce sobre um personagem que pisca (bicho em desenho, bicho de verdade ou pessoa em desenho), com um fundo que se mexe. **Toque em qualquer ponto da
tela** para ele parar. Quanto mais perto do lugar certo, mais pontos.

Endereço: https://solverone.com.br/kids/peluqueria/ · na TV:
`solverone.com.br/tv/peluqueria`.

## Cortar cabelo (o módulo principal, desde a 0.10.0)

Na entrada do jogo, toque em **✂️ Cortar cabelo** (o botão de cima; o de baixo é a brincadeira dos itens que caem, que
continua igual). Endereço direto: https://solverone.com.br/kids/peluqueria/estudio/ (abre o módulo também com o jogo já
guardado no aparelho e sem internet: `folder` no `sw.js`). Pintura que não chega é pedida de novo; se nenhum cliente puder
ser mostrado, aparece o botão "Tentar de novo".

- **Escolha o cliente**, ou toque no dado para sortear um. Hoje são dois: a menina de cabelo liso e comprido e o menino
  de cabelo crespo.
- **O cliente chega de cabelo bagunçado** (desde a 0.11.0). Na gaveta só tem o **pente**: pegue e passe o dedo no
  cabelo. A bagunça some por onde o pente passa, e quando quase tudo está penteado o resto se arruma sozinho, o cliente
  sorri e a gaveta mostra a tesoura e o tônico. Não cai cabelo, e pentear não entra no desfazer. Se a pintura do
  cabelo bagunçado não chegar ao aparelho, o cliente chega arrumado e a brincadeira segue com a tesoura.
- **A tela de escolher comporta 4 clientes e o dado** (medido do menor celular em pé ao menor deitado). Mais do que
  isso só com a escolha por tipo de cabelo, que ainda não existe.
- **Pegue a tesoura** na gaveta de baixo. A gaveta some, o cliente fica maior na tela e a tesoura aparece no dedo.
  Passe o dedo no cabelo: cada passada tira uma camada, e o cabelo cortado cai. Cortou em cima da cabeça? O cliente faz
  cara de susto.
- **Guardar** (a caixinha) devolve a gaveta. **Desfazer** volta o último corte (até 10). O **tônico** faz o cabelo
  crescer de novo onde passa.
- **Pronto** (o botão verde) mostra o cliente sorrindo com o cabelo novo. Dali dá para voltar a cortar ou chamar outro
  cliente.
- 🏠 volta para a escolha do cliente. Não tem som nem guarda nada no aparelho nesta primeira parte. Na TV não aparece.

Fichas: `docs/specs/estudio-fatia-1.md` e `docs/specs/estudio-fatia-2.md` (o cabelo bagunçado e o pente). Quadro: `docs/quadro-de-projeto/estudio-de-corte/`.

## Como jogar (a brincadeira dos itens que caem)

- Escolha o nível e toque em **Jogar**. O 3‑2‑1 aparece por cima do personagem, com o lugar do primeiro item já brilhando.
  Depois vêm **10 quedas**.
- **Toque em qualquer ponto da tela** para o item parar. Quanto mais perto do lugar certo, mais pontos.
- Na primeira queda, uma **mãozinha** no canto de baixo mostra a hora de tocar: ela aperta quando o item chega ao lugar.
  Depois do primeiro toque que pontua, ela não volta mais neste aparelho, a não ser na queda seguinte a uma em que ninguém tocou.
- **Perfeito** = 100 pontos, confete e "UHUL!" · **Bom** = 60 · **Quase** = 30 · **Longe** = 0.
- Acertos seguidos (Perfeito ou Bom) multiplicam: ×1,5, ×2, ×2,5, até ×3. Quase ou Longe voltam para ×1.
- Em **Quem aparece?** escolha bichos em desenho, bichos de verdade, pessoas ou tudo. Desenho nunca se mistura com imagem
  de verdade; item de homem só cai em homem e item de mulher só em mulher (nos bichos cai de tudo).
- Um contorno brilhante, no formato do item, mostra o lugar certo desde o começo (no Maluco, só no primeiro segundo).
- Depois de cada toque o item fica parado 2 s. Toque de novo para pular. Se parou fora do lugar, ele escorrega sozinho para
  o lugar certo, para a criança ver onde era. Os pontos são os do momento do toque.
- **Dez bolinhas** na borda direita mostram o andamento: a da vez é branca e maior; as feitas ficam na cor do resultado
  (ouro perfeito, verde bom, azul quase, vermelho longe).
- ⏸ no canto pausa; ▶ grande continua. Se você sair do app, o jogo pausa sozinho.
- No fim: estrelas (3 com 7 ou mais acertos bons), pontos e recorde do nível (fica só neste aparelho).

| Nível | Como o item cai |
|---|---|
| Criança | devagar, bem na linha do lugar certo, com folga maior |
| Normal | mais rápido, balançando de um lado para o outro |
| Maluco | rápido, balançando mais e girando (giro torto também perde ponto) |

Teclado: **Espaço** ou **Enter** param o item; **Esc** ou **P** pausam. Na TV (`?tv=auto`), o **OK** do
controle para o item e as setas andam entre os botões.

## Jogar na TV (com o celular como controle)

1. Na TV, abra `solverone.com.br/tv/peluqueria` (ou o cartão Peluqueria em `/kids`, ou o app da LG em
   `tv-lg-peluqueria/`). Aparece um **código de 6 letras**.
2. No celular, abra `solverone.com.br/kids/peluqueria`, toque em **📱 Sou o controle**, digite o código e o
   seu nome. Até **2 celulares**.
3. No celular: escolha o nível e toque em **Começar**. Para parar o item, toque em **PARAR**.
4. **📷 Usar o corpo**: deixe o celular de pé filmando quem joga. Um **movimento brusco** — levantar um braço ou
   chutar de repente — para o item. Tremidinha e balanço não contam. Na primeira vez baixa ~20 MB (a
   inteligência do corpo, reaproveitada da Bagunçolândia). O vídeo **não sai do celular**.
5. **👯 2 pessoas neste celular** (com o corpo ligado): a pessoa da esquerda é o jogador 1, a da direita o 2.
6. Com 2 jogadores, a TV divide a tela ao meio; no fim, pódio com o vencedor.

Sem celular, o controle da TV joga sozinho: **OK** começa e **OK** para; setas trocam o nível; **Voltar** volta
ao código. O atraso da internet é compensado: vale o instante em que você tocou ou se mexeu.

## Instalar e jogar sem internet

No celular, abra o endereço no Chrome, toque nos três pontinhos ⋮ e em **Adicionar à tela inicial**. Depois da
primeira abertura o jogo funciona sem internet.

## Suas imagens e suas músicas

- Fotos e itens seus: `meus/LEIA-ME.md` (com a página `marcar.html`, sem programar).
- Músicas: 17 gravadas, com licença aberta (Kevin MacLeod, CC BY 4.0). Para trocar ou acrescentar as suas: `musicas/LEIA-ME.md`.

## Mapa dos arquivos

| Arquivo | O que faz |
|---|---|
| `index.html`, `estilo.css` | a página e o visual (sem script inline) |
| `loading.svg`, `loading-still.svg` | o desenho do carregamento, uma tesoura que corta uma mecha: o primeiro se mexe sozinho, o segundo é o mesmo desenho parado, para quem pediu menos movimento (um desenho usado como fundo não fica sabendo desse pedido, por isso a página escolhe o arquivo). Usados pela tela de carregando do jogo (`estilo.css`, por cima da peça comum `../carregando.js`) e pela espera do cortar cabelo (`estudio/studio.css`) |
| `app.js` | telas, toques, teclado, TV, `?debug`; `APP_VERSION` |
| `jogo.js` | motor puro: queda, balanço, giro, pontos, multiplicador, estrelas, validação |
| `desenho.js` | desenha no canvas (fundo que se mexe, personagem que pisca, contorno do lugar certo, item, confete, modo leve) |
| `cenarios.js`, `itens.js` | leem e validam `personagens/`, `itens/`, `fundos/` e `meus/` |
| `personagens/`, `itens/`, `fundos/` | 22 personagens (8 bichos em desenho, 8 bichos de verdade, 3 homens e 3 mulheres em desenho), cada um com o recorte de olhos fechados; 35 itens (8 deles de Natal, desde a 0.8.0); 12 fundos (2 com neve caindo); listas `.json` (`estilo`: `desenho` ou `real`; item com `grupo`: homem, mulher ou todos). Origem de cada imagem no `CREDITOS.md` |
| cópias `.png` em `personagens/` e `itens/` | a mesma imagem de cada `.webp`, em 256 cores, para aparelho que não abre WebP (iPad ou iPhone anterior ao iOS 14): o jogo só pede a cópia quando o `.webp` não abre. Ficam fora da lista do `sw.js`. Imagem nova ou trocada: refazer a cópia (abrir o `.webp`, reduzir para 256 cores com transparência e salvar como PNG com o mesmo nome); o teste `teste/catalogo.test.js` reclama se faltar ou sobrar uma |
| `som.js`, `voz.js` | toca as músicas gravadas de `musicas/` e os efeitos; o "u-huuu!" gravado fica em `efeitos/`; fala |
| `musicas/` | 17 músicas de Kevin MacLeod (CC BY 4.0) e a lista `musicas.json` |
| `marcar.html`, `marcar.js` | página para marcar o lugar certo nas suas fotos |
| `tv.js`, `controle.js` | modo TV (código, 1 ou 2 jogadores, pódio) e celular como controle (PARAR, corpo) |
| `sala.js` | canal TV ↔ celular (Supabase broadcast; `BroadcastChannel` nos testes) |
| `partida.js`, `gesto.js` | puros: partida de 1 ou 2 jogadores; detector de movimento brusco |
| `esqueleto.js` | esqueleto por IA (MediaPipe da pasta da Bagunçolândia) |
| `sw.js` | guarda tudo no aparelho (cache `peluqueria-v…`); `VERSAO` igual à `APP_VERSION` |
| `estudio/` | o módulo de cortar cabelo: `index.html` e `studio.css` (a página), `looks.js` (o mesmo cliente com outra pele e outra cor de cabelo), `clients.js` (as listas de clientes e de ferramentas: cliente novo é uma entrada ali), `hair.js` (o motor do cabelo: o que se guarda é onde cada fio foi cortado, em três camadas), `studio.js` (as telas, a gaveta, a câmera, a ferramenta no dedo), `wash.js` (a pia: o quanto o cabelo está molhado e com espuma, o cabelo molhado, a espuma, a água, o cabelo que se abre onde ela bate e a água que escorre dali pelo cabelo até o ralo) e 28 pinturas (as duas mais novas são a menina de costas: `back-girl-short`, o corpo com cabelo curtinho, e `back-girl-long`, o cabelo comprido visto por trás), cada uma com a cópia `.png` (as duas `*-messy` são o cabelo bagunçado de cada cliente, por cima do cabelo arrumado; as quatro `basin-*` são cada cliente na pia, visto de cima, e o cabelo dele sozinho na mesma folha; `braids` é a trança da menina, na folha do palco, mostrada só onde o dedo trançou; as `side-girl-*` são a menina de lado, e `side-girl-short-smile` é o corpo dela de lado sorrindo, que toma o lugar do corpo na revelação: o outro lado é o mesmo lado, espelhado, sem pintura a mais) |
| `teste/` | testes (não vão para o site), a foto de prova (`galeria.js`) e a medida do pedaço de bagunça solto, usada pelos testes do pente (`mess-pieces.js`) |
| `teste/estudio-*.test.js` | os testes do módulo de cortar cabelo (arquivos, telas, peças do rosto, pente) |

## Testes (para quem programa)

De `FeatureTesting/`:

```bash
node --test 'peluqueria/teste/*.test.js'
```

```bash
node peluqueria/teste/pagina.test.js
```

Para ver todos os personagens com os itens no lugar:
`node peluqueria/teste/galeria.js` (gera `/tmp/peluqueria-galeria.png`).
