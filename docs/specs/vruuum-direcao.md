# Ficha: Vruuum! 2.0, dirigir melhor

App: kids (Bolinho de Chuva) · Unidade: `vruuum-3d/` (código em `vruuum/`, ligado por `VruuumEdicao.plus`) · Versão base: 2.4.0 ·
Estado: aprovada pelo dono (24/Dez/2026, "Pode fazer a fase 1 e publicar") · PENDENCIAS #118 · Teste: `vruuum-3d/teste/drive.test.js`

## 1. Para que serve
Deixar o carro mais gostoso de dirigir, para quem está aprendendo e para quem já sabe. O **Vruuum! original não muda**.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Volante macio: o carro obedece já no primeiro instante, chega à força toda em 0,1 s e, ao soltar, endireita em 0,15 s em vez de parar seco | 🟢 | dono |
| RN-2 | Ajuda que se adapta: um valor de 0 a 1 por jogador. Sobe a cada batida, cone, lama ou segundo fora da estrada; desce devagar para quem vai bem | 🟢 | dono |
| RN-3 | O que a ajuda faz: segura o carro perto da beirada, puxa menos para fora na curva, perdoa raspão em cone e carro, pega estrela e caixa um pouco mais de longe. Nunca dirige sozinha e nunca fecha o caminho do atalho dourado | 🟢 | dono + proposta |
| RN-4 | Limites por nível: Criança 0,25 a 1 (começa em 0,5, com o mesmo puxão para a pista de antes); Normal 0 a 0,7 (começa em 0,1); Turbo 0 a 0,4 (começa em 0) | 🟡 | proposta: ajustar quando o dono vir as crianças jogando |
| RN-5 | A ajuda fica guardada no aparelho, por nível, só quando corre uma pessoa (`vruuum.ajuda`). Nenhum dado pessoal | 🟢 | proposta |
| RN-6 | Batida que não desanima: o rodopio é mais curto, o carro vai para o lado livre, sai com um empurrãozinho ("VAMOS!") e por 2 s não bate de novo (um brilho embaixo do carro mostra). Cone, lama e grama freiam menos e o carro logo recupera | 🟢 | dono |
| RN-7 | Pontos e estrelas perdidos na batida continuam iguais | 🟢 | regra do Vruuum! |
| RN-8 | Palavras e pontos que sobem em cima do carro nunca ficam um em cima do outro: o novo empurra os de antes para cima | 🟢 | RN-2 da ficha de jogabilidade |

## 3. Critérios de aceite
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | o carro reto | aperto para um lado, solto e aperto para o outro | anda já no primeiro quadro, chega à força toda em até 0,1 s, para em até 0,2 s sem voltar para trás, e troca de lado em até 0,1 s; no Vruuum! 1 é tudo como antes |
| CA-2 | os três níveis | bato muito, ou corro limpo | a ajuda sobe ou desce dentro dos limites do nível |
| CA-3 | alguém que demora para reagir, 300 corridas | corre com ajuda cheia e sem ajuda | com ajuda fica menos tempo fora da estrada e bate menos |
| CA-4 | a ajuda cheia e qualquer atalho dourado, 15 pistas por nível | viro para ele | entro no atalho, mesmo derrapando (na 2.4.0, derrapar prendia o carro na beirada em boa parte deles) |
| CA-5 | um carro na frente | bato nele e não mexo mais | uma batida só; em até 2 s estou acima de 80% da velocidade, dentro da estrada; o empurrão vem uma vez; no Vruuum! 1 a batida é como antes |
| CA-6 | um cone, ou a grama | passo por eles | o carro freia, e em até 1,2 s volta a 95% da velocidade |
| CA-7 | uma corrida de uma pessoa que termina | começo outra, mesmo depois de recarregar | a ajuda guardada vale, por nível; valor estragado é ignorado; com duas pessoas nada é guardado |
| CA-8 | a corrida depois da batida, em PT, EN e ES | olho | leio "VAMOS!" e "Opa!", e nenhuma palavra nem ponto fica em cima do outro, e o brilho aparece embaixo do carro |

## 4. Desempenho desde o desenho
Só contas: nada novo é baixado nem desenhado (o brilho usa a luz que já existe embaixo do carro). Guarda um registro com três números no aparelho.

## 5. Fora desta fase
Carro fantasma, garagem, escolher o mundo, rastros e poeira, chão molhado, replay: propostos ao dono, não aprovados ainda.

## 6. Histórico
- 24/Dez/2026: ficha criada.
- 24/Dez/2026: publicada na 2.5.0 (Vruuum! 1.44.6, estante 166).
