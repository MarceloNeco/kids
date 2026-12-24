# Ficha: continuar meu desenho e festa ao terminar (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.27 · Estado: aprovada pelo dono (24/Dez/2026: "Pode",
em resposta às duas sugestões); os detalhes marcados 🟡 são propostas para ele confirmar brincando
Arquivos: `rabiscolandia/app.js`, `pintura.js`, `index.html`, `estilo.css` · Pendência: Rabiscolândia #23

## 1. Para que serve
O jogo já guarda tudo sozinho, mas para voltar ao desenho a criança precisa descobrir "Meus desenhos". E o fim da pintura por números,
que é o momento mais esperado, tinha só fogos por alguns segundos, muitas vezes com a folha ainda ampliada num cantinho.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O menu mostra, em destaque, o último desenho com a figura dele e **Continuar meu desenho**. Um toque abre do jeito que ficou | 🟢 | dono |
| RN-2 | "Último" é o mexido por último. Pintura por números já terminada não conta: não há o que continuar (ela segue em Meus desenhos) | 🟡 | proposta |
| RN-3 | Sem desenho para continuar, o cartão não aparece | 🟢 | consequência |
| RN-4 | Celular em pé: com o cartão, todos os botões do menu cabem sem rolar. Os botões menores ficam em duas colunas | 🟡 | proposta (regra da plataforma: a tela de começo não rola) |
| RN-5 | O que foi feito até o instante de sair está guardado | 🟢 | consequência |
| RN-6 | Terminou a pintura por números: a folha mostra o desenho inteiro, o personagem dança, com confete e mais fogos, por uns 5 segundos; depois vem a janela "Ficou lindo!" | 🟢 | dono ("o personagem do desenho poderia comemorar") |
| RN-7 | Um toque na folha pula a festa e abre a janela | 🟡 | proposta |
| RN-8 | A festa não muda o desenho: acabou, ele fica parado como estava. Para continuar dançando existe o ✨ Dar vida | 🟡 | proposta |
| RN-9 | Saiu da tela, desfez ou tocou em ✨ Dar vida no meio: a festa acaba e a janela não aparece | 🟡 | proposta |
| RN-10 | Aparelho com "reduzir movimento": sem dança, confete nem fogos; o desenho inteiro e a janela | 🟢 | regra da plataforma |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | nenhum desenho guardado | abro o menu | não há cartão | `teste/continue.test.js` |
| CA-2 | um desenho livre, um do livro e um por números pela metade | saio para o menu e toco no cartão | o cartão tem figura e nome certos e abre o mesmo desenho, sem criar outro em Meus desenhos | `teste/continue.test.js` |
| CA-3 | a pintura por números mais recente está terminada | abro o menu | o cartão mostra o anterior; se não há outro, some; apagar em Meus desenhos também atualiza | `teste/continue.test.js` |
| CA-4 | 360×640, 360×740, 412×780, 412×915, 768×1024, 860×412 e 1024×768, em PT, EN e ES | abro o menu com o cartão | cartão inteiro à vista, com pelo menos 84 pontos de altura; em pé, todos os botões também, sem rolar | `teste/continue.test.js` |
| CA-5 | o jogo está guardando sozinho naquele instante | faço mais um traço, saio e abro na hora outro desenho | o último traço está guardado e nenhum desenho se mistura | `teste/continue.test.js` |
| CA-6 | a folha ampliada, falta uma parte | pinto a última | o desenho aparece inteiro, dança, cai confete e a janela abre em seguida | `teste/party.test.js` |
| CA-7 | a festa | acaba | o desenho está parado e o que fica guardado é igual ao de antes, sem Dar vida ligado | `teste/party.test.js` |
| CA-8 | a festa | toco na folha | a janela abre na hora | `teste/party.test.js` |
| CA-9 | a festa | vou ao menu, desfaço ou toco em ✨ Dar vida | a janela não aparece | `teste/party.test.js` |
| CA-10 | "reduzir movimento" ligado | termino | nada se mexe e a janela abre | `teste/party.test.js` |
| CA-11 | os 33 desenhos | faço a festa | todos dançam | `teste/party.test.js` |

## 4. Telas e fluxo
Em pé: cartão (figura à esquerda, nome à direita) · 3 botões grandes · botões menores em duas colunas. Deitado: cartão à esquerda, botões
à direita. Festa: folha inteira → dança, confete e fogos → janela com ✨ Dar vida, 📸 Salvar foto e Continuar (as de hoje).

## 5. Dados
Nenhum dado novo: usa o que já está guardado no aparelho.

## 6. Desempenho desde o desenho
O menu já lia a lista de desenhos (até 40) para mostrar a quantidade; o cartão usa a mesma leitura e a miniatura pronta. A dança usa as
figuras do ✨ Dar vida, montadas uma vez só; o confete são 90 papeizinhos por quadro.

## 7. Segurança e LGPD
Tudo no aparelho; nada é enviado. Não aplicável hoje: termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Festa no livro de colorir (lá não existe "terminou": a criança é quem decide). Sons novos: a festa usa os que o jogo já tem.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.28 | Ficha criada e primeira versão | Dono (24/Dez/2026) |
