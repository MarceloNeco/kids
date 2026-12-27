# Peluqueria · Estúdio de Corte · prova do cabelo (descartável)

App: Bolinho de Chuva (`kids`) · Unidade: `prova-cabelo/` (página de teste, fora da estante) · Versão base: estante 201 ·
Estado: aprovada pelo dono em 27/Dez/2026 ("Sim para tudo"; "a gente vai ter que ir testando junto") ·
Arquivos: `prova-cabelo/` (página, regras, desenho, testes) · Origem: `docs/quadro-de-projeto/estudio-de-corte/0-para-que-serve.md`,
seções 7 e 10, e `frentes/recados/2026-12-27-benchmark-peluqueria.md`, seções 3 e 4 · Pendência: raiz #145

## 1. Para que serve

Responder, no aparelho de verdade, a duas perguntas antes de desenhar o resto do módulo de corte da Peluqueria:

1. O cabelo em mechas, desenhado na tela de pintura do navegador, fica fluido no celular do dono, no iPad antigo e no
   tablet Fire?
2. A sensação está certa? O cabelo muda de forma onde o dedo passa e fica como a criança deixou, no liso e no crespo?

É descartável: sem arte final, sem som, sem estante. O que ela ensinar entra no esquema de dados e nas telas. Depois de
medida e decidida, a pasta sai do repositório.

## 2. Regras de negócio

- **RN-1.** Cada mecha guarda: onde nasce, comprimento real, comprimento máximo, para onde está penteada e quanto está
  molhada. O desenho só lê esses números. As ferramentas só mudam esses números.
- **RN-2.** Dois cabelos: liso e crespo. O crespo seco aparece com cerca de dois terços do comprimento real e fica armado. Molhado,
  estica e pesa. Seca sozinho em cerca de 12 segundos de relógio, igual em aparelho rápido ou lento, e volta a encolher. O
  comprimento real não muda com a água. O crespo nasce para fora da cabeça e só vira até um limite: o volume fica redondo.
- **RN-3.** Pente: a mecha por onde ele passa fica virada para o lado do movimento, balança e assenta ali. Não volta sozinha.
- **RN-4.** Tesoura: corta toda mecha cruzada pelo risco, no ponto do cruzamento, por mais rápido que o dedo passe. Nunca
  aumenta. Nunca deixa menor que o mínimo (tesoura não raspa). A ponta cortada cai.
- **RN-5.** Água: molha as mechas por onde passa.
- **RN-6.** Tônico: faz crescer só as mechas por onde passa, até o comprimento máximo.
- **RN-7.** Desfazer: volta o cabelo exatamente ao que era antes do último gesto inteiro (do toque até soltar). Guarda 30 gestos.
- **RN-8.** O mesmo começo dá sempre o mesmo cabelo (sorteio com semente própria).
- **RN-9.** Tela (dono, 27/Dez/2026): a criança escolhe a ferramenta na gaveta. Com a ferramenta na mão, a gaveta some e o
  cabelo cresce na tela (zoom). O botão de guardar devolve a gaveta. Desfazer fica sempre à mão.
- **RN-10.** Desenho: parado, nada é pintado. Mexendo, só a faixa das mechas que mudaram é pintada de novo. A cabeça inclina
  movendo a imagem pronta, sem repintar.
- **RN-11.** Medidor (para o dono): quadros por segundo, pior quadro e quantas mechas. O botão Medir roda sozinho um roteiro
  de gestos e deixa uma linha de resultado por medida. Dá para trocar o cabelo (liso, crespo), a quantidade de mechas
  (80, 160, 320) e o desenho leve.
- **RN-12.** Funciona com o dedo, com o mouse e em aparelho antigo que só avisa o toque direto. A página não rola nem dá zoom.
- **RN-13.** Textos em português, inglês e espanhol. Nada sai do aparelho. Nenhum arquivo de `peluqueria/` muda.
- **RN-14.** A pessoa (dono, 27/Dez/2026: "Eu quero proporções realistas"; "Usa os designs do Purpurina Nova Era como
  referência de desenho e pessoas e rostos"): o cliente da prova é uma pintura da Purpurina Nova Era, uma imagem só (cabeça,
  pescoço e corpo não se separam), mostrada na proporção em que foi pintada. Liso: a menina de cabelo preso. Crespo: o menino
  de cabelo raspado. O cabelo novo nasce por cima do cabelo pintado, que faz o papel do couro cabeludo. Os olhos piscam com a
  pintura de olhos fechados. São cópias recortadas dentro de `prova-cabelo/`; nenhum arquivo de `purpurina-nova/` muda.

## 3. Critérios de aceite

