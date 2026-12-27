# Estúdio de Corte da Peluqueria · 0 · Para que serve

**Estado:** proposta, esperando o "pode" do dono. Escrita em 27/Dez/2026. Nada foi construído e nenhum crédito foi gasto.

**De onde vem:** pedido do dono de 27/Dez/2026, o plano que ele colou na conversa e o recado
`frentes/recados/2026-12-27-benchmark-peluqueria.md` (pesquisa de mercado, com as correções das seções 3 e 4).
O que foi pesquisado e medido depois do recado está em `pesquisa-e-medidas.md`, nesta pasta.

Como ler: **Fato** é como as coisas são hoje. **Proposta** é o que sugiro. Tudo é proposta até o dono aprovar.

---

## 1. Para que serve

Um salão de brincar em que a criança corta, penteia, molha, seca e alisa o cabelo de um cliente desenhado, e o cabelo
**muda de forma na hora, onde o dedo passa, e fica como ela deixou**. Esse é o centro do jogo. Todo o resto existe para isso.

## 2. Para quem

- As filhas do dono e crianças da mesma idade, sozinhas, no celular, no tablet e no computador.
- A família junto, sem leitura obrigatória: os gestos são ensinados por uma mão que mostra o movimento.
- Em três idiomas (português, inglês e espanhol), escolhidos na estante, como todo jogo do Bolinho de Chuva.

## 3. O que não muda (regra de ouro do dono)

**Fato:** a Peluqueria de hoje (versão 0.9.0) é o jogo dos itens que caem para pôr no lugar certo. Tem 22 personagens,
35 itens, 12 fundos, modo de TV e de dois jogadores.

**Proposta:** nenhum arquivo da pasta `peluqueria/` é tocado. O jogo de hoje continua igual, com o nome de
**Desafio Rápido**. O Estúdio nasce em pasta própria, ao lado, com página, versão e testes próprios.

## 4. O que ele precisa fazer

1. **Cabelo que se molda.** Cada mecha tem uma forma de descanso. Mexer balança a mecha. A ferramenta muda a forma de
   descanso. Ao soltar, a mecha assenta na forma nova e não volta para a antiga.
2. **Quatro tipos de cabelo desde a primeira versão jogável:** liso, ondulado, cacheado e crespo. O crespo não é extra
   nem fase difícil. Na tela aparece "crespo", sem letras e números e sem escada de melhor para pior. Alisar é estilo,
   nunca conserto.
3. **Comprimento de verdade separado do que aparece.** O cacho encolhe quando seca e estica quando molha. A água devolve
   o cacho ao cabelo alisado. O comprimento real não muda com isso.
4. **Ferramentas de corte:** tesoura reta, tesoura de desbaste, navalha para o pezinho e o contorno, e máquina com
   pentes. Sem pente a máquina deixa cerca de meio milímetro, e isso não é raspado. Pente 1 deixa 3 mm, pente 2 deixa
   6 mm, pente 3 deixa 10 mm e pente 4 deixa 13 mm. Raspado é com a navalha.
5. **Preparo e finalização:** pente ou escova, borrifador, creme ou óleo, secador, chapinha e pomada ou gel. A chapinha
   alisa aos poucos e só funciona em cabelo seco.
6. **Errar faz parte da brincadeira:** botão Desfazer, que volta o gesto inteiro, e Tônico de Crescer Cabelo, que faz
   crescer só onde passa.
7. **Personagem vivo:** a cabeça inclina com o toque e volta, os olhos seguem a ferramenta, piscam, fecham quando algo
   chega perto, e o cliente sorri no final.
8. **Pessoas:** clientes masculino, feminino e neutro, com vários rostos e tons de pele, sempre em desenho.
9. **Cabelo e barba:** do raspado ao muito longo, cores naturais e cores criativas. Barba, bigode, cavanhaque e
   costeletas que dá para aparar.
10. **Dois modos:** Pedido, em que o cliente mostra o que quer, e Livre. No Pedido o cliente reage e conta o que achou.
    Não existe nota ruim.
11. **Sentidos:** pontas de cabelo caindo, sons com botão de mudo e vibração leve opcional.
12. **Telas:** celular em pé, tablet e computador, com o dedo, sem a página rolar nem dar zoom.

Visual: desenho semi-realista, nem infantil demais nem foto. Rosto e ferramentas em desenho vetorial. Cabelo em mechas
desenhadas numa tela de pintura do navegador.

## 5. O que fica de fora desta versão

| Fica de fora | Por quê | Para onde vai |
|---|---|---|
| Foto da criança ou de qualquer pessoa, e provador de corte por foto como o Reface | Regra do dono (só desenho) e lei de proteção de dados de criança | Não entra. A ideia boa do Reface, ver como fica cada corte, vira uma galeria de cortes prontos no personagem |
| Televisão e dois jogadores | O dono pediu celular, tablet e computador | Continua no Desafio Rápido |
| Anúncio, cadastro, compra, cadeado e relógio | O mercado mostrou que é a maior reclamação dos pais | Não entra |
| Cabeça girando para ver a nuca | Cabeça girando com cabelo solto assustou uma das filhas em outro jogo | Só depois, com desenho próprio de costas |
| Inteligência artificial dentro do jogo | O jogo roda inteiro no aparelho, sem internet | Não entra |
| Tranças | Jogo grande por si só | Ideia guardada para depois |

