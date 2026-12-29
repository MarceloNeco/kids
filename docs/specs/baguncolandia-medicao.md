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
| RN-2 | A medição tem quatro passos, com a palavra em letras grandes e os segundos que faltam: **FIQUE PARADA** (6 s), **PULE 5 VEZES** (12 s), **AGACHE 5 VEZES** (15 s), **FIQUE PARADA** (5 s). O passo muda sozinho; **⏭ Próximo** adianta; **✕ Fechar** desiste |
| RN-3 | Ao começar, a altura em pé é medida de novo (como no começo de uma partida), para o relatório dizer em quanto tempo a criança ficou pronta |
| RN-4 | Em cada passo a tela mostra, ao vivo, quantos pulos e quantas agachadas o jogo viu de cada criança (uma ou duas, conforme "Pessoas" e "Celulares" da sala) |
| RN-5 | No fim aparece o relatório e o botão **📋 Copiar o relatório**. O relatório diz: versão do jogo, aparelho, tela, câmera, quantas crianças; leituras por segundo, tempo de cada leitura, quanto das leituras de duas crianças foi no mesmo quadro; e, de cada criança: quanto das leituras vale, quanto de cada motivo (sem corpo, cortada, longe, torta), em quanto tempo ficou pronta, e pulos e agachadas vistos em cada passo ao lado do certo |
| RN-6 | Um pulo ou uma agachada conta quando começa (uma agachada segurada conta uma vez) e só com a criança pronta |
| RN-7 | Enquanto mede, o jogo continua mandando a leitura para a TV como sempre |
| RN-8 | O relatório não leva nome, foto, endereço nem o código da sala |
| RN-9 | **Limite de leituras:** com a câmera entregando mais de 20 quadros por segundo, o celular lê no máximo cerca de 20 (um quadro que chega menos de 45 ms depois da última leitura é pulado) |
| RN-10 | Textos da tela e do relatório em português, inglês e espanhol |

## 4. Critérios de aceite

| # | Dado | Quando | Então | Teste |
| --- | --- | --- | --- | --- |
| CA-1 | uma medição nova | chegam leituras por 6 s com a criança parada | o passo é "parada", faltam segundos, e depois de 6 s o passo é "pular" | `measure.test.js` |
| CA-2 | o passo "pular" | a leitura mostra 5 pulos | o passo conta 5 pulos e 0 agachada | `measure.test.js` |
| CA-3 | o passo "agachar" | uma agachada é segurada por 2 s | conta 1 | `measure.test.js` |
| CA-4 | uma criança que não está pronta | a leitura diz pulo | não conta | `measure.test.js` |
| CA-5 | qualquer passo | "Próximo" | vai para o passo seguinte; depois do último, acabou | `measure.test.js` |
| CA-6 | uma medição com leituras boas e ruins | pede o relatório | as porcentagens de "vale" e de cada motivo somam 100 e batem com o que entrou | `measure.test.js` |
| CA-7 | leituras a cada 70 ms que custam 30 ms | pede o relatório | diz cerca de 14 leituras por segundo e 30 ms | `measure.test.js` |
| CA-8 | duas crianças | uma pula e a outra não | o pulo é só de quem pulou, e o relatório tem as duas | `measure.test.js` |
| CA-9 | o relatório | em pt, en e es | sai no idioma pedido, com a versão e o aparelho, sem o código da sala | `measure.test.js` |
| CA-10 | sem leitura nenhuma chegando | o relógio anda | os passos mudam mesmo assim e o relatório diz 0 leitura | `measure.test.js` |
| CA-11 | o celular na tela do jogo, esqueleto desligado | toca em 📏 Medir a leitura | o painel abre e avisa para ligar o esqueleto | `pagina.test.js` |
| CA-12 | o painel aberto | toca em ✕ Fechar | o painel some | `pagina.test.js` |
| CA-13 | o botão e o painel | nos três idiomas | têm nome nos três | `pagina.test.js` |
| CA-14 | o leitor de verdade | duas leituras com 20 ms de diferença | a segunda é pulada; 60 ms depois, lê | `pagina.test.js` |
| CA-15 | o celular com câmera de mentira, pareado | faz a medição inteira | sai um relatório com leituras por segundo e os quatro passos | laboratório (sem teste no repositório) |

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
