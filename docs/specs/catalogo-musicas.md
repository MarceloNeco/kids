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
| RN-2 | O uso de cada música é um de quatro: `one-game` (um jogo só), `shared` (mais de um jogo, ou um jogo e a rádio), `shelf-only` (só a rádio da estante, Bolinho FM) e `retired` (fora de todas as listas; o arquivo fica guardado): som de videogame, ou música que o dono mandou tirar | 🟢 | dono, 09/Dez/2026; regra da música de 06/Nov/2026; dono, 01/Jan/2027 |
| RN-3 | `games` e `favoriteOf` não são opinião: são o que o código dos jogos e o `trilha.js` tocam; o vigia reprova se divergirem | 🟢 | organização (um lugar só, conferido) |
| RN-4 | Nome, autor e licença da 🎵 Biblioteca da estante vêm do catálogo (antes eram adivinhados dos CREDITOS.md) | 🟢 | organização |
| RN-5 | A lista de músicas "de videogame" que nunca tocam vem do catálogo (`retired`) | 🟢 | regra da música, 06/Nov/2026 |
| RN-5b | Música que o dono manda tirar do repertório vira `retired` no catálogo e sai das listas de todos os jogos e da Bolinho FM; o arquivo e a linha da licença ficam. A primeira: "Music to Delight" (dono, 01/Jan/2027: "Essa música tem que sair do repertório"; tocava em Campo Minado, GLUB GLUB, Meu Pequeno Amiguinho, Quem é? e Rabiscolândia). Cada jogo continua com pelo menos 10 músicas | 🟢 | dono, 01/Jan/2027 |
| RN-6 | Música nova composta pelo SonarONE entra por pull request no kids: MP3 + linha no catálogo + crédito, com licença de uso público e comercial | 🟢 | SonarONE na Ponte, 09/Dez/2026 |
| RN-8 | Cada música tem um código fixo (`id`, ASCII minúsculo) que nunca muda nem é reutilizado e não depende da pasta; duas linhas com o mesmo `id` são a mesma música guardada duas vezes | 🟢 | pedido do SonarONE na Ponte, 09/Dez/2026 |
| RN-9 | Duração (`durationS`) e volume (`loudnessLufs`) são medidos pela ferramenta `ferramentas/medir-musicas.js` (ffmpeg), nunca digitados | 🟢 | SonarONE na Ponte, 09/Dez/2026 |
| RN-7 | Nada muda no que toca: os jogos continuam com as mesmas listas, a mesma ordem sorteada e a mesma favorita | 🟢 | dono ("não estrague os joguinhos") |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | as pastas `musicas/` | o vigia roda | cada MP3 tem uma linha, e cada linha aponta para um arquivo que existe | `teste/catalogo-musicas.test.js` |
| CA-2 | o catálogo | o vigia roda | toda música tem nome, autor e licença conhecida (CC0, CC BY 4.0, CC BY-SA 3.0 ou 4.0; `own work` = feita para o jogo) | `teste/catalogo-musicas.test.js` |
| CA-3 | o código dos jogos (listas dos tocadores, Purpurina 80's e Nova Era, Jogoteca) | o vigia roda | `games` de cada música é exatamente quem toca | `teste/catalogo-musicas.test.js` |
| CA-4 | a lista de jogos de uma música | o vigia roda | `use` combina com ela (0 jogos = retired; 1 = one-game ou shelf-only; 2+ = shared) | `teste/catalogo-musicas.test.js` |
| CA-5 | as favoritas do `trilha.js` | o vigia roda | `favoriteOf` bate, e a favorita é tocada pelo próprio jogo | `teste/catalogo-musicas.test.js` |
| CA-6 | a 🎵 Biblioteca da estante | é gerada | usa nome, autor e licença do catálogo ("Carefree" e "Fluffing a Duck" deixam de aparecer como "Scheming Weasel") | `teste/biblioteca-musicas.test.js` (a biblioteca gerada é igual à publicada) |
| CA-7 | as músicas aposentadas | a regra da música roda | nenhuma está em lista de jogo nem é favorita | `teste/regra-musica.test.js` |
| CA-7b | "Music to Delight", aposentada a pedido do dono | a regra da música, o vigia do catálogo e a biblioteca rodam | ela não está em nenhuma lista de jogo, não é favorita, não aparece na 🎵 Biblioteca (Bolinho FM), e os cinco jogos seguem com 10 músicas ou mais | `teste/regra-musica.test.js`, `teste/catalogo-musicas.test.js`, `teste/biblioteca-musicas.test.js` |
| CA-8 | o catálogo | o vigia roda | toda música tem `id` no padrão, e o mesmo `id` tem sempre o mesmo nome e autor | `teste/catalogo-musicas.test.js` |
| CA-9 | o catálogo | o vigia roda | toda música tem `durationS` e `loudnessLufs` medidos (números plausíveis) | `teste/catalogo-musicas.test.js` (a medição em si é da ferramenta; o vigia não roda o ffmpeg) |

## 4. Telas e fluxo
Nenhuma tela nova. Na 🎵 Biblioteca de músicas da estante, duas músicas passam a mostrar o nome certo.

## 5. Dados
Arquivo `musicas/catalogo.json` (contrato `music-catalog/1`): `songs[]` com `id`, `file`, `title`, `author`, `license`, `use`,
`games`, `favoriteOf`, `durationS`, `loudnessLufs`. Campos opcionais que o SonarONE poderá usar depois (só quando houver
quem leia): `instrumental`, `loop` {`startS`, `endS`}, `style`, `origin` (`recorded` ou `sonarone`). 116 músicas diferentes
em 129 arquivos. Retrato de 09/Dez/2026: 129 músicas; 10 só da estante, 23 de um jogo, 88 compartilhadas,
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
  A medição de 09/Dez mostrou que **não são cópias iguais**: as da Peluqueria e do Vruuum! foram cortadas (150 s) ou
  ficaram mais altas (até 5 LUFS a mais). Juntar exige escolher a versão de cada jogo, não só apagar uma.
- **Passo 2 (pasta única, aprovada pelo SonarONE) adiado de propósito (09/Dez/2026):** mudar os arquivos de lugar muda o
  endereço de cada música, e os jogos guardam no aparelho a favorita sem internet e as músicas que a pessoa desligou pelo
  endereço; mexeria em ~25 arquivos de ~20 jogos (inclusive a Nova Era, congelada). Fica para quando cada jogo passar a
  tocar pelo tocador do SonarONE, jogo por jogo, já lendo o catálogo pelo `id`. Até lá, o `id` já é o código estável.
- A Peluqueria ainda tem a sua lista própria em `peluqueria/musicas/musicas.json`; no passo 2 ela passa a ler do catálogo.
- O SonarONE respondeu na Ponte (09/Dez/2026): de acordo com a divisão; pediu o `id` (feito) e campos opcionais.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 09/Dez/2026 | estante 120 | Ficha criada; catálogo único, vigia, biblioteca e regra da música lendo do catálogo | Dono (09/Dez/2026) |
| 09/Dez/2026 | catálogo 1 (mesmo contrato) | `id`, `durationS` e `loudnessLufs` em toda música, medidos por `ferramentas/medir-musicas.js`; passo 2 adiado até o tocador do SonarONE | SonarONE (Ponte) e dono |
| 01/Jan/2027 | estante 255 | "Music to Delight" aposentada a pedido do dono (RN-5b, CA-7b): fora dos cinco jogos e da Bolinho FM; `retired` passa a valer também para música que o dono manda tirar. Retrato: 9 aposentadas | Dono (01/Jan/2027) |
