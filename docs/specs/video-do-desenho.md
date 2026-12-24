# Ficha: 🎬 Gravar o desenho em vídeo (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.25 · Estado: pedida pelo dono (24/Dez/2026:
"Pode fazer o botão de gravar o desenho em vídeo"); os detalhes marcados 🟡 são propostas para ele confirmar brincando
Arquivos: `rabiscolandia/video.js` (gravação), `pintura.js` (o "filme": a cena do vídeo), `app.js`, `index.html`, `estilo.css`,
`tour.js` · Pendência: Rabiscolândia #21 · Completa a ficha `dar-vida.md`

## 1. Para que serve
Depois do ✨ Dar vida, a criança quer guardar e mandar para a família o desenho se mexendo. A 📸 foto sai parada. O botão
**🎬 Gravar vídeo** faz um vídeo curto no próprio aparelho.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O botão aparece, com o nome escrito, assim que o desenho ganha vida, ao lado do ✨ Dar vida (no lugar do título, sem cobrir a folha). Sem vida, com tudo parado, na TV ou em navegador que não grava, ele não aparece | 🟡 | proposta (a filha não acha o que fica escondido, PENDENCIAS #9) |
| RN-2 | O vídeo tem 8 segundos, mostra o desenho inteiro (não só o pedaço ampliado na tela) e nada da tela do jogo: sem botões, sem contorno de escolha | 🟡 | proposta |
| RN-3 | Enquanto grava, a pessoa vê o vídeo sendo feito e quanto falta, e pode cancelar (botão ou Voltar do celular) | 🟡 | proposta |
| RN-4 | Pronto, o vídeo toca sozinho na janela e dá para compartilhar (quando o aparelho deixa) ou salvar | 🟢 | dono ("para guardar ou mandar para a família") |
| RN-5 | Nada sai do aparelho sem a pessoa tocar em Compartilhar | 🟢 | privacidade da criança |
| RN-6 | MP4 (o formato que o WhatsApp entende melhor) quando o navegador sabe gravar; senão, WebM. Se um formato falhar na hora, tenta o próximo | 🟡 | mesmo caminho da Purpurina |
| RN-7 | O vídeo sai sem som: áudio da plataforma é do SonarONE | 🟢 | dono, 08/Dez/2026 |
| RN-8 | Sair do jogo no meio (outra tela, telefone) interrompe a gravação, com aviso, e o desenho continua como estava | 🟡 | proposta |
| RN-9 | Gravar nunca muda o desenho guardado | 🟢 | como na foto |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | um desenho sem vida | toco em ✨ Dar vida | o botão 🎬 aparece com nome em PT, EN e ES; com ⏸ Parar, some | `teste/video.test.js` |
| CA-2 | telas de 360×740, 412×860, 860×412 e 1024×768 | o desenho está vivo | 🎬 e ✨ ficam inteiros dentro da tela, com pelo menos 40 px, e sem um cobrir o outro | `teste/video.test.js` |
| CA-3 | desenho com vida | toco em 🎬 | em cerca de 8 s sai um vídeo que toca, com lados pares de até 720 pontos, e em que os quadros mudam | `teste/video.test.js` |
| CA-4 | desenho com vida, parte escolhida e folha ampliada | gravo | o vídeo mostra a folha inteira e não mostra o contorno | `teste/video.test.js` |
| CA-5 | uma coisa que pula ou passeia | gravo | nada sai cortado: a área do vídeo contém o caminho de cada parte | `teste/video.test.js` |
| CA-6 | gravando | toco em Cancelar ou no Voltar | para na hora, não aparece vídeo e a folha volta a se mexer | `teste/video.test.js` |
| CA-7 | gravando | saio do jogo | para, avisa e a folha volta a se mexer | `teste/video.test.js` |
| CA-8 | vídeo pronto | toco em Salvar ou em Compartilhar | baixa (ou entrega ao celular) um arquivo com o nome do jogo e a terminação certa; nenhum pedido vai para a internet | `teste/video.test.js` |
| CA-9 | o navegador recusa o primeiro formato | gravo | sai no formato seguinte; se todos falharem, aviso claro | `teste/video.test.js` |
| CA-10 | navegador que não grava, ou TV | dou vida | o botão não aparece e nada quebra | `teste/video.test.js` |
| CA-11 | desenho com vida | toco em 📸 | a janela da foto também oferece 🎬 | `teste/video.test.js` |

## 4. Telas e fluxo
Título da folha → (com vida) **🎬 Gravar vídeo** → janela "Gravando…" com o vídeo ao vivo, barra e **Cancelar** → janela "Seu vídeo"
com **📤 Compartilhar**, **💾 Salvar no aparelho**, **🎬 Gravar de novo** e **Fechar**. O balão do ✨ Dar vida no passo a passo conta que
o botão existe.

## 5. Dados
Nenhum dado novo guardado: o vídeo existe só na memória até a pessoa salvar ou fechar a janela.

## 6. Desempenho desde o desenho
Lado maior de até 720 pontos, 30 quadros por segundo, 8 s, 5 Mbit/s: até uns 5 MB (medido: menos de 3 MB). Medido em 24/Dez/2026 num
computador sem placa de vídeo e 6× mais lento: 12 quadros por segundo com 1080 pontos e 18 com 720; por isso 720. A folha para de ser desenhada enquanto grava, para o
aparelho fazer uma coisa só. O tempo do movimento é o do relógio: aparelho lento perde quadros, mas não fica em câmera lenta.

## 7. Segurança e LGPD
Tudo no aparelho; sem envio. Se o fundo é uma foto da pessoa, ela aparece no vídeo, como já aparece na 📸 foto. Definição de pronto: testes,
novidades PT/EN/ES, passo a passo e documentos. Não aplicável hoje: termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Som no vídeo; escolher a duração; gravar a criança desenhando (o "replay" do item 7); vídeo pela TV.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.26 | Ficha criada e primeira versão | Dono (24/Dez/2026) |
