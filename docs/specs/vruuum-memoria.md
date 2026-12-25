# Vruuum!: não travar mais no celular (memória dos desenhos)

Pedido do dono (25/Dez/2026), depois de testar a 2.7.2 no celular: travou no "Próximo" da tela do veículo e, outra vez, no meio da
corrida. "Tem que reproduzir tudo"; "dá uma olhada em como é a lógica de desenvolvimento, de execução". Pendência #132. Vale para o
Vruuum! e o Vruuum! 2.0.

## 1. O que foi medido (tela 360×692, processador 4 vezes mais lento)
| Onde | Medida na 2.7.2 | Por quê |
|---|---|---|
| Abrir o menu | 2 paradas de 1,3 a 1,6 s; 216 desenhos novos, 155 MB | cada fotinho de veículo criava **todos** os quadros da animação, em tamanho grande, para usar um só |
| Cada toque numa cor | parada de 1,3 s, resposta em 2,7 s e **mais 160 MB, nunca devolvidos** | as 37 fotinhos eram refeitas de uma vez, e as antigas ficavam guardadas |
| Largada no 2.0 | 351 MB de desenhos + 173 MB no chip gráfico | os desenhos do menu continuavam guardados na corrida; o cenário 2D também era feito, com o 3D ligado |
| O celular toma de volta a memória do 3D | o 3D não volta nunca mais e o jogo monta o cenário 2D (mais memória) | faltava tratar a volta |
| Um erro num único quadro | a corrida, a demonstração ou a prévia param para sempre | o próximo quadro só era pedido no fim |
| 3.461 corridas simuladas só com as regras (15 milhões de passos) | nenhum erro, nenhuma corrida sem fim | as regras não são a causa |

**Causa, em uma frase:** o jogo pedia ao celular muito mais memória de desenho do que usava, e não sabia se recuperar quando ela faltava;
por isso travava em lugar aleatório.

## 2. Regras
- RN-1: um desenho só é feito quando vai aparecer, no tamanho em que aparece. Quadro de animação que ninguém viu não existe.
- RN-2: fotinhos dos veículos: no máximo 3 por quadro de tela, as visíveis primeiro, e só quando muda o que aparece nelas.
- RN-3: trocar de cor, corpo, piloto ou veículo não aumenta a memória.
- RN-4: no 2.0, com o 3D ligado, o cenário 2D não é montado; se foi, é solto. Imagem que já foi para o chip gráfico é solta.
- RN-5: se o celular derruba o 3D, a corrida segue no desenho simples e o 3D volta sozinho, com imagens de metade do tamanho. Se cair 3
  vezes, fica no desenho simples.
- RN-6: um erro num quadro não para a corrida, a demonstração nem a prévia (o erro continua aparecendo no registro do navegador).
- RN-7: no menu do celular, a corrida de demonstração fica parada atrás (a imagem continua); a prévia roda a até 30 quadros por segundo.
- RN-8: em telas de 120 quadros por segundo, a corrida desenha 60.
- RN-9: na tela do veículo, as barras Velocidade e Curvas nunca ficam cobertas, mesmo com o nome em duas linhas.

## 3. Critérios de aceite (`vruuum-3d/teste/memory.test.js`, nos dois jogos quando couber)
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | o menu aberto na tela do veículo | meço os desenhos guardados | no máximo 90 MB no 2.0 e 130 MB no Vruuum! |
| CA-2 | o menu | troco 6 cores, 2 corpos e 6 veículos | a memória cresce no máximo 10 MB |
| CA-3 | o menu | toco numa cor | nunca mais de 3 fotinhos no mesmo quadro, e as 37 ficam prontas; tocar em "Turbo" não refaz nenhuma |
| CA-4 | a corrida do 2.0 | meço desenhos + chip gráfico | no máximo 260 MB, e nenhum cenário 2D montado |
| CA-5 | a corrida ou o menu do 2.0 | o celular derruba o 3D e devolve | a corrida continua andando e o 3D volta, desenhando de novo |
| CA-6 | corrida, menu e apresentação | o desenho de um quadro dá erro | o quadro seguinte sai e a corrida continua andando |
| CA-7 | celular | abro o menu | a demonstração para; em computador ou TV, continua |
| CA-8 | tela de 120 quadros por segundo | corro | cerca de 60 desenhos por segundo; numa de 60 ou 90, todos |
| CA-9 | 320 a 412 de largura, letra normal e grande, "Bolha Gigante", 3 línguas | abro a tela do veículo e rolo até o fim | nada cobre as barras |

## 4. Desempenho desde o desenho
Volume: 37 veículos, até 12 quadros cada; 2 cenários na memória por vez. Limites: os de CA-1 a CA-4, conferidos pelo teste.

## 5. Quem vê o quê e fora desta versão
Todos veem o mesmo jogo, sem conta e sem dado pessoal. Fora: diminuir os arquivos das imagens; medir num celular de verdade (só o dono consegue).

## 6. Histórico
- 25/Dez/2026: ficha criada.