| Nº | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | Um cabelo liso solto | Passo o pente para a direita numa faixa e solto | As mechas da faixa ficam viradas para a direita e, 5 segundos depois, continuam iguais; as de fora da faixa não mudam | `prova-cabelo/teste/hair.test.js` |
| CA-2 | Um cabelo liso | Faço um risco de tesoura num movimento só, de um lado ao outro | Toda mecha cruzada fica cortada no ponto do cruzamento; nenhuma outra muda | idem |
| CA-3 | Qualquer cabelo | Corto fora do cabelo, e corto várias vezes no mesmo lugar | Fora não muda nada; o comprimento nunca aumenta nem fica abaixo do mínimo | idem |
| CA-4 | Um cabelo crespo seco | Molho uma faixa e espero secar | Molhado, o que aparece cresce e o comprimento real é o mesmo; seco, o que aparece volta ao valor de antes | idem |
| CA-5 | Um cabelo já mexido | Faço um gesto com vários movimentos e toco em Desfazer | Comprimento, direção e água voltam exatamente ao que eram antes do gesto; Desfazer sem gesto não faz nada; depois de 40 gestos, só os 30 últimos voltam | idem |
| CA-6 | Um cabelo cortado | Passo o tônico numa faixa por muito tempo | Só a faixa cresce e nenhuma mecha passa do máximo | idem |
| CA-7 | Duas criações com a mesma semente | Comparo, e depois rodo 10 mil passos com gestos sorteados | Os dois cabelos são iguais; nenhum número inválido; todo comprimento entre o mínimo e o máximo | idem |
| CA-8 | A página em 320×568, 390×844, 1024×600 e 1280×800 | Abro | Nada rola; a gaveta mostra as quatro ferramentas e o Desfazer inteiros na tela; o cabelo aparece pintado | `prova-cabelo/teste/page.test.js` |
| CA-9 | A gaveta aberta | Toco na tesoura | A gaveta some, o palco fica maior e aparece o botão de guardar; ao tocar nele, a gaveta volta e o palco volta ao tamanho de antes | idem |
| CA-10 | A tesoura na mão | Arrasto sobre o cabelo, com o mouse e também só com o aviso de toque direto | O comprimento total diminui; Desfazer devolve o total de antes | idem |
| CA-11 | O cabelo parado | Espero 1 segundo | Nenhuma pintura a mais | idem |
| CA-12 | O pente na mão | Penteio só um lado | Naquele quadro são pintadas menos mechas do que o total; a página não rolou nem mudou de zoom | idem |
| CA-13 | O painel do dono | Troco para crespo e 320 mechas e toco em Medir | O cabelo muda; ao fim do roteiro aparece uma linha com o cabelo, as mechas, a média de quadros e o pior quadro | idem |
| CA-14 | A página em pt, en e es | Abro | Os nomes das ferramentas mudam de idioma; nenhum erro, nenhuma quebra da regra de segurança da página, nenhum pedido para fora do site | idem |
| CA-15 | O roteiro em 160 mechas, liso e crespo | Roda | O trabalho do programa por quadro (conta e desenho) fica, em média, em até 8 ms nesta máquina | idem |
| CA-17 | A página em 320×568 e 1024×600, com o liso e com o crespo | Abro | O cliente é uma pintura da própria pasta, na proporção em que foi pintada (não esticada); pelo menos 98% das mechas nascem em cima da cabeça da pintura e no máximo 3% na pele do rosto; o topo da cabeça e o queixo da pintura estão onde o cabelo acha que estão; a cabeça aparece inteira e com pelo menos 20% da altura da tela; os dois olhos estão à vista, sem cabelo por cima, e têm a pálpebra fechada para piscar | `prova-cabelo/teste/page.test.js` |
| CA-16 | O repositório | Olho os arquivos | A prova não está na estante nem na lista de arquivos da estante, e não usa nenhum arquivo de `peluqueria/` | `prova-cabelo/teste/files.test.js` |

## 4. Telas e fluxo

Uma tela só. Em cima, o cliente (cabeça simples) com o cabelo. Embaixo, a gaveta: Pente, Tesoura, Água, Tônico e Desfazer.
Ao escolher, a gaveta some, o palco cresce e ficam dois botões redondos: guardar (com o desenho da ferramenta) e desfazer.
Um botão pequeno de engrenagem abre o painel do dono: Liso ou Crespo, 80, 160 ou 320 mechas, Leve, Medir e os resultados.

## 5. Dados

Nada é guardado. O cabelo vive na memória da página: uma lista de números por mecha (RN-1). Nenhum dado pessoal.

As duas pessoas da prova são 4 imagens em `prova-cabelo/` (`client-girl`, `client-boy` e os olhos fechados de cada uma; 252 KB
ao todo), recortadas das pinturas da Purpurina Nova Era, que são nossas. O lugar de cada uma no palco (`CLIENTS` em
`proof.js`) foi medido na pintura, e o CA-17 confere.

## 6. Desempenho desde o desenho

