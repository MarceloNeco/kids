# Ficha: código das salas com 6 letras

App: kids (Bolinho de Chuva) · Unidade: `codigo-sala` · Versão base: estante 117 (08/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, "Pode")
Arquivos: `vruuum/duelo.js` e `app.js`, `baguncolandia/sala.js` e `app.js`, `batalha-naval/rede.js` e `app.js`,
`peluqueria/sala.js` e `controle.js`, `purpurina-80s/sala.js` e `tv.js`, `quem-e/rede.js` e `app.js`, `rabiscolandia/sala.js`
e `tv.js`, `danca-na-sala.html`, e o `index.html` de cada um · Origem: revisão de código de 08/Dez/2026 · Pendência: #81

## 1. Para que serve
Nos jogos de dois ou mais aparelhos (TV e celulares, ou dois celulares), a sala é encontrada por um código.
Com 4 letras havia cerca de 280 mil combinações, poucas o bastante para alguém de fora chutar códigos até cair numa
sala de criança. Com 6 letras são mais de 140 milhões, e chutar deixa de ser viável.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O código novo de sala tem 6 letras maiúsculas, sem I e O (que parecem 1 e 0) | 🟢 | dono, 08/Dez/2026 |
| RN-2 | O campo de digitar o código aceita 6 letras e só deixa entrar com 6 | 🟢 | dono, 08/Dez/2026 |
| RN-3 | O link de convite (`?duelo=` no Vruuum!, `?sala=` na Batalha Naval) leva o código de 6 letras e já o deixa preenchido | 🟢 | comportamento que já existia |
| RN-4 | Os textos de ajuda e de erro falam "6 letras", em PT, EN e ES | 🟢 | regra de idiomas |
| RN-5 | Vale para os 8 jogos com sala: Vruuum!, Bagunçolândia, Batalha Naval, Peluqueria, Purpurina 80's, Quem é?, Rabiscolândia e Dança na Sala. Desde 24/Dez/2026 também a Purpurina Nova Era (voltou a evoluir). Fora: a `purpurina/` antiga (só redireciona) | 🟢 | a revisão citou 3; os outros 5 tinham o mesmo código de 4 letras |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | qualquer um dos jogos com sala | cria uma sala | o código tem 6 letras, sem I nem O | `vruuum/teste/duelo.test.js`, `batalha-naval/teste/rede.test.js`, `purpurina-80s/teste/tv.test.js`, `peluqueria/teste/pagina.test.js`, `baguncolandia/teste/sala.test.js`, `quem-e/teste/navegador.test.js`, `rabiscolandia/teste/mao-sala.test.js`; Dança na Sala **sem teste** (página única sem testes próprios; conferida no navegador) |
| CA-2 | o Vruuum! | recebe um código com 4, 5 ou 7 letras | recusa | `vruuum/teste/duelo.test.js` |
| CA-3 | a Batalha Naval | abre um convite `?sala=` com 6 letras | o campo já vem com as 6 letras | `batalha-naval/teste/navegador.test.js` |
| CA-4 | a TV e o celular da Peluqueria | o celular digita o código de 6 letras que a TV mostra | entra na sala | `peluqueria/teste/pagina.test.js` (nos outros jogos com TV o modo de teste não abre sala de verdade: **sem teste** de ponta a ponta) |

## 4. Telas e fluxo
O mesmo de antes: só o código fica 2 letras mais comprido, e o campo de digitar aceita 6 letras.
Quem entra pelo QR code ou pelo link do convite não digita nada.

## 5. Dados
Nenhum dado novo. As salas continuam só em memória (canal de tempo real), sem gravar nada.

## 6. Segurança e LGPD
É a correção de segurança desta ficha. Uma sala que já estava aberta com 4 letras quando a versão nova chegou continua
até ser fechada; a próxima já nasce com 6.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (3) idiomas PT/EN/ES; (8) registro do item; (11) versão em cada jogo; (12) documentos.
Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
Ideia da revisão que ficou para depois, se o dono quiser: a sala só aceitar quem entrou nos primeiros minutos.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 08/Dez/2026 | estante 118 | Ficha criada; código das salas de 4 para 6 letras nos 8 jogos com sala | Dono ("Pode", pendência #81) |
