# Ficha: Dança na Sala na TV de 2021 (navegador antigo)

App: kids (Bolinho de Chuva) · Unidade: `danca-tv-antiga` · Versão base: Dança na Sala 1.3.12 (09/Dez/2026) · Estado: aprovada pelo dono (23/Dez/2026, "pode sim, desde que alinhado com a ponte")
Arquivos: `danca-na-sala/` (`index.html`, `estilo.css`, `app.js`), `libs/supabase-es2019.js` (novo), `teste/danca-old-tv.test.js` (novo) ·
Origem: pesquisa do Motor CamTV de 23/Dez/2026 (`motor-camtv/docs/RELATORIO-rodada-2-TV-rosto-gestos-espelhamento-2026-12-23.md`, seções 1 e 2) ·
Pendência: #93

## 1. Para que serve
A TV LG do dono (65UP7750PSB, webOS 6.5) roda um navegador da geração Chromium 79, de 2019/2021. Nele a Dança na Sala
abria, mas a TV nunca pareava com o celular e a tela ficava fora do lugar. Esta ficha faz o lado da TV funcionar nesse
navegador, sem mudar nada para quem joga no celular.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Todo script que a página da Dança na Sala carrega tem de ser lido por um navegador Chromium 79: sem `?.`, `??` e `??=` | 🟢 | pesquisa CamTV 23/Dez/2026, seção 2.1 (medido) |
| RN-2 | O estilo do lado da TV não usa `inset` nem `gap` em caixas flex (o Chromium 79 ignora os dois) | 🟢 | mesma pesquisa, seção 2.1 (medido) |
| RN-3 | A biblioteca das salas usada pela Dança é uma cópia convertida para a escrita antiga (`libs/supabase-es2019.js`), gerada da mesma `libs/supabase.js`, com a mesma licença; os outros jogos continuam com a cópia de sempre | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos"); AGENTS.md seção 8 (mexer só na pasta do próprio jogo) |
| RN-4 | Nada muda para quem joga no celular ou num navegador novo | 🟢 | dono, 09/Dez/2026 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a página `danca-na-sala/index.html` | seus scripts são lidos | nenhum tem `?.`, `??` ou `??=` | `teste/danca-old-tv.test.js` |
| CA-2 | o `danca-na-sala/estilo.css` | é lido | não tem `inset`; cada regra do lado da TV (`#tv…`, `.tile…`) ou da tela de escolha (`.col`, `.row`) com `gap` em flex tem a mesma distância feita com margem no bloco `@supports not (inset:0)`, que só o navegador antigo lê | `teste/danca-old-tv.test.js` |
| CA-3 | o leitor de escrita do próprio teste | recebe exemplos certos e errados | acusa `a?.b`, `a??b`, `a??=b` e não acusa `a?.5:1`, texto, comentário, modelo de texto nem expressão regular | `teste/danca-old-tv.test.js` |
| CA-4 | a página aberta num Chromium 79 com `?tv=auto` | carrega | nenhum erro de sintaxe; a biblioteca das salas existe; a TV mostra o código e ocupa a tela inteira | sem teste automático no repositório (o Chromium 79 não vem com o Playwright); medido na sessão, resultado no pull request |
| CA-5 | TV e celular em duas abas (`?teste`) num navegador novo | pareiam | tudo como antes: código, cartão com o nome, câmera na TV, sair | `teste/danca-ligacao.test.js` (já existia) |

## 4. Telas e fluxo
Nenhuma tela nova. No navegador antigo a TV passa a mostrar a tela como no novo.

## 5. Dados
Nenhum dado novo. Um arquivo novo de 180 KB (`libs/supabase-es2019.js`), baixado só pela Dança na Sala, que é só online.

## 6. Segurança e LGPD
Nada muda: sem CDN, nenhuma chave nova, a mesma chave pública das salas, a mesma CSP.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (9) retrocompatibilidade (é o assunto da ficha); (11) versão do jogo;
(12) documentos. `arquitetura.json`: sem mudança (a mesma biblioteca, convertida; nenhum endereço novo). Os outros pontos:
não aplicável hoje (não muda tela, dado nem acesso).

## 8. Lacunas e perguntas
- **Não foi testado na TV de verdade.** O Chromium 79 de computador não é o da LG; a LG pode ter desligado funções.
- Os outros jogos com sala (Bagunçolândia, Peluqueria, Vruuum!, Rabiscolândia, Purpurina, Batalha Naval, Quem é?) continuam
  com o mesmo defeito na TV antiga: a peça comum `sala-rede.js` carrega a `libs/supabase.js` nova. Consertar ali muda uma
  peça que todos guardam no aparelho e faz todos baixarem de novo; fica como pendência #94, para decisão do dono.
- Vídeo da câmera na TV antiga (WebRTC): a pesquisa mediu o canal de dados entre um Chromium 79 e um atual; o vídeo não foi medido.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | Dança na Sala 1.3.13 | Ficha criada; biblioteca das salas em escrita antiga; estilo da TV sem `inset` e sem `gap` em flex | dono, 23/Dez/2026 |
