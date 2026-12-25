# Ficha: Bolinho FM, achar e escolher músicas

App: kids (Bolinho de Chuva) · Unidade: `biblioteca.js` (página Bolinho FM da estante) · Versão: estante 181 · Pendência: #127 · Origem: dono,
25/Dez/2026 ("você tem que ficar indo para baixo para achar (...) as músicas são repetidas (...) chegar, por exemplo, na Purpurina Nova Era, e conseguir
ouvir as músicas cantadas (...) um jeito otimizado para celular, para ser humano")
Estado: pedida pelo dono (25/Dez/2026).

## 1. Para que serve
A página era uma lista só: 341 linhas para 118 músicas, 29 telas de rolagem no celular, e a Nova Era começava na 10ª tela.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Três botões sempre à vista, presos no alto ao rolar: **Cantadas**, **Todas** e **Por jogo**. A página abre em Cantadas | 🟢 | dono, 25/Dez/2026 |
| RN-2 | Nenhuma música aparece duas vezes na mesma lista. Mesma música = mesmo código (`id`) no catálogo; as cópias dos arquivos ficam onde estão | 🟢 | dono; ficha `catalogo-musicas.md`, RN-8 |
| RN-3 | "Por jogo" mostra os jogos com o ícone; um toque abre só as músicas dele, com as cantadas primeiro. No alto da lista, o ícone, o nome e o botão **Outro jogo**, que volta aos jogos (tocar em Por jogo também volta) | 🟢 | dono |
| RN-4 | "Todas" vem em ordem alfabética, com busca por música, autor ou jogo, sem ligar para acento | 🟡 | proposta |
| RN-5 | Tocar em qualquer ponto da linha toca a música. Quando ela acaba, toca a próxima da lista aberta | 🟡 | proposta |
| RN-6 | A música que está tocando fica numa barra no pé da página (anterior, pausar, próxima), mesmo trocando de lista. Vale também para a rádio da estante | 🟡 | proposta |
| RN-7 | "No jogo / Fora" continua, dentro da lista do jogo, com o endereço de arquivo que aquele jogo usa | 🟢 | dono, 14/Nov/2026 |
| RN-8 | Na estante, tocar no nome da música da barra da rádio abre o Bolinho FM | 🟡 | proposta: a barra está sempre à vista, o botão do alto não |
| RN-9 | A tela do DJ não muda: mesmo lugar, mesmo tamanho | 🟢 | dono (mudança nela passa antes pela PIXEL) |
| RN-10 | Quais músicas são cantadas vem do código do jogo (`voz: true` no `som.js` da Nova Era); o contrato do catálogo não muda | 🟢 | organização |
| RN-11 | Sem internet: "Guardar todos" guarda também as cantadas (uma cópia só, na gaveta `purpurinanova-musicas-v1` da própria Nova Era), e o Bolinho FM toca qualquer música que já esteja no aparelho, guardada por ele ou por um jogo. Sozinho (sem o toque no botão), não baixa as cantadas pelo 4G nem com economia de dados | 🟢 | dono, 25/Dez/2026: "Pode guardar as 10 cantadas também" |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste (`teste/bolinho-fm.test.js`) |
|---|---|---|
| CA-1 | Dado o Bolinho FM aberto no celular, então a primeira lista são as 10 cantadas, e pelo menos 4 aparecem sem rolar | sim |
| CA-2 | Quando a pessoa toca em Por jogo e em Purpurina Nova Era, então a primeira da lista é uma cantada e está à vista, sem rolar | sim |
| CA-3 | Em Cantadas, Todas e em cada jogo, nenhuma música se repete, e Todas tem todas as do catálogo que os jogos tocam | sim |
| CA-4 | No celular, Cantadas cabe em 2 telas, cada jogo em 6 e Todas em 10 (eram 29) | sim |
| CA-5 | Rolando qualquer lista, os três botões continuam à vista; ao trocar de lista, ela aparece do começo | sim |
| CA-6 | Buscar sem acento ("verao"), por autor e por jogo ("nova era") acha; sem resultado, a página diz isso | sim |
| CA-7 | A música que acaba chama a próxima da lista; a barra do pé mostra o nome, pausa e troca, e segue tocando ao mudar de lista | sim |
| CA-8 | Com a rádio tocando, a barra do pé mostra a música dela, e tocar nessa música na lista pausa em vez de recomeçar | sim |
| CA-9 | "No jogo / Fora" grava com o endereço do jogo, e só vale para aquele jogo | `teste/biblioteca-musicas.test.js` |
| CA-10 | De 320 a 1366 px, em pé e deitado, nos 3 idiomas: nada rola para o lado, nada cortado, botões de 44 px ou mais | sim |
| CA-11 | Na estante, tocar no nome da música da rádio abre o Bolinho FM | sim |
| CA-13 | Sem internet, o aviso "precisa de internet" continua na música e na barra ao trocar de lista | sim |
| CA-14 | No computador, com teclado: a busca aceita espaço, as setas andam no texto e o Enter aciona os botões da página (o controle da TV, `kids.js`, não pega as teclas); fechada a página, as setas voltam a ser da estante | sim |
| CA-15 | Na barra da rádio da estante, em celular de 320, 360 e 390 px (letras grandes contam como tela menor), nos três idiomas, o nome aparece inteiro: "Bolinho FM" com a rádio parada e o nome de cada música da rádio; os botões continuam com 44 px e a barra não passa de 90 px de altura | sim |
| CA-16 | "Guardar todos" deixa no aparelho as 19 favoritas e as 10 cantadas, estas na gaveta da Nova Era (o jogo não baixa de novo), e diz isso no texto; ao abrir de novo, o painel diz quantas músicas tocam sem internet | sim |
| CA-17 | Atualização automática pelo 4G: as cantadas não baixam sozinhas | sim |
| CA-18 | Sem internet, no Bolinho FM: a cantada guardada toca, a próxima da lista toca em seguida, e uma música guardada só por um jogo também toca | sim |
| CA-12 | Ficou fácil de usar | sem teste: o dono usa |

## 4. Fora do escopo
Tela do DJ e telão; juntar os arquivos repetidos numa pasta só (passo 2 do catálogo); controle remoto da TV dentro desta página.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | estante 181 | Cantadas, Todas e Por jogo, busca, sem repetidas, barra do que está tocando | Dono |
| 25/Dez/2026 | estante 182 | O nome da música na barra da rádio virava "…" no celular com letras grandes (defeito da 181): nome em duas linhas (três no celular menor), setinha na linha de baixo (CA-15) | Print do dono |
| 25/Dez/2026 | estante 183 | "Guardar todos" guarda também as 10 cantadas; sem internet, o Bolinho FM toca tudo o que já está no aparelho (RN-11, CA-16 a CA-18) | Dono |
| 25/Dez/2026 | estante 185 | Nas cantadas, a barra ganhou o botão Letra, e o nome da música abre a letra (ficha `letra-cantadas.md`) | Dono |
