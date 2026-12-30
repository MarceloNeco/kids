# Cuidar do Bebê · 1 · Esquema de dados

[← 0 · Para que serve](0-para-que-serve.md) · **etapa 1** · [2 · Fluxo de dados →](2-fluxo-de-dados.md)

**Estado:** aprovada em 29/Dez/2026, **por delegação**. O dono não ia poder acompanhar e pediu, em bloco, que as aprovações
seguissem ("dá os [...] pod aí, porque eu não vou poder ficar olhando"). Ele não respondeu às três perguntas uma por uma: a seção 7
vale como sim, e **ele ainda pode mudar**. Nenhum código do jogo existe.

Como ler: tudo aqui nasceu como proposta e passou a valer com a delegação acima.

---

## 1. Onde o jogo guarda as coisas

- **Listas do jogo:** vêm junto com ele, em arquivos de lista na pasta do jogo. Bebê novo, cuidado novo ou roupa nova é uma linha a
  mais, sem mexer nas regras. Nada é apagado de uma lista: o que sai fica "fora de uso", para um bebê antigo continuar abrindo.
- **O que a criança viveu:** fica só no aparelho dela, num banco do próprio navegador, com o nome do jogo. Nada sobe para a internet.

**Dado de pessoa:** só um campo pode ter, o **nome do bebê**, se a criança digitar em vez de escolher da lista. Ele nunca sai do
aparelho, a não ser no cartão que um adulto decide guardar. O jogo não pede nome, idade nem foto da criança. As "fotos" do álbum são
desenhos.

## 2. Como as listas se ligam

```
Bebê guardado (id do bebê)
  ├─ quem é →            Bebê da lista (o de touca, o clarinho)
  ├─ idade de agora →    Idade
  ├─ manias (duas) →     Mania
  ├─ roupa que veste →   Roupa
  ├─ pedido de agora →   Cuidado
  └─ fotos do álbum →    Marco + Idade + Roupa daquele dia

Cuidado (id do cuidado)
  ├─ em que idades aparece →  Idade
  ├─ passos (2 a 4) →         Gesto + Objeto
  ├─ carinha de antes e de depois →  Carinha
  └─ sons →                   Som (o dono da lista é o SonarONE)

Pintura
  └─ de quem, em que idade, qual carinha →  Bebê da lista + Idade + Carinha
```

## 3. As listas do jogo

| Lista | O que é | Versão 1 | No fim | O que cada linha guarda |
|---|---|---|---|---|
| **Bebê da lista** | Quem a criança pode escolher | 2 | cerca de 6 | cabelo, tom de pele, cor dos olhos, medidas do rosto (onde ficam olhos e boca), fora de uso ou não |
| **Idade** | As seis da página 0 | 2 (a 1 e a 4) | 6 | nome, ordem, posição (deitado, sentado, em pé), quantas noites até a velinha, tela de fundo |
| **Cuidado** | Mamar, fralda, banho, colo, ninar, roupinha, brincar, papinha | 8 | cerca de 40 | em que idades, passos, objeto que brilha, como o corpo pede, a carinha de satisfeito, quanto tempo até pedir de novo |
| **Gesto** | Os sete jeitos do dedo: tocar, arrastar, esfregar, segurar, balançar, girar, puxar | 7 | 7 | duração alvo (2 a 5 segundos), com quanto se completa sozinho (90%) |
| **Objeto** | Mamadeira, fralda, esponja, manta | cerca de 15 | cerca de 60 | desenho, cômodo, idades |
| **Carinha** | Olhos e boca | 6 | cerca de 10 | olhos, boca, quanto dura |
| **Mania** | O que faz aquele bebê ser único | 6 | cerca de 20 | cuidado que ela muda, reação, idades |
| **Marco** | O que vira foto | 8 | cerca de 30 | idade, quando acontece, cena da foto |
| **Roupa** | Todas servem para qualquer bebê | 6 | cerca de 40 | idades, cores, quando é ganha |
| **Nome sugerido** | Para não precisar digitar | cerca de 40 | cerca de 60 | o nome, por idioma |
| **Pintura** | Cada imagem | cerca de 30 | a medir | bebê, idade, carinha, arquivo e cópia para aparelho antigo, conferida de perto (data), como foi feita |
| **Texto de tela** | Português, inglês e espanhol | poucos | poucos | os três idiomas |

