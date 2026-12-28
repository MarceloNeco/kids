# Peluqueria, cortar cabelo — fatia 7: lavar o cabelo na pia do salão

Pendências: `PENDENCIAS.md` #145; `peluqueria/PENDENCIAS.md` #48.
Quadro: `docs/quadro-de-projeto/estudio-de-corte/` (página 0, seção 11, item 14; página 3, acréscimo de 28/Dez/2026).
Pedido do dono (27/Dez/2026): "a pessoa coloca a cabeça inclinada com um paninho no rosto e o cabelo … numa pia …
com a pessoa virada de cabeça para baixo na tela … e a gente com a pia lá lavando o cabelo". Em 28/Dez/2026: "onde
você clica com o dedo é a base do chuveirinho, para o dedo não ficar em cima do desenho do chuveirinho … sai água …
quando ele encosta no cabelo, o cabelo se mexe ali, ele abre ali pra água passar … um movimento natural da água
batendo no cabelo". Pinturas novas: duas, 960 créditos, com o "pode" do dono de 28/Dez/2026.

## 1. O que é

Com o cliente recém-chegado na cadeira, a gaveta tem um botão azul de pia. Ele leva à pia do salão: o cliente
aparece visto de cima, de cabeça para baixo na tela, com um paninho nos olhos e o cabelo dentro da pia. A criança
molha o cabelo com o chuveirinho, passa o shampoo esfregando com o dedo, enxágua a espuma e volta para a cadeira com
o cabelo molhado, que é mais fácil de pentear.

## 2. Quem vê o quê

Qualquer pessoa que abre o módulo, sem login. Nada é guardado no aparelho nem enviado.

## 3. Números

| O quê | Valor |
|---|---|
| Pintura da pia | 768 × 1024 pontos por cliente, mais o cabelo dela sozinho na mesma folha; a tela deixa 76 pontos livres abaixo |
| Chuveirinho | o dedo segura a base; a água bate 150 pontos acima do dedo, num círculo de 44 pontos de raio |
| Molhar | a água molha o cabelo por onde passa, numa faixa de uns 80 pontos; parada, molha em 0,25 s; com 80 % do cabelo molhado o resto molha sozinho |
| Shampoo | o dedo esfrega; espuma num raio de 40 pontos, só em cabelo molhado e só com o dedo andando; com 75 % o resto espuma sozinho |
| Enxaguar | a água tira a espuma por onde passa; com 20 % ou menos de espuma o resto sai sozinho |
| Cabelo que se mexe | onde a água bate o cabelo se afasta até 22 pontos (10 com o shampoo), num raio de uns 100 pontos, e volta em menos de 1,5 s |
| Sons (os que já existem) | água: `water-spray`, no máximo a cada 250 ms; shampoo: `cream-plop`, a cada 400 ms; tudo limpo: `celebration`, uma vez |

## 4. Regras

- **RN-1. Onde está o botão.** Só no salão, com o cabelo ainda bagunçado, sem ferramenta na mão e com as pinturas da
  pia do cliente carregadas. Tem nome em português, inglês e espanhol.
- **RN-2. A tela da pia.** A pintura do cliente na pia, com o cabelo inteiro à vista acima dos botões e com lugar
  para o dedo abaixo dele. Embaixo: chuveirinho, shampoo e o botão de voltar para a cadeira. Sem texto.
- **RN-3. Passos sem leitura.** Molhar, espumar, enxaguar. O chuveirinho já vem na mão. Quando um passo termina, a
  ferramenta do passo seguinte pisca e passa para a mão assim que o dedo sai da tela. No fim o botão da cadeira pisca.
  A criança pode pegar qualquer uma das duas a qualquer hora e pode voltar para a cadeira a qualquer hora.
- **RN-4. Chuveirinho.** O desenho fica acima do dedo e a água bate acima dele: o dedo nunca tampa onde a água bate.
  Só molha cabelo: água no rosto, no pano ou na pia não muda nada.
- **RN-5. O cabelo molhado** fica mais escuro e com brilho, só o cabelo. Rosto, pano, capa e pia não mudam.
- **RN-6. O cabelo se mexe.** Onde a água bate, o cabelo se abre para os lados e volta devagar quando a água sai.
  Com o shampoo ele se mexe menos. Para quem pediu menos movimento no aparelho, o cabelo não se mexe.
- **RN-7. Shampoo.** Em cabelo seco não faz nada. Em cabelo molhado, esfregar faz espuma branca por onde o dedo
  passa. Dedo parado não faz espuma.
- **RN-8. Enxaguar.** A água leva a espuma por onde passa. Sem espuma, o cabelo brilha, toca a comemoração uma vez.
- **RN-9. Voltar.** O cliente volta para a cadeira como estava (bagunçado ou não), com o cabelo molhado na medida
  do que foi molhado (todo molhado, se passou do primeiro passo). Sair sem molhar não muda nada.
- **RN-10. Sons.** Só os que a lista diz, pela peça de som que já existe; nada fica tocando com o dedo fora da tela;
  som desligado, nenhum som.
- **RN-11. Sem a pintura da pia** (não chegou), o botão não aparece e o resto do jogo funciona.
- **RN-12. Nada nomeado no motor.** Cliente e ferramenta da pia estão nas listas de `clients.js`; o motor conhece só
  o que cada ferramenta faz (água, espuma).
- **RN-13. O resto não muda.** Nenhuma ferramenta, som ou tela de hoje muda; o Desafio Rápido não muda.

