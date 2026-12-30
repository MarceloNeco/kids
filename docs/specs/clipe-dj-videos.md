# Ficha: vídeos 3D dos DJs do Bolinho FM

App: kids (Bolinho de Chuva) · Unidade: `clipe-dj` · Versão base: estante 116 (08/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026)
Arquivos: `clipe.js` (bloco `CLIPES_VIDEO` e as funções do vídeo), `clipes/dj-*.mp4`, `teste/clipe.test.js` · Pendência: #72

## 1. Para que serve
A tela do DJ (no alto da página do Bolinho FM) e o telão 📺 Clipe da rádio mostram os bichinhos dançando em vídeo 3D,
com volume, luz e sombra. Sem internet continua o desenho em código.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | 3 cenas com todos os bichinhos do desenho: piscina (capivara DJ, guaxinim, coelhinha), discoteca (urso, pinguim, porquinha, sapo), luau (tartaruga, caranguejos) | 🟢 | dono, 08/Dez ("pode colocar todos os personagens e cenários") |
| RN-2 | Cada vídeo começa e termina no mesmo quadro: o laço não dá pulo | 🟢 | dono, 08/Dez |
| RN-3 | O vídeo nunca corta o cenário: no telão aparece inteiro, com fundo escuro em volta | 🟢 | dono, 08/Dez (reprovou o corte) |
| RN-4 | As cenas tocam uma depois da outra; o nome da cena desenhada não aparece por cima do vídeo | 🟢 | dono, 08/Dez ("antes tinham vários cenários") |
| RN-5 | Os bichinhos só mexem com música tocando | 🟢 | dono, 20/Nov |
| RN-6 | H.264 sem som (o tablet Fire não toca HEVC; a música é a da rádio), cada arquivo com menos de 4 MB, fora da gaveta do aparelho | 🟢 | tablet Fire; `sw.js` da raiz |
| RN-7 | Sem internet, ou se o vídeo não abrir, fica o desenho | 🟢 | dono, 08/Dez |
| RN-9 | Na estante, enquanto o vídeo não chega aparece a **foto da mesma cena em 3D**, nunca o desenho antigo | 🟢 | dono, 26/Dez/2026 ("Cadê aqueles bonitos que vocês fizeram? (...) Devolve ele") |
| RN-10 | Cada vídeo é baixado inteiro uma vez e fica no aparelho (gaveta `bolinho-clipes-v1`, 6 MB os três): da segunda vez em diante começa na hora e não gasta internet. Queda no meio: tenta mais 3 vezes | 🟢 | dono, 26/Dez/2026; 4G fraco do print |
| RN-11 | `clipe.js` não muda (peça comum, da PIXEL); fotos e gaveta ficam em `dj-videos.js` e no `sw.js` da estante | 🟢 | combinado com a PIXEL |
| RN-8 | Gerar vídeo pago só com o custo aprovado pelo dono; sem pessoas; crédito em `CREDITOS.md` | 🟢 | Ponte, 08/Dez |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | `clipe.js` | lê `CLIPES_VIDEO` | telinha e rádio com as 3 cenas | `teste/clipe.test.js`, teste 4 |
| CA-2 | os 3 arquivos | confere o formato | H.264, sem som, < 4 MB | teste 4 |
| CA-3 | música tocando na página | a cena acaba | vem a próxima e continua tocando; pausou, o vídeo para | teste 4 |
| CA-4 | telão aberto numa janela larga (1920 × 910) | mostra o vídeo | cabe inteiro, sem nome de cena por cima | teste 4 |
| CA-5 | sem os vídeos (bloqueados) | abre a página e o telão | o desenho anima | testes 2 e 3 |
| CA-6 | os 3 arquivos | compara o último quadro com o primeiro | iguais | **sem teste** automático (conferido com ffmpeg na entrega: 0% de diferença) |
| CA-7 | internet lenta | abre a tela do DJ e o telão | a foto 3D da cena aparece antes do vídeo, sem o desenho por cima, e o vídeo entra quando chega | `teste/dj-videos.test.js` |
| CA-8 | os vídeos já vistos | abre de novo | tocam do aparelho, nenhum é baixado de novo, mesmo com o servidor parado | `teste/dj-videos.test.js` |
| CA-9 | a internet cai no meio | o vídeo está chegando | tenta de novo e toca | `teste/dj-videos.test.js` |
| CA-10 | o botão Letra e a frase da música | o vídeo ou a foto no telão | continuam por cima e funcionando | `teste/dj-videos.test.js` |

## 4. Telas e fluxo
Página do Bolinho FM → tela do DJ (vídeo em 16:9) → toque → telão (vídeo inteiro). Sem novo botão nem texto.

## 5. Dados
Nenhum dado novo.

## 6. Segurança e LGPD
Sem chave, sem chamada externa: os vídeos são arquivos do próprio site.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: testes, documentos, créditos e `arquitetura.json` no mesmo PR; idiomas: não aplicável hoje (sem texto novo).

## 8. Lacunas e perguntas
Nenhuma.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 08/Dez/2026 | estante 116 | Ficha criada; 3 vídeos 3D ligados na tela do DJ e no telão | Dono |
| 26/Dez/2026 | estante 198 | Foto 3D enquanto o vídeo não chega e os vídeos guardados no aparelho (#144). No 4G fraco do dono aparecia só o desenho | Dono |
| 30/Dez/2026 | sem versão (só teste) | O teste do CA-8 passou a esperar de verdade os 3 vídeos guardados no aparelho: a espera antiga seguia sem conferir (passava até pedindo 99 vídeos). Nenhuma regra nem código do jogo mudou | Recado da conversa do bebê |
