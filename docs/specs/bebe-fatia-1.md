# Ficha · Cuidar do Bebê · fatia 1: um dia inteiro

Item: PENDENCIAS #153. Quadro: `docs/quadro-de-projeto/cuidar-do-bebe/`, página 3, seção 9. Código em `prova-bebe/`, fora da estante.

**De onde vem a ordem.** Em 29/Dez/2026 o dono pediu, em outra conversa, que o trabalho seguisse sem ele acompanhar ("Tem mais
coisas? Se sim, faça"). Ele **não** respondeu às três perguntas da página 3. Por isso esta ficha se divide:

- **Parte A, agora:** as regras do dia e o guardar, sem tela. Não gasta crédito, não muda nada no ar e se desfaz fácil.
- **Parte B, espera o "pode" dele:** as pinturas (créditos), a tela do dia e a publicação no endereço de prova. Não se faz tela com
  desenho improvisado: o bebê da prova dorme de touca e mama deitado, e isso o jogo não pode ensinar.

O nome no segundo dia entra como escolha provisória: na parte A o bebê nasce sem nome, e um nome cabe em qualquer dia.

## 1. Regras de negócio (parte A)

- **RN-1.** As regras não conhecem a tela, nem o relógio, nem o sorteio: recebem o bebê, o que aconteceu e um número sorteado, e
  devolvem **outro** bebê. O que entrou não muda.
- **RN-2.** Cuidado, idade, tempos e ajudas são linhas de lista (`lists.js`). As regras (`day.js`) não citam cuidado pelo nome.
- **RN-3.** O bebê chega embrulhado: embrulhar é o primeiro gesto, rende a primeira foto, e o primeiro pedido é mamar.
- **RN-4.** Um pedido por vez, nunca o mesmo duas vezes seguidas. Depois de mamar vem o colo com arroto. Depois de duas mamadas, a
  fralda vem antes de outra mamada. Mamar nunca é o último pedido do dia, para o arroto não ficar sem vez.
- **RN-5.** Cada cuidado tem passos de 2 a 5 segundos. O passo anda com o dedo; a partir de 90% anda sozinho; solto antes, para onde
  está. Um toque simples faz o passo andar sozinho até o fim.
- **RN-6.** Mamar fora de hora: ele vira o rosto e o pedido continua. Colo e fralda ele aceita sempre, e o pedido também continua.
- **RN-7.** Depois de 5 pedidos atendidos ele pede para dormir. A criança pode puxar o sol antes disso, e pode puxar de volta.
  Se ele estava pedindo colo, por exemplo para arrotar, isso vem antes de ninar, com o sol já baixo.
- **RN-8.** De noite ele é ninado e dorme: o dia avança um, a plantinha cresce um, a contagem do dia zera. Acorda com
  fome; se já mamou duas vezes sem troca, porque o sol foi puxado cedo, acorda pedindo a fralda.
- **RN-9.** Ajuda em degraus, pelo tempo de espera: corpo, balão, objeto que brilha, mãozinha. Dois erros já fazem brilhar; três
  chamam a mãozinha. Depois da mãozinha não há mais nada: ele espera calmo.
- **RN-10.** O bebê é guardado inteiro no aparelho, num banco do navegador. Ao dormir fica uma cópia da noite. Se o bebê estiver
  estragado, vale a cópia; se as duas falharem, volta um bebê novo com quem ele é, o nome e a idade que der para ler
  em qualquer uma das duas.
- **RN-11.** Com duas janelas abertas, vale a gravação mais nova: a janela atrasada não grava por cima e recebe o bebê novo.
- **RN-12.** Um bebê de versão mais nova do que o jogo conhece não é aberto nem regravado. Por isso **toda linha nova em lista
  sobe o número do formato** (`format` em `lists.js`). Linha que sai de uso não é mais pedida, mas quem já a pedia termina.
- **RN-13.** Se o aparelho não deixa guardar, tudo funciona na memória e o jogo sabe que não está guardando.
- **RN-14.** Nenhuma hora entra nas regras. Duas datas ficam guardadas (criado e última visita) e não mudam nada no bebê.

## 2. Critérios de aceite (parte A)

| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | um bebê que acabou de chegar | é embrulhado | há uma foto, a da chegada, e ele pede para mamar; antes disso não pede nada |
| CA-2 | qualquer bebê | uma regra roda | o bebê que entrou continua igual, letra por letra |
| CA-3 | 300 dias sorteados | olho os pedidos | nunca há dois iguais seguidos; depois de mamar vem o colo; nunca há três mamadas sem fralda |
| CA-4 | um passo de cuidado | seguro o dedo | termina entre 2 e 5 segundos; solto em 50% para; solto em 90% termina; um toque basta para terminar |
| CA-5 | um bebê que não pediu para mamar | ofereço o leite | vira o rosto, e nada muda nele |
| CA-6 | um bebê que pediu para mamar | faço a fralda | ele aceita, continua pedindo para mamar, e a conta do dia não anda |
| CA-7 | 5 pedidos atendidos | olho o pedido | é dormir; antes de 5, puxar o sol também leva à noite, e puxar de volta traz o mesmo pedido |
| CA-8 | um bebê de noite | é ninado | dorme; dia, plantinha e noites sobem um; a conta zera; ao acordar pede para mamar, ou a fralda se já mamou duas vezes |
| CA-9 | um pedido esperando | passam os segundos, ou há erros | a ajuda sobe um degrau de cada vez e para na mãozinha |
| CA-10 | as listas | leio | todo cuidado tem passos de 2 a 5 segundos, gesto e objeto que existem; `day.js` não cita cuidado pelo nome; nada ali fala em hora |
| CA-11 | um bebê guardado | fecho e abro a página | volta igual |
| CA-12 | o bebê guardado estragado, com cópia da noite | abro | vem o da noite; sem cópia boa, vem um novo com quem é, nome e idade |
| CA-13 | duas janelas com o mesmo bebê | a atrasada grava | não grava por cima, e recebe o mais novo |
| CA-17 | ele acabou de mamar | puxo o sol | arrota primeiro, depois é ninado; puxar de volta desfaz |
| CA-18 | uma gravação que falhou uma vez, e outra janela que gravou depois | a primeira grava de novo | não passa por cima da outra |
| CA-19 | um cuidado tirado de uso | jogo, e abro quem o pedia | ninguém mais pede; quem já pedia consegue terminar |
| CA-20 | uma lista com linha nova | rodo os testes | falham enquanto o formato não subir |
| CA-14 | um bebê de formato mais novo | abro e tento gravar | não abre, e o que estava guardado continua intacto |
| CA-15 | um aparelho que não deixa guardar | jogo | funciona, e avisa que não está guardando |
| CA-16 | 200 bebês guardados, com 60 dias cada | abro um | leva menos de 1 segundo, e cada um tem menos de 20 mil bytes |

Testes: `prova-bebe/teste/day.test.js` (CA-1 a CA-10, CA-17, CA-19 e CA-20, sem navegador) e `prova-bebe/teste/keep.test.js` (CA-11 a CA-16 e CA-18).

## 3. Parte B, ainda sem critérios

Sete pinturas (página 3, seção 9), a tela do dia, os três idiomas, "menos movimento", teclado, e a troca da página de prova. Os
critérios são escritos quando o dono responder, antes do código.

## 4. Fora desta fatia

Velinha, segunda idade, manias, roupas, banho, papinha, três berços, baú, cartão, sons.

## 5. Histórico

- 29/Dez/2026: ficha criada, parte A.
- 30/Dez/2026: revisão independente ("ainda não"): 5 achados reproduzidos, nenhum alto. Todos consertados, cada um com teste antes
  (CA-17 a CA-20, e casos novos em CA-3, CA-12 e CA-13).
