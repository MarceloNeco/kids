# Ficha: ícones 3D da Purpurina Nova Era

App: kids (Bolinho de Chuva) · Unidade: `purpurina-nova` (estúdio) · Versão base: 0.9.20 · Estado: em construção (visual espera o "aprovado" do dono)
Arquivos: `purpurina-nova/icones/*.webp`, `app.js` (`porIcone`), `estilo.css`, `sw.js`, `teste/icones.test.js` · Pendência: #95

## 1. Para que serve
No estúdio, as 6 abas e as 41 partes (Base, Blush, Vestidos…) mostram um desenho 3D no lugar do emoji do aparelho.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só na Nova Era. A Purpurina 80's é a versão antiga e não muda | 🟢 | dono, 23/Dez/2026 ("só para o Purpurina New Age, não é para mexer no 80") |
| RN-2 | Toda aba e toda parte tem o seu ícone (47); parte nova nasce com ícone | 🟢 | `purpurina/AGENDA.md`, passo 4 |
| RN-3 | Se o desenho não abrir, volta o emoji de antes: nunca fica um botão vazio | 🟢 | `purpurina/AGENDA.md`, passo 4 ("o que ficar feio continua com o emoji") |
| RN-4 | Os ícones ficam guardados no aparelho e funcionam sem internet | 🟢 | dono, 15/Nov/2026 (jogo inteiro no aparelho) |
| RN-5 | O dono vê e aprova antes de publicar | 🟢 | dono, 24/Nov e 23/Dez/2026 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | as listas de abas e partes (`pecas.js`) | confere a pasta `icones/` | há um WebP com transparência para cada uma e nenhum sobrando | `teste/icones.test.js` |
| CA-2 | o `sw.js` | lê a lista de arquivos | os 47 estão lá | idem |
| CA-3 | os 47 arquivos | soma o tamanho | até 400 KB no total | idem |
| CA-4 | estúdio aberto em 360 × 740 e 740 × 360 | passa por todas as abas | toda aba e parte mostra a imagem carregada, inteira dentro do botão, sem tampar o nome | idem (navegador) |
| CA-5 | estúdio aberto | toca numa parte | abre as opções e o nome dela aparece com o mesmo ícone | idem (navegador) |
| CA-6 | os desenhos bloqueados | abre o estúdio | aparecem os emojis | idem (navegador) |

## 4. Desempenho desde o desenho
47 imagens de 128 × 128, cerca de 310 KB, baixadas uma vez com a versão. Cada tela mostra no máximo 6 abas e 14 partes.
Sem consulta, sem banco.

## 5. Segurança e LGPD
Sem chave e sem chamada externa no jogo: são arquivos do próprio site, gerados uma vez. Só bonecos inventados; nenhuma
foto e nenhuma pessoa real.

## 6. Fora desta versão
Emojis dos desafios, das combinações prontas e das miniaturas de roupa (essas já são o desenho da própria personagem).

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 0.9.21 | Ficha criada | Dono |
