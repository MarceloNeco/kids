# Ficha: Dança na Sala em pasta própria, com a proteção da página (CSP)

App: kids (Bolinho de Chuva) · Unidade: `danca-na-sala-pasta` · Versão base: estante 122, Dança na Sala 1.3.10 (09/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026, ordem da revisão de organização; 09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `danca-na-sala/` (`index.html`, `app.js`, `estilo.css`, `manifest.webmanifest`, `icone-512.png`), `danca-na-sala.html` (só redireciona),
`catalogo.js`, `recursos-do-app.json`, `tv-lg/index.html` · Origem: revisão de organização de 08/Dez/2026 (item 7) e revisão
de código (seção 11) · Pendência: #86 e #80 (parte da Dança na Sala)

## 1. Para que serve
A Dança na Sala era o único jogo que morava solto na raiz, num arquivo só de 1.371 linhas, com o estilo e todo o código
dentro da página. Por isso não podia ter a proteção da página (CSP) que os outros jogos têm. Agora ela mora numa pasta
própria, como os outros jogos, com o código e o estilo em arquivos separados e a CSP ligada.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | A Dança na Sala fica em `danca-na-sala/`; a página não tem código nem estilo escritos dentro | 🟢 | revisão de 08/Dez/2026, item 7 |
| RN-2 | A página só roda código do próprio endereço e do YouTube (o tocador), e só conversa com as salas (Supabase), o YouTube e a busca do Google | 🟢 | revisão de código, seção 11 (#80) |
| RN-3 | O endereço antigo `danca-na-sala.html` continua funcionando: leva para a pasta mantendo tudo que vem depois do `?` e do `#` (app da TV LG com `?tv=auto`, convite de sala, link compartilhado do YouTube) | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |
| RN-4 | Quem já instalou o ícone continua com o mesmo app (o manifesto novo mantém o id antigo) | 🟡 | comportamento do Chrome com `id` no manifesto; conferir no celular do dono |
| RN-5 | O jogo continua igual para quem joga | 🟢 | dono, 09/Dez/2026 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a pasta `danca-na-sala/` | é lida | tem a CSP sem `unsafe-eval`, nenhum script nem evento escrito na página, estilo em `estilo.css`, manifesto com o id antigo; catálogo e atalho da TV apontam para a pasta | `teste/danca-pasta.test.js` |
| CA-2 | o endereço antigo com `?teste&sala=ABCDEF#x` | abre | chega em `danca-na-sala/?teste&sala=ABCDEF#x`; as telas da TV, do celular e do "só o celular" abrem sem nada bloqueado pela CSP e sem erro no console | `teste/danca-pasta.test.js` |
| CA-3 | a chave do YouTube | é usada na busca | continua só no cofre, e nenhuma biblioteca vem de fora | `teste/danca-chave.test.js` |
| CA-4 | a navegação, os idiomas e o celular deitado | são conferidos | iguais aos outros jogos | `teste/navegacao.test.js`, `teste/idioma.test.js`, `teste/paisagem.test.js` |
| CA-5 | o ícone já instalado e o app da TV LG já instalado | abrem | abrem a Dança na Sala | **sem teste** automático (precisa do aparelho do dono; o redirecionamento é coberto pelo CA-2) |

## 4. Telas e fluxo
Nenhuma tela muda. Só o endereço: `solverone.com.br/kids/danca-na-sala/` (o antigo leva para ele).

## 5. Dados
Nenhum dado novo. O que a Dança guarda no aparelho (nome, código, títulos, chave no cofre) fica no mesmo endereço do site,
então continua lá.

## 6. Segurança e LGPD
A CSP diminui o estrago de um script estranho na página. A chave do YouTube continua só no cofre. Nenhum vídeo passa pelo
servidor (a câmera vai direto do celular para a TV).

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (5) segurança; (8) registro do item; (11) versão do jogo e da estante; (12) documentos e
`arquitetura.json`. Os outros pontos: não aplicável hoje (não muda tela, texto, dado nem acesso).

## 8. Lacunas e perguntas
- A Dança na Sala precisa de internet: continua sem service worker próprio (usa o da estante, como antes).
- O dono pode conferir no celular e na TV se o ícone instalado e o app da TV LG abrem normalmente (CA-5).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | Dança na Sala 1.3.11; estante 123 | Ficha criada; pasta própria, código e estilo fora da página, CSP, endereço antigo redirecionando | Dono (08 e 09/Dez/2026) |
