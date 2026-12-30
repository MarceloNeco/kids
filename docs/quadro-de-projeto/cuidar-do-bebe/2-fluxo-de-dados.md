# Cuidar do Bebê · 2 · Fluxo de dados

[← 1 · Esquema de dados](1-esquema-de-dados.md) · **etapa 2** · [3 · Telas →](3-telas.md)

**Estado:** proposta de 29/Dez/2026, liberada para a fatia 1 em 30/Dez/2026 (ver a página 3). O código da fatia 1 está em `prova-bebe/`.

Como ler: **Fato** é o que já existe ou foi medido. **Proposta** é o que sugiro. **Aposta** é o que ainda precisa ser provado. Sem
marca, é proposta. Os nomes são os da página 1.

---

## 1. O caminho de um cuidado

```
dedo na tela
   │   (objeto na mão → lista Objeto; jeito do dedo → lista Gesto)
   ▼
regra do cuidado ──► o passo anda (0 a 100%) ──► a tela mostra: olhos seguem, boca abre, leite desce
   │                        │                          (só desenho, nada disso é guardado)
   │                        └── a partir de 90%, completa sozinho
   ▼
cuidado terminado ──► muda o Bebê guardado ──► guarda no aparelho ──► bebê satisfeito ──► respiro ──► próximo pedido
```

- **As regras não conhecem a tela.** O cuidado é uma linha de lista; a regra recebe o bebê, o gesto e o tempo, e devolve o bebê
  mudado. O desenho só lê. Assim cada cuidado é testado sem abrir tela, e cuidado novo é linha nova.
- **Fato:** a página de prova já faz o começo deste caminho com a mamadeira (olhos, boca, leite, 90%, satisfeito).
- **Todo gesto tem versão de toque:** tocar no objeto e depois no bebê vale o mesmo que arrastar.
- **Sair no meio de um cuidado não custa nada:** ao voltar, o bebê está bem, com o mesmo pedido, e o cuidado recomeça.

## 2. Como o jogo escolhe o próximo pedido

| Regra | Por quê |
|---|---|
| Um pedido por vez, sorteado entre os cuidados da idade, nunca o mesmo duas vezes seguidas | Sem repetição e sem barras |
| Depois de mamar vem o arroto; depois de algumas mamadas, a fralda; depois da papinha, limpar | A ordem ensina a rotina de verdade |
| O dia tem cerca de 5 pedidos. Depois deles o bebê boceja, e o sol brilha | Dá um fim natural, sem relógio |
| A criança pode fazer qualquer cuidado fora de hora, e pode puxar o sol antes | O tempo é dela |
| Objeto que não era o pedido: ele vira o rosto, ri e mostra de novo o que queria | Errar tem graça |
| Sem resposta: corpo na hora, balão, objeto que brilha, mãozinha | Página 0, seção 4. Depois da mãozinha ele espera calmo; o choro não cresce |

**Tempos dos avisos.** A pesquisa propunha balão aos 4 e brilho aos 8 segundos; a prova usa 7 e 11. Acertar vendo as meninas: são
números da lista, não do código.

## 3. O dia, a noite e crescer

```
manhã ──► cerca de 5 cuidados ──► sol puxado ──► noite: berço vazio, de barriga para cima, sem touca
  ▲                                                     │  dia + 1, plantinha cresce, cópia da noite
  │                                                     ▼
  └────────────── "mais um dia"  ◄──────── Boa noite ────────►  "tchau" (o bebê dorme e o tempo para)

velinha (depois de umas 3 noites, ou a qualquer hora pelo álbum)
   ──► mostra o bebê de agora e o maior ──► toca no maior ──► festa, foto, idade + 1
                                       └──► toca no de agora ──► continua pequeno
```

- Crescer pede **dois gestos**, para ninguém pular uma idade por toque errado.
- Na versão 1 a velinha leva da idade 1 direto para a 4. **Na última idade que existe não há velinha:** ele fica pequeno, os dias
  seguem e o álbum continua. Quando as idades do meio entrarem, um bebê que já está na 4 continua nela e
  visita as novas pelo álbum.
- Visitar uma idade passada é um passeio: nada muda no guardado.

## 4. O que cada tela busca

| Tela | O que busca | Filtro | Máximo de cada vez |
|---|---|---|---|
| Berçário | o resumo dos **bebês guardados** (retrato, e o nome se já tiver) | os dos berços | 3 |
| Chegada | **bebê da lista** | em uso | 6 |
| Escolher o nome | **nome sugerido** | idioma do aparelho | 12 por vez |
| Quarto e cuidados | um **bebê guardado** inteiro; as **pinturas** dele; os **objetos** do cuidado | o bebê aberto e a idade dele | 1 bebê, 8 pinturas, 3 objetos |
| Boa noite | nada novo | não se aplica | não se aplica |
| Álbum | as **fotos** do bebê, como receitas de desenho | o bebê aberto, uma página | 4 fotos |
| Canto do adulto | o resumo dos bebês do **baú** e dos apagados há menos de 30 dias | do mais novo para o mais antigo | 6 por página |

Só as pinturas de um bebê e de uma idade ficam abertas na memória. As outras já estão no aparelho, fechadas.

## 5. Guardar, copiar e trazer de volta