## 4. O que fica no aparelho

| Guardado | O que é | Teto |
|---|---|---|
| **Bebê guardado** | Quem é, nome, idade, dia vivido, manias, roupa, pedido de agora, tamanho da plantinha, fotos do álbum, roupas ganhas, data de criação e da última visita | 3 nos berços |
| **Cópia da última noite** | O mesmo bebê, como estava ao dormir; se a atual estragar, vale esta | 1 por bebê |
| **Baú** | Bebês antigos, inteiros, que podem voltar ao berço | 20 |
| **Escolhas** | Som, música, vibração, ajudas já vistas | 1 |

- **Baú cheio:** o jogo não apaga ninguém sozinho. Avisa no canto do adulto e pede para guardar um cartão ou escolher quem sai.
- **Apagar:** só no canto do adulto. O bebê ainda pode ser recuperado por 30 dias.
- **Foto do álbum não é imagem guardada:** é a receita do desenho (idade, roupa, cena, dia), e o jogo pinta de novo. Por isso o bebê
  inteiro cabe em cerca de 5 mil letras, e o cartão do bebê é possível.
- **Todo bebê guardado leva o número do formato**, para uma versão nova do jogo saber abrir um bebê antigo.

## 5. O tempo

O bebê não guarda hora, só **em que dia de vida ele está**. O relógio do aparelho não conta nada: fechado o jogo, nada muda.

| O que acontece | O que muda no guardado |
|---|---|
| Cuidado terminado | O pedido some, vem outro depois de um respiro; roupa ou marco, se houver |
| Sol puxado até a lua | O dia avança um, a cópia da noite é feita, a plantinha cresce um pouco |
| Velinha soprada | A idade avança uma, entra a foto da festa |
| Visita a uma idade passada | Nada: é passeio, e o bebê de agora fica como está |
| Recomeçar | Nasce outro num berço vazio. Só com os três berços cheios um deles, escolhido pela criança, vai inteiro para o baú |

## 6. Tamanho e velocidade

| O quê | Limite proposto |
|---|---|
| Baixar o jogo inteiro na versão 1, com os dois bebês | até 8 milhões de bytes |
| Uma pintura de bebê | até 200 mil bytes |
| Um bebê guardado, sem a cópia | até 20 mil bytes |
| Abrir um bebê com o baú cheio | menos de 1 segundo no tablet |
| Movimento do bebê | sem engasgar no tablet Fire; a página de teste mede |

O teste de volume enche o aparelho com 200 bebês, dez vezes o baú, e confere que tudo abre dentro do limite.

## 7. Perguntas: seguem com sim, e o dono ainda pode mudar

1. **Baú com até 20 bebês antigos**, e nenhum some sozinho? Sim.
2. **Apagado por engano volta por 30 dias?** Sim.
3. **Nome:** escolher de uma lista pronta e também poder digitar, sabendo que o nome só fica no aparelho? Sim.

## 8. Acréscimos de 29/Dez/2026, vindos da revisão das páginas 2 e 3

A revisão achou coisas que as telas usam e esta página não guardava. Entram:

| Onde | O que passa a guardar |
|---|---|
| **Bebê guardado** | tom de pele, cor da manta, noites desde a última velinha, cuidados já feitos hoje, mamadas desde a última fralda |
| **Escolhas** (do adulto) | noites até a velinha: 1, 3 ou 5. Sem escolha, vale o número da lista Idade |
| **Apagados** (novo) | o bebê inteiro e o dia em que foi apagado; sai de vez depois de 30 dias. Não conta nos 20 do baú |

E na linha "Recomeçar" da seção 5: o bebê só vai para o baú se os três berços estiverem cheios.
