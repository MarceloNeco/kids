# Ficha: peça comum das salas ao vivo (`sala-rede.js`)

App: kids (Bolinho de Chuva) · Unidade: `sala-rede` · Versão base: estante 123 (09/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, ordem da revisão de organização; 09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `sala-rede.js` (raiz) e a peça de sala de cada jogo: `baguncolandia/sala.js`, `peluqueria/sala.js`,
`purpurina-80s/sala.js`, `rabiscolandia/sala.js`, `vruuum/duelo.js`, `batalha-naval/rede.js`, `quem-e/rede.js`, `glub-glub/rede.js` ·
Origem: revisão de organização de 08/Dez/2026 (item 6) · Pendência: #78 (item 6) e #87

## 1. Para que serve
Os jogos que se jogam em dois ou mais aparelhos (TV e celulares, ou dois celulares) abrem uma "sala ao vivo". O começo
disso estava copiado em dez lugares: o endereço do servidor, a chave pública, o código de 6 letras e o jeito de abrir o
canal. Agora isso mora numa peça só, na raiz. Cada jogo continua com as próprias mensagens e o próprio conferidor
(`validar`), que é o que muda de um jogo para outro.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O endereço do servidor das salas e a chave pública ficam só em `sala-rede.js` | 🟢 | revisão de 08/Dez/2026, item 6 |
| RN-2 | Código da sala: 6 letras, sem I nem O; identificação do jogador: 8 letras minúsculas ou números | 🟢 | `codigo-sala-6-letras.md` |
| RN-3 | Tudo o que chega passa pelo `validar()` do jogo antes de ser usado (a sala é pública) | 🟢 | AGENTS.md, segurança |
| RN-4 | Três caminhos, os mesmos de antes: canal direto do "📶 Jogar pertinho", canal do navegador com `?teste`, e o servidor | 🟢 | Batalha Naval e Quem é? |
| RN-5 | Os jogos continuam iguais para quem joga (mesmo nome de canal, mesmas mensagens, mesmos tempos) | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | o código dos jogos | é lido | só `sala-rede.js` tem o endereço, a chave e cria o cliente das salas (fora as cópias que esperam: Purpurina antiga e Nova Era congelada) | `teste/sala-rede.test.js` |
| CA-2 | cada um dos 7 jogos | é lido | carrega `../sala-rede.js` logo antes da peça de sala e guarda a peça no aparelho (`sw.js`) | `teste/sala-rede.test.js` |
| CA-3 | um código e um jogador novos | são criados | 6 letras sem I nem O; 8 letras minúsculas ou números | `teste/sala-rede.test.js` |
| CA-4 | uma sala aberta no servidor | chega mensagem boa e ruim | só a boa passa, limpa pelo `validar`; o que se manda vai no evento "m"; fechar tira o canal | `teste/sala-rede.test.js` |
| CA-5 | a sala não liga, ou cai depois de ligada | passa o tempo-limite, ou o canal fecha | desiste com TIMED_OUT; avisa o jogo uma vez só (`aoCair`) | `teste/sala-rede.test.js` |
| CA-6 | `?teste` | o jogo abre a sala | usa o canal do navegador; a Bagunçolândia continua no servidor (`local: false`), como antes | `teste/sala-rede.test.js` |
| CA-7 | o "📶 Jogar pertinho" | chega texto | lê o JSON, joga fora o que passa do tamanho e o que não passa no `validar` | `teste/sala-rede.test.js` |
| CA-8 | os 7 jogos e a Dança na Sala | jogam em duas abas (`?teste`) ou pelo pertinho | jogam como antes | `teste/danca-ligacao.test.js` e os testes de cada jogo (`batalha-naval/teste/`, `quem-e/teste/`, `vruuum/teste/`, `peluqueria/teste/`, `rabiscolandia/teste/`, `purpurina-80s/teste/`, `baguncolandia/teste/`) |
| CA-9 | qualquer jogo com sala | abre a sala no servidor de verdade | a proteção da página (CSP, `connect-src`) deixa falar com o servidor das salas (o Vruuum! estava bloqueado até a 1.41.4; o modo `?teste` não mostrava) | `teste/sala-rede.test.js` |

## 4. Telas e fluxo
Nenhuma tela muda.

## 5. Dados
Nenhum dado novo. A peça usa a biblioteca `libs/supabase.js` ao lado dela (pasta comum, ficha `libs-comum.md`).

## 6. Segurança e LGPD
A chave é a publicável, pública por desenho: não abre tabela nenhuma. Nenhum vídeo passa pelo servidor. Mensagem que
chega só é usada depois do `validar` do jogo.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão em cada jogo; (12) documentos e `arquitetura.json`.
Idiomas: a nota de versão de cada jogo nasce em PT, EN e ES. Os outros pontos: não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- **Dança na Sala** passou para a peça comum em 09/Dez/2026 (1.3.12): o `validar` dela só deixa passar as mensagens que o
  próprio jogo manda (`tv`, `join`, `offer`, `answer`, `ice`, `energia`, `estado`, `cmd`, `sair`); o vídeo continua indo
  direto do celular para a TV. Com `?teste`, a TV e o celular se acham em duas abas, sem internet
  (`teste/danca-ligacao.test.js`).
- A Purpurina antiga (`purpurina/`) só redireciona e serve de biblioteca, e a Nova Era está congelada: ficam como estão.
- Diferenças pequenas que a peça igualou, sem mudar o jogo: o Vruuum! sorteava também a letra Q no código (agora não, como
  os outros); a Bagunçolândia às vezes criava jogador com menos de 8 letras (agora sempre 8); no modo de teste as mensagens
  são copiadas como JSON em todos os jogos.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 124; Bagunçolândia 0.8.50, Peluqueria 0.6.19, Purpurina 80's 1.1.3, Rabiscolândia 0.1.22, Vruuum! 1.41.3, Batalha Naval 0.4.4, Quem é? 0.6.7 | Ficha criada; peça `sala-rede.js` na raiz e os 7 jogos usando ela | Dono (08 e 09/Dez/2026) |
| 09/Dez/2026 | estante 127; Dança na Sala 1.3.12 | A Dança na Sala também usa a peça; vigia da ligação celular→TV em duas abas (`teste/danca-ligacao.test.js`) | Dono (09/Dez/2026) |
| 23/Dez/2026 | estante 136; GLUB GLUB 0.1.8 | O GLUB GLUB também abre sala pela peça (dupla cada um no seu celular; ficha `glub-glub-dupla-online.md`) e entra no vigia CA-2 | Dono (23/Dez/2026) |
| 23/Dez/2026 | estante 141 | A peça escolhe `libs/supabase-es2019.js` em navegador antigo (TV de 2021); detalhe em `salas-tv-antiga.md` | Dono (23/Dez/2026) |