## 6. O que o mercado mostrou (resumo do recado e da pesquisa)

- Já existem jogos parecidos no navegador do celular, então dá para fazer.
- Nenhum jogo encontrado junta, para criança: corte livre, cabelo que se molda, crespo bem feito desde o começo,
  desfazer e tônico juntos, sem anúncio e sem cadastro. Esse é o espaço livre.
- Cabelo obediente vale mais que cabelo realista. O jogo que prometeu realismo no computador foi mal avaliado.
- Mostrar que o cacho encolhe ao secar e estica ao molhar não apareceu em nenhum jogo de criança. Pode ser a marca do
  Estúdio.

## 7. Riscos

1. **Velocidade no celular fraco. É o maior risco.** Medi nesta máquina, que é um pior caso sem placa de vídeo: redesenhar
   o cabelo inteiro a cada quadro não segura a fluidez, e redesenhar só a faixa onde a ferramenta passa segura. Nada foi
   medido em celular de verdade. Por isso o primeiro passo da construção é uma prova só do cabelo, medida no celular do
   dono, no iPad antigo e no tablet Fire.
2. **A passagem da mecha comprida para o raspado** é o ponto mais delicado do desenho. Entra na mesma prova.
3. **Crespo bem desenhado.** A prova parada do crespo precisa ser vista por quem conhece esse cabelo antes de animar.
4. **Som.** No repositório, som novo é do SonarONE. O Estúdio precisa ser bom sem som.
5. **Vibração** não existe no iPhone. É enfeite, nunca aviso importante.
6. **Tamanho.** O Estúdio é desenhado por código, então pesa pouco. A Peluqueria de hoje pesa 50 MB por causa das imagens.

## 8. As etapas, cada uma com o "pode" do dono

| Etapa | O que sai | O que o dono vê |
|---|---|---|
| 0 · Para que serve | Esta página | Este resumo |
| 1 · Esquema de dados | O que o jogo guarda: cliente, mecha, ferramenta, pedido, galeria. Listas em tabela | Uma página curta com as listas |
| 2 · Fluxo | Do gesto ao desenho, desfazer, salvar no aparelho. Onde entram o Pixel e o SonarONE | Um desenho do caminho |
| 3 · Telas | Protótipo no celular em pé, no tablet e no computador, e uma amostra do visual feita por código | Telas para tocar |
| 4 · Construir | Fatias, com ficha e testes antes do código | Uma coisa nova para jogar a cada fatia |

Ordem proposta das fatias da etapa 4, vinda do recado:

1. Prova do cabelo, descartável: uma cabeça simples, um liso e um crespo, pentear, cortar, molhar, desfazer, com medidor
   de velocidade.
2. Um cliente vivo, com tesoura, pente, água, desfazer e tônico, no liso e no crespo.
3. Máquina, pentes, degradê e barba curta.
4. Secador, chapinha, creme e pomada.
5. Mais pessoas, tipos de cabelo, cores e barbas.
6. Modo Pedido, galeria, antes e depois, tesoura de desbaste, sons e acabamento.

## 9. Regras do repositório que valem para o Estúdio

- Jogo inteiro no aparelho, sem internet, em três idiomas, com a língua escolhida só na estante.
- Personagem montado por partes tem teste de alinhamento obrigatório para toda combinação de cliente, cabelo e barba.
- Gráfico que serve a mais de um jogo mora no motor gráfico Pixel. O cabelo fica no Estúdio enquanto só ele usar, com
  aviso ao Pixel na hora da aprovação.
- O toque precisa funcionar no iPad antigo da família, como já foi consertado na Peluqueria de hoje.
- Nenhuma imagem é gerada e nenhum crédito é gasto sem o "pode" do dono, com o custo mostrado antes.

## 10. Perguntas para o dono

1. **Onde o Estúdio mora.** Proposta: pasta própria ao lado da Peluqueria, publicada em endereço próprio enquanto é
   construída. Quando o dono disser que ficou bom, o cartão Peluqueria da estante passa a abrir o Estúdio, e o Estúdio
   tem uma porta "Desafio Rápido" para o jogo de hoje. Se não: dois cartões na estante, um para cada.
2. **Prova do cabelo antes das etapas 1 a 3.** Proposta: sim. É uma página descartável, sem arte final, para medir no
   celular. Se o celular não aguentar, o plano muda, e é melhor saber antes de desenhar o resto. Se não: sigo a ordem
   1, 2, 3 e a prova vem só na etapa 4.
3. **Barba.** Proposta: barba só em cliente masculino, pela regra do dono de 23/Dez. O cliente neutro tem todos os
   cortes e nenhuma barba. Se não: o dono diz o que o neutro pode ter.
4. **Som.** Proposta: escrevo já o pedido para o SonarONE, construo o Estúdio sem som e os sons entram na última
   fatia. Se não: o dono abre uma exceção e os sons são feitos dentro do jogo.

## Histórico

- 27/Dez/2026: página escrita. Esperando o "pode".