## 5. Desempenho desde o desenho

Sem banco e sem lista que cresce: não se aplica volume de dados. A tela redesenha só enquanto o dedo está na tela ou
algo ainda se mexe; parada, não redesenha nada. O cabelo que se mexe é redesenhado só perto da água. Orçamento: cada
quadro custa em média até 12 ms na máquina de teste. Pinturas novas: quatro arquivos WebP (até 100 KB cada) e as
cópias PNG na metade do tamanho; são pedidas depois de o jogo estar pronto para escolher o cliente.

## 6. Critérios de aceite

- **CA-1.** Dado um cliente recém-chegado (menina e menino), quando olho a gaveta, então há o botão da pia, com nome
  nas três línguas; quando toco nele, então a tela mostra a pintura da pia desse cliente e o cliente da cadeira some.
- **CA-2.** Dado o cabelo já arrumado, ou uma ferramenta na mão, ou a revelação, então o botão da pia não aparece.
- **CA-3.** Dada a tela da pia, então há chuveirinho, shampoo e voltar para a cadeira, com nome nas três línguas, 44
  pontos ou mais, dentro da tela e sem se cobrirem; o chuveirinho está na mão e o passo é molhar.
- **CA-4.** Dado o chuveirinho, quando o dedo para num ponto, então molha o cabelo 150 pontos acima do dedo e não o
  cabelo embaixo do dedo; quando passo por todo o cabelo, então todo ele fica molhado, o passo vira espumar e o
  shampoo passa para a mão.
- **CA-5.** Dado o cabelo molhado, então na tela ele mudou (mais escuro) e rosto, pano e pia não mudaram.
- **CA-6.** Dada a água batendo no cabelo, então o cabelo se afasta 6 pontos ou mais; 1,5 s depois de tirar o dedo
  está parado e a tela não redesenha mais. Água na pia, fora do cabelo: nada se mexe e nada molha.
- **CA-7.** Dado o shampoo em cabelo seco, quando esfrego, então não há espuma. Em cabelo molhado, então há espuma
  branca por onde o dedo passou; com o dedo parado ela não cresce; esfregando tudo, o passo vira enxaguar.
- **CA-8.** Dada a espuma, quando passo a água, então ela sai por onde a água passou; sem espuma, o passo vira limpo,
  a comemoração toca uma vez e o botão da cadeira pisca.
- **CA-9.** Dado o cabelo lavado, quando toco em voltar, então estou no salão com o mesmo cliente, ainda bagunçado, e
  o cabelo está todo molhado. Dado que não molhei nada, então o cabelo volta seco.
- **CA-10.** Sons: a água toca `water-spray`, o shampoo `cream-plop`; com o dedo fora nada fica tocando; com o som
  desligado nada toca.
- **CA-11.** Em celular em pé pequeno (320 × 568), deitado (844 × 390) e tablet (768 × 1024): o cabelo inteiro está
  na tela, acima dos botões, e o lugar do dedo para molhar a ponta de baixo do cabelo também.
- **CA-12.** Dado o aparelho com menos movimento, então o cabelo não se mexe e a água molha do mesmo jeito.
- **CA-13.** Dado que as pinturas da pia não chegam, então o botão da pia não aparece, não há erro e o pente funciona.
- **CA-14.** Dada a tela da pia, quando vou para a escolha do cliente (botão de início), então a pia some e nenhum
  som fica tocando; sentar outro cliente e voltar à pia começa do zero.
- **CA-15.** Desempenho: parada, a tela não redesenha; molhando, o custo médio do quadro é de até 12 ms.
- **CA-16.** Nenhum erro na página e nada pedido de fora, em todos os testes.

- **CA-17.** Dado o chuveirinho ligado sobre o cabelo, quando o ponteiro é solto fora do palco, em cima de um botão da
  barra, então a água para: nenhum quadro novo é desenhado, nenhum som novo toca, e mexer o ponteiro sem apertar não
  molha nada (RN-10 e seção 5; achado 2 da revisão independente).

## 7. Fora desta versão

Lavar depois de pentear ou de cortar (a pintura da pia mostra o cabelo inteiro); condicionador e toalha; água que
espirra no rosto; som próprio de chuveiro e de espuma (pedido ao SonarONE em `frentes/recados/`); pia para os
clientes que vierem da Purpurina Nova Era; afinar o movimento pelo vídeo de exemplo que o dono vai trazer.

## 8. Histórico

- 28/Dez/2026: ficha escrita.
- 28/Dez/2026: números acertados olhando a tela de perto, antes do código final: a água bate 150 pontos acima do dedo (era 110: o jato ficava curto demais para se ver) e o cabelo se afasta até 22 pontos (era 14: quase não se via). A pia pode ter um pouco da borda fora da tela de cada lado, para o cabelo ficar maior.
- 28/Dez/2026: revisão independente, uma rodada: "não pode publicar", 5 achados reproduzidos (1 alto, 2 médios, 2 baixos). Cada um ganhou teste antes do conserto: o botão da pia na conferência da gaveta (`estudio-agua`, CA-10), o CA-17 novo (soltar o ponteiro em cima da barra), o que se vê na tela em CA-4, CA-6 e CA-8, a peça `wash.js` no vigia de arquivos (RN-12) e três promessas que não tinham teste (a ferramenta seguinte pisca com o dedo ainda na tela, o intervalo dos sons, o cabelo borrifado continua molhado depois de uma ida à pia sem molhar).
