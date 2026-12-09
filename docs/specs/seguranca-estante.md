# Ficha: proteção da página (CSP) na estante e dois erros sem tratamento

App: kids (Bolinho de Chuva) · Unidade: `seguranca-estante` · Versão base: estante 121 (09/Dez/2026) · Estado: aprovada pelo dono (09/Dez/2026, "pode seguir para os próximos passos sem ficar me perguntando")
Arquivos: `index.html` (raiz), `sw.js` (raiz), `radio.js` ·
Origem: revisão de código de 08/Dez/2026 (`docs/proposta-diretriz-revisao-codigo.md`, seção 11) · Pendência: #80 (parte da estante) e #82

## 1. Para que serve
Os jogos já tinham a política de segurança da página (CSP): o navegador só roda código e só busca arquivos do próprio
endereço. A estante (a página que abre primeiro) não tinha. Agora tem a mesma política dos jogos. Junto, dois erros
que só apareciam no console foram tratados: o ▶ da tela de bloqueio do celular na rádio e o aparelho cheio ao guardar
a estante.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | A estante só roda código do próprio endereço e não busca nada fora dele (sem script na página, sem `eval`) | 🟢 | diretriz, seção de segurança; revisão de 08/Dez/2026 |
| RN-2 | A estante continua igual para quem usa: cartões, rádio, telão, biblioteca de músicas, instalar | 🟢 | dono, 09/Dez/2026 ("não estrague") |
| RN-3 | Erro de tocar música ou de guardar no aparelho não aparece como erro solto no console | 🟢 | revisão de 08/Dez/2026 (#82) |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | o `index.html` da estante | é lido | tem a CSP (só o próprio endereço, sem `unsafe-eval`, sem objeto, sem `base`, sem formulário) e nenhum script ou evento escrito na página | `teste/csp-estante.test.js` |
| CA-2 | a estante no navegador | abre, toca a rádio, abre o telão, a biblioteca de músicas e a ajuda de instalar | nada é bloqueado pela CSP e não há erro no console | `teste/csp-estante.test.js` |
| CA-3 | o ▶ da tela de bloqueio e o aparelho cheio | falham | o erro é tratado em silêncio | **sem teste** automático (simular a tela de bloqueio e o disco cheio no navegador de teste não é confiável); conferido lendo o código |

## 4. Telas e fluxo
Nenhuma tela muda.

## 5. Dados
Nenhum dado novo.

## 6. Segurança e LGPD
A CSP diminui o estrago de um script estranho que entrasse na página. Nenhuma chave na estante.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (5) segurança; (8) registro do item; (11) versão da estante; (12) documentos e
`arquitetura.json`. Os outros pontos: não aplicável hoje (não muda tela, texto, dado nem acesso).

## 8. Lacunas e perguntas
- A Dança na Sala (`danca-na-sala.html`) ainda não tem CSP: o código dela está todo dentro da página (1.000 linhas).
  Entra junto com o item 7 da revisão de organização (Dança na Sala em pasta própria, com o código num arquivo `.js`).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 122 | Ficha criada; CSP na estante; `.catch` no ▶ da tela de bloqueio (`radio.js`) e no guardar da estante (`sw.js`) | Dono (09/Dez/2026) |
