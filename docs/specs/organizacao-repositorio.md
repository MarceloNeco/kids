# Ficha: organização do repositório kids

App: kids (Bolinho de Chuva) · Unidade: `organizacao` · Versão base: estante 115 (08/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026)
Arquivos: `arquitetura.json`, `AGENTS.md`, `.github/workflows/`, `ferramentas/testar.js` · Origem: revisão `docs/revisao-organizacao-08-Dez-2026.md`, seção 12 · Pendência: #78

## 1. Para que serve
Manter o repositório arrumado para qualquer ferramenta de IA ou pessoa: o mapa da arquitetura (ArchONE) bate com o código,
as instruções seguem o bloco comum da plataforma, e os testes rodam sozinhos a cada mudança.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | `arquitetura.json` passa no verificador do contrato v1 e a `versao` é a da estante (`sw.js`, `VERSAO`) | 🟢 | `rootify-one/teste/arquitetura.js` |
| RN-2 | Todo endereço externo chamado pelo código (salas, STUN, IA de foto, YouTube, WhatsApp, Spotify) aparece em `integracoes` | 🟢 | varredura de 08/Dez (regra 10 do `AGENTS.md`) |
| RN-3 | Toda biblioteca copiada no repositório aparece em `dependencias`, com licença | 🟢 | varredura de 08/Dez |
| RN-4 | O bloco comum do `AGENTS.md` é igual ao mestre (`rootify-one/agents-md/AGENTS.template.md`), só muda o nome | 🟢 | mestre v1.0.3 |
| RN-5 | Robô leve (dono, 12/Dez/2026: minutos do GitHub Actions são limitados): no pull request roda só o teste rápido (`node ferramentas/testar.js --rapido`, sem navegador, um trabalho); pull request só de documentos (`*.md`, `docs/`) não roda nada; nada no push no `main` e nenhum horário marcado; a bateria completa (com navegador) roda na conversa antes de todo pull request e, no GitHub, só quando alguém manda à mão | 🟢 | `.github/workflows/testes.yml` |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | o repositório no `main` | roda `node <rootify-one>/teste/arquitetura.js --raiz . arquitetura.json` | "OK: 1 manifesto(s)" | o próprio verificador |
| CA-2 | o `AGENTS.md` | compara o bloco comum com o mestre | igual, versão 1.0.3 | **sem teste** (conferência manual) |
| CA-3 | um pull request que muda código | o GitHub recebe | aparece o resultado do teste rápido na página do PR, em poucos minutos | `.github/workflows/testes.yml` |
| CA-4 | `node ferramentas/testar.js --rapido` | roda | roda só os arquivos que não abrem navegador (nem eles nem os ajudantes `./x.js` que carregam) | **sem teste** (conferido na entrega: 99 de 176 arquivos, ~3 min) |

## 4. Telas e fluxo
Não tem tela: é organização interna.

## 5. Dados
Nenhum dado novo.

## 6. Segurança e LGPD
Nenhuma chave no manifesto nem no robô de testes (os testes não usam internet de fora: chamadas externas são simuladas).

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (8) registro do item; (12) documentos; os outros pontos: não aplicável hoje (não muda o que a criança vê).

## 8. Lacunas e perguntas
Nenhuma.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 08/Dez/2026 | estante 115 | Ficha criada; `arquitetura.json` em dia (RN-1 a RN-3); bloco comum 1.0.3 (RN-4) | Dono (prioridades da revisão) |
| 08/Dez/2026 | estante 115 | Robô de testes no GitHub (RN-5, CA-3): um trabalho por pasta de jogo, um arquivo por vez | Dono (prioridades da revisão) |
| 12/Dez/2026 | estante 127 | Robô leve (RN-5, CA-3, CA-4): no PR só o teste rápido (sem navegador); nada no push no `main`; PR só de documentos não roda; bateria completa na conversa ou à mão. Em dezembro o robô tinha gastado ~4.000 minutos (44 rodadas × 21 trabalhos) | Dono (minutos do GitHub acabaram) |
