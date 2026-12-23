# Ficha: GLUB GLUB 0.1.8 — gente viva, sozinho sem concorrente e dupla cada um no seu celular

App: kids (Bolinho de Chuva) · Jogo: `glub-glub/` · Versão: 0.1.8 (23/Dez/2026) · Estado: pedido do dono (23/Dez/2026)
Arquivos: `glub-glub/arte.js`, `glub-glub/regras.js`, `glub-glub/rede.js` (novo), `glub-glub/app.js`, `glub-glub/index.html`,
`glub-glub/estilo.css`, `glub-glub/img/<juca|lili>-<acena|boceja|coca|comemora|dorme>.webp` (novas) ·
Pendências do jogo: #4 (Entrega 3) e #7 (mais animação)

## 1. Para que serve
O dono pediu (23/Dez/2026): (a) "movimento suave dos dois bonequinhos: piscar os olhos, olhar para a câmera, coçar a
cabeça, bocejar"; (b) sozinho, o outro personagem "não tem que pescar": fica olhando, dormindo, se mexendo; (c) jogar em
dupla "cada um no seu celular", com o código da sala que a outra pessoa digita.

## 2. Regras de negócio
| # | Regra | Fonte |
|---|---|---|
| RN-1 | O Juca e a Lili respiram e balançam o tempo todo (o Juca junto com o barquinho) e piscam os olhos de vez em quando | dono |
| RN-2 | Cinco poses de cada um (acena, boceja, coça a cabeça, comemora, cochila), feitas com IA a partir do desenho de cada um e alinhadas a ele; uma pose entra devagar sobre a outra (0,35 s) | dono |
| RN-3 | Quem joga: comemora quando pega um bicho de 3 pontos ou mais, enche o balde, salva, entrega ou vence o gigante; coça a cabeça quando volta vazio ou perde a linha; boceja ou coça a cabeça depois de alguns segundos parado | dono |
| RN-4 | Sozinho: quem não foi escolhido fica de fora (`fora`): não pesca, não tem anzol, linha, balde nem placar, e não concorre; acena, coça a cabeça, boceja e cochila (com "z" subindo) | dono |
| RN-5 | Sozinho, a tela de fim mostra só quem jogou ("Muito bem! 🎣"), sem "venceu" nem total do time | consequência de RN-4 |
| RN-6 | Sala online: quem cria escolhe o personagem e o nível dele; o código tem 6 letras (peça comum `../sala-rede.js`); quem entra digita o código, fica com o outro personagem e o próprio nível | dono; `sala-rede.md` |
| RN-7 | Só duas pessoas por sala: uma terceira recebe "a sala já está cheia" | — |
| RN-8 | Quem criou a sala é o anfitrião: o lago roda no aparelho dele, que manda uma foto do lago 10 vezes por segundo; o convidado desenha a foto (com movimento suave entre uma e outra) e manda só os toques: 🎣 com o ângulo do anzol que ele viu, e ⬆️ segurando ou soltando | — |
| RN-9 | O lago do convidado tem o formato da tela do anfitrião (faixas nas bordas se for diferente) | — |
| RN-10 | Cada um cola no próprio álbum só o que ele mesmo pescou | — |
| RN-11 | Sem notícia do outro por 10 s, ou se o outro sair: aviso "a conexão caiu" e volta ao começo; "Pescar de novo" de qualquer um começa outra partida para os dois | — |
| RN-12 | Toda mensagem que chega passa pelo `validar` de `rede.js`: só tipos conhecidos, números finitos, bichos que existem; o que vem de fora nunca vira HTML | AGENTS.md, segurança |
| RN-13 | Modo leve (Fire, aparelho fraco) e "reduzir movimento": as poses e a respiração param (desenho parado), como o resto do lago | 0.1.6 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | sozinho com o Juca | a partida roda 20 s | o anzol da Lili não se mexe, ela não tem pedido, pontos nem eventos | `glub-glub/teste/regras.test.js` |
| CA-2 | sozinho com a Lili | aperta 🎣 | mexe o anzol da Lili; o Juca não tem placar nem linha | `glub-glub/teste/pagina.test.js` |
| CA-3 | sozinho | a partida acaba | a tela de fim tem um placar só, "Muito bem! 🎣", sem total do time | `pagina.test.js` |
| CA-4 | sozinho | passam alguns segundos | quem só olha muda de pose sozinho; quem joga comemora ao pegar a baleia; as 10 poses carregam | `pagina.test.js` |
| CA-5 | qualquer pose ou balanço | a cada quadro | a linha sai da ponta da vara desenhada, a menos de 30 unidades da ponta das regras | `pagina.test.js` |
| CA-6 | as 10 poses | o jogo é lido | existem, cada uma com menos de 90 KB, têm caixa e ponta da vara no `arte.js`, crédito no `CREDITOS.md` e estão no `sw.js` | `glub-glub/teste/arquivos.test.js` |
| CA-7 | mensagens de fora | chegam boas e ruins | só as boas passam limpas (tipo, id, números, bichos conhecidos); a foto volta ao lago igual | `glub-glub/teste/rede.test.js` |
| CA-8 | duas abas (`?teste`) | uma cria a sala e a outra digita o código | as duas entram no jogo; o 🎣 do convidado mexe o anzol da Lili no anfitrião e aparece no convidado; uma terceira aba ouve "cheia" | `pagina.test.js` |
| CA-9 | duas abas jogando | a partida acaba | as duas mostram o fim com os dois placares; "Pescar de novo" no convidado começa outra partida nas duas | `pagina.test.js` |
| CA-10 | duas abas jogando | o convidado volta ao começo | o anfitrião avisa que a conexão caiu e volta ao começo | `pagina.test.js` |

## 4. Telas e fluxo
Começo: terceira escolha no "Jeito de jogar": "📱 Online". Com ela, "▶ Pescar!" abre a tela da sala: "🏠 Criar sala" ou
caixa do código + "Entrar". Quem cria vê o código grande e "Esperando…"; quando o outro chega, "▶ Pescar!". Quem entra vê
"Esperando o anfitrião começar…". No jogo, cada um tem só os seus 🎣 e ⬆️, como no sozinho.

## 5. Dados
Nada guardado além do que já existia (preferências e álbum no aparelho). Na sala passam só o lago (posições, pontos,
pedidos) e os toques; nenhum nome, foto ou dado pessoal.

## 6. Segurança e LGPD
Mesma peça e mesma chave pública das outras salas (`sala-rede.md`); nada de vídeo nem voz; tudo passa pelo `validar`.
A CSP do jogo passa a permitir `https://*.supabase.co` e `wss://*.supabase.co`, como a Batalha Naval.

## 7. Diretrizes que valem aqui
Definição de pronto: testes (1), versão e novidades em PT/EN/ES (11), documentos e `arquitetura.json` (12). Login, banco,
termos, e-mail: não aplicável hoje (site aberto sem login; a sala não guarda nada).

## 8. Fora desta versão
TV com celulares de controle (pendência #2); "Jogar pertinho" sem internet; reconectar no meio da partida depois de cair.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 0.1.8 | Ficha criada | Dono |
