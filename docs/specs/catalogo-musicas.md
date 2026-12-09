# Ficha: catálogo único de músicas

App: kids (Bolinho de Chuva) · Unidade: `catalogo-musicas` · Versão base: estante 119 (09/Dez/2026) · Estado: aprovada pelo dono (09/Dez/2026: "tem músicas que são incomuns, tem músicas que só tocam na landing page (...) tem que ser organizado de uma forma mais estruturada"; "o que for possível organizar, vamos organizar")
Arquivos: `musicas/catalogo.json` (novo), `teste/catalogo-musicas.test.js` (novo), `ferramentas/biblioteca-musicas.js`,
`biblioteca-musicas.js` (gerado), `teste/regra-musica.test.js` · Origem: revisão de organização de 08/Dez/2026, item 5 ·
Pendência: #78 (item 5) e #84

## 1. Para que serve
As 129 músicas gravadas do Bolinho estão espalhadas em 7 pastas (`musicas/` da estante e `musicas/` de 6 jogos), e cada
jogo aponta para as pastas dos outros. Não havia um lugar só que dissesse, de cada música: onde está, quem é o autor,
qual a licença, quais jogos tocam, de quem é a favorita (a que toca sem internet) e se ela é só de um jogo,
compartilhada, só da rádio da estante ou aposentada. O catálogo `musicas/catalogo.json` é esse lugar, e um vigia confere
sozinho que ele bate com o que cada jogo toca de verdade.

Este é o passo 1. O passo 2 (outra ficha, depois) junta os arquivos numa pasta só e tira as cópias repetidas.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Cada MP3 de uma pasta `musicas/` tem exatamente uma linha no catálogo, com nome, autor e licença | 🟢 | dono, 09/Dez/2026 |
| RN-2 | O uso de cada música é um de quatro: `one-game` (um jogo só), `shared` (mais de um jogo, ou um jogo e a rádio), `shelf-only` (só a rádio da estante, Bolinho FM) e `retired` (som de videogame, fora de todas as listas; o arquivo fica guardado) | 🟢 | dono, 09/Dez/2026; regra da música de 06/Nov/2026 |
| RN-3 | `games` e `favoriteOf` não são opinião: são o que o código dos jogos e o `trilha.js` tocam; o vigia reprova se divergirem | 🟢 | organização (um lugar só, conferido) |
| RN-4 | Nome, autor e licença da 🎵 Biblioteca da estante vêm do catálogo (antes eram adivinhados dos CREDITOS.md) | 🟢 | organização |
| RN-5 | A lista de músicas "de videogame" que nunca tocam vem do catálogo (`retired`) | 🟢 | regra da música, 06/Nov/2026 |
| RN-6 | Música nova composta pelo SonarONE entra como arquivo + uma linha no catálogo (licença e crédito) | 🟡 | combinado na Ponte, 09/Dez/2026 (formato a confirmar com o SonarONE) |
| RN-7 | Nada muda no que toca: os jogos continuam com as mesmas listas, a mesma ordem sorteada e a mesma favorita | 🟢 | dono ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | as pastas `musicas/` | o vigia roda | cada MP3 tem uma linha, e cada linha aponta para um arquivo que existe | `teste/catalogo-musicas.test.js` |
| CA-2 | o catálogo | o vigia roda | toda música tem nome, autor e licença conhecida (CC0, CC BY 4.0, CC BY-SA 3.0 ou 4.0) | `teste/catalogo-musicas.test.js` |
| CA-3 | o código dos jogos (listas dos tocadores, Purpurina 80's e Nova Era, Jogoteca) | o vigia roda | `games` de cada música é exatamente quem toca | `teste/catalogo-musicas.test.js` |
| CA-4 | a lista de jogos de uma música | o vigia roda | `use` combina com ela (0 jogos = retired; 1 = one-game ou shelf-only; 2+ = shared) | `teste/catalogo-musicas.test.js` |
| CA-5 | as favoritas do `trilha.js` | o vigia roda | `favoriteOf` bate, e a favorita é tocada pelo próprio jogo | `teste/catalogo-musicas.test.js` |
| CA-6 | a 🎵 Biblioteca da estante | é gerada | usa nome, autor e licença do catálogo ("Carefree" e "Fluffing a Duck" deixam de aparecer como "Scheming Weasel") | `teste/biblioteca-musicas.test.js` (a biblioteca gerada é igual à publicada) |
| CA-7 | as músicas aposentadas | a regra da música roda | nenhuma está em lista de jogo nem é favorita | `teste/regra-musica.test.js` |

## 4. Telas e fluxo
Nenhuma tela nova. Na 🎵 Biblioteca de músicas da estante, duas músicas passam a mostrar o nome certo.

## 5. Dados
Arquivo `musicas/catalogo.json` (contrato `music-catalog/1`): `songs[]` com `file`, `title`, `author`, `license`, `use`,
`games`, `favoriteOf`. Retrato de 09/Dez/2026: 129 músicas; 10 só da estante, 23 de um jogo, 88 compartilhadas,
8 aposentadas (7 gravações; a Laserpack tem duas cópias). Nada é gravado no aparelho.

## 6. Segurança e LGPD
Sem dado pessoal nem chave. Só metadados de músicas com licença livre.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro do item; (11) versão (estante 120, a biblioteca mudou); (12) documentos.
Idiomas: os nomes das músicas são os originais (não se traduzem). Os outros pontos: não aplicável hoje (não muda tela,
dado nem acesso).

## 8. Lacunas e perguntas
- **Músicas repetidas em pastas diferentes** (mesma música, arquivo diferente): Americana, Classic, Jams, Gearhead,
  Hotrock, RetroFuture Clean e Feelin Good (estante e Vruuum!/Peluqueria); Airport Lounge, Beachfront Celebration,
  Who Likes to Party, Disco Medusae, Voxel Revolution e Laserpack (entre Purpurina, Rabiscolândia e Peluqueria).
  O passo 2 (pasta única) fica com uma cópia de cada.
- A Peluqueria ainda tem a sua lista própria em `peluqueria/musicas/musicas.json`; no passo 2 ela passa a ler do catálogo.
- Aguardando o SonarONE dizer se o catálogo deve seguir algum formato (pergunta na Ponte, 09/Dez/2026).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 120 | Ficha criada; catálogo único, vigia, biblioteca e regra da música lendo do catálogo | Dono (09/Dez/2026) |
