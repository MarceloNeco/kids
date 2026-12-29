# Bagunçolândia: tela de medição da leitura do corpo

Item: PENDENCIAS #148 (estante) · #64 e #68 do `baguncolandia/PENDENCIAS.md` · pedido do dono em 28/Dez/2026: "tela de
medição guiada como a do Inclina!, que produz um relatório que eu colo na conversa". Segunda fatia da revisão da leitura do
corpo (a primeira é `baguncolandia-leitura-do-corpo.md`).

## 1. Para que serve

O dono testa em casa, com as filhas, no celular e na TV de verdade, e traz números em vez de impressão. A tela pede quatro
coisas, uma de cada vez, conta o que o jogo viu e escreve um relatório curto para copiar.

## 2. Quem vê o quê

Só quem está com o celular na mão, na tela do jogo (depois de entrar na sala), com o 🦴 esqueleto ligado. Nada aparece na TV
nesta versão. Nada é gravado nem mandado para lugar nenhum: o relatório é um texto na tela, e só sai do celular se a pessoa
copiar e colar.

## 3. Regras

| # | Regra |
| --- | --- |
| RN-1 | Em ⚙️ Mais, junto do botão do esqueleto, há o botão **📏 Medir a leitura**. Com o esqueleto desligado, ele só avisa "Ligue o 🦴 esqueleto primeiro" |
| RN-2 | A medição tem quatro passos, com a palavra em letras grandes e os segundos que faltam: **FIQUE PARADO** (6 s), **PULE 5 VEZES** (12 s), **AGACHE 5 VEZES** (15 s), **FIQUE PARADO** (5 s). O passo muda sozinho; **⏭ Próximo** adianta; **✕ Fechar** desiste. O Voltar do celular fecha a medição e fica na sala; o 🏠 sai da sala e leva o painel junto |
| RN-3 | Ao começar, a altura em pé é medida de novo (como no começo de uma partida), para o relatório dizer em quanto tempo a criança ficou pronta |
| RN-4 | Em cada passo a tela mostra, ao vivo, quantos pulos e quantas agachadas o jogo viu de cada criança (uma ou duas, conforme "Pessoas" e "Celulares" da sala) |
| RN-5 | No fim aparece o relatório e o botão **📋 Copiar o relatório**. O relatório diz: versão do jogo, aparelho, tela, câmera, quantas crianças; leituras por segundo, tempo de cada leitura, quanto das leituras de duas crianças foi no mesmo quadro; e, de cada criança: quanto das leituras vale, quanto de cada motivo (sem corpo, cortada, longe, torta), em quanto tempo ficou pronta, e pulos e agachadas vistos em cada passo ao lado do certo. Para o número não enganar: o relatório diz **quantas leituras chegaram** e a **maior pausa** sem leitura (contando a espera pela primeira e depois da última); "ms cada" é o tempo de ler **uma** criança; "as duas no mesmo quadro" conta o que o leitor fez em cada imagem, não o que ele pretendia. O botão só diz "Copiado ✓" se o navegador copiou; se recusou, o texto fica marcado e o botão ensina a copiar com o dedo; cada medição começa com o botão limpo |
| RN-6 | Um pulo ou uma agachada conta quando começa (uma agachada segurada conta uma vez) e só com a criança pronta |
| RN-7 | Enquanto mede, o jogo continua mandando a leitura para a TV como sempre |
| RN-8 | O relatório não leva nome, foto, endereço nem o código da sala |
| RN-9 | **Limite de leituras:** com a câmera entregando mais de 20 quadros por segundo, o celular lê cerca de 20 por segundo, na média (o quadro que chega cedo demais depois de uma leitura é pulado; com a câmera a 30, lê dois quadros e pula um). O modo "só o celular" tem o limite dele (15 por segundo) e não muda |
| RN-10 | Textos da tela e do relatório em português, inglês e espanhol |

## 4. Critérios de aceite