| Quando | O que acontece |
|---|---|
| Fim de cada cuidado, foto, noite, idade, e ao esconder a tela | grava o bebê inteiro de uma vez; se a gravação falhar no meio, vale a anterior |
| Primeiro cuidado feito | pede ao navegador para não apagar sozinho (a resposta pode ser não, e ninguém é avisado) |
| Noite | troca a cópia da última noite |
| Abrir um bebê estragado | abre a cópia da noite; se as duas falharem, o berço aparece com o bebê da lista, a idade e o nome que der para ler |
| Abrir um bebê de um formato antigo | converte numa cópia, confere, e só então troca |
| Adulto pede o cartão | faz uma imagem com o retrato, o nome e um código para trazer de volta |
| Adulto traz um cartão | confere, mostra o retrato e põe num berço vazio ou no baú; nunca por cima de outro bebê. Sem lugar nenhum, explica e pede para o adulto escolher quem sai |
| Adulto traz de volta um apagado | a mesma regra do cartão |
| Primeira vez no navegador do iPhone, antes do primeiro bebê | cartão discreto para o adulto: "Para o bebê não sumir, ponha o jogo na tela inicial". Dá para fechar e não trava a criança |
| Duas janelas abertas com o mesmo bebê | vale a gravação mais nova; a outra janela relê antes de gravar |

**Fato:** no iPhone, o navegador pode apagar o que um site guardou depois de sete dias sem uso, e o jogo aberto pelo ícone não enxerga
o que foi guardado pelo navegador (`pesquisa-5-usabilidade.md`, 7.1; falta testar num iPhone de hoje).

**Aposta:** caber num QR. A página 1 fala em cerca de 5 mil letras por bebê, e o maior QR guarda pouco menos de 3 mil bytes. O cartão
leva uma versão curta (escolhas e marcos) e é medido com um bebê de álbum cheio. Se não couber ou não for lido, o cartão vem junto
com um arquivo, que sempre funciona.

## 6. Onde entram as outras frentes

| Frente | O que faz aqui | Situação |
|---|---|---|
| **SonarONE** (som) | é dono dos sons do bebê, das cantigas e da peça que toca; o jogo só chama "toque o som tal" | recado a escrever, com a lista de `pesquisa-6-som.md`, seções 7 e 11. O jogo nasce e é testado mudo |
| **Músicas da casa** | a regra pede 10 músicas; há 11 calmas ou fofas no catálogo (mesma pesquisa, seção 2) | só uma serve para ninar; as cantigas dependem do SonarONE |
| **Pixel** (motor gráfico) | recebe o motor do bebê se outro jogo também for usar | mora no jogo enquanto for só daqui |
| **Estante** | cartão, idioma, navegação, guardar no aparelho | peças que já existem, sem mudança |

O jogo não chama nenhum serviço de fora: nem inteligência artificial, nem voz, nem internet depois de baixado.

## 7. Quando algo dá errado

| O que acontece | O que o jogo faz |
|---|---|
| O aparelho não deixa guardar (cheio, janela anônima) | joga igual; o canto do adulto avisa que este bebê não vai ficar guardado e oferece o cartão |
| Uma pintura não abre | tenta de novo; se for uma carinha, segue sem ela; se for o corpo, usa a cópia no formato antigo |
| Aparelho lento | menos nitidez e menos enfeite; o dedo nunca espera |
| Aparelho sem o recurso de movimento | o bebê fica parado, troca de carinha, e todos os cuidados funcionam (a prova já faz) |
| Data do aparelho errada | nada muda, porque o dia do bebê não usa relógio. Só os 30 dias do apagado usam; se a data andar para trás, a contagem espera |

## 8. Tamanho: a conta com o que já foi medido

**Fato:** a prova inteira, um bebê numa idade com quatro carinhas, pesa cerca de 470 mil bytes de pintura.

| Parte da versão 1 | Conta | Total |
|---|---|---|
| 2 bebês em 2 idades (corpo, carinhas, máscara de cor) | 4 × 320 mil | 1,3 milhão |
| Dormindo no berço (3), no colo (4), no ombro (4), no banho (4) | 15 × 150 mil | 2,3 milhões |
| Fundos | 5 × 110 mil | 0,6 milhão |
| Objetos e roupas | 40 × 20 mil | 0,8 milhão |
| Cópias para aparelho sem o formato novo | fora do pacote; baixadas só por quem precisa | 0 |
| Sons | teto a pedir ao SonarONE | 1,2 milhão |
| **Soma** | | **6,2 milhões**, dentro dos 8 da página 1 |

As músicas não entram nesta conta: só a favorita vai para o aparelho, na gaveta comum da casa.

## 9. O que muda nos arquivos de hoje

Tudo mora na pasta do jogo. Fora dela, só o que todo jogo novo pede: a linha no catálogo da estante, a chave em
`recursos-do-app.json`, a linha nos testes comuns, as músicas usadas no catálogo de músicas e a versão da estante. Nenhum outro jogo
muda.

**A pasta é para sempre, porque vira endereço.** Ela recebe o nome do jogo só depois que as meninas escolherem; até lá, o trabalho
fica no endereço de prova (`prova-bebe/`), fora da estante: cada fatia toma ali o lugar da anterior, para a família testar. Quando o
jogo entrar na estante, a página de prova sai. Bebê criado na prova é de teste e não passa para o jogo.
