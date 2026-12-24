# Ficha: personagem pintada que anda, na Purpurina Nova Era

App: kids (Bolinho de Chuva) · Unidade: `purpurina-nova` (boneca, desfile, Baladinha, GIF) · Versão base: 0.9.22 · Pendência: #105
Estado: **fatia 1 no jogo (0.10.0), com o "pode" do dono em 23/Dez/2026** ("publicar então"). Fatias 2 a 5: proposta.
Arquivos da fatia 1: `painted-rig.js` (esqueleto e desenho), `painted-show.js` (roupas, cabelos, tempo do desfile e botões), `painted/` (44 imagens), tela `#painted` no `index.html`, teste `teste/pintada.test.js`.

## 1. Para que serve
Hoje a boneca é um desenho montado por código, e o dono achou o andar "não natural". A proposta: a personagem passa a ser uma
**pintura** cortada em peças (cima, pernas com calçado, saia, cabelo) que vestem o mesmo **esqueleto**. O esqueleto anda, para,
faz pose e dá tchau; toda roupa pintada na mesma pose já nasce andando, sem gerar vídeo e sem custo por roupa.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só na Nova Era; a 80's não muda | 🟢 | dono, 23/Dez/2026 |
| RN-2 | Nada entra no jogo antes de o dono aprovar a prova | 🟢 | dono, 23/Dez/2026 |
| RN-3 | Braços, pernas e cintura em proporção normal; o pé que apoia não escorrega; nenhuma perna "fantasma" | 🟢 | dono, Nov e Dez/2026 |
| RN-4 | Toda mudança de movimento é suave (andar, parar, pose), sem salto | 🟢 | dono, Dez/2026 |
| RN-5 | Menos botões e mais roupas | 🟢 | dono, Dez/2026 |
| RN-6 | A boneca de hoje só sai quando a pintada tiver roupa bastante (fatia 2) | 🟡 | recomendação |
| RN-7 | Look guardado continua abrindo: cada peça antiga vira a pintada mais parecida | 🟡 | recomendação |
| RN-8 | Com "menos movimento" ligado, ou sem WebGL, ela aparece parada, inteira e vestida | 🟡 | regra de hoje (modo calmo) |

## 3. O que acontece com o que existe hoje
| Hoje | Destino |
|---|---|
| Menina de 6 a 10 anos | Fatia 1 |
| Vestidos (13), blusas (14), saias (8), calças (9), sapatos (28), cabelos (42) | Entram pintados aos poucos; 12 roupas e 6 cabelos já pintados |
| Cor da pele, do cabelo, dos olhos e da roupa | Ficam, trocadas por código sobre a pintura (**ainda não provado**; primeiro teste da fatia 2) |
| Formato de rosto, nariz, testa, olhos, distância dos olhos e boca (38 opções) | **Saem da Nova Era** (o rosto é pintado); continuam na 80's. Decisão do dono |
| Tipo de corpo (6) | Fatia 4, esticando a malha; até lá, um corpo só |
| Maquiagem, unhas, glitter, adesivo | Fatia 3, como camada sobre o rosto |
| Joias, óculos, laço, chapéu, bolsa, cinto, capa | Fatia 3, presos ao osso certo |
| Menino e as outras idades | Fatia 4: cada um tem a sua pintura de base e o seu esqueleto (base do menino e da criança até 5 anos já pintadas) |
| Bigode, mechas, estampa | Fatia 4, junto com o menino |
| 13 cenários, músicas, foto, TV | Ficam como estão |
| Desfile | Fatia 1: vem do fundo, para, pose, tchau, próxima roupa. **Sem volta de costas** no começo |
| Baladinha e GIF | Fatia 2, com o mesmo esqueleto |

## 4. Fatias (uma por vez, cada uma com o "pode" do dono)
1. **Desfile pintado**: menina, as 12 roupas e os 6 cabelos já pintados, piscar. Aberto pelo botão "👗 Desfile novo" do menu; o desfile de hoje fica como está. Sem tocar em nada, ela troca de roupa sozinha a cada volta; quem escolhe uma roupa ou um cabelo fica com ele.
2. **Estúdio pintado**: a pintada vira a boneca da Nova Era; cores de pele, cabelo e roupa; Baladinha e GIF; looks guardados convertidos.
3. **Acessórios e maquiagem**.
4. **Menino, idades e corpos**.
5. **De costas**: volta completa. A pintura de costas da base encaixou na mesma pose; falta uma de cada roupa.

## 5. Critérios de aceite da fatia 1
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | cada roupa com cada cabelo | desenha parada | uma figura só, sem buraco, sem pedaço solto, pés no chão |
| CA-2 | ela andando | mede o pé de apoio | o pé anda junto com o chão (diferença de até 2 pontos num quadro de 1.280) |
| CA-3 | o desfile inteiro, 60 quadros por segundo | mede cada junta | a mudança de velocidade entre dois quadros não passa de 4 pontos |
| CA-4 | ela em qualquer quadro | mede braços e pernas | o comprimento de cada osso é sempre o mesmo |
| CA-5 | ela parada por 10 s | observa os olhos | pisca, e a pálpebra desce de cima para baixo (sem transparência) |
| CA-6 | uma cor de pele, cabelo ou roupa | troca a cor | muda só aquela parte (**passou para a fatia 2**) |
| CA-7 | "menos movimento" ligado ou WebGL desligado | abre o desfile | ela aparece parada e vestida |
| CA-8 | sem internet, depois de instalado | abre o desfile | tudo aparece |
| CA-9 | botões novos, em PT, EN e ES | toca em cada um | tem o nome certo e faz o que diz |

## 6. Desempenho desde o desenho
| Item | Hoje na prova | Limite |
|---|---|---|
| Peso por peça | 7 a 44 KB (WebP) | 60 KB |
| Peso da fatia 1 (12 roupas, 6 cabelos) | 44 imagens somam 1,1 MB | 1,2 MB, baixado uma vez |
| Peças na memória de vídeo | só as que ela está vestindo | até 9 camadas |
| Tempo por quadro | conta do movimento: 0,5 ms (2,8 ms com o processador 6 vezes mais lento); **pintar na tela ainda não foi medido num celular ou tablet de verdade** | 16 ms num celular comum, 33 ms no tablet Fire |
| Trocar de roupa | 0,1 s (0,7 s com o processador 6 vezes mais lento), com a luz baixa | 1 s |

Medir no tablet Fire é o primeiro passo depois do "pode": se ficar lento, a malha fica mais larga e o quadro menor.

## 7. Segurança e LGPD
Pinturas de personagem inventada, geradas uma vez e servidas pelo próprio site. Nenhuma foto, nenhuma pessoa real, nenhuma chave
e nenhuma chamada externa no jogo. As fotos de referência do dono nunca entram no repositório.

## 8. Fora desta versão
Vídeo gerado, boca que fala, vento, roupa que o usuário desenha, mudança na 80's.

## 9. Histórico
| Data | O que mudou | Quem pediu |
|---|---|---|
| 23/Dez/2026 | Fatia 1 construída e publicada; as cores (CA-6) passam para a fatia 2, para as filhas do dono poderem ver já | Dono ("Você consegue publicar para eu mostrar para minhas filhas", "publicar então") |
| 23/Dez/2026 | Ficha criada como proposta, com a prova pronta | Dono ("Pode", 23/Dez) |
