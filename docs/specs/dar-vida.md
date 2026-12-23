# Ficha: ✨ Dar vida ao desenho (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.23 · Estado: pedida pelo dono (23/Dez/2026);
publicada pela autorização permanente; os detalhes marcados 🟡 são propostas para ele confirmar brincando
Arquivos: `rabiscolandia/motion.js` (conta do movimento, puro), `rabiscolandia/life.js` (recorta e mostra as partes),
`pintura.js`, `app.js`, `index.html`, `estilo.css`, `tour.js` · Pendência: Rabiscolândia #20

## 1. Para que serve
Pedido do dono: "depois que você terminar o desenho, ou então durante o desenho, você clicar um botão para dar movimento para
o desenho". Um toque no botão **✨ Dar vida** e cada coisa do desenho começa a se mexer do seu jeito. Depois a criança pode
tocar numa parte (ou fazer um círculo em volta dela) e escolher outro movimento. Tudo é calculado no aparelho, sem IA.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Um toque no ✨ Dar vida já põe tudo para mexer, sem escolher nada antes | 🟢 | dono, 23/Dez/2026 |
| RN-2 | Funciona no desenho livre e no livro de colorir, durante ou depois; no pintar por números, depois de terminar | 🟢 livre e livro / 🟡 números | dono; proposta |
| RN-3 | Sem IA, sem internet e sem baixar nada além do próprio jogo | 🟢 | dono ("sem usar inteligência artificial") |
| RN-4 | Nove movimentos: pular, dançar, acenar, girar, pulsar, voar, nadar, passear, tremer; mais ✨ Mágica (cada coisa de um jeito) e ⏸ Parar. Todos à vista de uma vez, com nome escrito | 🟡 | proposta (a filha não achou o que ficava escondido, PENDENCIAS #9) |
| RN-5 | Tocar numa parte escolhe a parte; círculo com o dedo escolhe o que ficou dentro; o movimento tocado vale só para ela. Sem parte escolhida, vale para tudo | 🟡 | proposta |
| RN-6 | Uma parte dentro de outra (o braço do gatinho) acompanha a maior e ainda faz o próprio movimento | 🟡 | proposta |
| RN-7 | No livro de colorir, céu, chão e parede (formas de um lado ao outro da folha) ficam parados e aparecem inteiros atrás do que se mexe | 🟡 | proposta |
| RN-8 | Enquanto a criança desenha, tudo volta ao lugar e espera; meio segundo depois de soltar, volta a mexer. A pintura guardada nunca muda | 🟢 | motor do jogo (o traço tem de sair embaixo do dedo) |
| RN-9 | O movimento fica guardado em Meus desenhos, sai com ↩ e com 🗑️. A 📸 foto sai com o desenho no lugar | 🟡 | proposta |
| RN-10 | Com "reduzir movimento" ligado no aparelho, o movimento é menor, mas acontece, porque a pessoa pediu tocando no botão | 🟡 | proposta |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | cada movimento | passa o tempo | a parte sai do lugar, sem número inválido e sem fugir para longe; com força 0 fica no lugar | `teste/motion.test.js` |
| CA-2 | tinta em dois lugares separados | é dividida | são duas partes; um olho dentro da cara fica com a cara | `teste/motion.test.js` |
| CA-3 | um estado guardado estragado ou de versão antiga | é aberto | o desenho abre, sem movimento | `teste/motion.test.js` |
| CA-4 | um desenho livre | toco em ✨ Dar vida | o botão existe com nome em PT, EN e ES, a folha muda sozinha e aparecem as 12 escolhas, todas dentro da tela, em pé e deitado | `teste/life.test.js` |
| CA-5 | duas coisas na folha | toco numa e escolho ⏸ Parar | só a outra se mexe | `teste/life.test.js` |
| CA-6 | um desenho de colorir | dou vida | o personagem se mexe e o céu, longe dele, fica igual | `teste/life.test.js` |
| CA-7 | o braço circulado | escolho 👋 Acenar | o braço vira uma parte presa ao personagem | `teste/life.test.js` |
| CA-8 | desenho com vida | desenho mais um traço | o traço sai embaixo do dedo e a vida volta depois | `teste/life.test.js` |
| CA-9 | desenho com vida | paro, desfaço, limpo, guardo e abro | a pintura é idêntica à de antes; o movimento volta ao abrir | `teste/life.test.js` |
| CA-10 | folha vazia | toco em ✨ Dar vida | aviso para desenhar primeiro; nada quebra | `teste/life.test.js` |
| CA-11 | os 33 desenhos do livro | dou vida em cada um | todos têm pelo menos uma parte e nenhum erro | `teste/life.test.js` |
| CA-12 | o Voltar do celular | estou escolhendo o movimento | fecha só a escolha; o desenho continua vivo | `teste/life.test.js` |

## 4. Telas e fluxo
Botão **✨ Dar vida** no alto da folha, na linha do título (não cobre o desenho); brilha até ser usado pela primeira vez. Aberto,
a faixa das ferramentas dá lugar às 12 escolhas (6 × 2 em pé, 2 × 6 deitado); a última é **✓ Pronto**. Balão novo no passo a
passo. A janela do fim do pintar por números ganha o mesmo botão.

## 5. Dados
Guardado só no aparelho, dentro do desenho: movimento de tudo e lista de partes (toque, círculo ou formas).

## 6. Desempenho desde o desenho
Recorte feito uma vez a cada mudança, não a cada quadro; no máximo 24 partes e imagens de até 1.600 pontos de lado. Limites
medidos em `teste/life.test.js`: preparar em até 1 s e cada quadro em até 33 ms no computador de teste.

## 7. Segurança e LGPD
Nada sai do aparelho; nenhum dado novo de pessoa. Definição de pronto: testes, novidades PT/EN/ES, passo a passo e documentos.
Não aplicável hoje: termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Gravar o desenho mexendo em vídeo; comando de Dar vida pelo celular de controle da TV; IA. No livro de colorir, o que a criança
rabisca fora das formas (um passarinho no céu) fica parado.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 0.1.24 | Ficha criada e primeira versão | Dono (23/Dez/2026) |
