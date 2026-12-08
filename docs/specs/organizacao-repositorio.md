# Ficha: organização do repositório kids

App: kids (Bolinho de Chuva) · Unidade: `organizacao` · Versão base: estante 115 (08/Dez/2026) · Estado: aprovada pelo dono (08/Dez/2026)
Arquivos: `arquitetura.json`, `AGENTS.md`, `.github/workflows/` · Origem: revisão `docs/revisao-organizacao-08-Dez-2026.md`, seção 12 · Pendência: #78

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
| RN-5 | Todo pull request e todo push no `main` rodam os testes dos jogos e da estante no GitHub, um arquivo por vez | 🟢 | `.github/workflows/testes.yml` |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | o repositório no `main` | roda `node <rootify-one>/teste/arquitetura.js --raiz . arquitetura.json` | "OK: 1 manifesto(s)" | o próprio verificador |
| CA-2 | o `AGENTS.md` | compara o bloco comum com o mestre | igual, versão 1.0.3 | **sem teste** (conferência manual) |
| CA-3 | um pull request aberto | o GitHub recebe | aparece o resultado dos testes na página do PR | `.github/workflows/testes.yml` |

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