- Volume: 80 a 320 mechas, de 5 a 8 pontos cada. Hoje e em 3 anos é o mesmo: não cresce com o uso.
- Conta por quadro: no máximo 2 passos de 1/60 de segundo. Custo medido em outra máquina (recado, anexo C): 0,08 ms para
  160 mechas.
- Desenho: só a faixa mexida (RN-10). Medida desta máquina, sem placa de vídeo e com o processador freado 4 vezes: pintar
  tudo custa 200 ms por quadro, pintar a faixa custa 33 ms (`docs/quadro-de-projeto/estudio-de-corte/pesquisa-e-medidas.md`).
- Orçamento desta prova (CA-15): até 8 ms de trabalho do programa por quadro em 160 mechas. O tempo de pintura do aparelho
  só o medidor na mão do dono responde. Meta: 60 quadros por segundo no celular; aceitável no aparelho fraco: 30.
- Desfazer: 3 listas de números por gesto, 30 gestos. Com 320 mechas, cerca de 115 KB.

## 7. Segurança, LGPD e diretrizes

- Nenhuma chave, nenhum pedido para fora do site, nenhum dado guardado, nenhuma foto. Página com a regra de segurança sem
  programa escrito dentro dela; estilo escrito por programa só o da peça comum do idioma (`../idioma.js`).
- Definição de pronto: por ser página de teste descartável, não se aplicam hoje manual, AssistONE, novidades da versão,
  termos, e-mails, RootifyONE e estante. Aplica-se: segurança, qualidade verificável (testes) e registro (esta ficha, a
  pendência e a passagem).
- Arquitetura: sem mudança. Não entra dependência, hospedagem, chamada externa nem motor.
- Gráficos: nada copiado do motor Pixel. O cabelo fica aqui enquanto só este módulo usar.

## 8. Fora desta versão

Arte final, rosto vivo (olhos que seguem, piscar, sorrir), máquina com pentes e a passagem para o raspado (segunda prova),
secador, chapinha, creme, pomada, barba, cores, clientes, Modo Pedido, galeria, som, vibração, estante, instalar no aparelho
e funcionar sem internet.

## 9. Histórico

- 27/Dez/2026: ficha escrita depois do "Sim para tudo" do dono.
- 27/Dez/2026: o dono viu a cabeça separada do pescoço no desenho de teste. Corrigido, e o CA-8 passou a conferir.
- 27/Dez/2026: o dono não aceitou o desenho de teste ("Nem esse pescoço não humano. Eu quero proporções realistas") e mandou
  usar a Purpurina Nova Era como referência de pessoas e rostos. Entram a RN-14 e o CA-17; o desenho à mão sai, e com ele a
  conferência de pescoço do CA-8 (uma imagem só não se separa). A cabeça que o cabelo usa ficou mais redonda, igual à das
  pinturas, e as mechas nascem um pouco para dentro da borda. O cabelo liso ganhou a cor do cabelo pintado.
- 27/Dez/2026: teste do teste do CA-17. Dois erros plantados passavam (cabeça 12% maior; olho sem a pintura fechada): o teste
  ganhou a conferência da largura da cabeça e a do olho aberto contra o fechado. Agora os sete erros plantados falham.
- 27/Dez/2026: revisão independente, uma rodada, com os testes verdes: "não pode publicar", 1 achado alto, 3 médios, 1 baixo,
  todos reproduzidos. Cada um virou teste vermelho antes do conserto: (1) a ponta cortada não ficava onde a tesoura passou
  (a mecha agora dobra por comprimento, não por ponto); (2) aparelho sem WebP ficava sem cliente (cópias em PNG, 99 KB ao
  todo); (3) o medidor não contava o trabalho das ferramentas; (4) "Leve" não mudava nada em tela de densidade 1 (agora o
  desenho cai para 60% dos pontos em qualquer tela); (5) o cabelo secava mais devagar em aparelho lento.
- 27/Dez/2026: o dono viu o crespo penteado e molhado e não aceitou ("não deixa os cabelos feios, pelo amor de Deus"). Pesquisa
  de desenho feita (`docs/quadro-de-projeto/estudio-de-corte/pesquisa-desenho-do-cabelo.md`). O liso passou a ser mecha
  afilada, sem contorno, com faixa de brilho; o crespo, um volume de tufos de borda firme, iluminado de cima.
- 27/Dez/2026: **resultado da prova.** Em duas tentativas o crespo continuou feio (um chapéu seco, dois chifres molhado) e o
  liso ficou só aceitável: mecha desenhada por código não chega perto das pinturas da Purpurina Nova Era. Parei na segunda
  tentativa, como manda o método. A pergunta do desenho volta ao dono com uma recomendação (cabelo pintado, moldado onde o
  dedo passa). Esta página serve agora só para ele sentir o manuseio: gaveta que some, zoom, botões. A velocidade medida
  aqui vale para este jeito de desenhar, que não é o que vai ficar.