| # | Dado | Quando | Então | Teste |
| --- | --- | --- | --- | --- |
| CA-1 | uma medição nova | chegam leituras por 6 s com a criança parada | o passo é "parada", faltam segundos, e depois de 6 s o passo é "pular" | `measure.test.js` |
| CA-2 | o passo "pular" | a leitura mostra 5 pulos | o passo conta 5 pulos e 0 agachada | `measure.test.js` |
| CA-3 | o passo "agachar" | uma agachada é segurada por 2 s | conta 1 | `measure.test.js` |
| CA-4 | uma criança que não está pronta | a leitura diz pulo | não conta | `measure.test.js` |
| CA-5 | qualquer passo | "Próximo" | vai para o passo seguinte, que começa a contar o tempo ali; depois do último, acabou | `measure.test.js` |
| CA-6 | uma medição com leituras boas e ruins | pede o relatório | as porcentagens de "vale" e de cada motivo batem com o que entrou | `measure.test.js` |
| CA-7 | leituras a cada 70 ms que custam 30 ms | pede o relatório | diz cerca de 14 leituras por segundo e 30 ms | `measure.test.js` |
| CA-8 | duas crianças | uma pula e a outra não | o pulo é só de quem pulou, e o relatório tem as duas | `measure.test.js` |
| CA-9 | o relatório | em pt, en e es | sai no idioma pedido, com a versão e o aparelho, sem o código da sala | `measure.test.js` |
| CA-10 | sem leitura nenhuma chegando | o relógio anda | os passos mudam mesmo assim e o relatório diz 0 leitura | `measure.test.js` |
| CA-11 | o celular na tela do jogo, esqueleto desligado | toca em 📏 Medir a leitura | o painel abre e avisa para ligar o esqueleto | `pagina.test.js` |
| CA-11b | o esqueleto ligado | toca em 📏 Medir a leitura e em ⏭ Próximo quatro vezes | os quatro passos aparecem em letras grandes, com os segundos; a altura em pé é medida de novo uma vez; no fim o relatório aparece com leituras de verdade e 📋 Copiar marca o texto | `pagina.test.js` |
| CA-12 | o painel aberto | toca em ✕ Fechar | o painel some | `pagina.test.js` |
| CA-13 | o botão e o painel | nos três idiomas | têm nome nos três | `pagina.test.js` |
| CA-14 | o leitor de verdade | duas leituras com 20 ms de diferença | a segunda é pulada; 60 ms depois, lê | `pagina.test.js` |
| CA-15 | o celular com câmera de mentira, pareado com a TV em Chromium 79 | faz a medição inteira, com uma e com duas pessoas | sai um relatório com leituras por segundo e os quatro passos, e a TV continua recebendo a leitura | laboratório (sem teste no repositório) |
| CA-16 | o relógio da medição | não começa do zero, ou anda para trás | os passos e o tempo até ficar pronta são contados do começo da medição; relógio para trás não muda nada | `measure.test.js` |
| CA-18 | leituras só nos primeiros 5 s de uma medição de 38 s | pede o relatório | diz quantas leituras chegaram e a maior pausa (33,0 s), nos três idiomas | `measure.test.js` |
| CA-19 | a medição aberta | Voltar do celular | o painel fecha e a pessoa continua na sala; ✕ Fechar não deixa um Voltar sobrando; 🏠 sai da sala e leva o painel | `pagina.test.js` |
| CA-20 | uma cópia que o navegador recusa; e uma segunda medição | toca em 📋 Copiar; abre de novo | não diz "Copiado"; o botão começa limpo | `pagina.test.js` |
| CA-21 | duas crianças na sala | uma pula | a contagem ao vivo mostra o pulo só de quem pulou; o passo muda sozinho quando o tempo acaba; o relatório tem as duas | `pagina.test.js` |
| CA-22 | o leitor de verdade, dois jogadores, ninguém na imagem | lê | "as duas no mesmo quadro" é não | `pagina.test.js` |
| CA-17 | a tela da medição | celular em pé (390 e 320 de largura) e deitado (780 x 360, 667 x 375) | a palavra, a contagem, o relatório e os botões cabem, sem ficar debaixo do botão 🏠 | visto por foto no laboratório (sem teste no repositório) |

## 5. Desempenho desde o desenho

Nada de tabela, consulta ou rede. A medição soma alguns números a cada leitura (no máximo 20 por segundo) e redesenha duas
linhas de texto 4 vezes por segundo. Nada é guardado no aparelho.

## 6. Fora desta versão

- Avisos em letras grandes na TV ("CHEGA PRA TRÁS", "CADÊ VOCÊ?") e as instruções da medição na TV.
- Atraso do celular até a TV e quadros por segundo da TV dentro do relatório (a TV já mostra os quadros em `?debug`).
- O passo "as duas juntas" como passo separado: com duas crianças, os quatro passos já valem para as duas ao mesmo tempo.
- Som ou voz na medição (áudio é do SonarONE).

## 7. Histórico

- 29/Dez/2026: ficha criada.
- 29/Dez/2026: construído na Bagunçolândia 0.9.1. Testes escritos antes do código e guardados vermelhos (`measure.test.js` e
  o bloco "medição" do `pagina.test.js`). Dois defeitos eram do teste e foram corrigidos nele: não respondia "sim" à pergunta
  de baixar o esqueleto, e o navegador de teste falava inglês. Teste do teste: 21 erros plantados nas regras e 11 na tela e no
  leitor, um por vez (os números finais estão no pull request). No laboratório (CA-15): par TV em Chromium 79 + celular com
  vídeo de duas pessoas, medição inteira com uma e com duas, relatório certo; em 38 s de medição a TV recebeu 382 leituras.
  A palavra é "FIQUE PARADO", igual ao aviso que o jogo já dava.
- 29/Dez/2026, revisão independente (uma vez, no fim, com os testes verdes, por uma conversa nova em outro modelo): "pode
  publicar", 6 achados reproduzidos (1 médio, 5 baixos) e 1 incerto. Acima do limite de 5 do método, a fatia foi partida.
  Consertados aqui, cada um com teste vermelho antes: o Voltar e o 🏠 com a medição aberta (CA-19); "Copiado ✓" sem ter
  copiado e o botão que não voltava ao normal (CA-20); "as duas no mesmo quadro" que mostrava a intenção do leitor (CA-22);
  o relatório que não mostrava que as leituras pararam no meio (CA-18); e três regras que não tinham teste de tela, com o
  código já certo (CA-21). O incerto virou texto desta ficha (RN-5: "ms cada" é o tempo de ler uma criança). Ficaram para
  depois (#71 do jogo): um teste que separe o limite de 20 leituras por segundo de um limite simples de 50 ms (o código está
  certo; o teste é que não distingue) e um teste no repositório para "a tela cabe" (CA-17).
