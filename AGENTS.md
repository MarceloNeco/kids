<!-- solverone:common v1.0.3 start — generated from rootify-one/agents-md/AGENTS.template.md; do not edit by hand -->
# kids — instructions for any AI tool or developer

This file is the single source of instructions for this repository. `CLAUDE.md` only imports it.
Read it first, then `ARQUITETURA.md` (Portuguese, for the owner), `PENDENCIAS.md` and `docs/specs/`.

## 1. The platform in five lines

- SolverONE is a family of web apps (solverone.com.br). The owner, Marcelo, is not a developer: talk to him in
  plain Brazilian Portuguese, step by step. He decides product; technical decisions are proposed with a recommendation.
- Source of truth for directives, backlog, specs and work orders: **EaglePlanONE** (when live; until then, the platform
  directive and this repository's documents). Resource inventory (repositories, databases, hosting): **ArchONE**.
  Switches, plans, accounts and families: **RootifyONE**. Help and tours: **AssistONE** (package `assistone.json`).
- The platform directive is `diretrizes/DIRETRIZES-GERAIS.md` (Portuguese; master in `rootify-one`).
  This file points to its sections instead of repeating them.
- Nothing in the platform is a harness: the tool reading this file writes the code. Model and effort are chosen by the
  tool, never by the platform. Anything a tool sends to EaglePlanONE is a pending proposal until the owner approves it.
- Zero cost: free tiers only. A piece that needs a paid service is designed and documented, not switched on.

## 2. Non-negotiable rules

1. **No secrets** in code, repository, chat or files. Keys live only in the server vault (Supabase secrets) or in the
   person's browser vault. If a key shows up in the chat, ask the owner to revoke it.
2. **Rule zero:** before building anything the directive asks for and this repository does not have yet, list what is
   missing and get the owner's explicit "pode". Never create repositories. Publishing rules are in the repository block.
3. **Code in English** (identifiers, comments, file names, SQL objects, JSON keys, commit messages). User-facing text in
   pt-BR, en-US and es-ES. Documents for the owner in Portuguese. Legacy is translated only when rewritten for another
   reason; public contracts keep their names.
4. **No AI vendor or model names** in code, comments, commit messages or user-facing text. No co-author trailers.
5. **Spec first (SDD):** nothing is built or changed without a spec sheet in `docs/specs/` with acceptance criteria;
   every criterion has a test (or says "sem teste"); every change names the sheet that asks for it; if reality changed,
   fix the sheet first. Format: directive section "Especificação antes do código", model in
   `rootify-one/docs/specs/sdd-solverone.md`.
6. **Definition of done:** 14 points with the applicability rule (directive section "Definição de pronto"). What does
   not apply today is written as "não aplicável hoje" with the reason in one line.
7. **Ownership by prefix:** never create, alter or grant on database objects, master files or contracts owned by another
   repository. Ask through the Ponte (`01-PONTE-GERAL`, section 5) instead.
8. **Never edit the AssistONE copies:** `assistone.js` and the `assistone/` folder are identical to the master in
   `MarceloNeco/assist-one` (private) and are only replaced whole, from a published master version. If a copy has a bug,
   ask the ASSISTONE conversation through the Ponte. `assistone.json` is not a copy: it is this repository's AssistONE
   package; keep it up to date in the same pull request whenever a screen, a place (`data-ajuda`) or a tour step changes.
9. **The Ponte first; the owner is not a courier** (owner, 06/Dez/2026): (a) at the start of a session, and whenever the
   owner comes back after a pause (another day or a new subject), read the Ponte (`01-PONTE-GERAL`, section 5) on your
   own before answering, and act on what is asked of this conversation there; (b) never ask the owner to copy output from
   one chat to another or to type an agreed phrase: anything meant for another conversation is written in the Ponte
   (short there, long in the owning repository); (c) ask the owner only what is his decision, with a recommendation, so
   he can answer yes or no.
10. **Sweep the code with the manifest** (owner, 08/Dez/2026): whenever you create or change `arquitetura.json`, sweep
    the code, not only the documents: external hosts called, where every key is stored (never in `localStorage` or
    `sessionStorage` outside the vault), libraries loaded from a CDN, outdated copies of platform masters. Every
    difference between the manifest and the code becomes an entry in this repository's `PENDENCIAS.md`, in the same
    pull request; an exposed secret is fixed at once.

## 3. Working on an item (the EaglePlanONE protocol)

1. Every piece of work has an **item code** `PREFIX-000000` (e.g. `OMNI-000008`), issued by EaglePlanONE. Until it is
   live, the owner gives the code or the `PENDENCIAS.md` number.
2. **With the port** (an MCP connection to EaglePlanONE): read the work order by its code, mark it picked up, write the
   spec copy into `docs/specs/`, ask the owner through the port, and return the deliverables below. **Without the port:**
   the owner pastes the order; the spec copy still goes into `docs/specs/`; everything else is the same.
3. **Branch:** `<prefix>-<number>-<short-slug>`, lowercase ASCII (e.g. `omni-000008-car-service-order`). If your tool
   imposes the branch name, keep it and put the code in the PR title and in the first line of the PR body
   (`Item: OMNI-000008`).
4. **Pull request title:** `OMNI-000008 · <short title in Portuguese>`. Several items: all codes before the `·`.
5. **"Done" has four deliverables:** (a) the pull request link; (b) the acceptance results published by this
   repository's automated check (`acceptance-results.json`, contract `acceptance-results/1`; generated by the test
   runner, never written by hand); (c) `assistone.json` updated in the same PR and passing the AssistONE validator
   (only when this repository uses the AssistONE);
   (d) knowledge-base article proposals, through the port or under the heading `## Knowledge base proposals` in the
   PR body. A pull request missing one of them is not done.
6. **Propose, never write truth:** directives, backlog items and articles go to EaglePlanONE as pending proposals.
   Until EaglePlanONE is live, the owner's spreadsheet ("0-SolverONE DIRETRIZES E BACKLOG") is the source of truth for
   directives and backlog, and **only the directives conversation (rootify-one) writes to it**: every other conversation
   asks it through the Ponte, section 5 (tab, subject, ready text), and the four rules apply (one file; new row at the
   end of the tab; never renumber "#"; never sort part of a tab) (owner, 06/Dez/2026). Once EaglePlanONE is live, nobody
   writes to it. `PENDENCIAS.md` numbers are never changed or reused.
7. **Work started without an item:** open the pull request anyway (no code in the title) and propose the record through
   the port. EaglePlanONE lists it under "Trabalho sem item" for the owner to link or create.

## 4. Before you push

- Run this repository's tests (section "How to test" below): they generate `acceptance-results.json` locally so you see
  what you are about to publish. Run the AssistONE validator (`node assistone/pacote.js .`; `teste/rodar.js` also calls
  it). Update `versoes.json`, `sw.js`, `ARQUITETURA.md`,
  `PENDENCIAS.md` and the spec sheet's history, as the repository block says.
- Keep each pull request to one item. Never rewrite history on a branch you did not create.

## 5. Handoff

Every delivery ends by updating the Handoff section of the repository block (date, tool, incremental, next step)
before the final commit. Every agent reads it first and handles everything dated after its own last pass.
<!-- solverone:common end -->

<!-- repository block: maintained by this repository's own conversation -->
## 6. This repository

**Bolinho de Chuva** (EN *Rainy Day Donuts*, ES *Buñuelos de Lluvia*; owner, 14/Nov/2026; in code `BolinhoIdioma.marca()`):
games for children and families. Published at **https://solverone.com.br/kids/** (GitHub Pages of this repository; the
domain comes from the Portal). Stage: open site, no login, no database, everything stays on the device. It came from
FeatureTesting and the Portal on 02/Nov/2026 with its history; the old addresses (`/FeatureTesting/<game>/`,
`/FeatureTesting/danca-na-sala.html`, `/bolinho-de-chuva/`) only redirect here: never touch the games there.
It must never: hold a secret or a key; call an AI or voice provider directly (everything goes through the platform's
gateway `solverone-ia`, D-A17); build its own audio (section 9); copy the 3D/vector engine instead of using `motor-pixel`;
put photos of people or children's names in the repository (it is public).

## 7. Layout

| Path | What lives there |
|---|---|
| Root (the **shelf**, "estante") | `index.html`, `catalogo.js` (**the single games list**: a new game is one entry there), `jogos.js`, `kids.js` (TV control), `instalar.js`, `radio.js` (Bolinho FM), `lock-screen.js` (music with the phone locked), `dj-videos.js` (3D DJ videos: still picture and copy on the device), `biblioteca.js` + `biblioteca-musicas.js` (generated), `letra.js` + `letras.js` (lyrics of the sung songs; generated), `novidades.js`, `shelf-update.js` (notice of a new version of the shelf; the games have `atualizar.js`), `tela-cheia.js` (shelf only: full screen on the first touch; not the games' `telacheia.js`), `estante.css`, `sw.js`, `manifest.webmanifest`, `musicas/`, `CREDITOS.md` |
| Shared pieces at the root, used by games with `../` | `recursos.js` (RootifyONE switches), `idioma.js` (PT/EN/ES chosen on the shelf), `navegacao.js` (🏠/🚪), `atualizar.js`, `carregando.js`, `sw-comum.js`, `telacheia.js` (the "Tela inteira" tab on the left edge of every game), `cofre.js`, `janela.js`, `trilha.js` (game music), `clipe.js` (📺 clip screen), `personagens.js` (characters that travel between games, contract at the top of the file), `carrossel.js` (perspective wheel for games with several mini-games), `sala-rede.js` (live rooms: server address, public key, room code, the channel; every game with a room uses it; spec `docs/specs/sala-rede.md`), `old-browser.js` (old TV browsers only: rewrites the stylesheets of the page; every game with a room loads it before its own scripts; spec `docs/specs/salas-tv-antiga.md`), `tv-keys.js` (real TVs only: the remote's arrows walk through the buttons of a game's menus and OK presses the chosen one; the game says when it is playing; the shelf and Labirinto load it; on a TV it also makes the page big; specs `docs/specs/setas-na-tv.md`, `docs/specs/tv-tela-grande.md`), `pertinho.js` + `qr.js` ("Jogar pertinho": two phones without internet through QR; Batalha Naval and Quem é?; `pertinho-tela.js` runs the swap of the two QR codes on the game's screens, each game gives its own words; spec `docs/specs/pertinho-tela.md`), `libs/` (libraries several games use: supabase-js, MediaPipe, qrcode-generator, jsQR, licenses beside them; spec `docs/specs/libs-comum.md`), `fontes/` (the Fredoka font, one copy for every game, license beside it; spec `docs/specs/fonte-comum.md`) |
| One folder per game | `baguncolandia/`, `peluqueria/`, `vruuum/`, `vruuum-3d/` (Vruuum! 2.0 in 3D: only the drawing of the world; everything else is `../vruuum/`, page generated by `ferramentas/vruuum-3d.js`), `purpurina/` (now a library: drawing, music and character other games use; its address leads to `purpurina-80s/`), `purpurina-80s/` (the old version, kept as it is: do not change it; owner, 23/Dez/2026), `purpurina-nova/` (Nova Era / New Age: the Purpurina that evolves; owner, 23/Dez/2026), `rabiscolandia/`, `campo-minado/`, `batalha-naval/`, `enigmas/`, `labirinto/`, `cozinha/` (Mão na Massa), `aqua/`, `glub-glub/`, `quem-e/`, `a-garra/` (H-rraaa), `jogoteca/` (classics library; new game inside it follows `jogoteca/LEIA-ME.md`), `fruta-podre/` (Matter.js in `fruta-podre/libs/`, spec in `ESPECIFICACAO.md`), `tijolaco/` (proposal in `docs/tijolaco/`), `nana-nenem/` (Nana Neném: caring for a baby that grows; read `nana-nenem/LEIA-ME.md`; the old trial address `prova-bebe/` only redirects), `meu-amiguinho/` (plush workshop in 7 steps), `meu-amiguinho-3d/` (the same workshop with the buddies as 3D plush baked to pictures: only the drawing is its own, screens and saved collection are the ones of `../meu-amiguinho/`; page and fingerprint by `node ferramentas/amiguinho-3d/page.js`, pictures by `ferramentas/amiguinho-3d/bake.mjs`; run `page.js` and bump its version after any change in `meu-amiguinho/`), `danca-na-sala/` (online only, uses the shelf `sw.js`; the old `danca-na-sala.html` only redirects, keeping the query); `slide/` (Slide, the 3D downhill played with the body; came from `FeatureTesting/descida-3d/` on 02/Jan/2027 as it was: its own page without the shared pieces, Portuguese only, online only (the shelf `sw.js` lets its requests pass), code in Portuguese; its specs are the `FICHA*.md` inside the folder; `slide/libs/` holds identical copies of what it used from the lab; tests `node ferramentas/testar.js slide/teste`, ES modules; what is missing for the house standard is PENDENCIAS #173); LG TV shortcuts in `tv-lg*/` |
| `modo-servidor/` | The host app (Android, plain Java, no library): one phone opens its own Wi-Fi and serves the games to the others without internet. The site only hands it out: `host-app.js` (root) is the box of the shelf that downloads `modo-servidor/bolinho-modo-servidor-<version>.apk` (one file at a time; a new version = `versionCode` and `versionName` in the manifest, `build.js`, the new file, `VERSION` and `SIZE` in `host-app.js`). `bundle.js` gathers the shelf and the games by running each `sw.js` (a new game enters by itself), `room.js` makes the rooms of every game go through the host (added only to the package's copy of `sala-rede.js`), `build.js` builds the APK (tools and the signing key stay outside the repository); spec `docs/specs/modo-servidor.md`, tests `node ferramentas/testar.js modo-servidor/teste` (they need `javac`) |
| `teste/` | Shelf watchers (`node --test teste/<file>.test.js`, one file at a time) |
| `ferramentas/` | `pecas-comuns.js` (fingerprint of shared pieces), `biblioteca-musicas.js` (music library generator) |
| `docs/` | `referencias/` (owner's visual references), `anamnese-poki/`, `tijolaco/` |
| `.claude/skills/threejs/` | Official Three.js instructions for AI tools, adapted to the platform (read it for any 3D work, whatever the tool) |
| `ARQUITETURA.md`, `PENDENCIAS.md` | Full map (Portuguese); living backlog and the owner's "Retomar aqui" section (numbers never change or get reused) |

## 8. How to test and publish

- Tests: `node --test <game>/teste/*.test.js` and the shelf watchers `node --test teste/<file>.test.js`, **one file at a
  time**, from the repository root (Playwright with the environment's Chromium). All of them: `node ferramentas/testar.js`
  (or only some folders: `node ferramentas/testar.js vruuum/teste teste`). **GitHub Actions minutes are limited** (owner,
  12/Dec/2026): run the full battery here, in the session, before every pull request (the games and folders you touched
  plus `teste`; everything when a shared piece changed). The GitHub robot (`.github/workflows/testes.yml`) runs only the
  quick tests on pull requests (`node ferramentas/testar.js --rapido`, no browser, one job), nothing for pull requests
  that only change `*.md` or `docs/`, nothing on push to `main`, no schedule; wait for it before merging. The full battery
  on GitHub runs only by hand (Actions → testes → Run workflow). Never add a schedule, a push trigger or a bigger matrix.
- Version bump, per game: `APP_VERSION` in `app.js`, `VERSAO` in the game's `sw.js` and a new entry on top of
  `versoes.json` (PT/EN/ES, date and time); the tests check the three are equal. A new file of a game goes into the
  `ARQUIVOS` list of its `sw.js`, and every file listed there must exist. Changed what a person sees or plays? Also update
  the game's `atualizado: { data, pt, en, es }` in `catalogo.js` (shown for 7 days in "✨ Novidades da semana"; a new
  phrase, not only a new date, is what brings the window back; newest thing first, phones show about 3 lines).
- Shelf (root) change: bump `var VERSAO` in the root `sw.js` and `data-versao` in `index.html`. Changed a shared piece
  (`idioma.js`, `navegacao.js`, `trilha.js`, …)? Run `node ferramentas/pecas-comuns.js`.
- Several conversations work here at the same time (owner, 14/Nov/2026): start from the newest `main`, touch only your
  game's folder, keep root shared files to small changes on your own lines, merge `main` into your branch before every
  PR (never rebase or force-push; on conflict keep both sides; for versions take `main`'s value plus one), rerun your
  game's tests and the watchers after merging, keep PRs small. If a conflict touches another game's logic, stop and tell
  the owner.
- Publishing: **always authorized** (owner, 02/Nov/2026): after testing, open the PR and merge it without asking, then
  tell the owner in plain Portuguese what changed and where to see it. Undo: revert the merge commit on `main`.

## 9. Owner's rules specific to this repository

- **Audio belongs to SonarONE** (owner, 08/Dez/2026): the platform audio engine (`MarceloNeco/motor-audio`; gateway
  `solverone-ia` in `solverone-app`; test page `solverone.com.br/FeatureTesting/motor-audio/`). Do not build or change
  dictation, speech transcription, text-to-speech, recording or any audio here. Games use SonarONE only as clients (🎤 from
  the ready engine, never a copy), PT-BR/EN/ES, never downloading a voice model on phones. Need something new from it? Write
  the request in the Ponte (section 5) for the SonarONE conversation; do not build it here. Existing audio to migrate when
  SonarONE is ready: device voice (`speechSynthesis`) in several games, Quem é? calling ElevenLabs directly, Meu Pequeno
  Amiguinho voice recording and girl/boy voice (request sent in the Ponte on 08/Dez/2026).
- **Every architecture change updates ArchONE** (owner, 08/Dez/2026): this repository must keep an `arquitetura.json`
  (contract v1) at its root, updated in the same PR as any change to dependencies, hosting, external calls or engines.
  Created on 08/Dez/2026 (owner's "pode"); check it with `node <rootify-one>/teste/arquitetura.js --raiz . arquitetura.json`.
  The manifest is written by hand: before changing it, look at the code (keys, hosts, libraries), not only at the documents.
- **Graphics belong to motor-pixel**: 3D, vector/SVG and motion that serve more than one game come from
  `MarceloNeco/motor-pixel` (solverone.com.br/motor-pixel), kept once on the device for every app; never one copy per game
  (since 09/Dez/2026 H-rraaa, Aqua and Mão na Massa import Three.js from `/motor-pixel/1.0/libs/`; a 3D game's `sw.js`
  passes `motor: MOTOR_PIXEL_3D` to `BolinhoSW`, which keeps those files once in the `motor-pixel-<version>` drawer;
  spec `docs/specs/three-motor-pixel.md`). 3D work follows the `threejs` skill: Three.js only from the engine, no CDN, WebGL by
  default (the kids' Amazon Fire tablet has no WebGPU).
- **Song lyrics belong to this repository** (owner, 25/Dec/2026): they are only text that scrolls, neither 3D nor vector; do not ask PIXEL about them.
- **Languages** (owner, 14/Nov/2026): PT-BR, EN-US and ES-ES everywhere, humanized. The language is chosen **only on the
  shelf** (one button with SVG flag + code that asks to keep or change); no game has its own language button. Shared piece
  `idioma.js` (right after `recursos.js`): `BolinhoIdioma.atual()`, `BolinhoIdioma.t(pt, en, es)`, `BolinhoIdioma.voz()`;
  every new text is born in the three (`data-t="pt|en|es"`). Spain Spanish words (móvil, ordenador, coger, gafas, zumo);
  dates `14/nov/2026`. Watcher `teste/idioma.test.js`.
- **Standard navigation** (owner, 07 and 14/Nov/2026): every game has 🏠 Início and 🚪 Saída at the top through
  `navegacao.js` (`BolinhoNav.iniciar({ jogo, noInicio, irParaInicio, emAndamento })`; details at the top of the file):
  phone Back goes back inside the game, on the start screen the 1st Back warns and only the 2nd leaves; opened without the
  shelf, Back on the start screen goes to the shelf; no own 🏠/✕ in the corner; on TV (`?tv=`) the bar hides. Watcher
  `teste/navegacao.test.js`.
- **Character built from parts = mandatory alignment test** (owner, 22/Nov/2026): every game that assembles a character
  from parts has a test that draws every combination and checks the pixels (one piece, on the floor, nothing cut, head and
  body on the axis). Model `meu-amiguinho/teste/alinhamento.test.js`; never loosen it nor shrink the character. Text or
  balloon never covers the face: it fades on its own and closes on a tap.
- **Choices in steps and Play always visible** (owner, 20/Nov/2026): on a phone held upright the start screen does not
  scroll; many choices become short steps ("1 de 3", Voltar/Próximo); the Play button is visible on every step with a
  default choice. Watcher `teste/jogar-a-vista.test.js` (new game = one line there).
- **New game**: own folder + entry in `catalogo.js` (with `novo: 'YYYY-MM-DD'`, its `kind` and `rec` features, which also feed the
  shelf filters) + switch in `recursos-do-app.json` + `data-app="kids"` on `../recursos.js` + `../idioma.js` +
  `../navegacao.js` + `sw.js` through `../sw-comum.js` + `../carregando.js` right after the manifest + 3 levels + at least 10
  songs (`trilha.js`), unless the owner decides otherwise for that game (Meu Pequeno Amiguinho has no levels, owner
  22/Nov/2026). **A big new version of a game is a new game, and the old one goes to the archive** (owner, 19/Nov/2026 and 02/Jan/2027: the old
  version is never deleted; it gets `archived: true` in `catalogo.js` and shows in the box "Versões antigas" at the end of the shelf).
- **Whole game on the device** (owner, 15/Nov/2026): a new version only enters when it arrives complete; the loading
  screen waits for it, resumes interrupted downloads and warns if it could not arrive (`sw-comum.js`, `carregando.js`;
  watchers `teste/sw-jogos.test.js`, `teste/versao-nova.test.js`).
- **Shared resources, one copy on the device** (owner, 16/Nov/2026): engines, libraries, shared pieces, characters,
  scenes, sounds and repeated music are downloaded once into a shared drawer (Cache Storage) and used by all games, online
  and offline. Measure the weight before and after and tell the owner.
- **Music** (owner, 06, 14 and 20/Nov/2026): online, all of a game's recorded songs (real instruments) play in shuffled
  order, the game's favorite last (`Trilha.embaralhar`); offline only the favorite stored on the device (inside the games; Bolinho FM on the shelf plays every song that is on the device, owner, 25/Dez/2026); code-made 8-bit
  music never plays online; chiptune recordings are left out of the list; at least 10 songs per game; opened from the
  shelf the music already starts (`Trilha.podeTocarJa()`). **Single music catalog** (owner, 09/Dez/2026):
  `musicas/catalogo.json` has one entry per MP3 (id: fixed song code, title, author, license, games, favoriteOf, use:
  one-game, shared, shelf-only, retired; durationS and loudnessLufs measured by `node ferramentas/medir-musicas.js`, never
  typed); new or changed music = an entry there, then run the tool (spec `docs/specs/catalogo-musicas.md`). Music library on the
  shelf ("Bolinho FM"): new or changed game music also goes into `teste/listas-musica.js`, credit in
  `CREDITOS.md` (and the game's `musicas/LICENCAS.md` where it has one), then run `node ferramentas/biblioteca-musicas.js` (it reads names from the catalog). Watchers
  `teste/catalogo-musicas.test.js`, `teste/regra-musica.test.js`, `teste/musica-ao-abrir.test.js`,
  `teste/biblioteca-musicas.test.js`.
- **Shelf cards and filters** (owner, 15 and 20/Nov/2026): compact cards built by `catalogo.js` (icon, full name, "? ⌄",
  feature icons, ⬇ Install, Play always at the right edge); filters Todos · Sem internet · Em dois · Com o corpo · Na TV ·
  Inclinar, sticky on scroll; above them the row of the six kinds of game (owner, 02/Jan/2027: `kind` of each game and `KINDS` in `catalogo.js`; every
  game has one; spec `docs/specs/estante-tipos-e-arquivo.md`, watcher `teste/shelf-kinds.test.js`); already installed shows "✓ Na tela inicial" instead of creating another icon. The card
  icon `som` ("Precisa de som", owner, 28/Dec/2026) is only for a game that does not work without sound (today Gera
  Sonhos, the former Contador de Histórias) and is not a filter. Watchers
  `teste/estante-cartoes.test.js`, `teste/estante-filtros.test.js`, `teste/instalar.test.js`.
- **Owner's new ideas for the shelf or access**: write them in `PENDENCIAS.md` ("Backlog da estante e do acesso"), with
  the date, before answering (until EaglePlanONE is live; then propose them through its port).
- **Purpurina: read the owner's rules first** (owner, 30/Dec/2026: another conversation must not undo what is done). Before touching
  the game, read "Regras do dono: não desfazer" at the top of `purpurina-nova/LEIA-ME.md`: only `purpurina-nova/` evolves,
  `purpurina-80s/` and `purpurina/` are frozen, things are added and never taken out, and all its tests run before publishing.
- **AssistONE** (owner, 26/Nov and 01/Dez/2026): owned by the ASSISTONE conversation (new account, private repository
  `MarceloNeco/assist-one`); ask in the Ponte before touching anything of it. App knowledge goes in `assistone.json` at the
  root (contract 1) and must pass the AssistONE validator; no app builds its own assistant.

## 10. Handoff (state of the repository)

- Last delivery: 02/Jan/2027, eleventh (cloud coding session, Purpurina conversation, owner's Brazino account) — **Purpurina Nova Era 0.37.0: the selfie button is always there,
  and who has no phone takes a light green one out of the back pocket** (owner, 02/Jan/2027: "pode deixar sempre visível, só que daí quando não tem o celular, ela tira o celular
  do bolso e faz a selfie"; "um verde clarinho, bem bonitinho"; PENDENCIAS #184; spec `docs/specs/purpurina-celular.md`, RN-31 to RN-35, CA-27 and CA-73 to CA-80; test
  `purpurina-nova/teste/selfie-bolso.test.js`, committed red before the code). In `painted-stage.js` the scene of the pocket is a function of the time (`pocketAt`, `pocketPose`, `fetching`):
  she stops dancing, the arm goes out by her side, then behind her, and there, with the hand and the phone whole behind the body, she becomes who carries a phone (`who` in `fetching`);
  then the selfie of always, and the same the other way round. `LEAD` and `TAIL` are the seconds before and after; `still3` = the three stand still (the friends dance during `LEAD` and
  `TAIL`). The arm behind her is `P.tuck` (L or R): `painted-rig.js` draws it before the legs, in the two ways of drawing. The phone is `POCKET` in `phone.js`, painted ahead when the party
  opens; its colour is not in the list of Extras, and the look never changes. Alone (every 40 s) she only takes one with a phone of her own. **The moments before a pose are asked for with the
  turn never under 0: touched as soon as the party opened, it threw.** **The first height of the pocket let the phone show between the legs: look at the picture with the phone and without it
  (CA-74).** Ten planted errors bite. One independent review: "can be published", 3 low findings fixed after their red tests (the phone showed by 20 points behind the little superhero; the
  test without WebGL waited too long to fail; the boy looked like he had one hand on his waist: his elbow now goes to the back, CA-80). No image, no credit, no sound. Shelf 268. **The older test
  CA-21 (`selfie.test.js`) fails now and then, in 0.36.0 too: when a selfie ends on a fast move the dance starts again at full speed (up to 46 points a frame, limit 42): PENDENCIAS #185; never raise the limit.** Not tried
  on a real phone, tablet or TV. Next: hear the owner; then three quarters with hats, glasses and make-up, an audience at the party, clapping sound (SonarONE).
- Before: 02/Jan/2027, tenth (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **shelf 267: the host app is installed from
  inside the shelf** (owner, 02/Jan/2027: "Não tem como a instalação ser direto do bolinho de chuva local? (...) Eu prefiro do que fazer por fora"; "Pode criar o botão e publicar";
  PENDENCIAS #183; spec `docs/specs/modo-servidor.md`, RN-17 to RN-19, CA-13 to CA-17; test `teste/host-app.test.js`, committed red before the code). `host-app.js` makes the box
  "Modo servidor, em teste" after "Guardar todos", only on common Android phones and tablets (not TV, iPhone, computer, Fire, nor the guests' package: `.host-app` in `hostStyle`);
  switch `modo-servidor`. The shelf worker leaves `.apk` alone. App 0.1.1 has a signature of its own, whose public fingerprint is `SIGNED_BY` in `build.js`. **Its key is only in
  the machine of that session until the owner says where to keep it: if it is lost, take a new one, change `SIGNED_BY`, and say that the earlier version must be uninstalled first.**
  **Commit the APK once, at the very end: each one adds 85 MB to the history for ever.** GitHub releases cannot be created from these sessions. One independent review: "can be
  published", 5 findings reproduced (2 medium, 3 low), fixed after their red tests (Android 7 or older was offered an app that needs 8; what it needs is written before the tap; the first tap on
  the button made the shelf full screen, over the notices of Android). Not tried on any real
  phone. Next: the owner installs it (#170).
- Before: 02/Jan/2027, ninth (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **shelf 266: the window "Novidades da
  semana" can be read on a phone** (owner, 02/Jan/2027, picture of a phone 321 points wide: "Aquela parte de novidades, não dá para ler quase nada"; PENDENCIAS #182; spec
  `docs/specs/novidades.md`, RN-7, CA-7, CA-8; test in `teste/news-window.test.js`, committed red before the code). Only `novidades.js`: no text is cut outside the TV; up to 40 rem wide the
  icon, the name and ▶ are one row and the text takes the whole card below; up to 24 rem the button is only ▶. On a TV nothing changed (two lines, so that ten pieces fit). The
  test opens every game of the catalog with its real phrases, in 3 languages and 8 screen sizes: **a longer name of a game must pass it at 320 points.** Not tried on a real phone. Next: the
  owner installs the host app (#170); what the phone says decides the rest.
- Before: 02/Jan/2027, eighth (cloud coding session, Purpurina conversation, owner's Brazino account) — **Purpurina Nova Era 0.36.0: the face half turned in the
  turn, an audience at the runway, the shadow of each shoe under it** (owner, 01 and 02/Jan/2027: "faça o giro do rosto bom"; "que porra de desfile é esse que não tem
  ninguém assistindo?"; PENDENCIAS #181; spec `docs/specs/purpurina-personagem-pintada.md`, section 25, RN-95 to RN-102 and RN-118 to RN-120, CN-1 to CN-14, and section
  27, RN-111 to RN-117, PL-1 to PL-8; tests `quarto.test.js` and `plateia.test.js`, committed red before the code). **Face:** each of the 12 heads has a painting of three
  quarters, `painted/quarter-<hair>.webp` (225 KB in all; masks as in the side paintings; `REF` and `QUARTERS` in `painted-stage.js`); from sin 0.4 to the side painting it
  takes the place of the round head in one frame, turned over for the other side, and goes on turning a little by the skull (`SKULL`). Its neck goes to the edges of the neck of
  the body (`tug`, `neck` of each head); with long hair the round head is cut further down (`THROAT[1]`) and the neck of the painting is longer. Not with something on the
  head or on the face (the turn is then the one of before), nor in a dance. **A new head needs its `quarter-` painting** (script `quartos.py` in `frentes`,
  `passagens/materiais/purpurina-pintada/tres-quartos/`; a bow stays whole: `tie`). **Audience:** `painted-crowd.js` has no clock and no draw of its own: `seats(U)` (wide
  and narrow stage), `doing(seat, t, her)` (claps, waves, blinks, takes a photo, the face follows her behind a blink), `draw`, `load`; 12 children, one a head
  of the game, 4 poses each (`painted/crowd-<hair>.webp`), the hall without its empty chairs is `fundos/passarela-vazia.webp`; the show never waits for them; with less motion
  they stand still; nobody on the runway nor in front of her. They are in the photo and in the GIF (6.0 MB, it was 4.9). **Shadow:** `R.toe`. **Older criteria changed, spec first,
  because they compared with the squeezed face that is no longer there: CM-7 (with a bow on), CK-13 (without the new painting), CK-5 (15 degrees instead of 45).** **A test that
  looks for a colour in a girl with pink hair counts the hair: measure what the dot changes in the drawing (`nose` in `quarto.test.js`).** **The drawing of a child of the game is about 50 points higher than her
  painting: read the rows on the drawing, never on the painting.** 62 credits of the owner's image account (14 heads, 48 audience). One independent review: 7 findings reproduced. Three red tests of
  that moment (already fixed here when it ended: they measured the face of before, or pink hair) and a dash of long hair in the air beside the neck (CN-14); then, each after its red test
  (PL-9 to PL-11): with less motion or without WebGL nobody looked at her though she stood in front; the drawings of the children were kept for ever (36 MB on a wide screen: now 36
  at most, `KEEP`, and none after the runway closes, `free`); the audience in the photo and GIF had no test. Left: the cost ratio of PL-8 is noisy; on the phone cover the "Tela inteira" tab covers a seated child. Shelf 265. Not tried on a real phone, tablet or TV. Next: hear the
  owner; then three quarters with hats, glasses and make-up, an audience at the party, clapping sound (SonarONE).
- Before: 02/Jan/2027, seventh (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **host app 0.1.0: one Android phone
  serves the games to the others without internet** (owner, 02/Jan/2027: "o próprio celular vira um hotspot (...) ativar modo servidor"; "não pode ser um padrão para todos os
  jogos?"; PENDENCIAS #170; spec `docs/specs/modo-servidor.md`, RN-1 to RN-16, CA-1 to CA-12; tests `modo-servidor/teste/`, committed red before the code). Nothing of the site
  changed: no shelf version, no game version. **The package is made from the lists the games already have** (`bundle.js` runs each `sw.js`), plus the favourite song of each game
  (**a guest's browser says there is a network, so without recorded songs in the package 19 of 21 games were mute**), and changes only copies: `sala-rede.js` gets `room.js` at its
  end (**the rooms of every game go through the host phone; no game knows**), the shelf page, `catalogo.js` and the music page lose what cannot work there. **Test a guest at a
  network address, never at 127.0.0.1** (browsers treat it as secure and hide what a guest meets); **two guests are two browser contexts** (one browser keeps at most 6 lines
  open to a site). Built here without Android Studio nor `dl.google.com`: tools from the Ubuntu repositories and `android-all` of Robolectric from Maven Central (head of `build.js`).
  The signing key is a throwaway one outside the repository: a new build needs the old one uninstalled. One independent review: "cannot be published yet", 9 findings, none
  high; the 5 medium ones fixed after their red tests, the others in PENDENCIAS #180. **Not tried on any real phone: the Android classes were only compiled and read.** Next: the
  owner installs it (CA-5); what the phone says decides the rest.
- Before: 02/Jan/2027, sixth (cloud coding session, Purpurina conversation, owner's Brazino account) — **Purpurina Nova Era 0.35.0, at the party the foot
  that holds her stays on the floor and the head is not deformed** (owner, 02/Jan/2027: "os pés deslizam, eles vão para um lado e para o outro, mas o chão fica
  imóvel"; "dependendo da posição dos bonequinhos, a cabeça fica distorcida"; PENDENCIAS #178; spec `docs/specs/purpurina-personagem-pintada.md`, section 26,
  RN-103 to RN-110, CP-1 to CP-11; test `purpurina-nova/teste/balada-chao.test.js`, committed red before the code). In `painted-stage.js`: each move that turns or
  was captured (11 to 25) has a walk, how far aside she goes so that the foot that holds her stays put (`stride`, `stroll`: the foot on the floor within `GRIP`;
  with both down, the one that moves less, and it goes on being the one until the other clearly is, `SURER`; what is left after a round is taken away little by
  little; at most `ROOM` = 200 points times the legs); `P.shift` carries it and `girls()` moves the figure (`walk`). The girl in the middle walks the whole way;
  each friend as far as the stage lets (`share`, `EDGE`), and on a narrow stage the friends come a little closer (`CLOSE`, `MOST`). **The walk of a move is made
  once, for a body of reference, ahead, 16 poses a frame (`warm`, called in every frame of the stage); no move that walks comes before all are made (`sided`):
  made whole in the first frame of a move it was 250 to 500 poses at once, and the older pose-count test of the phone (CA-50) caught it in the battery.** In a
  dance the head turns at most 18 degrees (`HEAD`, `headed`: the face is a painting of the front), and with hair that hangs behind, the hair of the head painting
  beside the neck follows the head alone (`BESIDE` in `painted-rig.js`, `opt.long`): no straight step nor light line at the shoulder. **A new move must pass
  `balada-chao.test.js`.** **`walk` was already a name of `painted-stage.js` (the runway): the new one is `stroll`; and a comment at the end of a statement in the
  middle of a one-line function swallowed the rest of the line again (`node --check` first).** **A test that asks the plan for future turns before the pictures of
  the back and the walks are ready gets plain moves for good: wait for `p.g.warm` and `PaintedStage.warm(0)` on the moment of now.** Left open (#178): the moves
  that are slides by nature (11, 13, 14, 15, 17, 22) still slide in part; at the extremes the girl in the middle covers a friend for a moment; the selfie button
  shows only with a phone in the look. One independent review: "cannot be published yet", 3 findings reproduced (2 medium, 1 low), each fixed after its red test:
  grown-ups' longer legs took a friend to 57 points from the border of a narrow phone (CP-9), the older test CI-8 kept the last look instead of the best one, the
  light of the shoes jumped when a selfie began in the middle of a walk (CP-10); and no walking move before the walks are made has a test now (CP-11). Frame sheets of before and after were looked at (`frentes`, `passagens/kids-purpurina.md`). Shelf 264. Not tried on a
  real phone, tablet or TV. Next: 0.36.0, the three-quarter head in the turn (the 12 paintings are cut: `frentes`,
  `passagens/materiais/purpurina-pintada/tres-quartos/recorte/`); then the audience at the runway and the shadow under each shoe (48 paintings in
  `passagens/materiais/purpurina-pintada/plateia/`).
- Before: 02/Jan/2027, fifth (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **shelf 263: the badge "ready without
  internet" at the top** (owner, 02/Jan/2027: "se eu tenho tudo local no meu celular, ele tem que ter um status (...) eu acho que isso não está perfeito ainda"; PENDENCIAS
  #171; spec `docs/specs/estante-pronto-sem-internet.md`, RN-1 to RN-11, CA-1 to CA-16; test `teste/offline-ready.test.js`, committed red before the code). All in `jogos.js`
  and `estante.css`: `#pronto` beside Bolinho FM, `#prontoInfo` under it, one count (`estado()`) for the badge and for the panel at the end of the page. **A game counts as kept
  only when its keeper is active AND its page is on the device** (the keeper of Gera Sonhos, in another repository, is active even when its download failed), **and "ready" also
  asks for the shelf itself** (`estante()`: page, programs and styles in one `dgo-kids-v…` drawer, because the root `sw.js` lets a failed file go by; it completes itself). **A new
  script or stylesheet of `index.html` is counted by itself.** The progress counts games kept, never games tried; the badge tells the result when the games end, before the
  songs; a switched-off game is out of every total and is not downloaded; `caber()` takes the words off the badge when they would squeeze another button. **A test that only
  pretends games are kept must give each one an active keeper, its page in a cache, and the shelf's drawer** (see CA-16 of `teste/bolinho-fm.test.js`). One independent review
  of the first version: "cannot be published yet", 13 findings, above the limit of 5, so the slice was split: the worst fixed here after their red tests (CA-11 to CA-16, CA-8 in
  every language and width), the others in PENDENCIAS #177. Checked in the lab with the real keepers of the kids games: slow server, connection cut in the middle, every kept
  game opened offline, shelf reopened offline. Not tried on a real phone; Gera Sonhos could only be read, the lab does not serve it. Next: #170, the Android host app
  ("modo servidor"), approved by the owner on 02/Jan/2027.
- Before: 02/Jan/2027, fourth (cloud coding session, conversation only for the shelf and the games on the TV, owner's Brazino account) — **shelf 262 and
  Labirinto 0.4.4: on a real TV everything is big, uses the screen, and is walked by the arrows** (owner, on the TV of the house, with photos, 01/Jan/2027:
  "O aproveitamento da tela, a navegação está muito ruim (...) clico com setinha para baixo e o negócio vai indo para a direita"; "parece que foi feito para
  celular"; "você não consegue ir lá no bolinho FM sem ser com o mouse"; "no módulo de música só o mouse funciona"; "Pode consertar na televisão sim";
  PENDENCIAS #174; spec `docs/specs/tv-tela-grande.md`, RN-1 to RN-9, CA-1 to CA-13; test `teste/tv-big.test.js`, committed red before the code). **He tried
  Labirinto 0.4.3 on the real TV: the arrows work.** `tv-keys.js`: `big()` (or `start({ big: true })`) makes the base letter of the page follow the TV screen
  (width / 72, never past height / 40.5, never under 16) and puts `real-tv` on `<html>`; `start({ window })` lets the page say which open window keeps the arrows;
  `from(el, way, list)` walks only among the elements given. **The mark of the choice is the attribute `data-tvk`, never a class: pages compare the class names
  of their buttons** (with a class, `className === 'tocar'` of Bolinho FM failed and the song was switched off instead of played). **One press is one press:**
  the rest of a press the page took while the piece was quiet (its OK opened a window) is not a new press (`theirs`), and the rest of a press the piece took is
  not for the page behind (`owned`, `stopImmediatePropagation`). Shelf (`kids.js`): on a TV and on a computer each arrow goes its own way through
  `BolinhoTvKeys.from` (`walk`; the place is where the focus is, `here`, because the list changes with the filters); on a TV the arrows also reach Bolinho FM
  and the filters (the order of the stops is the one of the screen: Bolinho FM, kinds, filters, games, archive, clip, notice), and the news window, the lyrics screen and Bolinho FM are handed to the piece (`window`); with the clip open the keys are the clip's.
  `novidades.js`: wide window, 2 columns from 960 px, 3 on a TV (no Play pill there, the card is the button). `radio.js`: on a TV the lyrics button is placed
  from the right edge. **Media queries in `rem` do not grow with the letter: a place written as `50% + N rem` leaves the screen on a TV.** Labirinto: bigger
  choices and the version line clear of Play (`html.real-tv` in `estilo.css`). One independent review: "não pode publicar", 4 high findings reproduced, each
  fixed after its red test (CA-11 to CA-13). **A test that sets `Date.now` to a fixed day must let the clock run (`now + performance.now()`): the shelf times
  its keys.** Checked on a Chromium 79. Battery: Labirinto, the shelf watchers and the quick tests. Open, written down: #175 (the clip stalls while it loads),
  #176 (the full-screen button of the clip does nothing on a TV). Not tried on the real TV. Next: the owner opens the shelf
  on the TV; then #175 and #176 together (they change `clipe.js`, so every game downloads again), and the other games big on the TV.
- Before: 02/Jan/2027, third (cloud coding session, Slide conversation, on the owner's Brazino account) — **Slide lives in kids** (owner, 02/Jan/2027: "pode colocar o
  slide dentro do Kids, tira do Feature Testing [...] Isso daí é produção"; PENDENCIAS #173; spec `docs/specs/slide-no-kids.md`, RN-1 to RN-11, CA-1 to CA-11; test
  `teste/slide-home.test.js`, committed red before the move). Step 1 only, a change of home: the game plays as before (0.13.0). `slide/` is the folder of
  `FeatureTesting/descida-3d/` with three kinds of change: paths (`../` for the shared music and the light model; `libs/` for MediaPipe 1.5.0, the full model and the
  effects piece, identical copies, fingerprints in the test), the address written on the "Jogar na TV" screen, and one phrase that named an AI company. Room topic,
  keys kept on the device and the effects' mute key keep the old name `descida-3d` on purpose (same site, nothing is lost). The card id is now `slide`, like the folder. The two songs of the game are in `musicas/catalogo.json`, and the eleven shared ones say the game plays them
  (one line in `plays()` of `teste/catalogo-musicas.test.js`; **not in `teste/listas-musica.js`: that list is for games with an offline favorite and feeds Bolinho FM**). `ferramentas/testar.js` follows `import` too, so a test that opens a browser through an
  imported helper stays out of `--rapido`, and it can be required (`usesBrowser`). The old address only redirects (FeatureTesting). **Not done, step 2 (#173):** three
  languages, offline, navigation bar, rooms through `sala-rede.js` (today an exception in `teste/sala-rede.test.js`), `slide/tv2021/` replaced by `motor-pixel/1.1/`. The
  RootifyONE switch `slide` came now (`recursos-do-app.json`, `../recursos.js`, `data-recurso` on the body). **The shelf service worker leaves `slide/` alone (one line in the root `sw.js`, test `teste/slide-sw.test.js`): the game is online only and
  nothing of it is kept.** One independent review: "can be published", 3 low findings fixed after their red tests
  (CA-12, CA-13), 3 weak checks made tighter. **A `git add` that names an ignored path fails and the commit after `&&` never happens: look at `git log` before removing a
  worktree.** Shelf 261. Not tried on a real phone or TV. Next: hear the owner; step 2 in slices.
- Before: 02/Jan/2027, second (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **shelf 260: the kinds of game at the top and
  the archive of old versions at the end** (owner, 02/Jan/2027: "algum seletor no começo do tipo de jogo (...) alguma coisa de categorização dos jogos para facilitar, porque tem
  muito jogo"; "criar lá no final um arquivo para colocar aquelas versões antigas (...) deixar mais limpo"; PENDENCIAS #167; spec `docs/specs/estante-tipos-e-arquivo.md`, RN-1 to
  RN-12, CA-1 to CA-11; test `teste/shelf-kinds.test.js`, committed red before the code). `catalogo.js`: every game has `kind` (one of `KINDS`: fashion, care, create, action,
  think, body) and the old version of a game has `archived: true`. A row of six buttons above the filters (`.tipos`, `.t-bt`; one kind at a time, joined with the filters; "Todos"
  puts out both; on a phone the row slides sideways with a fade at its right end, `.more`, and does not stick). The archived games are cards inside `section.arquivo` at the end of
  the shelf grid (`archive()`; a closed box with its count, a tap opens it; filters and kinds reach them; the box leaves when none passes or all are switched off; "Guardar todos",
  the switches and the TV address are as before). **A new game needs its `kind`; a big new version sends the old one to the archive (`archived: true`), it is never deleted**
  (it replaces "a card beside the old one" of 19/Nov/2026). `kids.js` (TV remote of the shelf): the walk is games, button of the archive (and its games when open), kinds, clip,
  notice of a new version; **the kinds come after the games so that the clip and the notice are as near as they were** (the first version put them first: the battery caught it).
  It goes on from the button that has the focus (a kind changes which games are in sight), every stop goes to the middle of the screen (`middle`: a kind was left under the fixed
  button of the top on 1366 x 768), and **an OK held down presses once** (`okAt`: key down, its repeats and key up are one press; a key that only goes up still presses). Three
  older watchers open the archive or count the games in sight (`estante-cartoes`, `idioma`, `shelf-old-tv`), without asking less. One independent review: "can be published", 5
  findings reproduced (2 medium, 3 low), 16 planted errors; fixed here, each after its red test (CA-9 to CA-11 and three checks that could not fail); left as PENDENCIAS #172 (on
  a short phone the "Tela inteira" tab covers part of the first kind; the mouse wheel does not slide the row in a narrow computer window). Old-TV tool (`tv79.js`): the shelf
  opens; 8 buttons "covered", all cards under the radio bar (5 before: one more row of cards is on the screen). Also written in the backlog, not built: #168 (games inside games
  not ready), #169 (on the TV choosing is hard and Bolinho FM does not work), #170 (one phone serves the others without internet: the owner said "Pode começar o aplicativo com a
  Batalha Naval"; study in `frentes/ideias/2026-12-30-kids-jogar-junto-sem-internet.md`), #171 (an honest "ready without internet" badge at the top). Shelf 260 (258 went to
  Labirinto and 259 to the Slide card at the same hours). Not tried on a real phone or TV. Next: #171, then #170.
- Before: 02/Jan/2027 (cloud coding session, Slide conversation, on the owner's Brazino account) — shelf 259, the Slide card tells the news of its version 0.13.0 (spec
  `docs/specs/descida-3d-card.md`, RN-5, CA-3; test committed red before the change): the fourth scene, the bicycle on the trail, is open to everybody. The text of the card names the four ways of
  going down and the four things to throw, in the three languages; only the card's lines in `catalogo.js` changed. The game itself lives in `FeatureTesting/descida-3d/`. Next: hear the owner.
- Before: 01/Jan/2027, sixth (cloud coding session, conversation only for the shelf and the games on the TV, owner's Brazino account) — **Labirinto 0.4.3:
  on a real TV the arrows of the remote walk through the buttons of the menu** (owner, on the TV of the house, 01/Jan/2027: "O Labirinto aparece inteiro, mas as
  setas não mexem no menu"; "Faz o que tem que ser feito aí, de labirinto"; PENDENCIAS #162, in part; spec `docs/specs/setas-na-tv.md`, RN-1 to RN-9, CA-1 to
  CA-13; test `teste/tv-keys.test.js`, committed red before the code). New shared piece `tv-keys.js` (root; old JavaScript): it switches on only on a real TV
  (the rule of `kids.js`), keeps one button chosen (class `tvk-on`, a thick outline), the arrow goes to the nearest button that way (same row or column first),
  OK presses it, a window (`role="dialog" aria-modal="true"`) keeps the choice inside, and **an open window wins over the game** (the "leave the game?" window
  during a match). A game calls `BolinhoTvKeys.start({ playing, first })`: while `playing()` is true the piece is quiet and the keys are the game's. **Only
  Labirinto loads it; a game that adds it must say when it is playing, or its own arrows stop.** A button scrolled out of sight inside a box that scrolls counts
  and comes into sight when chosen (help open on a 1280 × 720 TV). One press walks one button however the TV tells the key (down, press, up, or only one of
  them); OK held down presses once. The Back key was left with each game. Checked in the lab on a Chromium 79 too (`ferramentas/tv79.js`, `extra`). One
  independent review: "não pode publicar", 4 findings reproduced (2 medium, 2 low), each fixed after its red test (CA-11 to CA-13). **A test that asks the
  piece where the arrows lead without walking is wrong when the page scrolls: walk with real keys (`BolinhoTvKeys.choose`).** Battery: Labirinto, the shelf
  watchers and the quick tests of every folder; the full battery of the other games was not run (no file of theirs changed; `sw-comum.js` got a new fingerprint,
  so every game downloads again once). Shelf 258. **Not tried on the real TV.** Next: the owner tries the Labirinto on the TV; then FRUTA PODRE, TIJOLAÇO and
  Enigmatic (spec, slice 1b).
- Before: 01/Jan/2027, fifth (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **Meu Pequeno Amiguinho
  0.3.9 and 3D 0.1.6: the little picture of an accessory never cuts the buddy's head** (owner and his daughter, 01/Jan/2027, 3D game on the phone: "a bolsas e
  mochilas tá cortando a cabeça. Tá muito ruim isso, né? Tem que melhorar"; PENDENCIAS #166; spec `docs/specs/amiguinho-figurinhas.md`, RN-1 to RN-6, CA-1 to
  CA-7; test `meu-amiguinho-3d/teste/thumbs.test.js`, which runs both games, committed red before the code: 477 pictures cut the head in the 3D game). All in
  `miniDoAcess` of `meu-amiguinho/app.js` (both games use it): the frame still zooms on the piece, but when it takes any of the face (the oval of the head of
  `A.geo`, `FACE` of it to each side and above its middle, `CHIN` below: eyes to mouth; lifted by `A.levantar`) it grows to hold the whole head of the drawing
  (the biggest `[data-enche="cabeca"]` group: ears and hat included; **a cub in the lap has a head group too**), with some air around. Feet, paws and pieces
  shown alone are as before (their frames are written down in the test, `WAS`). **The little picture is drawn with filling 70 whatever the filling of the
  moment**: it is kept (`mini`, no filling in its key) and an almost empty buddy has its head elsewhere. The test finds the face in two ways that do not depend
  on each other (the eyes as drawn, `.ma-olho` and `.ma-tela`, and the oval), looks at every buddy of the game, at the other body of those that have two, at
  fillings 10 and 120, and photographs the top row of a picture (CA-2: the head box is the painted head). One independent review: "can be published", 5 findings
  reproduced (4 medium, 1 low); fixed here, each after its red test: bags of four-legged buddies of the 2D game showed the mouth and no eyes, with a cub in the
  lap the head taken was the cub's (**the first fix, "the group with a leaf that is not new", took the cub again: leaves are matched by shape and the cub comes
  first; the biggest group is the buddy's**), the almost empty buddy; and the test that looked at 7 buddies in one state. Left for the owner
  (`meu-amiguinho-3d/PENDENCIAS.md` #14): with the whole head in the picture the piece is small for wide-headed buddies (the elephant's bows are 5 to 8 points
  on the screen). Battery of both games and the shelf. No sound, no image, no credit. Shelf 257 (256 went to the Purpurina on the same hour; the backlog number 165 too: this one is 166). Not tried on a real phone. Next: hear the owner.
- Before: 01/Jan/2027, fourth (cloud coding session, Purpurina conversation, owner's Brazino account) — **Purpurina Nova Era 0.34.0, the turn looked at
  frame by frame** (owner and his daughter, 01/Jan/2027: "quando gira tá muito esquisito"; "na entrada que a bonequinha gira (...) vai quadro a quadro";
  PENDENCIAS #165; spec `docs/specs/purpurina-personagem-pintada.md`, sections 23 and 24, RN-83 to RN-93, CM-1 to CM-9; test
  `purpurina-nova/teste/giro.test.js`, committed red before the code, every test with the look and the pose of the opening screen). Only
  `painted-rig.js` changed, no picture, no credit. In the turn: the painting of every piece goes around its curve (no terraces in hair and sleeves, no tiles
  on jeans); the two halves of an arm close row by row (no dotted line); long loose hair hangs behind her back, as far as the body angle lets it (`AWAY`, RN-85,
  RN-91), so no slab of hair stands in front of the face or the shoulder; **the head changes (front, side, back) are opaque curtains that pass only through the
  hair, and the face changes in one frame** (RN-86, RN-92; nothing see-through, never half a face of each painting); with the head turned away the front half
  of the round head takes the back painting (RN-93); from the side the hips keep 58 % of their width and the far leg is darker. **Seen from the front the
  drawing is the one of 0.33.0, but every frame with the hips turned is different, dances included.** Left, written in the spec and in #165: the squeezed face
  between 30 and 55 degrees (front painting on a round head: needs a three-quarter painting of each head, image credits and the owner's "pode"); the ribbed
  wide skirt from the side (one attempt, undone: needs a side or back painting of the skirt); the boy's wide ears near 336 degrees (older); for one or two
  frames in a change the hair of the profile lies over the round head (pigtails show a third tail, hoops two on one side). Frame sheets are made by
  `frentes/passagens/materiais/purpurina-pintada/giro/sheet.js` and `entrada.js`: **look at the turn frame by frame before and after any change to
  `drawTurn`; the tests alone did not see these defects.** One independent review: "não pode publicar", 1 high finding reproduced, fixed after its red test (RN-94, CM-10): **a cut of the turn
  left at its default hid the top of a tall hat seen from the front until the first turn was drawn, and again after every lost context: a new uniform of the
  shader is set when the engine is created, not only inside `drawTurn`.** The 26 dance moves were drawn with the old and the new engine and looked at side by
  side: nothing to see but the long hair further behind the shoulder. Left open from the review (#165): five parts of rules without a test that bites; the
  time of a turn frame was not measured on a real device. Battery of the game and the shelf watchers: 85 of 85 files.
  Shelf 256. Not tried on a real phone, tablet or TV. Next: the owner's word on three-quarter
  paintings; parts 2 and 3 of the phone (#160).
- Before: 01/Jan/2027, third (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **the song "Music to
  Delight" left the repertoire** (owner, 01/Jan/2027, hearing it in Meu Pequeno Amiguinho: "Essa música tem que sair do repertório", "Tira agora."; PENDENCIAS
  #164; spec `docs/specs/catalogo-musicas.md`, RN-5b, CA-7b). In `musicas/catalogo.json` it is `retired`: **`retired` now also means a song the owner sent away,
  not only video-game sound**, and the watchers that already existed (`teste/regra-musica.test.js`, `teste/catalogo-musicas.test.js`) keep it out of every list
  (they went red with the catalog changed and the lists not yet, in a commit of its own). Out of the lists of Campo Minado 0.2.9, GLUB GLUB 0.4.2, Quem é? 0.6.11,
  Rabiscolândia 0.1.32, Meu Pequeno Amiguinho 0.3.8 and 3D 0.1.5, and of Bolinho FM (`biblioteca-musicas.js`, generated). The file and its licence line stay in
  `rabiscolandia/musicas/`. Each game keeps 10 songs or more. **To take a song away: mark it `retired` in the catalog, take its line out of each game that the
  red watcher names, run `node ferramentas/biblioteca-musicas.js`, bump each game and the dates and versions pinned in its tests; a file kept in
  `rabiscolandia/musicas/` out of the radio goes into `FORA` of `rabiscolandia/teste/arquivos.test.js`.** Shelf 255. Nobody listened to the other songs.
- Before: 01/Jan/2027, second (cloud coding session, conversation "(KIDS) Opus - Bolinho de Chuva", owner's Brazino account) — **Meu Pequeno Amiguinho
  0.3.7 and 3D 0.1.4: the balloon is never over the buddy, and in the 3D machine filling changes its size** (owner, 01/Jan/2027, on his phone: "aquele texto ele
  tampa os bichinhos, tá péssimo. E quando você enche ou diminui, ele não fica grande ou pequeno, ele não faz nada."; PENDENCIAS #163; spec
  `docs/specs/amiguinho-balao-e-tamanho.md`, RN-1 to RN-9, CA-1 to CA-15; tests `meu-amiguinho-3d/teste/balloon.test.js` (it runs both games) and
  `stuffing.test.js`, committed red before the code; CA-2 of `buddies.test.js` rewritten, spec first). **Balloon** (`room`, `roomOf` in `meu-amiguinho/app.js`;
  `--fala`, `--fala-p`, class `fala-lado` in `estilo.css`): the stage keeps a place for it where the buddy never goes: a band under the feet on a tall stage (50
  points, more only for a taller text, kept while the screen is the same), the free side on the right of the buddy on a wide stage (the buddy stays in the
  middle), over the machine in the stuffing step. It is wide (up to 92 % of the stage), so the phrase takes 2 lines where it took 5. **The tests photograph the
  place of the balloon with the buddy and without it: any point that differs is the buddy under the balloon** (7 screen sizes, 3 languages, animations on,
  turning the phone). **3D stuffing** (`plump`, `stuffing` in `art3d.js`): one more `.ma-enche` group, `whole`, scales the whole buddy about the floor, the same
  on both sides (the face keeps its shape): 66 % when empty, its size from 45 on; from 70 to 120 the body fattens as before (17 %: more than that cuts tails and
  held things at the edge of the picture). Only a living drawing gets it (`anim`, or `sized: 1` from the caller): **a portrait (collection card, head thumbnail,
  certificate, pictures for other games) always shows the buddy at its size** (an empty buddy came out cut in the collection card: CA-13). `A.stuffed(a, x, y)`
  gives where a point of the body is once filled and lifted (the heart button). The squeeze before any filling changes nothing now, in both games (it showed
  empty and jumped to 55). The 2D stuffing is unchanged. **A helper named `fill` took the place of the function that paints the pictures: two new guards in
  `meu-amiguinho-3d/teste/files.test.js`, no function or var declared twice at the top of a file of the two games, and no comment in the middle of a line of a
  test swallowing code** (the check of the written phrase never ran). One independent review: "can be published", 5 findings reproduced (2 medium, 3 low); fixed
  here, each after its red test: the squeeze (CA-14), the buddy 150 points left of the middle on wide stages (CA-15), the swallowed check; left as
  `meu-amiguinho-3d/PENDENCIAS.md` #9 to #12 and `meu-amiguinho/PENDENCIAS.md` #13 (the buddy is a little smaller on screens with a balloon: 457 to 407 points
  high on a 384 × 730 phone; a nearly empty 3D buddy is tiny under the heart button on a lying phone; in the 2D game a four-legged buddy that rolls passes over
  the balloon). Battery of both games and the shelf: 68 of 68 files. No sound, no image, no credit. Shelf 254. Not tried on a real phone or tablet. Next: hear
  the owner.
- Before: 01/Jan/2027 (cloud coding session, shelf conversation, owner's Brazino account) — **the shelf and 11 games open tidy on the 2021 LG TV**
  (PENDENCIAS #161; specs `docs/specs/estante-tv-antiga.md`, `jogos-tv-antiga.md`; tests `shelf-old-tv`, `old-tv-games`, committed red before the code):
  the shelf and the 10 games without rooms load `old-browser.js`; Rabiscolândia's phone takes the 6 letters of the code; the star of TIJOLAÇO and the arrow of
  Enigmatic are drawings. `node ferramentas/tv79.js` opens every page in a Chromium 79 (the age of the TV) and lists what breaks: run it before
  publishing anything for the TV. **A new version of a game changes the date in its `app.js` and in its own tests too.** Shelf 253. Not tried on the real
  TV. Next: the owner opens it on the TV; the remote's arrows in the menus (PENDENCIAS #162, `docs/specs/setas-na-tv.md`) wait for his "pode".
- Before: 31/Dec/2026, second (cloud coding session, Peluqueria conversation, on the owner's Brazino account) — **Peluqueria 0.29.0, her braids
  seen from behind in the reveal** (owner, 30/Dec/2026: "Pode consertar tudo."; game PENDENCIAS #62, the rest; spec `docs/specs/estudio-fatia-22.md`,
  RN-100 to RN-110, CA-208 to CA-221; tests in `peluqueria/teste/estudio-costas.test.js`, block "slice 22", committed red before the data). With braids
  the girl now turns all the way round at Done (front, side, back, other side, front; four photos). It is data: the line `girl-back` of `views` in
  `clients.js` gained `braid`, `spare` (the golden rings) and `scalp` (the very short hair of the body alone, so that the braid of dyed hair takes it
  along); the engine builds the braid of a view from its line. Three paintings cut by program from the one paid before (no credit;
  `frentes/passagens/materiais/estudio-costas/braids.py`: the gaps between the loose braids are left clear, the shirt of the body shows through them).
  **The back is of the reveal alone, so nobody braids there: in `even` (`hair.js`) a part of the braid in a view that says `only: 'reveal'` is the braid
  from the top of the head down to one straight soft line, the loose hair whole under it; its line says no `roots`, `hangs` nor `pays`.** (Made along the
  ways from the roots, as the side is, half a braid had square patches of smooth hair and stepped ends from behind.) `looks.js`: the `spare` painting of
  a line without `face` has no skin (it threw when a skin or a colour of hair was chosen). Older criteria changed, spec first: CA-165 and CA-182 of slice
  19, CA-193 and CA-200 of slice 20 (with braids the back is left out only when the painting of its braids never came). **The PNG copy of every new
  painting goes into `ARQUIVOS` of `peluqueria/sw.js` too.** One independent review: "can be published", 5 findings reproduced (2 medium, 3 low), each fix
  after its red test (CA-219 to CA-221): the half braid above; a brown band of very short hair beside the braids of dyed hair; pinholes in the painting;
  three numbers of the line that no test measured (gone with the first fix). **A flood fill in a test that stops pushing in the middle takes open air for
  a closed hole: walk the whole piece.** Left, written in the spec: without the painting of the rings the rings take the colour of hair chosen. Shelf 252.
  Not tried on a real phone. Next: blink and startle from the side (ask before any new painting), then the proposal of flat iron and curls; the whole
  state is in `frentes/passagens/kids-peluqueria.md`.
- Before: 31/Dec/2026 (cloud coding session, Peluqueria conversation, back on the owner's Brazino account) — **Peluqueria 0.28.1, with wet hair the
  skin of the girl stays skin, with dyed hair too** (owner, 30/Dec/2026: "Pode consertar tudo."; game PENDENCIAS #45, items 4 and 5; spec
  `docs/specs/estudio-fatia-21.md`, RN-94 to RN-99b, CA-203 to CA-207 and CA-218; tests `peluqueria/teste/estudio-molhado-tinta.test.js`, committed red before
  the code). Item 5 was more than a faint ring: with dyed and wet hair her ears and a band of the forehead went brown (the paint of skin the hair painting
  holds was darkened by the water; with brown hair it passed for hair). In `hair.js`: `bare` counts as skin all the paint of the hair painting inside the
  outline `plain` (the same that takes no dye), and `flesh` writes the sheet of skin (`canvas.skin`) as what the dry client shows there, the paint over the
  body in the skin chosen (`dress` calls it again). **Paint laid over its own darkened self lets the dark through at its soft edges: the sheet holds the
  dry picture, not the paint.** Where a piece of the face may be under the hair (`c.thin.over`: startled face, smile, shut eyes; all of a view whose smile is
  a whole body) the sheet has the paint alone, or the calm face would cover the piece. The faintest paint has as little skin (`k * 4`). The two tests that
  did not wait for the answer now wait (`until` in `estudio-musica.test.js` and `estudio-pagina.test.js`). The game battery found two things, fixed: the
  name `RIM` was already taken in `hair.js` (the guard of repeated names bit; it is `INSET`) and skin left where faint hair was cut. One independent review:
  "can be published", 4 findings reproduced (the eyebrow of the startled face under a patch of skin with wet hair: fixed, red test first, CA-218; two tests
  that looked beside the place: CA-206 and CA-207 moved, the reviewer's planted errors bite now; the top of her left ear stays dry-coloured: left, game
  PENDENCIAS #64). **A test that measures "skin" by comparing with the client without hair counts her very short hair as skin: with all the hair blue, what
  is not blue is skin.** No painting, no credit, no sound. Shelf 251. Not tried on a real phone.
- Before: 31/Dec/2026, second of the day (cloud coding session, on the owner's Brazino account; the work was begun on the marceloneco account and
  handed over through `frentes/passagens/kids-purpurina.md`) — **Purpurina Nova Era 0.33.0, no phone on the runway and the phone lying in her fingers**
  (owner, 30/Dec/2026; PENDENCIAS #160, before #159; spec `docs/specs/purpurina-celular.md`, RN-26 to RN-30, CA-64 to CA-72; tests
  `purpurina-nova/teste/celular-dedos.test.js` and `celular-desfile-calmo.test.js`, committed red before the code). On the runway she carries no phone
  (`plain`, `walk` in `painted-stage.js`), also without movement, without WebGL (`bare`: the still painting uses the phone drawings) and in the still picture
  that replaces the photo when the stage cannot paint it (`foto` in `app.js`). With the arm down the phone lies in the fingers, held by its lower edge 44
  points from the wrist in the 10 models (`LIE`, `laid`, `turned`, `holding` in `painted-rig.js`; `hook` and `FINGERS` in the stage); `lie` goes from 0 to 1
  and never jumps; what folds or slides is closed while lying. **In `painted-rig.js` the order of arm and body (`early`) asks whether she carries the phone
  (`P.body.phone`), not whether its drawing exists.** Two independent reviews; what they found and was left is in PENDENCIAS #160 (the fallback photo shows the
  bedroom; a photo with the phone if WebGL fails in the middle of it; the selfie hand with the phone up to 6 degrees lying for a few frames). No image credit
  spent. Shelf 250. Not tried on a real phone, tablet or TV. Next: the owner's answer about up to 6 image credits for parts 2 and 3 (hand drawn to hold the
  phone, opening with the thumb, clothes that crease), `frentes/passagens/kids-purpurina.md`.
- Before: 31/Dec/2026 (cloud coding session, Mão na Massa conversation, on the owner's Brazino account; the work was begun on the marceloneco account
  and handed over through `frentes/passagens/kids-mao-na-massa-tarefa-2026-12-31.md`) — **Mão na Massa 0.22.0, the people are modelled 3D characters**
  (owner, 30 and 31/Dec/2026, with two reference pictures: "Seus bonecos redondos irreais e ridículos nao tem nada a ver com as referências que passei";
  "Sim aprovado"; PENDENCIAS #159; game PENDENCIAS #51 to #53; spec `docs/specs/mao-na-massa-bonecos-modelados.md`, M1 to M9, CA-1 to CA-19; test
  `cozinha/teste/people-model.test.js`, committed red before the code). Each of the 12 people (and the cook without a hat, for the prize hats) is a pair of
  files in `cozinha/people/`: `<name>.glb` (shape and skeleton) and `<name>.webp` (painting: **the page does not let a picture inside a model be opened, so the
  painting is a file apart**). `cozinha/people3d.js` reads the 13 when the page opens and builds each person with **the same handles as before**
  (`userData.legs`, `arms`, `head`, `body`, `shadow`): the scenes turn the handles and the skeleton follows them before each drawing (`follow`). A model that
  does not arrive = that person built in code (`characters3d.js`, `family3d.js`); the entry button waits up to 5 s, showing three dots. `?teste&semmodelos`
  opens with the people built in code only. The models have long legs: to sit, the body goes down (`userData.drop`), feet never under the floor. The face of a
  model is paint: it does not blink or open the mouth (at the table the mouth of who eats opens over it). **Recipe steps (`steps3d.js`):** the modelled cook
  stands behind the counter (`COUNTER_BACK`, `BEHIND`, `behind()`; he went through its top and looked like a bust on it), grows around the height of his head
  where it would be under a fifth of the scene (`HEAD_SHARE`; **the box of a head with a skeleton is about twice the head: the real size is counted once on the
  picture with `seen`**), and the wall of that kitchen stands 0.7 further back and, like the counter, is wide enough for a lying phone (`WALL_W`, `COUNTER_W`).
  **Town (`cidade3d.js`):** his car parks past its own lane, towards the kerb (`PARKED`), and when he appears at a door at once the street cars back along
  their lane to `STOP` from it (`place`, `parking`). **Places (`places3d.js`):** upright, a modelled shopkeeper is as tall as the one built in code was
  (`KEEPER`), and at the neighbour's the heads stay below her balloon (`aim`). The game went from 2.9 to 9.2 MB; town 92 to 68 drawings a frame. Full battery
  of the game and the shelf. Thirteen planted errors, one at a time: eleven bit at once; one escaped and tightened its test (the parked car too near the other
  lane was caught only by chance); one changes nothing on the screen of the tests. One independent review: "não pode publicar", 5 findings reproduced (1 high,
  2 medium, 2 low), each of the three seen on the screen a red test before the fix (CA-18: upright, the name of a product covered the face of the shopkeeper,
  **a regression of this slice that no test saw**; CA-14 on 360 × 640; CA-19: the ends of the wall and of the counter on a lying phone); two low ones and what
  the fixes left are game PENDENCIAS #53 (driving, his knees go through the bonnet; skin-coloured pockets on the back of the cook with the hat; small heads at
  the neighbour's on 360 × 640). **A test that clicks with `force: true` right after the entry button must wait for the menu: the button now waits for the
  models** (`lavar3d.test.js`). 595 generation credits spent on the models before (owner's "pode"); none in this conversation. No sound. Shelf 249. Not tried
  on a real phone, tablet or TV; **the memory of the Fire tablet with the 13 paintings of 1024 × 1024 is the biggest doubt**. Next: hear the owner (he has not
  played 0.18.0 to 0.22.0 yet); then game PENDENCIAS #53, #52, #50.
- Before: 30/Dec/2026, sixteenth (cloud coding session, baby care game conversation) — **Nana Neném 0.4.0, the second age: 7 months** (owner,
  30/Dec/2026: "Baby: pode 7 meses"; game PENDENCIAS #22; spec `docs/specs/bebe-fatia-5.md`, RN-76 to RN-111, CA-116 to CA-161; tests
  `nana-nenem/teste/age.test.js` and `grow.test.js`, committed red before the code). After three nights slept a candle shows in the drawer of the night;
  tapped, the child chooses: he stays as he is or grows (never by himself, one age at a time); a short party in the dark and he wakes at 7 months, sitting on
  the rug by himself, bareheaded, with the same cares. **An age is one line of data**: `ages` in `lists.js` (how many nights it lasts), `AGES` in `app.js`
  (paintings, places, sizes; `G` = the age on the stage, set by `wear`), `MAPS` in `baby.js` (the living drawing); its paintings have a 7 in the name and are
  asked for only when there is a baby of that age (`need(age)`); how they were cut: `frentes/passagens/materiais/cuidar-do-bebe/fatia-5/make.py`. Rules in
  `day.js`: `aged`, `older`, `ripe`, `grow`. **What is kept changed format (`format: 2`): `RAISE` in `keep.js` lifts an older baby when it is opened, saved or
  listed; a new field of the kept baby needs a new step there.** `candle()`, `bigger()`, `feast()` in `app.js` are the candle, the choice and the party.
  **A tone multiplied over a painting also lays itself on its see-through edges: `dye` in `scene.js` makes the soft edges solid first** (a light line crossed
  his forehead in the darker tones). **A painting that does not come is asked for again by itself and the screen says it is waiting** (the nursery shows
  `#renew`; the candle gets `aria-busy`). Lying down and on big screens the whole painting of him fits the height (crib and changer). Two new guards in
  `files.test.js`: no comment in the middle of a line swallows the code after it (it had hidden the sun bar), no function declared twice; `stage.js` closes
  the pages of every screen test. **Joining `main`, a script of mine ate the first letter of a line of the root `sw.js` and the quick tests stayed green:
  `teste/shelf-syntax.test.js` (quick) now parses every script of the root; after a merge always run `teste/sw-estante.test.js` too.** 17 planted errors bite (3 made tests tighter). One independent review: "cannot be published as it stands", 6 findings
  reproduced, over the method's limit of 5: three were defects of the game, fixed here with red tests first (the light line, the painting that does not
  come, the cut on lying screens: RN-108 to RN-111, CA-158 to CA-161); three were of paper (the version not raised yet, a rule of the spec that said
  another party, British spelling in a test). Left as game PENDENCIAS #23: weak tests, rules without a test, and **upright he hardly opens his mouth for
  the coming milk any more, in both ages, since 0.3.1** (the thing counts on all of him, so the care begins before it is near his mouth). 12 new paintings
  (9 image credits; 17.25 of the 40 approved spent); +1.4 MB kept on each device. No sound. Shelf 248. Not tried on a real phone or tablet. **Open question
  to the owner: take the gear button (speed meter) off the first screen (game PENDENCIAS #19).** Next: hear the owner and his daughters; then first food,
  play, the album screen (board page 3, section 9) and `nana-nenem/PENDENCIAS.md`.
- Before: 30/Dec/2026, fifteenth (cloud coding session, Peluqueria conversation, on the owner's marceloneco account) — **Peluqueria 0.28.0, the
  back in the reveal, and the comb's loose-piece test measures right** (owner, 30/Dec/2026: "Pode consertar tudo."; game PENDENCIAS #62 and #63; spec
  `docs/specs/estudio-fatia-20.md`, RN-86 to RN-93, CA-184 to CA-202; tests `peluqueria/teste/estudio-costas.test.js`, committed red before the code). At
  Done the girl turns all the way round: front, side, **back**, other side, front; the back is pinned as a photo too (four photos are smaller: `#snaps.many`,
  `sized` in `studio.js`; three keep the size of before). The back is one more line of `views` in `clients.js` (`girl-back`): `only: 'reveal'` (the wheel of
  the salon never goes to it: `mate` in `hair.js`), its columns run against those of the front (`fits.of` from 745 to 295: seen from behind her left is on
  the left), no face; `cap` is the outline of the very short hair of its body and `nape` the height from which that hair ends in skin (`looks.js`: inside
  `cap` it is hair; from `nape` down, near the rim, only the dark points are hair and the light ones take the skin chosen). Cut, dye, water and the colours
  chosen show from behind on the right half. With braids, or when its paintings do not come, the back is left out and the walk is the one of before. Two
  paintings cut by program from the ones paid before (`back.py` in `frentes/passagens/materiais/estudio-costas/`): no credit, nothing generated. **The screen
  asks for each view by itself (`studio.js`, one `hair.views` call a view), so each waits for its own paintings only; building a view paints on the sheets
  of the screen, so who is in the chair is painted again in that same turn (`views` in `hair.js`).** Older criteria changed, each said in the spec (section 6): slice 19 (order and number of
  photos), slice 16 CA-108. **Game PENDENCIAS #63 was no defect of the game:** with some draws of knots a wisp left at a third of its paint beside combed
  hair hangs by paint that is fainter in the painting itself, and the fixed line of the test took that joint for air. The measure of the loose piece is now
  one file, `peluqueria/teste/mess-pieces.js` (paint not yet combed away is a joint; the joint line is 40, two thirds of the clear line, because what the
  comb leaves fades little by little); 240 runs with 40 fixed draws of knots: none loose; three planted errors of the engine still caught. **A fixed line on
  a screen that fades by shares makes islands: measure with the two lines apart.** One independent review: "não pode publicar", 4 findings reproduced
  (2 high, 1 medium, 1 low), each a red test before the fix (CA-197 to CA-200): while the views were built the hair of the side view showed for an instant
  on who was in the chair, even the boy (**it came from this very slice: building one view a turn inside the engine, without painting the chair again in each turn; that
  queue was taken out, no test proved it was needed: the two views stop the page for about 190 ms each here**); a
  light band on the nape with dark skin and short hair (**the first fix, looked at on the screen before going on, left the top sides of the head in skin
  colour: the rim rule is only from the ears down**); the wheel and the side waited for the painting of the back; three photos kept the size of four after
  a tap. Twenty-five planted errors, one at a time, in two rounds: nineteen bit at once; five escaped and got tests that now bite (very short hair without
  colour, photo of the back with the frame of the front, a side still being built that does not count for the size, the screen asking for all the views in
  one call, the wheel not shown when a view comes: CA-192 one more case, CA-199 rewritten, CA-201, CA-202); one changed nothing on the screen (the outline
  taking the ears in: the rule of the nape does the same work). **Do not run the battery and the planted errors at the same time: the tests that time the
  page (CA-195, CA-174) fail under the load.** Known and left: braids seen from behind (the painting exists, not cut for the stage: game PENDENCIAS #62,
  rest); cutting or dyeing from behind in the salon; under 320 points wide the fourth photo passes the edge; startle and blink from the side; the boy from
  the side and from behind. No new sound. Shelf 247. Not tried on a real phone. Next: hear the owner; then the rest of `frentes/passagens/kids-peluqueria.md`.
- Before: 30/Dec/2026, fourteenth (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.32.0, hats, glasses, make-up and face painting
  seen from the side in the turn** (PENDENCIAS #154, continuation of request (d); the owner: "Pode fazer direto, vai em frente."; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 22, RN-74 to RN-82, CL-1 to CL-17; test `purpurina-nova/teste/perfil-acessorios.test.js`, committed red
  before the code). Until 0.31.0 anything worn on the head or on the face switched the side painting of the head off. Now each of the 11 things for the head and
  of the 6 glasses has a drawing of its side (`painted/acc-head-<id>-side.webp`, `acc-glasses-<id>-side.webp`, at most 24 KB each; 263 KB in all with
  `side-makeup.webp`), and everything worn is painted in 2D into the side painting itself by `profile` in `painted-stage.js`: the dyed head, then the make-up
  cut to her skin (blush at `CHEEK`; eye shadow and lips from `side-makeup.webp`, one row a girl head, made by program from the side paintings; never on the
  boy), the face painting, the glasses and the hat over them (a beanie first clears the hair in front of it: `SNUG`). Places and sizes are `SIDE_GEAR` (written
  from `lugares.json` of the script that cuts, never by eye in the code); the size bar works through `lies` (the hat grows up from its foot, the glasses from
  the lens: `STILL`). **A face painting is on one cheek only**: it goes into a second texture, `sideL`, that the engine uses when she looks to the left of the
  picture (`flat` in `drawTurn` of `painted-rig.js`), drawn turned over so that the mirror of the head shows it as from the front. The round hat and the bow of
  the round head leave whole while the round head is gone (`HEADY` gained `hat|rise`). Only the drawings of what she wears are asked for; if one does not arrive
  there is no side piece and the turn is the one from before 0.31.0, with everything on. **A new thing for the head or new glasses needs its `-side` drawing and
  its line in `SIDE_GEAR`** (CB-1 and CL-1 fail without it), **and sideways its top must not pass its top from the front (CL-17)**. **A side painting composed
  at 2x differs by a hair at its edges from the plain one at 1x: tests compare against a head that already wears something.** **`HOLD` was already a name of
  `painted-stage.js`: the new table is `STILL`.** Older criteria changed, spec first: RN-70 and CK-6 of section 21 (the side painting is there with a hat on),
  CB-1 of `look.test.js` (18 more files; an accessory up to 25 KB). Thirty-two planted errors, one at a time: twenty-seven bit at once; five escaped: three made
  tests tighter (a thing cut at the edge of the painting of the head, the arm of the glasses over the hat, the hat that walks with the bar: CL-2, CL-15, CL-7)
  and bite now; two change almost nothing on the screen and were left (the cut of the round hat is the same either way; the make-up not cut to the skin colours
  about 20 points of lashes). One independent review: "cannot be published", 1 finding reproduced (medium), fixed after its red test (CL-17, RN-82): **sideways
  the bow was almost twice as tall as from the front and was cut at the top of the stage; unicorn, stars, cat ears and the blue beanie were also above their
  front top** (six places of `SIDE_GEAR` redone). 12.75 image credits (17 drawings at 0.75; with the 21 of the heads, 33.75 of the ceiling of 150); how they
  were made and cut: `frentes`, `passagens/materiais/purpurina-pintada/perfil/acessorios/`. Left out, written in the spec: the arm of the glasses passes over
  the hair on heads whose hair covers the ear; arc headbands show one leg; the straw hat is lower sideways than from the front (the front drawing is seen from
  below); from the side she still does not blink or change her mouth. Shelf 246. Not tried on a real phone, tablet or TV (the checklist of
  `frentes/passagens/2026-12-30-guia-tv-lg.md` was read; this slice adds no screen, key, letter or 3D context). Next: hear the owner and his daughters.
- Before: 30/Dec/2026, thirteenth (cloud coding session, baby care game conversation) — **Nana Neném 0.3.1, a thing let go on him counts** (owner,
  playing 0.3.0 on his phone, 30/Dec/2026: "parece que ele não aceita quando você arrasta para cima. Tem que ser exatamente ali, deixar um tempo"; game
  PENDENCIAS #18; spec `docs/specs/bebe-soltar-vale.md`, RN-95 to RN-107, CA-141 to CA-157; tests `nana-nenem/teste/drop.test.js`, committed red before the
  code). Before, a thing dragged from the drawer had to be held near one small point for the whole step, and let go it went back. Now, in `app.js`: a thing
  let go on its target ends the step by itself and stays where it was let go, fading (`drop`, `stuck`, `letFall`); the target is all of him (`near`: a round
  shape inside the box of his drawing, or around him in her arms; never inside the drawer; the used diaper, the basket); the hand counts on all of him too.
  **Only a thing goes on by itself: what is done with the hand (stroke, pats, hold) and the rocking stop when let go.** To give up, the thing is taken back
  to the drawer. A quick finger that throws the icon onto him and lets go in the same instant still begins the care (`reach()` at the start of `drop`).
  Old tests that let go on him and waited for the way back now take the thing back to the drawer first (CA-26, CA-53, CA-56 of `game.test.js`; CA-80, CA-89
  of `moves.test.js`; each said in the spec). **Every screen test closes the page it opened: pages left open keep drawing and the last tests of a file run
  too slowly and fail for no reason** (it looked like a defect of the game for an hour). New guard in `files.test.js`: no function declared twice in a file
  of the game. Seven planted errors bite. One independent review: "can be published", 6 findings reproduced (2 medium, 4 low), over the method's limit of 5,
  so the slice was split: four fixed here, each a red test first (the basket target had shrunk on big screens; a finger forgotten on the corner of his
  drawing did the hand steps; the rocking and the stroke begun from the drawer went on by themselves; on small phones the cloth let go inside the drawer
  counted), one became a written rule (a short touch on him does the step of a thing too, RN-107), one is game PENDENCIAS #20. No new painting, no credit,
  no sound. Shelf 245. Not tried on a real phone or tablet. **Open question to the owner: take the gear button (speed meter) off the first screen (game
  PENDENCIAS #19).** Next: the second age (done in 0.4.0, the entry above).
- Before: 30/Dec/2026, twelfth (cloud coding session, Mão na Massa conversation, on the owner's marceloneco account) — **Mão na Massa 0.21.0, nothing covers anything in the town
  seen from close and inside the places** (owner, 30/Dec/2026: "uma coisa aparece em frente da outra (...) Tem que fazer o teste pra se nada sobrepõe nada"; "faço a segunda parte, cidade,
  lugares e cardápio. Sim, pode fazer"; PENDENCIAS #158; game PENDENCIAS #47; spec `docs/specs/mao-na-massa-cidade-lugares.md`, L1 to L4, C1 to C6, CA-1 to CA-9; tests
  `cozinha/teste/places-sight.test.js` and `town-sight.test.js`, committed red before the code). **Places** (`places3d.js`): each scene gives the corner of the cook in `chef: [x, z]` and,
  where he stands a step further from the camera, `size` (never under 1.05: nobody gets smaller); at rest his outline covers at most 10 % of the tap area of each thing, and after picking he
  walks back to that corner (`c.home`, `h.back`). Before: he covered 50 % to 100 % of a vegetable, the strawberry bed or a hen. `Places3D.medir()` is the test measure (his real outline,
  through `seen` of `stage3d.js`). **A new scene or a new thing to tap: the corner of the cook must pass `places-sight`.** The farm and the river are the written exception (he is part of
  the scene there). **Town** (`cidade3d.js`, built by a helper in parallel): stopped at a door in the close view, the camera rises only as much as needed for the cook to show over roofs
  and trees (`heights`: a grid with the height of what does not move, made once a town; `settle`, `LIFTS`, `S.lift`), his own car parks beside and behind him (`S.park`), cars and people do
  not stop between the camera and him (`before`), and a name that would cover his head steps aside (`names`). Worst door before: 25 % of him in sight; now 98 %; at most 97 drawings a
  frame. `Cidade3D.aVista()` is the test measure; `estado()` gained `subida` and `carros`. **A new tall fixed thing in the town must be inside `still` or `decor.g` (`S.fixed`), or the
  camera does not see it as an obstacle.** **A fake click (`el.click()`) does not make the cook walk: the first "he comes back" test proved nothing; tests tap for real and require that
  he left his corner first.** Planted errors, one at a time, all caught (the cook back in the middle of the beds; no way back; the camera as it was; names not moved; the car in front; feet
  not measured). One independent review: "pode publicar", 7 findings reproduced (2 medium, 5 low), over the method's limit of 5, so the slice was split. Fixed here, each a red test first:
  **the cars of the street stopped inside the parked car of the cook, a regression of this very slice** (they stop `STOP` before it in the same lane and pull over only where the kerb is
  free; CA-8); **`seen` said up to 227,102 %: the mist of the town turned far black things light and they counted as the object** (the two materials of the meter take no fog; tests refuse
  more than 102 %; CA-9); the "comes back" test gained the orchard and the lying phone; the exception of farm and river is written in the spec and in the name of the test. Left as game
  PENDENCIAS #50: with the town turned by ⟳ the cook shows under 90 % at some doors; at the river he is cut by the edge (older); with a full basket far from home the camera goes almost
  top-down and he gets smaller; the tap area of a garden bed is 19 % narrower lying down; a false "cut" in the orchard on big screens; the cost of the height grid on the Fire tablet. No
  sound, no generated image, no credit. Shelf 244. Not tried on a real phone, tablet or TV. **The Kids line of `frentes/INDICE.md` says the other account builds Mão na Massa: this work is
  noted in `frentes/passagens/kids-neco-2026-12-30-mao-na-massa.md`.** Next: hear the owner (he has not played 0.18.0 to 0.21.0 yet); then game PENDENCIAS #50, #49 and #48.
- Before: 30/Dec/2026, eleventh (cloud coding session, Peluqueria conversation, on the owner's marceloneco account) — **Peluqueria 0.27.0, the reveal
  shows the front and the two sides** (owner, 27/Dec/2026, board page 0, item 7: "mostrar de frente, de um lado, de outro, de trás"; 30/Dec/2026: "Revelar de
  vários lados" and, on the picture of the proposal, "Pode sim, seguir em frente."; game PENDENCIAS #61; spec `docs/specs/estudio-fatia-19.md`, RN-76 to RN-85,
  CA-162 to CA-183; tests `peluqueria/teste/estudio-revelacao.test.js`, committed before the code). First of two deliveries; the back is the second (game
  PENDENCIAS #62: paintings ready in `frentes/passagens/materiais/estudio-costas/`, not in the game). At Done the girl is shown from the front, from one side,
  from the other side and from the front again, each for `reveal.hold` (1600 ms, `clients.js`); a side that leaves is pinned as a small photo (`#snaps`,
  `.snap`; at the top on a tall upright phone, bottom left elsewhere) and a tap on a photo stops the walk and shows that side (`stroll`, `advance`, `chosen`,
  `fill` in `studio.js`). **The other side is one more line of `views` that copies the side (`like`) and is drawn mirrored (`flip`), showing the other half of
  the hair (`fits.of`): no painting more.** It is built at the first Done (`hair.views`) and scrapped when a client sits (`scrap` in `fresh`); the salon still
  turns to one side only (`mate` skips `flip`). **The mirror is for what stands directly in `#client` (`#client.flip > canvas, #client.flip > #figure`): a
  coloured body is a canvas inside `#figure`, and a rule for every canvas mirrored it twice.** From the side she smiles: `smile` of the view is a whole
  painting of the body (`whole: true`; the stylesheet hides the calm body; made by program from the front smile, no credit; `smile.py` in
  `frentes/passagens/materiais/estudio-lado/`), coloured as a body with `teeth`, the outline of her teeth, where what has little colour takes no skin colour
  (`looks.js`, key `whole`). With two views of one client each view has its own memory of the last turn (`c.other`), and from a view to another view the hair
  passes through the client (`turnTo`, `lend`). The photo (`hair.shot`) is mirrored for a mirrored view, has the smile and the same wet look as the screen
  (it reads the style of the hair canvas). Older criteria changed, said in the spec (section 6): CA-109 of slice 16 (a view that copies another, a mirrored
  view is not built before a reveal), CA-132 of slice 17 (the cheek is measured on the calm face). One independent review: "não pode publicar", 5 findings
  reproduced (1 high, 1 medium, 3 low), each with its red test before the fix (CA-177 to CA-183): with a skin or a hair colour chosen the body of the other
  side was the wrong way round; teeth took the skin colour in the dark skins; the photos showed dry hair; a tap on a photo before the other side was ready
  left it out for good; three rules had no test. **A test that delays paintings the page has already seen must switch the cache of the browser off (`late`),
  or the page does not even ask for them.** Thirty-nine planted errors, one at a time: thirty-eight bite (three escaped at first and made tests tighter: the
  hair in front in each photo, the lips beside the teeth, the reveal that renews a side); one changed nothing as planted (the next line does the same work).
  Known and left: on a device four times slower, building the other side with colours chosen stops the page for about 0.9 s; under 320 points wide the
  third photo passes the edge; startle and blink from the side, the boy from the side. No new sound (a jingle of its own is SonarONE's), no credit. Shelf 243.
  Not tried on a real phone. **Found in the battery and left open (game PENDENCIAS #63): the older comb test CA-26 of `estudio-pente` fails now and then (3 of 14 runs on
  the published 0.26.0): with some draws of knots a small faint tuft of mess stays alone beside the hair until one more pass; it is of the comb, not of the
  reveal.** **Next: that tuft (#63), then the back in the reveal (#62); the whole state is in `frentes/passagens/kids-peluqueria.md`.**
- Before: 30/Dec/2026, tenth (cloud coding session, Peluqueria conversation, on the owner's marceloneco account) — **Peluqueria 0.26.0, the comb asks for
  more than one pass** (owner, 30/Dec/2026: "estava muito fácil [...] Às vezes tem que passar várias vezes [...] Como se fosse um movimento natural do
  penteado"; game PENDENCIAS #60; spec `docs/specs/estudio-fatia-18.md`, RN-68 to RN-75, CA-143 to CA-161; tests
  `peluqueria/teste/estudio-pente-passadas.test.js`, the first twelve committed red before the code). In `hair.js` each cell of the mess has how many
  passes it asks for (`c.asked`, drawn by `knot` when the comb is taken: 2 for most, 3 in knots that are 30 % of the mess, somewhere else each time a
  client sits) and how many it got (`c.passed`); what is seen is one less the share. A step of the comb gives each cell under it the length of the step
  over 112 points (`COMB * 2 - SOFT`), times the weight of the cell (1 in the middle, down to 0 at the soft rim): **it is the way of the comb that tidies,
  not the time**, so a touch, a comb that stands still and a finger that rests and trembles (`STEADY`, 12 points: the way counts from where the comb last
  was, `restX`, `restY`) comb nothing. The three numbers are in the comb's line of `clients.js` (`asks`, `knots`, `knotted`), which `hair.tool(id, line)`
  hands to the engine (`gear`). A place counts as combed below a quarter of its mess (`QUIET`); the 80 % rule is as before. **A wisp is never seen more
  than the mess it hangs from** (`pull` after every gesture: it replaces the wisps that went whole in 0.22 s; `EBB`, `wane` and `hush` are gone): with
  the hair half combed the old rule left strong wisps held by mess one could hardly see; a wisp lowered this way has the passes it shows. The little
  hand of the comb leaves after one whole pass with the middle of the comb over mess (`c.swept`, `combed()`), not at the first touch. The comb sounds
  only while mess that is seen goes away. **The tests of a random thing find their place at each draw and sit the client again when the draw has none
  (`place`); the screen blends a cell with the ones beside it, so a place of a test is the same all around.** Older tests changed, each said in the spec
  (section 6 and history): the comb gestures of `estudio-pente`, `estudio-agua`, `estudio-sons` and `estudio-pia` go there and back until the place is
  tidy (`comb`), the sweeps repeat (`combAll`), CA-27 of slice 2 has a wider limit and its CA-31 is gone. The two rules of the wisp and of the little hand
  came out of the first whole battery, after the first code: their tests were written then and seen to fail against the code before. One independent
  review: "pode publicar", 5 findings reproduced (1 medium, 4 low), each with its red test before the fix (CA-154 stronger, CA-157 to CA-160): a wisp
  made faint through its place ignored the comb right over it; a trembling finger combed; the little hand left with the comb only brushing the edge of
  the hair; the reader the tests use had the 2 and the 3 written. Twenty-five planted errors, one at a time: twenty-two bit; one escaped and got its test (a client who
  sits again kept the passes of before: CA-161); two changed nothing as planted (a guard before them did the same work), and one of these, planted another
  way, bites. No new painting, no credit, no new
  sound. Shelf 242. Not tried on a real phone. For the owner's eye: the first pass shows little on the girl (half of the mess over hair of the same
  colour). **Next: the reveal from several sides, approved by the owner on 30/Dec/2026 ("Pode sim, seguir em frente."): spec drafted and the smile from
  the side ready in `frentes/passagens/materiais/` (`estudio-revelacao/`, `estudio-lado/smile.py`), the three paintings of the back in
  `estudio-costas/`; the whole state is in `frentes/passagens/kids-peluqueria.md`.**
- Before: 30/Dec/2026 (cloud coding session, Slide conversation) — shelf 241, the Slide card tells the week's news of its version 0.12.0 (spec
  `docs/specs/descida-3d-card.md`, RN-1): the track bends, in the three scenes. Only the `atualizado` line of the card in `catalogo.js` changed; the game lives in
  `FeatureTesting/descida-3d/`. Next: hear the owner.
- Before: 30/Dec/2026, eighth (cloud coding session, Mão na Massa conversation, on the owner's marceloneco account) — **Mão na Massa 0.20.0, the commands always on the
  screen at any size, and prettier people** (owner, 30/Dec/2026: "otimiza isso para celular, tablet, televisão (...) widescreen, celular em pé, deitado (...) Para não sumir os comandos
  da tela, uma coisa não tampar a outra"; "os bonecos estão extremamente rudimentares e simples"; PENDENCIAS #156 and #157; game PENDENCIAS #45 and #46; specs
  `docs/specs/mao-na-massa-telas.md`, R1 to R10, CA-1 to CA-14, and `docs/specs/mao-na-massa-bonecos.md`; tests `cozinha/teste/layout-phone|tablet|wide|more|edges.test.js` and
  `characters-look.test.js`, committed red before the code). **Screens:** `cozinha/teste/layout.js` has the meter (`meter`, runs inside the page: a control off the screen, under another
  thing, small, or loose over a page that scrolls; text tiny, cut, or over other text; a page that scrolls sideways) and the walk (`walk`: plays one recipe from the entry to the table and
  measures every screen; `LAYOUT_SHOTS=<dir>` keeps the pictures), on 11 sizes from 360 × 640 to 2560 × 1080, three languages and the plain drawing. **What stays put over a page that
  scrolls lives on a solid strip from side to side** (`.tira-topo`, `.tira-base`, `.barra-base`, and `.menu-jogar` in the menu of tablets and computers; paint `--fundo`): **a new page that
  scrolls needs its strips**. Above 1280 × 720 the base of the letters grows with the screen (`html { font-size: clamp(...) }`, 24 at 1920 × 1080): **new sizes in `rem`, never `px`**.
  Names break in two lines instead of "..." (not in the map, where three lines made the top grow over the town). Hand washing in 3D (`#cozinha.lavando`) and the end of the recipe with
  the 3D table (`.pronto-lado`) have the height of the screen. Lying down, the name of the game fits one line by `--logo-em` of each language. **A screen that is not the one in sight is
  never on the page** (`.tela:not(.ativa)`). **People:** `characters3d.js` and `family3d.js` rebuilt in code only (no generated image, no credit): big eyes with two shines, lids that
  blink (never with `html.parado`, never for a photo: `posing`), open mouth with the arms up, hands, shoes, clothes and hair of each one; fewer drawings per frame than before (town 97 →
  92); at most 12,000 triangles a person (the cook is at the ceiling). Animals and cars as before. First run of the red tests: 1,529 faults of 253 kinds; **the meter was corrected before
  the code where it accused what is no defect** (what a scrolling box hides, invisible tap areas over the 3D scene, headings only for screen readers). **A comment in the middle of a
  one-line function cut the rest of the line and the places fell back to the plain drawing**: comments go on the line above. The full battery caught two regressions (the title of the
  map grew to four lines; the tray of tools vanished on a lying phone), fixed before the review. Planted errors: three bite; two planted before changed nothing on the screen and were
  replaced. One independent review: "pode publicar", 8 findings reproduced (2 medium, older than the slice; 6 low), over the method's limit of 5, so the slice was split: five fixed here,
  each a red test first (CA-11 to CA-14 and the photo: the kitchen stayed whole below the town after the back arrow; the river was measured too early with the animations off, no child,
  fish or hook on wide screens; the family photo could come out with shut eyes; the name of the game under the "Tela inteira" tab in Spanish lying down; a tap went through the bottom
  strip of the album), three left as game PENDENCIAS #48. No sound, no credit spent. Shelf 240. Not tried on a real phone, tablet or TV. **The Kids line of `frentes/INDICE.md` says the
  other account builds Mão na Massa: this work is noted in `frentes/passagens/kids-neco-2026-12-30-mao-na-massa.md`.** Next: third slice (the town seen from close and inside the places in
  3D, the TV remote: game PENDENCIAS #47), own spec and red tests first.
- Before: 30/Dec/2026, seventh (cloud coding session, baby care game conversation) — **Nana Neném 0.3.0, the help button** (owner, 30/Dec/2026: "as duas
  mãos juntas, assim, abertas [...] com uma interrogação no meio [...] clica lá e [...] coloca a mão ali [...] onde que a pessoa tem que clicar"; game
  PENDENCIAS #15; spec `docs/specs/bebe-fatia-4.md`, RN-65 to RN-71, CA-96 to CA-111; tests `nana-nenem/teste/help.test.js`, committed red before the code).
  `#help` is a drawing (SVG, no letter, no emoji): two open hands side by side and a question mark. Upright it sits under the home and exit buttons; lying
  down, in the lower left corner (his name is above). It is on every screen, never over his face. Tapped, the help that only came by waiting (balloon at 7 s,
  glow at 11, hand at 15) comes whole at once and stays `ASK` (6) seconds of being seen (`asked` in `helping` of `app.js`); on the screens whose next step is
  one tap (first screen, colours, name, night) the hand taps that button (`nextTap`, `point`). **It only shows: nothing of him changes and nothing is kept.**
  A finger on a thing of the drawer or on another button, or a step that moves, ends it (`quiet`); a tap on him does not. Asked while nothing can be done, it
  waits and its time does not run. Test hook `__game.help()`. **"At once" is counted in drawings of the page, not in lab time: the first drawing after a scene
  opens can take most of a second here.** **A new fixed button takes room from what was there: the battery found the name plate squeezed (lying down) and the
  mark of "not keeping" on the balloon (upright); run the whole game battery, not only the new file.** No new painting, no credit (8.25 of 40 spent).
  One independent review: "não pode publicar", 5 findings reproduced (1 high, 1 medium, 3 low), each with its red test before the fix (RN-72 to RN-75,
  CA-112 to CA-115, CA-99 rewritten): at the second and third tip of the blanket the button lit and no hand came (**`tips.rest` ends a little below zero:
  ask `> 0`, never `!tips.rest`**; the hand that comes by itself was missing there too, since slice 2); asked while a step went by itself the request was
  thrown away (only a step moved by the finger ends the help); upright, on the first screen, the mark of "not keeping" was behind the first card (the cards
  now begin below the button and the mark sits beside it: `#nokeep` comes after `#start` in the page); **a test that waits for "at rest" right after a care
  begins sees the rest of the moment before the change of scene starts: wait for five drawings in a row (`rest` in `help.test.js`)**; a request must not
  put back the count of the help that comes by itself. 33 planted errors bite (one escaped and tightened a test: he turned his face away for a second and
  the test looked too late; one changed nothing and was replaced). Left open: lying down the button is where a hand holding a tablet rests, and each touch
  starts its six seconds again (game PENDENCIAS #16). Shelf 239. Not tried on a real phone or tablet. Left for its own pull request: the two lines for old TVs asked by the TV conversation
  (game PENDENCIAS #14). Next: the second age (candle, 7 months sitting, first food, play, album: board page 3, section 9; about 11 new paintings, inside the
  ceiling of 40 credits), then `nana-nenem/PENDENCIAS.md`.
- Before: 30/Dec/2026, fourth (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.31.0, the head seen from the side in the turn** (PENDENCIAS #154, request (d),
  the last of the four; the owner: "Pode fazer a amostra", then "Pode fazer as 11"; spec `docs/specs/purpurina-personagem-pintada.md`, section 21, RN-66 to RN-73, CK-1 to CK-18; test
  `purpurina-nova/teste/perfil.test.js`, committed red before the code). Each of the 12 heads has a painting of its side, `painted/side-<hair>.webp` (182 KB in all; the painting at the left, its skin mask at the top
  right and its hair mask below it, so `dye` gives it the chosen skin and hair; `REF` in `painted-stage.js` is written by the script that cuts them, never by hand). `behind` in `painted-stage.js` asks for it
  with the back pictures, only when nothing is worn on the head or on the face (`sideways`: hat, glasses, lipstick, eye shadow, blush and face painting keep the turn as it was, **until they have a drawing of their side: the next slice**);
  a painting that does not arrive leaves the turn as it was. In `drawTurn` of `painted-rig.js`: with |sin of the angle of the head| from 0.8 to 0.85 the flat piece `side` fades in over the round head, mirrored when she looks to the left
  (`grow = sin`); from 0.85 to 0.9 the round head leaves above the chin (`HEADY`, uniform `cut` of the shader: a row of the painting above which a piece is hidden; `CHIN`, or `low` of the head in `SIDES`), **in two steps so nothing is ever see-through**;
  the earring of the ear that shows is drawn over it; a dance never takes it (`P.dance`). Long loose hair (`whole`) is drawn twice: first behind the body, then the head alone, cut at `SHOULDER`, over it (**drawn once over the body it covered her chest:
  the older test CG-3 caught it**). The curls and the pigtails go below the chin all around the neck, so their round head leaves down to `low` (`SIDES` in `painted-stage.js`) and the neck and the top of the blouse (a hood, a collar) are drawn again
  as a round piece of their own, built from the blouse without the head, front and back (`hood`, `hoodB` in `rear` and `drawTurn`; `collar` in `pieces`). **Drawing the blouse without the head over the shape of the head with hair left thin
  spikes beside the neck: the shape must be the one of the blouse.** The earring hangs on the ear of the painting (`ear` of each head in `SIDES`, `hang` in `drawTurn`) and comes in with it (`veil`); the one that turns with the round head ends under the painting.
  Two older criteria changed, spec first (section 21): CG-2 does not measure the outline on the side of the face while the head is sideways (the chin of a profile really juts out), CG-4 allows the bigger bow of the side painting.
  **A new head needs its `side-` painting (CK-1 fails without it) and its line in `REF`.** From the side she does not blink, smile or wink. The pigtails show as one tail behind. Twenty-five planted errors, one at a time, in two rounds (before the review and after its fixes): nineteen bit; of the other six, two came after the review (the blouse without the head drawn all the way down, the hanging earring coming at once: CK-17, CK-18) and four before it
  (the side popping in at once, the side painting of another head, the round head never cut, the far tail left) got tests of their own (CK-12, CK-13 and one more check in CK-2) and bite now. One independent review: "pode publicar",
  3 findings reproduced (2 medium, 1 low), each fixed after its red test (CK-14 to CK-16): with the curls the hood and the collar were cut in a straight line, the earring slid from behind the ear to the cheek, a stripe of hair was left across the
  neck of the pigtails. **When the engine throws, the stage shows the still painting of the front and says nothing: a test that compares two frames passes for nothing (it happened here, from a comment at the end of a statement in the middle of a
  line, again); the three new tests check first that the turn was drawn (`T.turned`).** 21 image credits spent of the ceiling of 150 the owner gave;
  how the paintings were made and cut: `frentes`, `passagens/materiais/purpurina-pintada/perfil/`. Shelf 240. Not tried on a real phone, tablet or TV. Next: hats, glasses, make-up and face painting seen from the side (to propose to the owner, with the cost).
- Before: 30/Dec/2026 (cloud coding session, Mão na Massa conversation, on the owner's marceloneco account) — **Mão na Massa 0.19.0, nothing covers anything, first slice** (owner,
  30/Dec/2026: "uma coisa aparece em frente da outra (...) Tem que fazer o teste pra se nada sobrepõe nada"; PENDENCIAS #155; game PENDENCIAS #41; spec `docs/specs/mao-na-massa-nada-tapa-nada.md`,
  R1 to R8, CA-1 to CA-10; tests `cozinha/teste/sight-tablet|sight-phone|sight-table.test.js`, committed red before the code). Recipe steps and the family table only. `seen(object, skip)` in
  `cozinha/stage3d.js` is the meter of the tests: it draws the object alone, then with everything else black in front of it, and counts the points (`part`, `box`, `cut`); glass counts as "in
  front"; things marked `userData.fleeting` and sprites do not. In `steps3d.js`, `blockers()` lists the boxes of what is on the counter and of where the things of the step move to, and
  `reframe()` finds the place of the cook (`stand`): behind the counter, with the camera higher if that is enough, or beside the things; the hat stays below the instruction of the page
  (`ocupado().cima` in `passos.js`). **A new step with something that moves up or sideways needs its line in `blockers()`.** The hint hand moves away from the head (`foraDoRosto`,
  `Steps3D.cabeca`). At the table (`dinner3d.js`) a name goes over the head (`nameAt`, `crown`; `acima` in `app.js`), on the table only for the row nearest the camera of a long table; the
  glass of who faces the camera stands beside them (`ASIDE`). Before: the head showed 14 % to 57 % at the fridge, 19 % to 53 % at the oven; now 98 % or more on every step of the 15 recipes
  on 4 screen sizes, also with the animations on. What of the page floats over the scene reaches the camera through `ocupado()` of `passos.js`: `cima` (the instruction), `esq` (the
  "Tela inteira" tab), `sobre` (the waiting dial); **a new piece of the page that floats over the scene goes into `sobre`**. The full battery showed an old defect of 0.17.0, fixed here
  (CA-11): **on leaving a step, the clock of the hint hand was armed again, so the hand of the old step showed up in the next one** (`saiu` in `passos.js`). One independent review: "não pode
  publicar", 7 findings reproduced (1 high: on a small upright phone the ingredient cards covered the cook and the blender, worse than before), over the method's limit of 5, so the slice was
  split: five fixed here, each a red test first (CA-12 to CA-15: more than 6 cards go four to a row on an upright phone; the balloon of who wants more sits below the name; each person at the
  table has two touch areas in one button, the face and the own plate, `.toque-prato`; **the sight tests keep the "Tela inteira" tab on the page and fail when a step does not open in 3D**),
  two low ones left as game PENDENCIAS #44 (the helping of jelly covers 8 % to 11 % of who eats; brother and sister are never seated in the test; screens narrower than 360 points).
  No new painting, no credit, no sound. Shelf 237. Not tried on a real tablet or phone. **The Kids line of `frentes/INDICE.md` says the other
  account builds Mão na Massa: this work is noted in `frentes/passagens/kids-neco-2026-12-30-mao-na-massa.md`.** Next: second slice (the town, inside the places, the "Cozinhar" button of the
  menu on an upright tablet: game PENDENCIAS #42), own spec and red tests first.
- Before: 30/Dec/2026, fifth (cloud coding session, baby care game conversation) — **Nana Neném 0.2.0, the changes of scene with movement** (owner,
  30/Dec/2026: "deixa o jogo mais completo e com transições que fazem mais sentido"; "não precisa esperar meu teste"; game PENDENCIAS #5; spec
  `docs/specs/bebe-fatia-3.md`, RN-52 to RN-64, CA-80 to CA-95; tests `nana-nenem/teste/moves.test.js`, committed red before the code; the helpers of the
  screen tests are now `teste/stage.js`). He is seen going from place to place, with the paintings that existed (no new painting, no credit): mat ↔ her
  arms (his drawing of the mat travels, over her painting, to where she waits at the lower edge of the screen, then she lifts him: `inArms`, `onWay`,
  `carried`), her arms → crib and crib → mat (`asleep(alpha, face)`), mat ↔ changer sideways as one strip (`strip`: **the pictures behind are wider than the
  screen, so the way is longer than the screen**), lap → shoulder inside the painting (`scene.js` got `group.carry`: a part of a painting taken somewhere
  else; `PART`), a small nestle for cloth or bottle. `kindOf(a, b)` names the change; `pictures()` puts on the stage; the numbers are `TILT`, `TIME`, `MEET`,
  `LIFT`, `NEST`, `RISE`, `PART`. Pieces keep their place in `home` and a change adds to it with `put` (at rest the style is exactly the one from before).
  **A change that began ends before the next begins, and goes back by the same way when asked back (`mixing`); the step of a care waits for it (`work`).**
  **His size is the one of the place he is in (`mix`), never of the place he was asked to go to.** The test hook `__game.move()` tells what is on the stage and
  `__game.painted()` what the painter of the whole paintings was really given: the tests compare both in every frame (`honest`), look for two of him apart
  or a jump (`together`) and for a snap (`steady`). **A test of speed measured against a single frame is too rough: compare with the frame of at least 30 ms
  before.** One independent review: "não pode publicar", 6 findings reproduced (3 medium, 3 low), over the method's limit of 5, so the slice was split: the
  three medium ones fixed here, red tests first (CA-91 to CA-95: a care tapped in the middle of a change made him jump; no way up from the crib on the morning
  of the name; the tests did not see what the painter got); left as game PENDENCIAS #11 (the open blanket changes size on its way out) and #12 (upright, his
  face passes behind the drawer for a moment on the way to her arms). 30 planted errors bite. Nobody has seen it on a real phone or tablet. Shelf 236. Next:
  the owner and his daughters play; then the blanket tip as cloth (#10), mother's hands at the pick-up (#13, a new painting) and `nana-nenem/PENDENCIAS.md`.
- Before: 30/Dec/2026, fourth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.25.0, the braid
  seen from the side** (game PENDENCIAS #59; spec `docs/specs/estudio-fatia-17.md`, RN-55 to RN-67, CA-117 to CA-142;
  tests `peluqueria/teste/estudio-lado-tranca.test.js`, committed red before the code). The view of the girl has braids:
  its line in `views` of `clients.js` gained `braid`, `spare`, `plait`, `roots` (13 points where the braid meets the
  forehead and the temple), `hangs` (470) and `pays` (40). **A way seen from the side pays to leave its painted braid**:
  the shortest way through the paint cut the cornrows of the top of the head slantwise and the lock came in pieces;
  `tolls` in `hair.js` prices each cell of braid by how much darker it is than the braid around it (the dark line
  between two braids), and `priced` finds the ways with a heap (the sweep of `ways` took 120 ms with prices; the front,
  whose line has no `pays`, still uses `ways`). With 12 the lock still came in pieces; 40 was chosen by looking at four
  settings side by side on the screen. The head now turns with braids in the hair too (it changes RN-43 of slice 16):
  `even(from, to)` in `swap` gives the other view as much braid (`c.told` = how much there was at the last turn; only
  how much passes, not which lock). More braid is made from the roots along the ways, over what the view had. **Less
  braid: the braid stays above one straight soft line (`MELT`, 72 points) and the loose hair is all back, as while a
  braid is being made.** Two other ways were tried and seen on the screen first: loose hair back only under the braid
  that went (pieces with stepped edges) and loose hair back only below the line (a shelf of hair at the height of the
  line, as the comb leaves in its own view). One colour for the whole head: `colour` does nothing while there is braid,
  `swap` takes the colour along at every turn (`tinge(c, k)`), and a gesture keeps the colour the braid had when it
  began (`hue` in the undo), so undo gives the braid back in that colour. **`tinge` only makes the sheet: the braid on
  the screen changes at the next `weave`.** `got(key)` asks the client a view is of too: without the painting of the
  braid of the front there is no braid from the side (Done shows the front). The two paintings were cut by program from
  the one paid in slice 16 (no credit spent; `side.py` in `frentes/passagens/materiais/estudio-lado/`: the braid has the
  colour of skin in its shade, so it is told from the neck by texture). Sixteen planted errors, one at a time: eleven
  bit, five escaped and each got a test. Five older tests changed, each said in the spec. One independent review: "não
  pode publicar", 5 findings reproduced (2 high, 1 medium, 2 low), each of the four in the code with its red test before
  the fix (CA-137 rewritten, CA-138, CA-140 to CA-142). Known and left: the comb, in its own view, leaves the loose hair
  with a straight top edge (as since 0.17.0). **The phrase of the news in `catalogo.js` has at most 180 letters in each
  language** (`teste/novidades.test.js`). Shelf 235. Not tried on a real phone. Next: smile, startle and blink from the
  side; then the reveal from several sides; the whole state of this front is in `frentes/passagens/kids-peluqueria.md`.
- Before: 30/Dec/2026 (cloud coding session, Slide conversation, now on the owner's other account) — shelf 234, the Slide card tells the week's news of its
  version 0.11.4 (spec `docs/specs/descida-3d-card.md`, RN-1): a step to the side also moves the girl. Only the `atualizado` line of the card in `catalogo.js` changed; the game
  itself lives in `FeatureTesting/descida-3d/` and nothing of it is here. Next: hear the owner.
- Before: 30/Dec/2026, third (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.30.0, a name on the back of the phone case** (PENDENCIAS #154, request (a); the owner: "Os dois jeitos"
  for moving it, "Pode com letra A" for the proposal shown in two pictures; spec `docs/specs/purpurina-celular.md`, RN-20 to RN-25, CA-51 to CA-58; test `purpurina-nova/teste/celular-nome.test.js`, committed red before the code).
  Three more fields of the phone in the look: `caseName` (up to 12 letters, cleaned by `Phone.nameOf` wherever it comes from: the field, the device, the room), `nameAt` (four letters: x, y and the tilt in half degrees; `Phone.spot`
  and `Phone.code`) and `nameColor`. `phone.js` draws it in `back()`, over the stickers and under the lenses, cut at the edge of the case (`label(s)` = where it lies and how big, so the whole name fits across the back); `o.naming` adds
  the dotted frame and the little ball. The sixth tab of `phone-screen.js`, `name`: a field, a bin, the colours; the finger drags the name or turns its ball (`grab`, `written()`), only in that tab; two see-through buttons over them are
  for the keyboard and the TV remote (the finger goes through them). The letter is Dancing Script, the whole file unchanged and only compressed (`purpurina-nova/fontes/`, license beside it, credit in `CREDITOS.md`, `arquitetura.json`);
  it is asked for by `Phone.font()` before a name is drawn (`pieces` in `painted-stage.js`). **No name of a child in the repository: tests use made-up words.** **The name is not on the tile of Extras (it shows the front) and does not
  travel to the other games (the character travels without the phone).** **A comment at the end of a statement in the middle of a one-line function cuts the rest of the line** (it broke `sala.js`). `app.js`: a text field takes the focus
  with the arrows, and left and right walk in its text. Fifteen planted errors, one at a time: fourteen bit; the fifteenth (the name field out of the reach of the arrows) passed because the test started its walk at the field itself,
  so it now starts far from it. One independent review: "can be published", 5 findings reproduced (2 medium, 3 low) and two assertions that could not fail, each fixed after its red test (CA-59 to CA-63): **on a keyboard that builds the word
  before giving it (the usual one on Android) the `input` event comes with `isComposing`: show the letters at once and only tidy the field when the word is given**; the little ball could end out of the screen or under the options (`written()`
  puts it at the first of four ends of the name with room, `ENDS`, and `end` stays while it has room; the tilt is the way from the middle to the finger less that end); the place of writing jumped to the end when the field was tidied
  (`setSelectionRange`); the finger could hide the whole name behind the outer screen of the one that folds (`Phone.ceiling(m)`); Enter in the field lost the focus (it goes to a button). `Phone.font()` gives up after 2.5 s, so a letter
  that does not arrive never holds the character. Not tried: a real Android keyboard, the on-screen keyboard that makes the screen shorter, the 2021 TV. Shelf 233 (Peluqueria 0.24.0 took 230 and Nana Neném 231 and 232 on the same day). Not tried on a real phone. Next: (d) the head seen from the side in the turn (new paintings: tell the owner the cost first; he showed a profile picture he likes and
  has image credits).
- Before: 30/Dec/2026 (cloud coding session, shelf conversation, now on the owner's other account) — tests only, no version: the wait for the
  3 DJ videos kept on the device in `teste/dj-videos.test.js` (CA-8 of `docs/specs/clipe-dj-videos.md`) really waits now (`kept`). **`waitForFunction` with
  an async question never waits: it passed even when asked for 99 videos.** The same defect is still in four test files of Aqua, Campo Minado and
  Peluqueria (`frentes/recados/2026-12-30-de-cuidar-do-bebe-para-kids.md`). The guard `aberta()` the baby care conversation put in `kids.js` was read and
  agreed. The whole state of the shelf, Bolinho FM and Meu Pequeno Amiguinho is in `frentes/passagens/kids-estante.md`. Next: what the owner asks.
- Before: 30/Dec/2026 (cloud coding session, baby care game conversation) — **Nana Neném 0.1.0 on the shelf** (owner, 30/Dec/2026: the name, "já
  tem que estar lá no bolinho de chuva", lullabies from open sources, "quando você cobre o neném, parece que é só uma varredura"; PENDENCIAS #153;
  spec `docs/specs/bebe-fatia-2.md`, RN-35 to RN-50, CA-57 to CA-76; board page 0, section 14). The trial page became the game `nana-nenem/`
  (map in `nana-nenem/LEIA-ME.md`; `play.js` is now `app.js`); `prova-bebe/` only redirects. **The name of the browser database stays
  `bolinho-baby-trial`, or the babies already kept are lost.** The blanket really folds: each tip is a piece of the open blanket (`#flap0..2`, cut by
  `cut`) that turns over its fold line and lands; only then the painting of the bundle fades in (`folding`, `shapes`, `folded` in `app.js`).
  **A piece that fades in never carries a drop-shadow: the shadow shows through it, grey** (`EDGE`). Music through `trilha.js`, which gained
  `Trilha.so(group)` and `iniciar({ so })` (field `g` of each song; additive, every other game unchanged): songs of the day, and lullabies when the
  sun has turned into the moon (`tune`); 9 CC0 recordings in `nana-nenem/musicas/` (origin and what is still to check in `musicas/LICENCAS.md`:
  the licence pages could not be opened from the session) plus 3 of the house; the lullabies are quiet in the file itself. The player of the house
  sits in the top bar (`body > .trilha` in `estilo.css`), because the drawer is below. No sounds or voices (SonarONE). Shelf 231; `trilha.js`
  changed, so `node ferramentas/pecas-comuns.js` was run. One independent review of the fold: "não pode publicar", 6 findings (1 high: the open
  blanket of the room stayed cut after the arrival); the four worst fixed after red tests (CA-72 to CA-76); left for slice 3, with the other
  changes of scene: the tip turns like a stiff card, not like cloth, and its straight cuts. Nobody listened to the songs. Not tried on a real
  phone or tablet. **A comment at the end of a line that goes on comments the rest of the line out: it happened three times here; put it on its
  own line.** **0.1.1, the same day** (the owner allowed opengameart.org in the session's network): four real lullabies on a music box by Gregor Quendel,
  CC BY 4.0 (Brahms' Lullaby, Clair de Lune, Schumann, Ave Maria; RN-51, CA-79), and the licence of each of the nine CC0 songs read on its own page, the
  files equal byte for byte to the ones of the site. The favourite kept on the device is still the Merfolk music box: changing it means changing `trilha.js`,
  and every game downloads again. Shelf 232. Next: the owner and his daughters play and listen; then slice 3 (the other changes of scene with movement) and `nana-nenem/PENDENCIAS.md`.
- Before: 30/Dec/2026 (cloud coding session, Peluqueria conversation, now on the owner's other account) —
  **Peluqueria 0.24.0, the head seen from the side** (game PENDENCIAS #58; spec `docs/specs/estudio-fatia-16.md`, RN-43
  to RN-54, CA-96 to CA-112; tests `peluqueria/teste/estudio-lado.test.js`, committed red before the code). With tidy
  hair the button `#turn` (with the tools, after them: `studio.js` puts it inside `#tools`) shows the girl from the side, at once, and back. A view is a line
  of the list `views` of `clients.js`, built by `hair.js` like a client once its paintings have come (`gather`, asked for
  after the salon is ready): its own paintings and strands, `of` (whose view), `close` (what the camera shows with a tool
  in the hand) and `fits` (the columns and the heights of the client's hair that it shows: her left half). `swap` turns the
  head: `carry` takes what changed since the last turn. Hair: where each layer of each strand ends as the screen shows it
  (`reckon`, kept in `c.kept`: its own cut or the cut pulled from the strands beside it); a strand of the other view that
  stands for a strand that changed is read again row by row, at the height that matches, and where that column has no
  hair by nature the nearest column that has answers (**carrying only the numbers of the cuts left a tail of hair after a
  slanting cut: what falls for lack of support has no number**). Dye: cell by cell, only where it changed (`c.inked`),
  each cell taking the colour that weighs most around its place (**the nearest cell alone gives an edge in steps**). And
  the water. `renew` makes a view that was in the chair whole again when a client sits down (`c.used`). Undo is of the
  view one is in; Done from the side reveals from the front. One independent review: "não pode publicar", 5 findings
  reproduced (1 high, 2 medium, 2 low), each with its red test before the fix (CA-113 to CA-116); 29 planted errors bite. **A name of the line of a client or of a view must not be a name the
  engine writes on the same object** (`near` was: the girl vanished with a tool in the hand; guard in CA-109). **A view has
  no face piece yet**: from the side she does not blink, smile or startle. The two paintings were cut by program from
  three generated ones (about 10 credits of the image tool of the new account; how: `frentes/passagens/materiais/estudio-lado/`,
  `side.py` and `longer.py`); the side paintings with braids and smiling exist there and are not in the game. Not tried on
  a real phone. Shelf 230. Next: braid from the side, then the reveal from several sides; the whole state of this front
  is in `frentes/passagens/kids-peluqueria.md`.
- Before: 30/Dec/2026, second (cloud coding session, Purpurina conversation, now on the owner's other account) — **Purpurina Nova Era 0.29.0, the phone follows the hand** (PENDENCIAS #154,
  requests (b) and (c); spec `docs/specs/purpurina-celular.md`, RN-17 to RN-19, CA-41 to CA-47; test `purpurina-nova/teste/celular-mao.test.js`, committed red before the code). All in `painted-rig.js`: `aim(P)` says where the hand of the phone
  points (+1 up, -1 down or showing the screen in a wave, `P.showing`); the hand up shows the back, the hand down the screen, and the side changes only past `CLEAR`; `facing(P, past, now)` gives the hand as much of each side as there is at
  that moment (`withPhone(v)`), turning in `FLIP` seconds, and `thin(h)` (exported as `flat`) is how wide the phone is drawn (`THIN` in the middle of the turn). A hand that points at you keeps `KEPT` of its length (`handTip`) and goes round
  no faster than `SWING` (`P.handTo`) instead of jumping over. **The pose of a moment looks at the moments before it**: `idleAt`, `poseAt` and `danceAt` of `painted-stage.js` are wrappers over `idle`, `walk` and `dance` that call `R.facing`
  with `past(d)` = the same pose d seconds before; it samples the same moments in every frame (every `PAST` of the clock), so nothing is kept between frames and photo, GIF and TV show the same turn. **A pose built by hand (`R.pose`, `R.follow`,
  `dance`) has the side of that moment only: on a screen, go through the wrappers.** A wave passed to `idleAt` or `poseAt` may be a number or a function of how long ago. **A second top-level name the file already has breaks the whole file:
  `SIDE` was taken in `painted-rig.js`** (the new constant is `CLEAR`). Ten planted errors, one at a time: nine bit, the tenth changed nothing on the screen and got a test of its own (the side of a pose built by hand). One independent
  review: "can be published", 3 findings (2 medium, 1 low), each with its test first: in the turn around the picture already changes side with the phone thin, because the body is seen from the side (no code changed; guard CA-48 measures
  the drawing, **each side against its own size: the back is all case, the screen shows only its rim**); a second wave in the middle of a wave started again from zero and the side changed at once (`waves` in the stage: a wave goes on from
  the one before, CA-49); up to 81 pose calculations in one frame (now 40 poses at most, 9 to 15 on average, CA-50; nothing is kept between frames on purpose). Left, not reproduced as defects: on a device that draws 30 frames a second the
  steps are twice as big as the limits written for 60. Shelf 229. Without a phone every pose and drawing is the one from before (CA-16). Not tried on a real phone. Next: (a) the name on the back of the case, after the owner says what
  "girar" means; then (d) the head seen from the side in the turn (new paintings: tell him the cost first).
- Before: 30/Dec/2026 (cloud coding session, Purpurina conversation) — documents only: the owner's decisions on Purpurina Nova Era,
  until now spread over many documents, are one short list at the top of `purpurina-nova/LEIA-ME.md`, with a pointer in section 9. No
  version changed. A new decision of his about the game goes into that list in the same pull request. **Next: PENDENCIAS #154, asked by the owner on 30/Dec/2026 and to be built from his other
  account** (a name on the back of the phone case; the phone that vanishes and always shows the same side; the head seen from the side in the turn): measured, nothing built.
- Before: 29/Dec/2026, nineteenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.23.0, music in the
  haircut module** (owner's request of 29/Dec/2026; game PENDENCIAS #57; spec `docs/specs/estudio-fatia-15.md`, RN-36 to RN-42,
  CA-84 to CA-95; test `peluqueria/teste/estudio-musica.test.js`, committed red before the code). The 15 songs the game already
  has, played by the shared `trilha.js` (its buttons hidden by `studio.css`; the sound button silences sounds and music
  together; the music rests during the tune of the finished hair and while the page is out of sight). The list `songs` in
  `clients.js` must stay equal to `peluqueria/musicas/musicas.json` (CA-84). The page's CSP gained `media-src 'self' blob:`
  for the favourite kept on the device. The falling-items game did not change; its sound button also says how the haircut opens (CA-95). One
  independent review: "pode publicar", 1 medium and 4 low, all fixed with the red test first. No credit spent, nothing generated. Shelf 228.
  Nobody has listened to it on a phone. **The owner is moving this front to another account: the whole state, his requests and
  rules are in `frentes/passagens/kids-peluqueria.md`.** Next: game PENDENCIAS #45, items 4 and 5; then flat iron and curls.
- Before: 30/Dec/2026 (cloud coding session, baby care game conversation) — **baby care, slice 1: the first day, playable at the test address**
  (PENDENCIAS #153; spec `docs/specs/bebe-fatia-1.md`, CA-1 to CA-41; the owner's three yeses of 30/Dec/2026: name on the second day, up to 40 image credits
  for version 1, publish at the proof address). `prova-bebe/` is off the shelf and out of every `sw.js`. `lists.js` = lists, `day.js` = rules of the day (no screen, clock or draw of its own),
  `keep.js` = the baby kept on the device, `alive.js` = what he feels, `baby.js` = him awake (mesh and expressions), `scene.js` = whole paintings that breathe (WebGL, plain canvas without it), `play.js` =
  screens, drawer and finger. A care is a line in `lists.js` (rule) plus a line in `LOOK` of `play.js` (picture); a new line in a list raises `format` (CA-20). Pictures are cut by `make.py` in
  `frentes/passagens/materiais/cuidar-do-bebe/fatia-1/`; 8.25 of the 40 credits spent. **`waitForFunction` with an async question never waits for the answer: use `untilKept` in the tests** (five other test
  files of the site still have it: `frentes/recados/`). One independent review of the screen: 13 findings, the 5 worst fixed after
  red tests, the 8 small ones in part C (section 6 of the spec, RN-27 to RN-34; owner: "Fazer os oito acertos"). **Never more than `L.day.cribs` babies: `keep.save(b, most)` refuses a new one inside the same write;
  a cloth or bottle is chosen only while the step is at its start (`late`); a name is fitted by `whole`, never cut.** Not tried on a real phone or tablet, no sound. Next: hear the owner and his daughters; then slice 2 (board `docs/quadro-de-projeto/cuidar-do-bebe/`, page 3).
- Before: 29/Dec/2026, eighteenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.22.0, choosing how the
  client is, or drawing one** (game PENDENCIAS #56; board page 0, item 22; spec `docs/specs/estudio-fatia-14.md`, RN-31 to RN-35,
  CA-70 to CA-80; test `peluqueria/teste/estudio-cliente.test.js`, committed red before the code). On the choosing screen, six
  little faces (skin) and four locks (black, brown, blonde, red); the dice draws client, skin and hair. No new painting and no
  credit: `peluqueria/estudio/looks.js` (`window.StudioLooks.dress`) makes a painting again in other colours, point by point;
  outlines and light of each client are data in `clients.js` (its header says what each field is). `hair.js` keeps shapes and
  solidness from the paintings and remakes only the colour of its sheets (`dress`); `wash.js` does the same when the basin opens.
  As painted = nothing is remade. Also fixed: what falls beside the girl's face was carrying an ear and an eye (`loosen` in
  `hair.js` cuts the `plain` outline out). A new client needs `natural`, `light`, `washed` and the outlines. Not tried on a real phone.
- Before: 29/Dec/2026, seventeenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.21.1, the dye
  reaches the edge of the girl's face, and the ends of the braids are clean** (game PENDENCIAS #45, item 2; spec
  `docs/specs/estudio-fatia-13.md`, RN-29, RN-30, CA-67 to CA-69; tests in `estudio-tinta.test.js` and
  `estudio-tranca-tinta.test.js`, committed red before the change). Data only: a new `plain` outline of the girl in
  `clients.js` (what takes no dye), measured on the painting, and the paintings `braids` and `braids-spare` mended by
  program (scraps of a cord, a stain and a torn golden ring; no credit spent). Not tried on a real phone. Open: #45,
  items 4 and 5; #55 left as it is, with the reason.
- Before: 29/Dec/2026, sixteenth (cloud coding session, Bolinho FM and shelf conversation) — shelf 225, the "Novidades da
  semana" window shows the news again (PENDENCIAS #152; spec `docs/specs/novidades.md`; test `teste/news-window.test.js`, committed
  red before the code): "do not show again" hides everything in the window and only that phrase (`chaveAtu` in `novidades.js`),
  newest first, a new game also shows what changed, the list opens at its beginning. Slide has `atualizado` now: its conversation
  changes it here when it publishes something the person sees. Not tried on a real phone. Next: hear the owner.
- Before: 29/Dec/2026 (cloud coding session, Descida 3D conversation) — **only a real TV opens the games as a TV** (PENDENCIAS #151; spec
  `docs/specs/tv-de-verdade.md`; test `teste/real-tv.test.js`): `kids.js` took every device without touch for a TV, so a computer with a mouse got the code screen in
  every game. Now a TV has a TV name, or has no touch and is not a computer. No game changed. Shelf 224. Next: the owner tries it on his computer and his TV.
- Before: 29/Dec/2026, fifteenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.21.0, the braid
  of dyed hair takes the colour of the dye, and the spray and the dryer work on braids** (game PENDENCIAS #50; spec
  `docs/specs/estudio-fatia-12.md`, RN-22 to RN-28, CA-54 to CA-66; tests
  `peluqueria/teste/estudio-tranca-tinta.test.js`, committed red before the code). One colour for the whole braid: the
  one most of the hair in sight has (no dye counts as one). `colour` in `hair.js` makes the painting of the braid in that
  colour once (`c.woven`), when the braid is picked and at an undo, never under the finger; the line of the girl in
  `clients.js` has two new paintings, cut by program from the ones that existed (no credit spent): `spare` (what takes
  no dye: rings, a fold of the ear) and `scalp` (the very short hair of the body, which shows between the braids). The
  painting `braids` lost 531 pinholes and its hard edge by the forehead. `hairAt` with braids: a cell of the painting
  that is braided, or loose hair not yet gone (`c.plaits` is also set where only loose hair went away: never read it
  without `c.strip`). Older rules changed, said in the spec of the eighth slice: RN-5, RN-7, RN-8, CA-6, CA-9. Not
  tried on a real phone. Open: dyed loose hair still leaves brown beside the face (#45, items 2, 4 and 5; `scalp` may
  serve it too).
- Before: 29/Dec/2026, fourteenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.20.0, the
  braid beside the face is born at the forehead and comes down behind the ear** (game PENDENCIAS #54; spec
  `docs/specs/estudio-fatia-11.md`, RN-14 to RN-21, CA-40 to CA-53; tests
  `peluqueria/teste/estudio-tranca-lados.test.js`, committed red before the code). In 0.19.0 the shortest way through
  the hair went down the temple, where the painting has almost no braid, so a lock beside the face showed under the
  ear. Now the way follows the braids: the line of the girl in `clients.js` has `roots` on the top of the forehead only
  and `hangs` (400), the height of the painting from which the hair falls. In `rooted` (`hair.js`): above that height
  the way is the shortest one through the paint of the braid (`ways` over the cells of `c.strip`); from there down the
  hair falls (`fall`: a cell of braid comes from the one right above it, or up to `SLANT` cells aside for a braid that
  leans; the first of a column comes from the nearest braided cell of the head, and that passage behind the ear takes
  no time); the rim of the braids and the hair between them get their way last,
  from the braid beside them. A client without `hangs` keeps the way of 0.19.0 (CA-45). `stats().rooted` = time of the
  work, once per client (17 ms here; limit 60, and 240 on a processor four times slower). Sound: the engine says
  `did('work')` in every frame in which a lock grew, and the finger that lifts no longer cuts the rubbing sound while
  the hair goes on by itself (`hair.growing()`, `hush` in `studio.js`; the comb and the other tools stop at the lift as
  before). One older test changed, said in the spec: CA-38 of the tenth slice times the lock at two places, and the way
  to them is longer now (same speed, 900). **A planted error that switched off the straight fall left the first seven
  tests green and changed the pictures: two tests were added for what it changes** (CA-49: the lock stays in the
  column of the finger; CA-50: a touch on the loose hair beside a braid makes that braid). One independent review:
  "pode publicar", 4 findings reproduced (1 medium, 3 low), each with its test before the fix: beside the face, on the
  right, a touch on the hair between the braids of the head gave two loose pieces (**the hair between the braids takes
  the way of the braid nearest to it, never a long way through the loose hair**: `ways` now measures the distance to
  where its ways start, `far`; CA-51); a lock that passes through braid already made was silent there (`live` in
  `grown`, CA-53); the sound of the help had no test (CA-52); and the spec said the top of the head was "the same" lock
  as in the tenth slice, which it is not (spec fixed: it is still born by the forehead). Known and left (game
  PENDENCIAS #55): a touch on the shirt, over hair that is behind the body, makes a braid. No new painting, no credit
  (4,140 of the ceiling of 4,500 spent), no new sound. Shelf 222. Not tried on a real phone. Out of this version: one
  braid at a time with the exact width of each painted braid, the comb that draws the parting, the head seen from the
  side (new paintings, over the credit ceiling: asked the owner on 29/Dec/2026, no answer yet), the owner's video as a
  presentation, a sound of braiding (SonarONE), the braid on the boy. Next: #50 with the dye fixes of #45.
- Before: 29/Dec/2026, thirteenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.19.0, the
  braid grows from the root to the finger and has the colour of her hair** (game PENDENCIAS #52, #53; spec
  `docs/specs/estudio-fatia-10.md`, RN-1 to RN-10, CA-22 to CA-34, which replaces RN-2 of `estudio-fatia-8.md`; tests
  `peluqueria/teste/estudio-tranca-cresce.test.js`, committed red before the code). The owner saw the braid of 0.17.0
  ("com ele fazendo parece que tá se transformando, uma metamorfose"; "esse laranja misturado com castanho, isso não
  faz sentido") and sent a 10 s example video (kept outside this repository). In `hair.js`: the roots are data in the
  client's line (`roots` in `clients.js`, her hairline; without it, the top of the hair); `rooted` works out once the
  shortest way of every cell of the braid to the roots (`c.span`, `c.stem`, `c.rank`, `c.tip`); a touch makes a lock
  (`lock`) that grows along that way to the finger in its own animation loop (`grow`, `grown`: 900 points a second,
  34 wide, soft rim of 16) and goes on from where it was when the finger moves down; with 70 % made the help sweeps
  from the roots to the tips in 0.8 s. **Two masks: how braided (`c.plaits`, `c.knot`) and how much of the loose hair
  is gone (`c.sheds`, `c.shorn`). A lock leaves the loose hair under it; the loose hair leaves only with the help and
  comes back with the comb** (taking it away near the braid paint left a pale gap and stair-steps by the ear: seen up
  close, spec fixed first). A gesture ends with the locks it started (`lift`, `closing`, `stop`): pointer down, undo,
  tool or client change, dye, smile and resize end it at once, whole. `busy()` counts locks and the sweep. A finger up
  to 24 points beside the hair counts (`onHair`, `NIGH`). With less motion asked the lock is whole at the touch. The
  painting of the braid was recoloured outside the game (`hue.py` in `frentes/passagens/materiais/estudio-tranca/`):
  each point took the colour the loose hair has at the same lightness; golden rings and the smooth light paint by the
  face stay (CA-34 measures it). **Tests of a gesture that grows wait for the hair to rest (`still`) before they
  measure.** **A planted error that changes nothing proves nothing: check that it bites** (one of 29 was such; two
  others made tests tighter: the lock that goes on must arrive in the time of the new piece, CA-23; the touch that
  leaves nothing to see is now the comb's case, CA-20). **A second `var` or `function` with a name the file already has takes the place of the first without a word**: the
  braid's loop was called `grow` like the tonic's work, its soft edge `BAND` like the reach of the scissors and its last
  cell `last` like the clock of the fall, so the tonic grew nothing and the scissors reached 12 cells instead of 10; the
  braid tests were green and only the whole game's tests showed it (guard without a browser in `estudio-arquivos`,
  CA-39; it caught a fourth one, `drop`, in the very fix of the review). **Run the game's whole tests before the
  review, not only the files of the slice.** One independent review: "não pode publicar", 6 findings reproduced (1
  high, 2 medium, 3 low), more than the method's limit of 5, so the slice was split instead of fixed whole. Fixed here,
  each with its test first: with the braid complete, loose hair the comb brought back by the edge of the hair stayed
  for good, because a touch of the braid did nothing (now the rest makes itself again and takes it: `frayed`, CA-35);
  undo while the rest made itself completed the braid first and celebrated (`quit` ends the gesture where it is,
  CA-36); two rules had no test (the order the loose hair leaves in, CA-37; the numbers of the spec, CA-38, **with the
  clock of the page in the hand of the test**: `pg.clock`, and no waiting helper after it is paused). Left for the next
  slice (game PENDENCIAS #54): **on the sides of the face the lock does not look born at the forehead**: the shortest
  way through the hair goes down the temple, where the painting has almost no braid, so the lock shows under the ear,
  and a finger on the side of the head gives a patch of braid pieces in the smooth hair (the top of the head is right);
  the fix is another design, the way of each braid of the painting written in the client's line; with it the tests
  that measure the root on the sides and the sound that stops before the lock ends. No new painting, no credit (4,140 of the ceiling of
  4,500 spent), no new sound. Shelf 221. Not tried on a real phone. Known and left: the braid painting holds the
  straight hair of the temples, which shows with the neighbouring lock over the loose hair (about 12 points by the top
  of the ear). Out of this version: a braid on dyed hair in the colour of the dye (#50), the head seen from the side
  to braid (new paintings, over the credit ceiling: ask the owner), the owner's video as a presentation, a sound of
  braiding (SonarONE), the braid on the boy. Next: game #54 (each braid its own way), then #50 with the dye fixes of #45.
- Before: 29/Dec/2026, second (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.28.0, the kiss in the selfie, girls only** (PENDENCIAS #147; spec
  `docs/specs/purpurina-celular.md`, RN-16, CA-39, CA-40; test `selfie.test.js`, committed red before the code). A sixth pose in `SELFIES` (`kiss: true`, index `KISS`; the first one shown): the girl who holds the phone
  shuts her two eyes and pouts. **No boy ever blows a kiss, in any pose or place (owner, 29/Dec/2026)**: he winks there, and he has neither piece. `P.kiss` (0 to 1) = two paintings cut from the owner's own picture, `painted/kiss-girl.webp`
  (eyes and brows, under the hair of each head) and `pout-girl.webp`; it takes the place of the smile and of the eye shadow of the open eye. Shelf 220. Not tried on a real phone. Next: hear the owner and his daughters.
- Before: 29/Dec/2026 (cloud coding session, Bagunçolândia motion conversation) — **Bagunçolândia 0.9.1, the guided
  measurement of the body reading** (PENDENCIAS #148; game PENDENCIAS #64 and #68; spec `docs/specs/baguncolandia-medicao.md`,
  RN-1 to RN-10, CA-1 to CA-17; tests `baguncolandia/teste/measure.test.js` and the block "medição" in `pagina.test.js`,
  committed red before the code). On the phone, in the room, ⚙️ Mais → 📏 Medir a leitura (skeleton on): four steps in big
  words with the seconds left (stand still 6 s, jump 5 times 12 s, crouch 5 times 15 s, stand still 5 s), the jumps and
  crouches the game saw of each child, and at the end a short report to copy: version, device, screen, camera, readings a
  second, time of each reading, share of readings that count and why not, time to get ready, jumps and crouches seen in each
  step beside the right number. No name, no room code; nothing is kept or sent. New `baguncolandia/measure.js` = the rules
  and the text of the report, no screen and no clock of its own (`create(players, t0)`: `feed`, `tick`, `next`, `state`,
  `totals`, `report`; `STEPS` and `word`); the screen is `#medicao` in `index.html` and `medirAbrir`, `medirPintar`,
  `medirFim` in `app.js`. `Esqueleto.read(video, ms, players, frameMs)` now reads about once every `frameMs` on average when
  the camera gives more pictures (a call without `frameMs`, the phone-only mode, is never skipped). Checked in the lab on a
  Chromium 79 TV page paired with a phone page and a two-person fake camera: the whole measurement with one and with two
  players, and the TV kept receiving the reading meanwhile. One independent review: "pode publicar", 6 findings reproduced
  (1 medium, 5 low), over the method's limit of 5, so the slice was split: fixed here, each a red test first, the phone's Back
  with the panel open (`Nav.abrir(medirSome)`: Back closes the panel only), "Copied ✓" without a copy, the report now tells
  how many readings came and the longest pause, and `Esqueleto.stats().both` is what the reader did on the last picture;
  two missing tests are game #71. **Not tested: a real phone, a real TV, children; nobody has used
  the screen.** Out of this version (game #70): big-word warnings and the steps on the TV, phone-to-TV delay and TV frames
  in the report. Shelf 219. Next: the owner runs the measurement with his daughters and pastes the report; what it shows
  decides the next change (lite or full model, readings off the page's thread #65, skeleton on by default #66).
- Before: 29/Dec/2026 (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.27.0, the selfie at the party** (PENDENCIAS #147; spec
  `docs/specs/purpurina-celular.md`, RN-11 to RN-15, CA-21 to CA-38; test `selfie.test.js`, committed red before the code). In `painted-stage.js`: `selfie()` starts the scene, `posing(u)` says how
  much of the pose there is (`R.blend` from the dance and back, the turn of the moves waits), `SELFIES` = the 5 poses of the owner's sheet, one after the other (the arm goes out aside, past the friend of that side: `beside`; `me`, `lo`, `hi` = the signs, `wink`; `R.reach` takes a hand to a place of the picture;
  in the third and fourth `passing` gives the phone from one hand to the other: `P.phoneIn`), three new hands in `painted/hands.webp` (`vee`, `thumb`, `hold`, fourth row), `spot` places the three, `gaze` leans the heads and moves the irises to the phone (`P.look`: the shader moves only the iris). **The face is one painting: turning the head on purpose makes it crooked, lean it instead**; `P.smile` = the open mouth, a painting over the closed one (`painted/smile-*.webp`, cut from the owner's own sheet: use his drawings as they are before trying to imitate them); `P.wink` (0 to 1) = two more paintings of his, `wink-*.webp` (the eye on the left of the picture squeezed shut, brow and cheek with it; the hair of each head stays over it) and `grin-*.webp` (the laugh of that side); the eye shadow is a piece of its own, `shade`, under the wink; `P.posing` draws an arm from the shoulder to the hand, so a folded forearm is over the sleeve; `blinks` = nobody blinks while posing. `close` makes the photo as the phone sees it (`R.fromAbove`: bodies seen from above; the arm grows to the corner on the side of the phone; `P.spin = 0`, or thin lines show on the clothes): **never empty `P.angle`, the engine breaks without a warning and the game falls back to the still painting**,
  `shooting` calls `onCount` and `onFlash`; `PaintedStage.every` = seconds of dancing until she takes one alone (tests change it). A photo never takes the place of an open window: it waits in
  the corner (`#selfieShot`). Shelf 218. Not tried on a real phone. Next: hear the owner and his daughters.
- Before: 28/Dec/2026, twelfth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.18.0, at the
  basin the water runs through the hair to the drain** (game PENDENCIAS #51; spec `docs/specs/estudio-fatia-9.md`, RN-1 to
  RN-11, CA-18 to CA-31; tests `peluqueria/teste/estudio-escorre.test.js`, committed red before the code), the tuning of
  the wash by the owner's example video (kept in words only: it shows a person). All in `peluqueria/estudio/wash.js`:
  while the water hits hair, `course` makes its way, a soft curve to the drain of the basin, a point every 16 (`RUN`), as
  far as there is hair (the first of the 7 curves of `BOWS` that does not cross the face or the towel; a notch of up to
  `LEAP` points does not stop it); `stream` draws a soft sheet and 7 running threads over the hair only; each point of the way
  wets and rinses a band of 26 (`R_RUN`), weaker than where the water hits (`flow` of the tool, less towards the tip,
  `FAR`) and, once the water reached the tip, drops leave it for the drain (`drip`). The hair opens only where the
  water hits, as before. It comes in 0.35 s and leaves in 0.3 s (`gush`). The drain is data in the client's line
  (`drain`) and the strength in the tool's line (`flow`), in `clients.js`; without one of them the basin is as before.
  The test hook gives `run` and `course`. **Points of a way that overlap each give only their share (`THIN`), or the
  hair gets wet about three times faster than the number says.** **Very little water at a time does not show on a
  sheet of 256 steps, and a little of the way wetted in every frame makes the whole way be made again in every frame:
  the way gets its water once in a few frames, all of it in the same frame (`FAINT`, `every` in `tick`).**
  **Water that rinses along a way makes no white drops: only the place the water hits does** (a rain of them covered
  the porcelain; CA-22). **"Beside the way" is measured right beside it (50 points), not somewhere far** (a planted
  error that wet far too wide escaped at first). The frame cost counts the work of the script, not the painting of the
  browser. One older basin test (CA-4) reads the leaving of the shower head on the edges of its box, beside the way of
  the water, where the hair now gets wet. One independent review: "pode publicar", 4 findings reproduced (2 medium, 2
  low), each with its test before the fix: beside the girl's towel the water stopped at the cloth and the drops left
  from there (**a way that leaves the hair and finds hair again further on crossed the face: try the next curve**,
  CA-29); the basin was much less fluid on a slow device (the cause above, and hair that parted all along the way,
  which redrew a wide band: taken out; CA-31 counts the hair made again per frame, `made` in the test hook, and times
  the script with the processor four times slower); "the way follows the finger" and the half-second times had no
  test (CA-30, CA-18). On a device four times slower the script still costs twice what it did before this version.
  23 planted errors bite. No new painting, no credit (4,140 of the ceiling of
  4,500 spent), no new sound. Shelf 217. Not tried on a real phone. Out of this version: wet hair that loses volume
  (needs the basin painted without the hair under the hair layer), white splashes where water hits bare porcelain, the
  shower head turned down as in the video, a sound of running water (SonarONE). Next: game PENDENCIAS #50 with the dye
  fixes of #45; the other views need more credits than the ceiling (ask the owner).
- Before: 28/Dec/2026 (cloud coding session, Bagunçolândia motion conversation) — **Bagunçolândia 0.9.0, the body
  reading with the skeleton on** (PENDENCIAS #148; game PENDENCIAS #63; spec `docs/specs/baguncolandia-leitura-do-corpo.md`,
  RN-1 to RN-17, CA-1 to CA-17; tests `baguncolandia/teste/gestures.test.js`, `readers.test.js` and new blocks in `jogo` and
  `pagina`, committed red before the code; 44 planted errors bite). The owner asked for a measured review of the motion
  detection, thought for his two daughters in front of one camera. New `baguncolandia/gestures.js` = the rules, no screen and
  no camera: what counts as a reading (`measure`: shoulders and hips in sight, trunk not too small, not lying), the ruler
  (biggest trunk of the last 3 s), the standing height (1 s still, or the calmest second of the first 5), jump (hip 0.12
  trunk up, feet too when in sight), crouch (0.28 down), 0.35 s after a landing without crouch, last command held 0.4 s,
  long jump or crouch = she stepped back or forward (`create`); and who is who (`tracker`). `esqueleto.js` rewritten: **one
  reader per child, each looking for one person**, with the other child's column painted grey on a small canvas
  (`Esqueleto.read(video, ms, players, frameMs)`; `detectar` is gone). The library with two people at once saw both in 28 %
  of the lab readings; never go back to `numPoses: 2` (a test forbids it). When both readers end on one person, the one that
  came from the sister gives her up (`odd`: a mark for arriving, for a sideways jump, for a body that changed size); the
  one who runs is not "the one that moved". The phone sends `s` with the skeleton (`validar` in `jogo.js` cleans it); the
  engine obeys it (`esqueleto(j, k, ts, g)`, `leitura`) and lets go after 0.7 s without news; a phone with the earlier
  version still plays (the box rule stays for it). On the TV, with one phone and two children, each one's lane is centred
  where she stood when she got ready (`naRaia` in `app.js`). The phone reads on every new camera picture
  (`agendarLeitura`) and says in a word what is missing. Lab numbers (public research videos of adults, kept outside
  every repository; scripts and sums in `frentes/passagens/materiais/baguncolandia-movimento/`): jumps seen at 10 readings
  a second from 20 % to 67 %; false crouches standing from 1.4 to 0.0 a minute; two people side by side, each seen by her
  own reader, from 28 % to 87 % of the readings; one walking in front of the other kept her avatar in 63 of 64 passes
  (before: 0 of 32). Checked in the lab on a Chromium 79 TV page paired with a current phone page. **Not tested: a real
  phone, a real TV, children, a dark room, home Wi-Fi; nobody has played it.** One independent review: "pode publicar", 7
  findings reproduced, none critical or high; over the method's limit of 5, so the slice was split: six fixed here, each a red
  test first (**readings that turn out to be the sister's are undone whole**: `mark`, `keep`, `back`, `safe` in `gestures.js`;
  the standing place is measured again when the match starts: `again`; the game looks through the reader that exists; a failing
  library lets the command go: `rest`), two left as game #68 (cap of 20 readings a second) and #69 (house modes ignore the new
  jump and crouch). Known limits: with one player and two people in the picture the reader still changes person 1.4 times a
  minute; when both children leave and come back, each becomes the player of the side she is on; the reading runs on the
  page's own thread (game #65). Shelf 215.
- Before: 28/Dec/2026 (cloud coding session, Purpurina conversation) — **Purpurina Nova Era 0.26.0, the phone** (PENDENCIAS #147; spec
  `docs/specs/purpurina-celular.md`, RN-1 to RN-10, CA-1 to CA-17; tests `celular.test.js` and `celular-tela.test.js`, committed red before the code): the first of
  the accessories. `phone.js` = lists and drawing (canvas; no DOM), `phone-screen.js` = its screen (`#celular`), look and undo stay in `app.js` (a visit is one undo step).
  Look fields `phone phoneColor phoneCase caseColor wall ring stickers`; they belong to the phone, not to the outfit (sets, surprises and challenges keep them). In the hand it is a
  live texture (`live` in `painted-rig.js`); `body.phone` changes only the arm on the left of the picture; without a phone every pose is the one of 0.25.1 (CA-16). Rings
  and keys are the synthesizer the game already had (`ring`, `call`, `key` in `som.js`), to move to SonarONE when its engine enters this game. No brand name or shape. Shelf 214.
  Not tried on a real phone. Next: the selfie with the friends at the party (0.27.0).
- Before: 28/Dec/2026, eleventh (cloud coding session, Peluqueria conversation) — **Peluqueria 0.17.0, the
  braid made with help** (game PENDENCIAS #49; spec `docs/specs/estudio-fatia-8.md`; tests
  `peluqueria/teste/estudio-tranca.test.js`, committed red before the code), owner's item 20. With the hair combed, a
  client whose line in `clients.js` has `braid` (the painting of the braids on the sheet of the stage, 1040 x 1400) gets
  the tool `braid` (`needs: 'braid'`: in the drawer only for who has the painting; `hand: 'plait'`: the little hand has
  its own place, said by `plait` in the client's line). In `hair.js` the braid is one more mask on the grid of the cut
  (`c.plaits`, 0 to 255 a cell, also the small sheet `c.knot`): the finger ties a round of 60 points with a soft rim
  (`tie`, `twist`), the painting of the braid is seen through it on its own canvas (`canvas.plait`, `weave`) and the
  loose hair is taken away through the same mask in `paint`, `paintAll` and `brush`. With 70 % of the braid made the
  rest makes itself at once, she smiles and it is celebrated once; the comb unties where it passes (with 3 % left the
  rest goes); the gesture is in the undo; with braids the hair is not cut, grown or dyed (`if (c.tied) return;` in
  `stroke`), and the drawer has only the tools that say `plaited` (comb and braid). `studio.js` names no tool: `phase()`
  is `messy`, `plaited` or `tidy`, and `fits` reads the list. **What the engine keeps of a client goes under names of
  its own, never a name the client's line uses** (the engine wrote its mask over `plait` and the little hand lost its
  place; guard in `estudio-arquivos`). **The rubbing sound (`rub`) may serve two tools that rub the hair; every other
  sound is of one thing** (the braid has no sound of its own yet: asked from SonarONE in `frentes/recados/`). **A
  gesture of braid or of comb over braids counts only when a cell with something to see (braid paint, `c.strip`, or
  loose hair in sight, `c.grid`) became braided or loose; otherwise `end()` puts back what it touched**: some cells
  that can be braided show nothing (the margin around the braid painting), and a touch there made an undo step that
  took back nothing seen. **One more button in the drawer is checked on the smallest upright phone**: the seventh tool
  made three rows and the bar covered the face at 320 x 480, so the bar buttons are smaller on upright phones
  (`studio.css`, 52 points up to 430 wide, 46 up to 340; CA-19). One independent review: "não pode publicar", 8
  findings reproduced, more than the method's limit of 5, so the slice was **broken in two** instead of fixed whole.
  Here: the braid, the help, the comb, undo, the reveal, the two rows, each fix with its test first (CA-19, CA-20,
  CA-21, CA-18 for the golden ring the cut had taken by half; `ring.py` in `frentes/passagens/materiais/estudio-tranca/`).
  Left for the next slice (game PENDENCIAS #50): a braid in the colour of the dye (today the braid keeps the colours of
  its painting, also on dyed hair), no dye on skin or golden rings, spray and dryer on braids (today they leave the
  drawer while there is a braid). The braid always comes whole, also on hair that was cut short (written as out of this
  version). The painting was paid before (480 credits; 4,140 of the ceiling of 4,500 spent). Shelf 213. Not tried on a
  real phone. Next: #50 with the dye fixes of #45; tune the basin wash by the owner's example video (it arrived: thin
  long streaks of water, wet hair darker, straighter and with less volume, white splashes on the basin); the other
  views need more credits than the ceiling (ask him).
- Before: 28/Dec/2026 (cloud coding session, Descida 3D conversation) — the test card is now called **Slide**, with the TV, body and
  two-player icons, and on the TV it opens straight on the 4 letters (`?tv`) (owner; spec `docs/specs/descida-3d-card.md`, RN-4). Shelf 212. Next: hear the owner and his family.
- Before: 28/Dec/2026 (cloud coding session, Descida 3D conversation) — **card of the Descida 3D test version on the shelf** (PENDENCIAS #146;
  spec `docs/specs/descida-3d-card.md`; test `teste/descida-3d-card.test.js`): one entry in `catalogo.js` that opens `/FeatureTesting/descida-3d/`,
  where the prototype still lives; nothing is copied here, it needs internet and speaks Portuguese only, on purpose while it is a test. No game
  changed. Shelf 211. Next: the owner's daughters play; when it is ready he decides where the game will live.
- Before: 28/Dec/2026, tenth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.16.0, the hair
  wash at the salon basin** (game PENDENCIAS #48; spec `docs/specs/estudio-fatia-7.md`, RN-1 to RN-13, CA-1 to CA-17; tests
  `peluqueria/teste/estudio-pia.test.js`, committed red before the code), owner's item 14 with his words of the day: the
  finger holds the base of the shower head, the head is above the finger, and the hair opens where the water hits. One
  more screen of the module, `wash` (`body[data-screen="wash"]`), reached by the basin button `#basin` in the drawer
  while the hair is still messy. New piece `peluqueria/estudio/wash.js` (`window.StudioWash`): it keeps how wet and how
  foamy the hair is in cells of 16 points, shows the wet hair (a darker, glossier copy made once per client by pixel
  work, seen through a mask painted where the water passed), the foam on a sheet of its own, and moves the hair aside
  through a net of knots that the water pushes (`net`, `draw`). It names no tool: `wash` in `clients.js` says what each
  tool does (`water`, `foam`, `reach`, `push`, sound); a client has a basin when its line has `basin` and `basinHair`
  (the painting of the client seen from above, 768 x 1024, and its hair alone on the same sheet: **only the hair layer
  ever changes**). The steps follow by themselves (wet, foam, rinse, clean) and the tool of the next step comes to the
  hand when the finger lifts. Back in the chair the hair is as wet as it was made (`hair.wet(v)`). Nothing is drawn while
  nothing happens. **A test mouse moves in no time: wetting works along the way of the finger and by time while it stands
  still.** **Glints on wet hair stay away from the soft edge of the painting (`inside`), or they make a line of light
  dots around dark hair.** Numbers tuned by looking at pictures of the screen, spec first: the water hits 150 points
  above the finger, the hair moves up to 22. Four new paintings (`basin-*`, 960 credits, owner's general "pode" of
  28/Dec/2026; 4,140 of the ceiling of 4,500 spent; how they were cut: `frentes/passagens/materiais/estudio-pia/`). The
  braid painting is also paid and kept in `frentes/passagens/materiais/estudio-tranca/`, not in the game yet. No new
  sound (`water-spray`, `cream-plop`, `celebration` of the copy); own shower and foam sounds are asked from SonarONE in
  `frentes/recados/`. One independent review: "não pode publicar", 5 findings reproduced (1 high, 2 medium, 2 low), each
  with its test before the fix: the drawer check of the fourth slice did not expect the basin button; **a mouse let go
  over a button of the bar left the water running, because the basin did not hold the pointer** (`setPointerCapture` in
  `down`, CA-17); what the owner asked for was read from numbers and not from the screen (CA-4, CA-6 and CA-8 now measure
  pictures: the shower head, the hair that moves aside, the foam that leaves); `wash.js` was outside the file watcher
  (RN-12); three small promises had no test. 20 planted errors bite before the review and 11 more after it. Shelf 210.
  Not tried on a real phone. Next: the braid made with help; the owner brings an example
  video of the wash to tune the movement; the rest of #45; the other views need more credits than the ceiling (ask him).
- Before: 28/Dec/2026, ninth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.15.0** (game
  PENDENCIAS #46, #47; specs `docs/specs/estudio-fatia-6.md` and `docs/specs/peluqueria-entrada-e-carregando.md`), three
  things the owner asked for with a picture of his phone. (1) Before and after: when a client sits, `shot` in `hair.js`
  draws the client as it arrived (head and shoulders, `SHOT`) on the small canvas of `#before`; the stylesheet shows it
  only at the reveal, pinned like a photo, clear of the face and of the buttons on every screen size; nothing is kept on
  the device. (2) The entry screen has two buttons of the same size, one line each: "Cortar cabelo" and "Provar perucas"
  (the second was "Toque para começar a festa!"; the falling-items game itself is unchanged). (3) Loading: scissors snip
  a lock of hair (`peluqueria/loading.svg`, shown by the game's stylesheet over the shared `carregando.js`, which was not
  touched, and by `studio.css` in place of the wheel). **A picture used as a background never learns that the person
  asked for less motion**: the still drawing is a second file (`loading-still.svg`) chosen by the page. Tests
  `peluqueria/teste/entrada.test.js` and `estudio-antes.test.js`, committed red before the code. One independent review:
  "não pode publicar" for one finding, the new rule of the buttons brought the haircut back to the TV (**a rule with
  `#entrada` beats `html.tv .cortar`**; the test that already existed went red), plus a portrait test that did not see a
  portrait without the face (CA-8), the portrait under the camera cutout of a lying phone (CA-9) and the file map of the
  game; all four fixed, tests first. Shelf 209. No credit
  spent. Not tried on a real phone. Found on the way: `vruuum/teste/urso.test.js` fails by chance about once in 300 (the
  rivals draw random numbers; note left for that conversation in `frentes/recados/`). Next: the rest of #45; flat iron,
  basin wash, chooser by kind of hair; the paintings wait for the owner's "pode" on the credits.
- Before: 28/Dec/2026, eighth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.14.1** (game
  PENDENCIAS #45): 0.14.0 went out at the owner's word without the full battery, and its independent review ("pode
  publicar", nothing critical or high) left five findings. Two are fixed here, each a red test first: the dye asks for
  hair in sight (`c.grid`), not for hair that was not cut (`c.solid`: a lock that fell because nothing held it stays
  there), and orange and green have their own `lift` (CA-4 on the boy: every colour has the tone of its button and 60 %
  of its light). Still open in #45: brown hair left by the girl's face when all is dyed (the outline `plain` takes real
  hair), no test for dyed and wet hair, a faint ring over the ear when dyed and wet.
- Before: 28/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.25.1, the game always opens with the song "Purpurina" (PENDENCIAS #105; spec
  `docs/specs/purpurina-musicas-pop.md`, RN-2, CA-2, CA-21; before, only the first time on each device). `NOVAS[0]` in `som.js` is the opening song; the choice "Instrumentais" and the shelf library still win,
  and the party keeps its own list. Test committed red before the code; shelf 208. Next: hear the owner and his daughters.
- Before: 28/Dec/2026, seventh (cloud coding session, Peluqueria conversation) — **Peluqueria 0.14.0, hair dye in
  the haircut module** (game PENDENCIAS #44; spec `docs/specs/estudio-fatia-5.md`, RN-1 to RN-12, CA-1 to CA-16; tests
  `peluqueria/teste/estudio-tinta.test.js`), third part of the tools the owner asked for. `clients.js`: tool `dye` (with
  `palette: true`: the screen shows the colour buttons while it is in hand), list `dyes` (seven colours, each with `rgb`
  and maybe its own `lift`; a new colour is a new line) and `undye`. `hair.js`: each client keeps a map of dye on the grid
  of the cut (`c.tint`); the dyed hair is made in squares on a small sheet (`mix`): the painting over the mean colour of
  the hair, a little light of the colour, then its tone, put on the painting only where the painting has paint and as
  solid as it is (hair made more solid at its soft edges shows as a dark stripe). Under the finger only the hair on the
  screen is made again (`brush`); the three sheets of dyed hair (`tinted`: behind, in front, what falls; one client at a
  time, `owner`) are written when the finger lifts (`stain` in `end`), so cutting dyed hair costs what cutting any hair
  costs. **A big canvas that is written and then read is copied whole each time: never do it under the finger.** The
  girl's line has `plain`, the outline of the paint of her hair painting that is skin (rim of the face and ears, which
  are painted a little beside the ears of the body, so `face` does not serve): the dye does not go inside it; a new
  client whose hair painting holds skin needs its own. `studio.js` names no tool and no colour (`#palette` is built from
  the lists). Dye is in the undo, falls with the cut hair, grows back with the tonic, and a client who sits again
  arrives with the natural colour. Looking up close after the 14 tests were green showed two defects they did not catch
  (the ears took dye; a dark stripe where the front hair ends): each a red test (CA-15, CA-16) before the fix. No new
  painting, no credit, no new sound (`cream-plop` was already in the copy of the audio piece). Shelf 207. Not measured
  on a real phone (at 6 times slower: about 4 ms a move, 10 to 12 ms the first touch). Next: richer finish after the
  green check, flat iron, basin wash, chooser by kind of hair; natural colours and grey hair need new clients; the
  paintings wait for the owner's "pode" on the credits.
- Before: 28/Dec/2026, sixth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.13.0, water spray
  and hair dryer in the haircut module** (game PENDENCIAS #43; spec `docs/specs/estudio-fatia-4.md`, RN-1 to RN-9, CA-1 to
  CA-15; tests `peluqueria/teste/estudio-agua.test.js`), second part of the tools the owner asked for. `clients.js`: tools
  `spray` and `dryer` with `when: 'both'` (in the drawer with messy hair and with tidy hair). `hair.js`: each client keeps
  `wet`, 0 to 1; the spray adds 0.04 per move of the finger over hair, the dryer takes it away in 1.5 s while the finger is
  on the hair (its own animation loop, `busy()` counts it), the comb tidies a band 1.5 times wider from half wet on;
  callback `wet(v)`, hook `__studio.wet()`. Wet hair is a CSS filter on the hair canvases (`#client.wet`, variable `--wet`),
  so tests of the look read pictures of the screen, not canvas data. **The paintings of the hair hold paint of the colour of
  the skin** (the girl's forehead and ears): the new canvas `canvas.skin`, over the front hair, holds that paint as it
  is, and the stylesheet shows it only while the hair is wet. `bare()` finds it once, when the client is built, **by place,
  not by colour** (her light strands are as light as her skin): inside the outline `face` of the client's line in
  `clients.js`, paint of the hair that is light and close to the body's colour at the same point; a client without `face`
  has no such canvas; a new client whose hair painting holds skin paint needs its own `face`. `paintAll()` and `paint()`
  keep it with the cut. The wet look has no step of contrast (it turned the boy's hair into one black shape). The
  independent review held the first version (1 high: dry patches on the top of the girl's wet head; 2 medium; 3 low; all
  reproduced, each a red test before the fix). The drawer wraps into two rows on narrow screens. Water is not in the undo.
  No new painting, no credit. Shelf 206. Not measured on a real phone. Open: seen much enlarged, the edge of the girl's
  wet hair by the ears is a little rough (the clean way out is to take the skin paint out of the hair painting itself). Next: dye (a proof by eye first: black hair takes no colour from a filter
  alone), flat iron, basin wash; the paintings wait for the owner's "pode" on the credits.
- Before: 28/Dec/2026, fifth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.12.0, the haircut
  module has sound, a clipper and a way back to the entry** (game PENDENCIAS #42, #37, #39; spec `docs/specs/estudio-fatia-3.md`,
  RN-1 to RN-10, CA-1 to CA-16; independent review once, "pode publicar", its three findings each a red test first), first part of the tools the owner asked for ("todos os instrumentos de um cabeleireiro").
  Sound: `peluqueria/estudio/motor-audio-efeitos.js` and the folder `peluqueria/estudio/sons/` are byte-for-byte copies of
  the audio engine (`motor-audio`, `sons/peluqueria/`): never edit them here; a new master version is copied whole and the
  fingerprints in `peluqueria/teste/estudio-arquivos.test.js` (`COPIES`) change with it. Which sound goes with what is said by
  the lists of `clients.js`: a tool has `sound` (+ `gap`), `rub` or `hum`; `sounds` has what the screen plays (hair that falls,
  undo, tidy hair, Done). `hair.js` only tells what happened (callback `did`: `work`, `fall`, `undo`; `tidy(glad)`); `studio.js`
  asks the piece (`play`, `loop`, `quiet`) and names no tool and no sound. The piece remembers the mute on the device
  (`sonarone-efeitos-mudo:peluqueria`): the only thing the module keeps. Without the piece or the sounds the play is the same,
  silent. The clipper (`'clipper'` in `hair.js`: `pass(..., all)`) cuts the three layers at once. `#sound` (top right, every
  screen) and `#entry` (beside the door, choice screen only) sit in the band of the navigation bar. The drawer of tidy hair has
  three tools and a fourth does not fit a 320-point phone: the next part (water spray, dryer, dye) needs a drawer that scrolls.
  `arquitetura.json` 205.0 lists the piece as a master file of `motor-audio`. Nobody has listened to the sounds. Shelf 205.
  No credit spent. Not measured on a real phone. Next: the owner listens and plays; then water spray, dryer and dye; the
  paintings (braid, basin, other views) wait for his "pode" on the credits.
- Before: 28/Dec/2026, fourth (cloud coding session, Peluqueria conversation) — **Peluqueria 0.11.1, the comb takes
  the whole strand** (game PENDENCIAS #41; spec `docs/specs/estudio-fatia-2.md`, RN-18, CA-26 to CA-28). The owner played 0.11.0 on
  a phone and sent two pictures: with the hair half combed, wisps stayed loose in the air and there was a hole on the top of the
  head. Cause: the comb cleared the mess in a round under the finger and the rest of the strand stayed where it was. Now, in
  `hair.js`, every cell of the mess hangs from the cell beside it on its way back to the mess that is over the tidy hair (`hang`,
  made once when the client loads: `c.from`, `c.order`); the way back follows the paint of the mess, from a cell to the one at
  its side, and goes through the air or by a corner only where the paint ends. After each move of the comb `pull` takes every
  cell whose way back was combed, and it fades in `EBB` (0.22 s; `wane`, `hush`). What goes this way counts
  as combed. Tests committed red before the code; CA-8 now waits for the hair to rest before it measures. One independent
  review: "não pode publicar", 1 high finding (15 of 60 random combings still left a loose piece: the way back went through the
  air) and 2 low ones (no test for what counts as combed nor for the time to fade), all reproduced, red tests before the fix
  (CA-26 with the reviewer's passes, CA-29 to CA-31). In 180 random combings no piece is left without paint that joins it to
  the hair; by the harder measure (clear paint only) 2 pieces remain, joined by faint paint. Shelf 204. No credit spent. The owner asked to go faster, with
  every tool of a hairdresser: next is one big slice of tools that need no new painting (clipper, water spray and dryer, dye,
  sounds from the SonarONE piece, a way back to the entry of the game); the paintings (braid, basin, other views) wait for
  his "pode" on the credits.
- Before: 28/Dec/2026, third (cloud coding session, Peluqueria conversation) — **Peluqueria 0.11.0, the haircut module,
  second slice: the client arrives with messy hair and the comb tidies it** (PENDENCIAS #145; game PENDENCIAS #36 and #40; spec
  `docs/specs/estudio-fatia-2.md`, RN-1 to RN-17, CA-1 to CA-25). A client of `clients.js` may have `messy` (the painting of the
  messy hair, drawn over the tidy hair on the canvas `messy`) and `comb` (where the little hand shows the first pass); a tool may
  have `when: 'messy'` (in the drawer only while the hair is messy; the others only once it is tidy) and `view` (what the camera
  must keep in sight). In `hair.js` the mess is one more mask (`c.wild`): the comb (`COMB`, `SOFT`) clears it where it passes,
  nothing falls and nothing enters the undo; with `TIDY` (80 %) combed the rest tidies by itself, the client smiles (`GLAD`) and
  the callback `tidy` brings the drawer back with the scissors and the tonic. A client chosen again sits messy again. A messy
  painting that never arrives leaves the client tidy, it does not take the client away. The three small findings of the review
  of 0.10.0 are closed: the painting goes down to the bottom of the screen on every size (`layout` in `studio.js`), the little
  hand leaves only when the touch really changes hair and shows only with the first tool of the turn (`lead`, `learnt`), and the
  choice screen holds 4 clients and the dice (it was written 12; measured on six screen sizes; more clients come with the chooser
  by kind of hair, owner's item 22). The little hand of the comb sits on the top of the hair, never over the face (CA-22; seen
  by eye, then a red test). Tests `peluqueria/teste/estudio-pente.test.js` (21) and new blocks in `estudio-arquivos` and
  `estudio-rosto`, committed red before the code; two first-slice tests now tidy the hair through the test hook before the
  reveal. 22 planted errors bite, each one alone in a scratch copy. One independent review: "pode publicar", 4 findings
  reproduced (2 medium, 2 low), each with its test before the fix: the little hand of the scissors leaves at the first cut
  with the finger still down (`cutting` in `hair.js`, CA-23), neither little hand is ever over the face, down to the smallest
  lying phone (the scissors' hand of the girl points at the lock beside the neck, `guide` in `clients.js`; smaller hand under
  400 px tall, `studio.css`; CA-22), the 80 % rule has a test (CA-24) and the hint of the comb is written as once in a visit
  (RN-3, CA-25). 8 more planted errors bite. The two messy paintings were paid before (960 credits, owner's "pode"; 2,700 of the ceiling of
  4,500 spent); no credit spent in this slice. No sound, nothing kept on the device, no TV. Shelf 203. Not measured on a real
  phone. Next: the owner and his daughters play; then hairstyles (the braid made with help), the chooser by kind of hair with
  the Purpurina characters, a way back to the entry of the game in sight, and the other parts of board page 2.
- Before: 28/Dec/2026, second (cloud coding session, Peluqueria conversation) — **Peluqueria 0.10.0, the haircut module,
  first playable slice** (PENDENCIAS #145; game PENDENCIAS #35; spec `docs/specs/estudio-fatia-1.md`, RN-1 to RN-14, CA-1 to
  CA-27; board page `docs/quadro-de-projeto/estudio-de-corte/3-telas.md`). New folder `peluqueria/estudio/`, a page of its own
  inside the game (same service worker, same shelf card, same switch): `clients.js` = the lists of clients and tools (a new
  client is one entry there, with its paintings; the engine and the screen name no client), `hair.js` = the engine of the
  fourth proof with the same numbers, three layers fixed, behind `window.StudioHair`; `studio.js` = the screens (choose the
  client or draw one, the salon, the reveal), the drawer that goes away with a tool in hand, the camera (`NEAR`, `FAR`: the
  client gets bigger with a tool in hand), the tool drawn at the finger, the little hand until the first touch, the smile.
  The entry screen of the game gained the link `#btCortar` above the old button (hidden on the TV); nothing else of the
  falling-items game changed and its tests pass unchanged. Face pieces (blink, startled, smile) paint only over the
  client's own skin (CA-21; how they are made: `frentes/passagens/materiais/estudio-fatia-1/`). No sound, nothing kept on
  the device, no TV. Tests `peluqueria/teste/estudio-arquivos|pagina|rosto.test.js`, committed red before the code; 41
  planted errors bite. One independent review: "pode publicar", 8 findings, none serious. Fixed after red tests: the folder
  address `…/peluqueria/estudio/` opens the module with the game kept on the device (`folder` in `peluqueria/sw.js`; it was
  answered with the first page of the game), and a painting that does not arrive is asked again (`TRIES`, `AGAIN` in
  `hair.js`): a missing face piece is left out, a client without body or hair is not offered (`has`), and with nobody to show
  the button `#retry` takes the place of the wheel. New tests for what had none (ten undo steps, same cut as the approved
  proof, the full-screen tab on a touch device); 9 more planted errors bite. Three small findings are game PENDENCIAS #40,
  for the next slice. Every file of `estudio/` must be in `ARQUIVOS` of `peluqueria/sw.js` (PNG copies too). Shelf 202.
  No credit spent in the slice itself. Not measured on a real phone. The owner said "Pode sim, vai em frente" (28/Dec/2026) to
  the two messy-hair paintings: generated (960 credits; 2,700 of the ceiling of 4,500 spent), checked up close, cut out for
  the stage and kept with their script in `frentes/passagens/materiais/estudio-bagunca/`; they are not in the game yet (next
  slice: the client arrives messy and the comb tidies the hair). Next: the owner and his daughters play; then hairstyles and the other parts of board page 2.
- Before: 28/Dec/2026 (cloud coding session, Peluqueria conversation) — **fourth hair proof** of the Peluqueria haircut
  module, the scissors that cut little by little (PENDENCIAS #145; owner's item 18; spec `docs/specs/estudio-prova-camadas.md`,
  RN-1 to RN-11, CA-1 to CA-19; page `prova-cabelo/layers.html`, off the shelf). It is the page and the engine of the third
  proof with `data-layers="3"` on the body: `salon.js` reads the mark (`L`); without it nothing changes, and `salon.html`
  (one stroke cuts everything) is kept for comparison with its 33 tests green. Each strand keeps three numbers, one a layer
  (`c.cut[s * L + l]`); a pass of the finger (`pass`) cuts the layer most in front that still has hair there (`NEAR`: a pass
  within 40 points of an earlier cut is the same place); the pass of a strand ends when the finger lifts or is 24 points
  beyond its own edge from the strand (`HOLD`), so rocking the finger on one place cuts one layer only. Straight hair gets
  thinner in wisps (`THICK`, `c.wisp`) and a little falls at every pass; coily hair gets shorter, a third at a pass (it
  looked grey when thinned). Before the code, three ways of showing layers were tried outside the repository and two
  rejected by eye. Tests committed red before the code; 19 planted errors bite; one independent review: 1 high finding
  (the rocking finger cut all three layers; CA-18, red before the fix) and 3 low ones, all handled. Known and left: the hair
  beside her neck stays full until the lock next to it loses its last layer. New owner item 19 on board page 0: a reference
  video (the tool is seen in a hand, the camera gets close, the face reacts). Not measured on a real phone. Next, without
  waiting for reviews: step 3 (screens) and the first playable slice in `peluqueria/estudio/` with spec and red tests; the
  owner says which way of cutting he prefers; the falling-items game stays unchanged.
- Before: 28/Dec/2026, dawn (cloud coding session, Peluqueria conversation) — **third hair proof** of the Peluqueria
  haircut module (PENDENCIAS #145; spec `docs/specs/estudio-prova-salao.md`, RN-1 to RN-14, CA-1 to CA-31; page
  `prova-cabelo/salon.html` with `salon.js` and `salon.css`, off the shelf; the approved second proof `painted.*` is untouched).
  The owner gave the go-ahead on everything recommended ("Segue todas as recomendações para melhor jogabilidade e depois a
  gente ajusta"): first clients a girl with straight hair and a boy with coily hair, gallery of 30, nine paintings under a
  ceiling of 4,500 credits, this proof before the screens. What is kept of a hair is one number per strand (where it was
  cut); the screen is the painting of the full hair seen through a mask made from those numbers. Straight hair hangs in
  columns, and hair no longer joined to the hair on the head is worked out again at every change (`joined`, `held` in
  `salon.js`), never written as a cut. Coily hair grows outwards from the head (256 strands around it), so a cut makes it
  smaller. Cutting on top shows the very short hair and the startled face; undo keeps 10 gestures per client; the tonic
  grows the strands back, also where hair fell for lack of support; a gesture is one finger and ends when a button is
  touched or the screen turns. New paintings: `client-girl-short`, `face-girl-oh`, `face-boy-oh` (generated, 1,110 credits),
  `coily-front` (cut from the Purpurina `head-afro`), `girl-hairline` (her hairline under the thin long hair); how each was
  made is in `frentes/passagens/materiais/prova-cabelo-terceira/`. Tests committed red before the code; planted errors bite;
  one independent review: 5 findings reproduced, none serious, each a red test before its fix. Looking at the fall up close
  before publishing: what falls is made from `c.loose` (the full hair alone, without skin-coloured paint), and the hairline
  painting has no eyebrows (RN-15, CA-32 to CA-34). New owner items on board page 0: 17 (the clients are the Purpurina Nova
  Era characters, nothing recreated) and 18 (**the scissors cut little by little, in layers, not everything below one
  stroke**: the next proof). Not measured on a real phone (the speed test
  times the work of the gesture, not the frame). Next, without waiting for reviews: a proof of item 18 (cutting in layers, this page kept
  for comparison), then step 3 (screens) and the first playable slice in `peluqueria/estudio/` with spec and red tests; the
  falling-items game stays unchanged.
- Before: 27/Dec/2026, late night (cloud coding session, Peluqueria conversation) — documents only: **the owner tried
  the second painted hair proof on a phone and approved the look** ("Testei, ficou ótimo [...] tá muito bom o desenho, ficou
  bem legal, o cabelo caindo"). Painted hair cut along the finger's line is the way of the haircut module. Board
  `docs/quadro-de-projeto/estudio-de-corte/`: pages `1-esquema-de-dados.md` and `2-fluxo-de-dados.md` written as proposals
  (lists of the game as data files in the future `peluqueria/estudio/`; what the child made stays on the device under its
  own browser database; limits written; nine new paintings listed with their cost), reviewed once by someone who did not
  write them (14 findings, all handled; table in page 1, "Revisão"), waiting for the owner's "pode". The pages say what
  the proof proved (straight hair, cut below the eyebrows, falling, soft ends) and what is still a bet (coily hair, cutting
  on top, clipper guards, wet and dry, undo, tonic, reopening a saved hair, other angles): a **third proof** is proposed
  before any game screen. New owner items on page 0, section 11: 15 (the
  scissors may cut on top; the client makes a startled face; undo and tonic bring the hair back) and 16 (the proof page
  `prova-cabelo/painted.html` is kept, with a card in the FeatureTesting lab; only the code-drawn proof stays throwaway).
  No game file changed, no credit spent. Next: the owner's "pode" on pages 1 and 2, on the nine paintings (ceiling 4,500
  credits) and on the third proof; then the paintings, the third proof, step 3 (screens) and the first playable slice with
  spec and red tests.
- Before: 27/Dec/2026, night (cloud coding session, Peluqueria conversation) — painted hair proof, second try
  (PENDENCIAS #145; spec `docs/specs/estudio-prova-cabelo-pintado.md`, RN-2, RN-3, RN-10, RN-12 to RN-15, CA-13 to CA-20;
  page `prova-cabelo/painted.html`, off the shelf). The owner tried the first version on a phone and rejected the look of
  the eraser ("Esse cabelo recortado? Quando você corta com a tesoura, o cabelo cai, né?"). Now the finger marks the cut
  line: in every strand it crosses, all the hair below the line falls at once (the hair behind her falls behind her body,
  canvas `fx behind`); nothing is cut above the line of the eyebrows; the end that stays is a soft, uneven hair end, made
  when the finger lifts (`finish()` in `painted.js`), always from the paintings kept as they came (`keep`), so making an end
  again never hardens it. No credit spent. New owner requests on board page 0, section 11, items 11 to 14 (the scissors cut
  and do not erase; pin up one part to cut another; cut from other angles without 3D; wash the hair at the salon basin, seen
  from above and upside down). Sounds for this module are being prepared outside the game, in
  `frentes/passagens/materiais/peluqueria-sons/` (16 files made by program, no cost; the engine piece that plays them is
  asked from SonarONE in `frentes/recados/`); nothing of it is in this repository. One independent review: 3 findings
  reproduced, each a red test before its fix (CA-21, CA-22, CA-3 on the clock), and 1 uncertain (the screen may stutter
  while cutting on a slow phone; eased: a falling piece ends where the paintings end; needs a real phone). Known and left as is: where the hair
  meets the collar a small square corner can show after a short cut beside the neck (about 3 screen points on a phone).
  Not measured on a real phone. Next: the owner tries it again on a phone and says whether this is the way; if yes, step 1
  of the method and the list of new paintings with their cost for his "pode".
- Before: 27/Dec/2026, afternoon (cloud coding session, Peluqueria conversation) — painted hair proof of the Peluqueria
  haircut module (PENDENCIAS #145; spec `docs/specs/estudio-prova-cabelo-pintado.md`; page `prova-cabelo/painted.html`, off
  the shelf): the owner said "Pode" to a free trial of painted hair shaped by the finger. The girl is the Purpurina painting
  with her hair tied; her long hair is two more paintings (`long-front`, `long-back`, cut by `make.py` in
  `frentes/passagens/materiais/prova-cabelo-pintado/`); the finger rubs the long hair out and the lock that is no longer
  joined to the head falls. No hair drawn by code, no credit spent. New owner requests recorded on board page 0, section 11,
  items 9 and 10: hair dye and styling in the final version (study in `pesquisa-cor-e-penteados.md`), and every hair painting
  checked up close for defects before it reaches the screen. One independent review: 7 findings, all reproduced, each a red
  test before its fix (a cut lock no longer hangs by a thread; over the top of the head the scissors do not cut, RN-10).
  Not measured on a real phone. Next: the owner tries it on a phone and says whether this is the
  way; if yes, step 1 of the method and the list of new paintings with their cost for his "pode".
- Before: 27/Dec/2026 (cloud coding session, Peluqueria conversation) — hair proof of the Peluqueria haircut module (PENDENCIAS #145; spec
  `docs/specs/estudio-prova-do-cabelo.md`; board `docs/quadro-de-projeto/estudio-de-corte/`, step 0 approved): a throwaway test page at `prova-cabelo/`, off the shelf
  and out of every `sw.js` (a page inside `peluqueria/` would be answered with the game's own page and fail its file test). `hair.js` = rules without a screen (each
  strand keeps real length, combing direction and wetness; tools change only those), `draw.js` = two canvases that repaint only the band that changed, `proof.js` =
  the page (tool drawer that hides with a tool in hand, zoom, speed meter behind the gear). The two test clients are paintings cut from the Purpurina Nova Era ones
  (owner: real proportions, Purpurina people and faces as the reference; `CLIENTS` in `proof.js` says where each one sits, CA-17 checks that the hair grows from its head). Owner's decisions: the haircut lives inside `peluqueria/` (future
  `peluqueria/estudio/`), same entry and one shelf card; the falling-items game stays as one module, unchanged; for children from 4. No file of `peluqueria/` changed;
  shelf still 201. Tests committed red before the code; one independent review, its five findings fixed after red tests (PNG copies of the clients for devices without WebP).
  **Result: hair drawn by code as strands is not good enough** (owner: "não deixa os cabelos feios"); coily hair stayed ugly after two tries, so the tries stopped. The page is
  now only for the feel of the handling (drawer, zoom). Studies in the board folder: `pesquisa-desenho-do-cabelo.md`, `pesquisa-cortes.md`. Owner's additions in section 11 of
  board page 0 (tie and style, messy clients, picture of the wanted cut, tutorial without text, reveal from four sides with a jingle, exchange with Purpurina).
  Next: the owner answers whether the hair becomes painted layers shaped where the finger passes (recommended; first a free trial with the Purpurina paintings); then step 1
  (data scheme) with his "pode"; the folder is deleted once decided.
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.25.0, three more moves at the party, 26 in all (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, RN-50e, CI-16, CI-17): tables `run2`, `tap2`, `free2` in `dances.js` (measured by the PIXEL conversation; made by `pixel.js`, `bake-pixel.js` and `pack.js` in `frentes`, never by hand);
  each round of a fast song has one more turn at its end, only for them (`MORE`). The 23 earlier moves are the same, in the same order; CI-17 keeps both. No move has its name on a screen (owner). A hand never stays in the
  middle of the hips nor shows between the legs. Tests committed red before the code; shelf 201. Not tried on a real phone. Next: hear the owner and his daughters; the file of the 47 moves.
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.24.0, the party has its own music (PENDENCIAS #105; spec
  `docs/specs/purpurina-musicas-pop.md`, RN-13, RN-14, section 8): `PARTY` in `som.js` = 7 electronic songs with a straight strong beat, in order of strength, and "Pé de Neon" last as the alternative (the owner heard a
  reggaeton in it). `balada()` turns the list on, `balada(false)` (every other screen, `mostrar` in `app.js`) and `desfile()` turn it off; inside, next and previous stay in the list. The shuffle starts at 122 bpm (`FAST`; was 124).
  Chosen by measuring, nobody listened. Tests CA-16 to CA-19 committed red before the code; shelf 200. Next: his daughter says which ones she likes; the file of the 47 moves.
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.23.0, the sequence of the Astronomia, 23rd move of the party (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, RN-50d, RN-51, CI-14, CI-15): table `astro` in `dances.js` (legs, hips and trunk measured from a real dancer, arms ours; made by `astro.js`,
  `bake-astro.js` and `pack.js` in `frentes`, never by hand); it opens every round of a fast song, two turns long (one turn would cut it), never plays with a slow one. In a dance the bag and both earrings are always drawn in front
  (they vanished when the hips passed 20 degrees). Tests committed red before the code; shelf 199. Not tried on a real phone. Next: the owner's file of the 47 moves; hear him.
- Before: 26/Dec/2026 (cloud coding session, Bolinho FM) — shelf 198 and Purpurina Nova Era 0.22.1, four requests of the owner. (1) Music with the phone locked
  (PENDENCIAS #142, #128; spec `docs/specs/tela-travada.md`): `lock-screen.js` keeps the next songs whole in memory before their turn, plays one that is on the device when the
  internet is cut, and gives the lock screen the name, position and buttons of whoever is playing (`radio.js` or `biblioteca.js`, both through `BolinhoLock.follow`). (2) Copyright notice at the
  end of the shelf and a `LICENSE` at the root (#141; spec `docs/specs/direitos-autorais.md`): only what is ours; a new third-party piece still needs its line in `CREDITOS.md`.
  (4) The 3D DJ videos on a weak connection (#144; spec `docs/specs/clipe-dj-videos.md`, RN-9 to RN-11): `dj-videos.js` shows the first frame of the scene (`clipes/*.webp`) until the video
  comes, never the old drawing, and the shelf `sw.js` keeps the 3 videos in `bolinho-clipes-v1` (a changed video needs a new name or a new drawer, and its new still). `clipe.js` untouched.
  (3) The opening song is now called "Purpurina" (#143): only the title; its id and file are still `brilha-mais-alto`, so what is kept on each device goes on working. Tests
  committed red before the code. Not tried on a real phone. Next: the owner tries the locked phone (Samsung, battery saver on).
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.22.0, living feet and the poses of the boy (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 20): `feet(steps, ...)` in `painted-stage.js` walks lists of little steps (`FEET`, `BOY_FEET`, `SHOW_FEET`, `BOY_SHOW`; a step =
  [when, which foot, aside, forward, toes out]); a foot only moves off the floor. The boy never has one hand on the hip, on any screen (owner): arms crossed (`FOLD` in `painted-rig.js`,
  the elbow opens as much as each body needs) or both hands on the waist. Test `stance.test.js` (committed red before the code); shelf 197. Not tried on a real phone. Next: hear the owner.
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.21.0, move 22, hands and clap (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, RN-50c, RN-51, RN-58, RN-59): moves are only added, never removed or replaced (owner). `order(way)` in `painted-stage.js`:
  true (fast song or none), 'slow' (the real dancers and plain moves), false (no picture of the back); every case shows new moves in the first 3 turns. A hand carries `grip`
  (0 open, 1 closed), drawn with 10 pictures (`HANDS`, `GRIPS`; made by `maos/morph.py` in `frentes`); open to closed never swaps pictures at once. `clap()` gives the rhythm and `o.shut` in
  `R.pose` puts palm to palm in every body (CB-9). Tests committed red before the code; shelf 196. Not tried on a real phone. Next: the owner's file of the 47 moves; his "sim" on the Astronomia sequence.
- Before: 26/Dec/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.20.0, 21 moves at the party (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 19): `dances.js` = tables of bone directions (made by `pack.js` in `frentes`,
  `passagens/materiais/purpurina-pintada/danca/`, never by hand); `R.follow` makes the pose, `R.blend` goes from one dance to another without changing a bone;
  `order` in `painted-stage.js` decides the turn (shuffles only at 122 bpm or more: field `bpm` of every song in `som.js`, a new song needs it). A new move must pass CI-2,
  CI-3 and CI-10. Shelf 195. Tests committed red before the code. Not tried on a real phone. Next: the owner still finds the shuffle little natural (#105); #140 waits for him.
- Before: 26/Dec/2026 (cloud coding session, Bolinho FM) — shelf 194, translation under each English line and the line being sung on the clip
  (PENDENCIAS #138, #139; spec `docs/specs/letra-cantadas.md`, RN-19 to RN-22): `tr` in `letras.js` comes from `traducoes.txt` beside the generator in `frentes`
  (a new English song needs it; CA-23 fails without); `verse` in `letra.js` draws the words (`<i>`, they light) and the translation (`<small>`, it does not).
  On the clip a round switch beside Lyrics (`.let-frase`, off at first, kept in `bolinho:clipe-frase`) shows `.let-legenda`; lying down it takes the place of
  the song's name while somebody sings. `clipe.js` untouched. Tests CA-23 to CA-27 (committed red before the code). Not tried on a real phone. Next: hear the owner.
- Before: 26/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.19.0 (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 18): hair whole in the turn (tails and braids are pieces of their own in `painted-rig.js`), arms that hang
  naturally, 4 new hands in `painted/hands.webp` (`HANDS`; `pose()` gives `handL`/`handR` = `{ kind, wide, long }`; a dance move says `fist`, `clap`, `onHip`), round
  elbow (`elbow()`), sizes `hand`, `foot`, `arms`, `thin` of each age in `AGE`. A new move or gesture must pass `limbs` and `hands` in the 4 ages, girl and boy.
  Tests `limbs`, `hands`, `turn-hair` (committed red before the code); shelf 193. How the hands were cut: `frentes`,
  `passagens/materiais/purpurina-pintada/`. Not tried on a real phone or tablet. Next: hear the owner.
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 192, the key that closes a window no longer opens a game (PENDENCIAS #137; spec
  `docs/specs/tecla-da-estante.md`): `alheia` in `kids.js` marks a key that went down with the clip, Bolinho FM, the lyrics or a notice open, and the shelf
  ignores it until it goes up. Test `teste/shelf-keys.test.js` (committed red before the fix). Not tried on a real TV. Next: hear the owner.
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 191, Lyrics button on the big clip screen (PENDENCIAS #135; spec
  `docs/specs/letra-cantadas.md`, RN-16 to RN-18): `BolinhoLetra.clip` in `letra.js` opens the clip and puts the button over it for the sung songs; `radio.js` and
  `biblioteca.js` open the clip through it. `clipe.js` was not touched on purpose: a shared piece that changes makes every game download again. The lyrics
  only open after the clip has left the history (`leaveClip`). Not on the TV. Tests CA-19 to CA-22 (committed red before the code). Not tried on a real
  phone. Next: #137 (Enter on the ✕ of the clip presses a game behind; older than this).
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 190, notice of a new version on the shelf (PENDENCIAS #136, the shelf one: that number was
  used twice; spec `docs/specs/aviso-versao-estante.md`): `shelf-update.js` compares `data-versao` of the page with `VERSAO` of the site's `sw.js` (after 5 s, on coming
  back, when the internet returns, every 30 min) and offers Update / Later; it never reloads by itself and waits behind Bolinho FM, the lyrics and the clip
  screen; on the TV `kids.js` reaches it after the clip button. The games keep `atualizar.js`, untouched. Test `teste/shelf-update.test.js` (committed red before the
  code). Not tried on a real phone. Next: the lyrics button on the big clip screen waits for PIXEL (#135).
- Before: 25/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.8.0 and 1.45.0, how many players and then where (PENDENCIAS #136;
  spec `docs/specs/vruuum-quantos-e-onde.md`): `modo` and `escolher()` in `vruuum/app.js` are the only place that decides the players, the panels, the duel and the
  TV; only the TV splits the screen (`pref.jogadores = 2`); `falta()` takes the person to what is not connected. Test `vruuum/teste/players.test.js`
  (committed red before the code); shelf 189. Not tried on a real phone or TV. Next: hear the owner; nothing else is approved.
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 188, lyrics within reach on the first page (PENDENCIAS #134; spec
  `docs/specs/letra-cantadas.md`, RN-13 to RN-15): a button always over the radio bar (`.r-letra` in `radio.js`, a piece of its own because every button of
  the bar must fit inside it) opens the lyrics with the sound of the radio itself, or the sung songs in Bolinho FM when the song has no lyrics; the name on the
  bar of Bolinho FM is whole on phones. `letra.js` now has two users (`biblioteca.js`, `radio.js`), each with its own screen in the page: in tests look for
  `.let:not([hidden])`. Tests CA-15 to CA-18 (committed red before the code). Not tried on a real phone. Next: the button on the big clip screen belongs to
  PIXEL (#135, asked in `frentes/recados`); a "new version" notice on the shelf (#136) needs the owner's word.
- Before: 25/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.18.0 (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 17; owner: "Roupa de homem em homem, roupa de mulher em mulher"): each piece of `painted-look.js`
  is hers, his (`boy: 1, who: 'boy'`) or for both (`boy: 1`); `L.suits` decides, `L.shown` offers only what suits, `L.clean` changes clothes of the
  other one (saved looks, other phones). A new piece must say whose it is. At the party the friend is never the superhero; the cape is narrow. Test
  `roupa-certa` (committed red before the code); shelf 187. Not tried on a real phone or tablet. Next: hear the owner.
- Before: 25/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.7.3 and 1.44.11, the freezing (PENDENCIAS #133; spec
  `docs/specs/vruuum-memoria.md`): in 2.0, on the way down a looping by day the horizon goes above the screen, the clouds got a negative height and `strip` in
  `vruuum-3d/world3d.js` repeated for ever, in the race and in the demo behind the menu. Also: a drawing is only made when it is looked at (`fazer` in
  `sprites.js`; read `s.w`, `s.ph`, not `s.img.height`, and call `s.free()`), the cards are painted 3 per turn (`pintarCartoes`), what is in the graphics chip leaves the
  memory (`once`), the 3D comes back after the phone takes it away (`M3.flat` = given up), loops ask for the next frame first, and on phones the demo behind the menu
  stands still. Test `vruuum-3d/teste/memory.test.js` (committed red before the code; CA-10 walks every looping of every world: any new drawing that
  repeats must pass it); shelf 186. Not tried on a real phone. Next: done in #136.
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 185, lyrics of the 10 sung songs (PENDENCIAS #132; spec
  `docs/specs/letra-cantadas.md`): the "Letra" button on the bar of Bolinho FM opens a full screen (`letra.js`, only the drawing; sound and queue stay in
  `biblioteca.js`) where the words light up as they are sung; data in `letras.js`, found by the catalog `id`, generated by `sincronizar.py` in `frentes`,
  `passagens/materiais/purpurina-musicas/` (never by hand; a new sung song needs its lyrics, CA-1 fails without them). The times were measured by programs and
  nobody listened. Test `teste/letra.test.js` (committed red before the code). Not tried on a real phone. Next: hear the owner; lyrics inside Purpurina only if he asks.
- Before: 25/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.7.2 and 1.44.10, songs in the common drawer (PENDENCIAS #131;
  spec `docs/specs/vruuum-gaveta-musicas.md`): both games keep their 35 songs in `bolinho-musicas`; `mudarGaveta` in each `sw.js` moves the old
  `vruuum-musicas-v1` one song at a time (copy, then delete) when the version enters and at every opening until it is empty, so nothing downloads again;
  `guardada` looks in both drawers. Test `vruuum/teste/gaveta-musicas.test.js` (committed red before the code); shelf 184. Not tried on a real phone.
  Next: hear the owner; the drawers of Purpurina and of the sung songs stay as they are.
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 183 (PENDENCIAS #130; spec `docs/specs/bolinho-fm-navegacao.md`, RN-11): "Guardar
  todos" keeps the 10 sung songs too (`saveSung` in `jogos.js`), in the drawer of Purpurina Nova Era (`purpurinanova-musicas-v1`, one copy); offline, Bolinho FM
  plays any song found in any drawer of the device (`findCopy` in `biblioteca.js`); on mobile data they never download by themselves. Tests CA-16 to CA-18,
  committed red before the code. Next: Vruuum! moves its songs to the shared drawer (#131, asked to that conversation).
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 182 (PENDENCIAS #129; spec `docs/specs/bolinho-fm-navegacao.md`, CA-15): on phones
  the name on the radio bar is whole, in two lines, with the arrow on the line below (it became "…" on a phone with large letters, defect of 181). Test
  committed red before the fix. Next: the owner's word on keeping the sung songs on the device (#130).
- Before: 25/Dec/2026 (cloud coding session, Bolinho FM) — shelf 181 (PENDENCIAS #127; spec `docs/specs/bolinho-fm-navegacao.md`): the music page
  opens on the sung songs and has three buttons that stay in sight (sung, all with a search, by game); each song shows once (same `id` in the catalog; the files
  stay where they are); the next song follows by itself and a bar at the bottom shows what is playing, from the page or the radio; the song's name on the
  shelf radio opens the page. The sung ones come from `voz: true` in `purpurina-nova/som.js` (read by the generator). "In game" / "Off" keeps the address each
  game uses. The DJ screen was not changed. Test `teste/bolinho-fm.test.js` (committed red before the code). Not tried on a real phone. Next: hear the owner.
- Before: 25/Dec/2026 (cloud coding session, Meu Pequeno Amiguinho) — Meu Pequeno Amiguinho 0.3.5 and 3D 0.1.2 (PENDENCIAS #126; spec
  `docs/specs/amiguinho-vozes.md`): the 6 ready phrases are recordings (`meu-amiguinho/vozes/`, one pack per language and way, one copy for both
  games; open and pack with `ferramentas/amiguinho-vozes.js`; 9 files on purpose: with 108, or with 3 big ones, a new version did not arrive on slow internet, `teste/versao-nova.test.js`), chosen by girl or boy and way of speaking (`V.pronta`, `V.tocarPronta` in `voz.js`); a missing one is
  spoken by the device voice; typed phrases stay with it, pitch closer to natural. Recorded here by the owner's exception (audio belongs to SonarONE). A girl never
  gets a man's voice, not even as a bear. A new ready phrase needs its 18 recordings (CA-1 fails without them). The owner chose the voices from samples in
  Portuguese only; nobody listened to English and Spanish (words checked by a speech recognizer). Shelf 180. Next: hear the owner.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.17.0 (PENDENCIAS #105; spec
  `docs/specs/purpurina-personagem-pintada.md`, section 16): a size bar in the Extras tab, in the strip that is the colours in other tabs. New look
  fields `headSize`, `glassesSize`, `earsSize`, `neckSize`, `backSize`, `bagSize` (-4 to 4, 0 = the right size); limits in `SIZE` and place in
  `place()` of `painted-look.js` (a piece may have its own `most` and `rest`); `sala.js` lets only those numbers through. With several pieces on, the
  first tap chooses and the next one takes off, like the make-up. On phones the names of the buttons are whole. Test `tamanho` (committed red before
  the code); shelf 179. Not tried on a real phone or tablet. Next: hear the owner.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.16.0 (PENDENCIAS #105; specs
  `docs/specs/purpurina-musicas-pop.md`, RN-8 to RN-11, and `docs/specs/purpurina-personagem-pintada.md`, section 14): the 🎵 screen chooses all songs,
  sung or instrumental (`voz: true` and `PurpurinaSom.tipo` in `som.js`; the TV gets it as `ref`); the 10 sung songs also play on Bolinho FM
  (`radio.js`, 20 songs, from the game's folder); glasses, hats and earrings follow the size of the head (only `at` in `painted-look.js`; a new
  accessory must pass CC-11); on big screens (upright from 700 px wide, lying from 1000), buttons and pictures grow (last block of `estilo.css`; test `tela-grande`, section 15); no emoji
  newer than 2018 on buttons. Tests committed red before the code; shelf 178. Not tried on a real phone or tablet. Next: hear the owner; a size
  slider only if he still wants it.
- Before: 24/Dec/2026 (cloud coding session, Meu Pequeno Amiguinho) — Meu Pequeno Amiguinho 3D 0.1.1 (PENDENCIAS #125; spec
  `docs/specs/amiguinho-3d.md`, CA-9 and CA-10): nothing blinks when a colour, shade, outfit or accessory changes. The drawing on the screen stays
  until the next one is complete (`A.swap`, `A.keep`, `A.reuse` in `meu-amiguinho-3d/art3d.js`; `vivo.js` and `app.js` of `meu-amiguinho/` call them
  only when they exist, so 0.3.4 of the current game looks the same); while a bar is dragged only the latest shade waits, painted at half size.
  Test `meu-amiguinho-3d/teste/flicker.test.js` films the screen on a slowed-down processor (committed red before the code); shelf 177. The owner
  filmed the defect on his tablet; he has not tried the fix yet. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.7.1 and 1.44.9, no freezing on phones (PENDENCIAS #124;
  spec `docs/specs/vruuum-sem-travar.md`): one loop only for the race and one for the demo (`laco`, `demoLaco` in `vruuum/app.js`; racing again used to
  add one more each time); in `vruuum-3d/world3d.js` the world pictures are unpacked off the main thread (`picture`) and sent one at a time (`alone`);
  menu checked from 320 px wide in the three languages; test `vruuum-3d/teste/smooth.test.js` (committed red before the code); shelf 176. Measured
  with a slowed-down processor, not on a real phone. Next: the owner says whether it still freezes on his phone.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.15.0 (PENDENCIAS #105; spec
  `docs/specs/purpurina-musicas-pop.md`): 10 new pop songs with vocals in `purpurina-nova/musicas/` (catalog license `own work`), listed in
  `NOVAS` of `som.js`; "Brilha Mais Alto" plays the first time music ever plays on the device (`purpurinaNova.abriuMusica`), then the order is
  shuffled with the new ones first and the offline favorite last. Made with a free tool on our machine, lyrics by us; picked by measuring (words
  understood, sound quality), nobody listened to all of them. Test `purpurina-nova/teste/musicas.test.js` (committed red before the code);
  shelf 175. Not tried on a real phone. Next: hear the owner; a song he dislikes leaves by its line in `NOVAS`, `sw.js`, catalog and credits.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.14.0 (PENDENCIAS #105, slice 5; spec
  section 13): the full turn on the runway and by tapping her (first tap waves, the next one turns). In `painted-rig.js` `spin` = half turns;
  each piece is a round shell (`relief`, `curl`, `drawTurn`), front painting on the half that looks at you and `painted/behind-*.webp` on the
  other (49 pictures made by code from the front ones; scripts in `frentes`, `passagens/materiais/purpurina-pintada/scripts/`); the back is
  loaded after the front is on the stage (`backs` in `painted-stage.js`), one piece per frame; photo from the front, GIF with the turn.
  Seen from the front the drawing is the same as 0.13.0, pixel by pixel. New hair, blouse or trousers = its `behind-` picture too (CE-10 fails
  without it). Test `purpurina-nova/teste/costas.test.js` (committed red before the code); shelf 174. Not measured on the Fire tablet nor a real
  TV. Next: hear the owner and his daughters.
- Before: 24/Dec/2026 (cloud coding session, Peluqueria conversation) — Peluqueria 0.9.0, "the child understands alone" (game
  PENDENCIAS #29; spec `docs/specs/peluqueria-crianca-sozinha.md`): nothing under the shared full-screen tab on the entry and start
  screens (a free band at mid-height, `.cima` and `.baixo` in `estilo.css`; on a phone lying down under 360 px tall the name leaves the
  start screen so the choices end above the tab); no floating items and no help button; the countdown is drawn
  over the character on the round screen and steps aside from the glowing place; after a stop the item slides to the right place
  (`assentar` in `jogo.js`, drawing only, phone and TV); ten dots instead of "4/10"; a hand teaches the first drop until a tap scores on
  the device (`mostrarMao`, `maoAperta`, `aprendeu` in `peluqueria-pref`). Tests committed red before the code; shelf 173. Not tried on a
  real phone. Next: owner and daughters play; step 2 (mural at the end of the round) needs the owner's "pode".
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.7.0, trails, wet road and replay (PENDENCIAS #123; spec
  `docs/specs/vruuum-rastros-replay.md`), only in the 2.0: what the wheels throw up (`GROUND`, `trail`) and the tyre marks (`mark`, `marks`) are in
  `vruuum-3d/world3d.js`, in the batch of the roadside (no extra drawing call; fewer on slow devices, none with reduced motion); the wet road is `uWet` in
  `track3d.js` (temple only); `vruuum-3d/replay.js` keeps the last 6 s in memory and the best moment, and `D.replay` in `desenho.js` paints it in the frame of
  the podium with the camera of `e.view`; tests `trails` and `replay` (committed red before the code); shelf 172. Not tried on a real phone,
  tablet or TV. Next: hear the owner; nothing else is approved.
- Before: 24/Dec/2026 (cloud coding session, Brazino account, Dança na Sala conversation) — Dança na Sala 1.6.0
  (PENDENCIAS #122; second round: one set of scoring rules shared by the TV and phone-only mode, game sounds, phone shows multiplier and challenge, podium count-up with a house record kept on the device, reduced-motion support and a switch for challenges; spec `docs/specs/danca-jogo-2.md`, test `teste/danca-jogo-2.test.js`); shelf 171. Not tested on the real TV.
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.6.0, ghost car and garage (PENDENCIAS #121; spec
  `docs/specs/vruuum-fantasma-garagem.md`), only in the 2.0: `vruuum-3d/ghost.js` records the race (8 notes per second), keeps the best one per level in
  `vruuum.fantasma` on the device and replays it in `e.fantasma`, outside every rule of `motor.js`; `vruuum-3d/garage.js` holds wheels, stickers and
  spoilers and where they fit (`FIT`), drawn inside `modelos3d.js`, so both drawings, the podium and the duel get them; buttons in
  `garage-screen.js`; tests `ghost` and `garage` (committed red before the code); shelf 170. Not tried on a real phone, tablet or TV. Next: hear the
  owner; tracks, wet road and replay (phase 3) wait for his "pode".
- Before: 24/Dez/2026 (cloud coding session, conversation "Desenho Meu / Rabiscolândia") — Rabiscolândia 0.1.30 (PENDENCIAS #120;
  spec `docs/specs/livro-comecado-e-amostras.md`): in the book and the numbers, a picture already started shows what was painted and one tap
  goes on; "Folha nova" opens a clean one (`showStarted` in `app.js`; nothing new is saved). The brushes panel shows the stroke of each
  brush (`sample` in `pintura.js`, which shares `ink` with the real strokes). Shelf 169. Red tests committed before the code. Not tried on
  a real phone or TV. Next: hear the owner.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.13.0 (PENDENCIAS #105, slice 4; spec
  section 12): tab "Quem é" with girl or boy, 4 ages and the skins; look fields `who` and `age`; the age is only numbers of the skeleton
  (`R.body` in `painted-rig.js`), the boy has his own 6 heads (one `eyes-boy` for all) and never make-up, moustache or beard; flag `boy` in
  `painted-look.js` marks what he sees first and what his surprises, sets and challenges use (`shown`, `turn`, `forWho`); 6 new outfits;
  test `purpurina-nova/teste/menino.test.js` (committed red before the code); shelf 168. Not measured on the Fire tablet nor a real TV.
  Next: hear the owner and his daughters; slice 5 (back view) needs his "pode".
- Before: 24/Dez/2026 (cloud coding session, conversation "Desenho Meu / Rabiscolândia") — Rabiscolândia 0.1.29 (PENDENCIAS #119;
  spec `docs/specs/toque-certo-e-espelho.md`): in paint by numbers a tap close to a tiny part of the chosen number paints it (`magnet` in
  `pintura.js`), every button of the drawing screen has its name (upright, the top has two rows: `.topo-linha`), ↪ redo (`refazer`, kept
  in the same memory limit as undo) and the 🦋 mirror in the free drawing (`mirror`; the saved drawing gains `espelho`, the place of the
  line). Shelf 167. Red tests committed before the code. Not tried on a real phone or TV. Next: item 25 of the game (the book shows
  pictures already started; brushes with a sample of the stroke).
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.5.0, driving feel (PENDENCIAS #118; spec
  `docs/specs/vruuum-direcao.md`), only in the 2.0 (`e.plus` in `vruuum/motor.js`): soft wheel (`RODA`), help that adapts (`APOIO`, kept by level in
  `vruuum.ajuda` on the device, one player only), gentle crashes (`SUAVE`, event `volta`, `j.livre`: 2 s when nothing hits again); drifting no
  longer keeps the car out of the golden shortcuts (defect of 2.2.0); test `vruuum-3d/teste/drive.test.js` (committed red before the code);
  shelf 166. Not tried on a real phone, tablet or TV. Next: hear the owner; the ghost car, the garage and the replay wait for his "pode".
- Before: 24/Dez/2026 (cloud coding session, conversation "Desenho Meu / Rabiscolândia") — Rabiscolândia 0.1.28 (PENDENCIAS #117;
  spec `docs/specs/continuar-e-festa.md`): the menu opens with the last unfinished drawing (one tap continues it; `showLast` in `app.js`),
  and finishing a paint by numbers shows the whole drawing dancing with confetti for about 5 s before the window (`festejar` / `endParty`
  in `pintura.js`; only shown, never saved). Saving no longer skips what is drawn while a save is running. Shelf 165. Red tests committed
  before the code. Not tried on a real phone or TV. Next: hear the owner.
- Before: 24/Dez/2026 (cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.4.1 (spec `docs/specs/glub-glub-lago-vivo.md`, CA-10): the
  streak message (`avisoSequencia` in `app.js`) rises inside the water instead of behind the music button; shelf 164. Test committed red
  before the code. Not tried on a real phone. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Meu Pequeno Amiguinho) — **Meu Pequeno Amiguinho 3D 0.1.0**, a new game in
  `meu-amiguinho-3d/` (PENDENCIAS #116; spec `docs/specs/amiguinho-3d.md`), next to the current one: 26 animals, every outfit and accessory
  modelled by our own studio (`ferramentas/amiguinho-3d/`) and baked to pictures that the game only paints, so there is no 3D on the device.
  Screens, rules and the saved collection are those of `meu-amiguinho/`; everybody stands. Read `meu-amiguinho-3d/LEIA-ME.md` first; tests in
  `meu-amiguinho-3d/teste/`; shelf 163. With it, Meu Pequeno Amiguinho 0.3.3 (PENDENCIAS #115; spec `docs/specs/amiguinho-encher.md`): filling
  fattens only the body (`A.encher`, groups `.ma-enche`); test `meu-amiguinho/teste/enchimento.test.js`. Not tried on a real phone or on the
  Fire tablet. Next: hear the owner and his daughters.
- Before: 24/Dez/2026 (cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.4.0, pack 3 of 3 (spec
  `docs/specs/glub-glub-lago-vivo.md`): each creature swims its own way (`glub-glub/nado.js`, one motion per kind, bent by the mesh of
  `molejo.js` and baked frame by frame inside the 6 ms budget: `tiraNado` in `arte.js`), smooth turning, flight after a near miss, lanes
  for the big ones (`PISTAS` in `regras.js`), ripples (`superficie`), 11 drawings cleaned (a soft-drink logo removed from the can);
  shelf 162. Tests committed red before the code. Not tried on a real phone. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Peluqueria conversation) — Peluqueria 0.8.1 (game PENDENCIAS #28): the clown nose is
  smaller and a little higher, clear of the mouth; the fit test measures the mouth as a zone for every item (`peluqueria/teste/encaixe.test.js`,
  spec `docs/specs/peluqueria-visual-novo.md`, CA-9; committed red before the fix) and a nose item stays on the nose; the game's file test checks
  that its shelf news is not older than its newest version note; shelf 161. Next: owner and daughters play.
- Before: 24/Dez/2026 (cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.3.0, pack 2 of 3 (spec
  `docs/specs/glub-glub-missoes.md`): a little hand teaches the first game (`guiar` in `app.js`), points for catches in a row, daily
  mission (`missao` in `regras.js`, `bolinho:glub-glub:missao`), album in 6 pages with hats and rods as prizes, worn by Juca and Lili:
  `glub-glub/roupa.js` recolours the same drawing through the masks `img/roupa-*.webp` (made by `ferramentas/roupa-glub-glub.py`; run it
  again if a drawing changes); in a room each one shows the own choice (`rp` in `rede.js`); shelf 160. Tests committed red before the
  code. Not tried on a real phone. Next: pack 3 (living lake).
- Before: 24/Dec/2026 (cloud coding session, Brazino account, Dança na Sala conversation) — Dança na Sala 1.5.0
  (PENDENCIAS #114; spec `danca-jogo.md`: streak multiplier in `tvEnergia`, flash challenges on a 500 ms clock (`tvDesafioTick`), song stars (`tvEstrelas`); published together with 1.4.0 (PENDENCIAS #113, look and animation). The dance watchers that use `teste/danca-util.js` own the page clock from before load); shelf 159. Not tested on the real TV.
- Before: 24/Dez/2026 (cloud coding session, conversation "Desenho Meu / Rabiscolândia") — Rabiscolândia 0.1.27 (PENDENCIAS
  #112; spec `docs/specs/tela-de-pintar.md`): every color in sight (`fitBar` in `app.js` measures the biggest dot that fits without
  shrinking the drawing), named buttons off the sheet, and a brush that stays inside the lines, with a switch (`rabiscolandia/region.js`
  finds the part and its contour; strokes are clipped to it, living ones too); tests `tela-pintar` and `inside-lines` (committed red
  before the code); shelf 158. Not tried on a real phone. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Bagunçolândia conversation) — Bagunçolândia 0.8.56 (game PENDENCIAS #25; spec
  `docs/specs/baguncolandia-objetivos.md`): the two modes without a goal of their own got one, in the new `baguncolandia/goals.js` (rules
  and drawing): in Slice what is cut fills a blender (8 = a glass of juice, +30); in Ball mayhem there are 6 bowling pins (+5 each, strike
  +30; each touch of the ball counts for 0.6 s and knocks at most 3 pins, tuned by simulation in the test). Tests
  `goals.test.js` and `tela-goals.test.js` (committed red before the code); shelf 157. Not tried on a real phone. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Mão na Massa conversation) — Mão na Massa 0.18.0 (PENDENCIAS #111; spec
  `docs/specs/mao-na-massa-premios.md`): family orders, stars that open
  aprons, hats, cars and house decorations (`cozinha/rewards.js`, preview `wardrobe3d.js`), album in IndexedDB (`album.js`), own car, people,
  birds and evening light in `cidade3d.js`; the look reaches every scene through `window.CozinhaLook` + event `cozinha-look`; tests `rewards`
  and `prizes`. Not tried on a real tablet. Next: hear the owner; shelf 156.
- Before: 24/Dec/2026 (cloud coding session, Mão na Massa conversation) — Mão na Massa 0.17.0 (PENDENCIAS #110; spec
  `docs/specs/mao-na-massa-toque.md`): the child touches the 3D
  kitchen itself (`ZONES` in `cozinha/cozinha3d.js`), the basket swings, the place celebrates its last ingredient and the hand only comes
  when the child stops or makes a mistake; test `touch`. Next: delivery 3 (family orders, rewards, album), approved; shelf 155.
- Before: 24/Dez/2026 (cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.2.0, pack 1 of 3 (owner: "Pode fazer todos
  pacotes inteiros e publicar"; spec `docs/specs/glub-glub-fisgada.md`): hooked creatures bend the rod and struggle (`fisgar` in
  `arte.js`, only drawing), short vibration, swing limited to where there is still lake (`limites` in `regras.js`), dotted aim line
  on easy, stars, record on the device (`bolinho:glub-glub:recordes`), biggest catch, last 10 seconds, clean start screen; shelf 154.
  Tests committed red before the code. Not tried on a real phone. Next: packs 2 (guided start, combo, mission, prizes) and 3 (living lake).
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.4.0, phase 4 of 4 of
  `docs/specs/vruuum-jogabilidade.md` (PENDENCIAS #109): weather of each world (`AIR` and `weather()` in `vruuum-3d/world3d.js`, no extra
  drawing call) and the podium in 3D (`M3.podium`, the stadium of `desenho.js` comes in as the picture behind); test
  `vruuum-3d/teste/show.test.js`; shelf 153. Roadside props stay pictures of 3D models on purpose (weight on phones). Not tried on a real
  phone, tablet or TV. Next: hear the owner.
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.3.0, phase 3 of 4 of
  `docs/specs/vruuum-jogabilidade.md` (PENDENCIAS #109): cup of 3 races, album of 24 stickers and a mission per race, only in the 2.0 (rules in
  `vruuum-3d/extras.js`, page in `vruuum-3d/extras-screen.js`, called by `vruuum/app.js` as `EX`; the album is `vruuum.album` in the
  device); test `vruuum-3d/teste/extras.test.js`; shelf 153. Not tried on a real phone, tablet or TV. Next: phase 4 (3D props, weather, podium).
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.2.0, phase 2 of 4 of
  `docs/specs/vruuum-jogabilidade.md` (PENDENCIAS #109): turbo start, slipstream, golden shortcuts and living camera, only in the 2.0
  (`novaCorrida(..., { plus: true })` in `vruuum/motor.js`, `atalhos()` in `vruuum/pista.js` with its own draw, so the track of a duel with
  Vruuum! 1 stays the same; `camera()` and `folga()` in `desenho.js`; strip in `vruuum-3d/track3d.js`); tests `plus-rules.test.js` and
  `plus.test.js`; shelf 153. Not tried on a real phone, tablet or TV. Next: phase 3 (cup, stickers, mission).
- Before: 24/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 2.1.0, phase 1 of 4 of
  `docs/specs/vruuum-jogabilidade.md` (PENDENCIAS #109): a clean screen, only in the 2.0 (`VruuumEdicao.plus` in `vruuum-3d/config.js`; the shared
  code of `vruuum/` asks `PLUS` in `desenho.js` and the class `plus` in `estilo.css`); tests in `vruuum-3d/teste/plus.test.js` measure every
  piece of the score through `op.boxes`; shelf 153. Next: phase 2 (driving).
- Before: 24/Dec/2026 (cloud coding session, Mão na Massa conversation) — Mão na Massa 0.16.0 (PENDENCIAS #108; spec
  `docs/specs/mao-na-massa-conforto.md`): the music starts as
  a ball, the map frames the child and the next place, the 3D kitchen fills the space, and a game can be continued (`cozinha/save.js`);
  tests `comfort` and `save`. Next: deliveries 2 (touch and feedback) and 3 (family orders, rewards, album), both approved; shelf 152.
- Before: 24/Dez/2026, dawn (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.12.0 (PENDENCIAS #105,
  slice 3; spec section 11): tabs Extras (31 accessories) and Make (lipstick, eye shadow, blush in 6 colours, 6 face paintings);
  new look fields `head glasses ears neck back bag lips shadow cheeks paint`; the engine draws them as extra layers (`back`, `neck`,
  `front`, `face`) from `painted/acc-*.webp` and `makeup.webp`; sets bring accessories; skin colours no longer fade the lashes nor stain
  the bob; test `teste/acessorios.test.js` (committed red before the code); shelf 151. Next: hear the owner and his daughters; slices 4 (boy, ages)
  and 5 (back view) need his "pode"; measure on the Fire tablet.
- Before: 24/Dec/2026 (cloud coding session, Bagunçolândia conversation) — Bagunçolândia 0.8.55 (game PENDENCIAS #59; spec
  `docs/specs/baguncolandia-tela-de-jogo.md`, RN-16 to RN-20): with the phone upright, the house rooms and two players fill the screen.
  The world stays 1280 × 720 and the new `baguncolandia/camera.js` (numbers only) shows it from close (`house`, follows the child) or in
  two halves (`duo`); an upright tablet with two players keeps the wide stage. The room picture is cached at the exact size shown: any
  resizing on every frame costs about 20 frames per second in software drawing. Test `baguncolandia/teste/tela-casa.test.js` (committed
  red before the code); shelf 150. Not tried on a real phone. Next: modes more different from each other (game PENDENCIAS #25).
- Before: 24/Dez/2026 (cloud coding session, conversation "Desenho Meu / Rabiscolândia") — "🎬 Gravar vídeo" in Rabiscolândia
  0.1.26 (PENDENCIAS #107; spec `docs/specs/video-do-desenho.md`): the living drawing becomes an 8-second silent video made on the
  device (`rabiscolandia/video.js` records a canvas, MP4 then WebM; `motor.film` in `pintura.js` draws the whole drawing, nothing cut);
  test `rabiscolandia/teste/video.test.js` (committed red before the code); shelf 149. Not tried on a real phone. Next: hear the owner.
- Before: 23/Dez/2026, night (cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.1.10 (spec
  `docs/specs/glub-glub-molejo.md`; owner: "they move little and the movements are NOT smooth"): Juca and Lili are bent by a
  WebGL mesh (`glub-glub/molejo.js`, one hidden canvas for both; the motion lives in `CORPO` and `moverDe` in `arte.js`): body
  bends from the seat, chest breathes, head tilts and turns, eyes look around; pose switch 0.7 s with a soft dip; without WebGL
  it draws like 0.1.8. The AI video test the owner also asked for was blocked by the image service filter (about 580 credits
  spent, nothing generated); not retried without the owner. Shelf 148. Next: owner's word on the motion; video only if he asks again.
- Before: 24/Dec/2026 (cloud coding session, Brazino account, Dança na Sala conversation) — Dança na Sala 1.3.14
  (PENDENCIAS #106; specs `danca-podio-sem-pausa.md` and `danca-modo-leve.md`): the podium between playlist songs no
  longer pauses YouTube (6 s overlay, hides at once when the next song is late); the automatic light mode now also turns
  off the camera CSS filters and glow layers (class `leve` on `#tv`; measured on a desktop Chromium 79: they cost the
  frames, the canvas does not) and stays on the second time; shelf 147. Not tested on the real TV. Next: owner tests.
- Before: 23/Dec/2026, late night (cloud coding session, Peluqueria conversation) — Peluqueria 0.8.0, Christmas pack (game
  PENDENCIAS #27; spec `docs/specs/peluqueria-natal.md`): 8 new items (Santa hat, reindeer antlers, reindeer nose, Santa beard; drawn
  and real) and 2 backgrounds with falling snow (`natal`, `real-natal`; new moving piece `snow` in `jogo.js` and `desenho.js`); the
  drawn beard is a men's item (men and animals, never women); the 8 real animals got the `nariz` place; 35 items, 12 backgrounds; the
  fit test also measures the whole eye and the mouth as a zone for the Christmas items (`peluqueria/teste/encaixe.test.js`, limit 1 %);
  tests committed red before the code; the set every device keeps went from 4.5 to 5.1 MB; shelf 146. They stay all year (owner's decision,
  23/Dec/2026: "Pode deixar o ano todo"). Next: owner and daughters play; TV choice of who shows up (game PENDENCIAS #20) was left for later by the owner.
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.11.0 (PENDENCIAS #105,
  slice 2; spec `docs/specs/purpurina-personagem-pintada.md`, section 10): only the painted girl, on every screen
  (`painted-look.js` rules, `painted-rig.js` skeleton, `painted-stage.js` stage, one hidden WebGL engine for all); the vector doll, its 41
  icons, the AI photo and the switch `purpurina-nova-ia` left this game (they stay in `purpurina-80s/`, untouched); new cover, icon and pink
  loading screen (CSS of the game over the shared `carregando.js`); shelf 145. Not measured on the Fire tablet. Next: hear the
  owner and his daughters; slices 3 to 5 need his "pode".
- Before: 23/Dec/2026 (cloud coding session, Vruuum! conversation) — the games with rooms work on the 2021 TV browser
  (Chromium 79; closes PENDENCIAS #95, spec `docs/specs/salas-tv-antiga.md`): `sala-rede.js` picks `libs/supabase-es2019.js` on old
  browsers and the new shared piece `old-browser.js` rewrites the stylesheets there (`inset`, flex `gap`, `dvh`, `:focus-visible`,
  `aspect-ratio`, grid buttons); no game stylesheet changed. Eight games got a new version; test `teste/old-browser.test.js`; shelf 144.
  Measured on a desktop Chromium 79 paired with a current browser through a local rooms server; not tried on the real TV. Vruuum! and
  Dança na Sala keep their own earlier fix. Next: the owner tries it on the LG TV.
- Before: 23/Dez/2026, night (cloud coding session, Purpurina conversation) — Purpurina Nova Era 0.10.0 (PENDENCIAS
  #105, slice 1): menu button "👗 Desfile novo" opens the painted character walking the runway, 12 outfits and 6 hairs
  (`purpurina-nova/painted-rig.js`, `painted-show.js`, `painted/`; test `teste/pintada.test.js`, committed red before the
  code). The old runway and the 80's are untouched. How the pictures were cut: `frentes`,
  `passagens/materiais/purpurina-pintada/`. Next: owner's word, speed on the Fire tablet, then colours (slice 2); shelf 143.
- Before: 23/Dec/2026 (cloud coding session, Peluqueria conversation) — Peluqueria 0.7.0 (game PENDENCIAS #19; spec
  `docs/specs/peluqueria-visual-novo.md`): new look with 22 characters that blink (`personagens/`), 27 items and 10 moving
  backgrounds (`fundos/`), never mixing drawings with real pictures; men's items only on men and women's only on women; "Who shows
  up?" choice on the start screen; glowing outline of the right place; `desenho.js` rewritten; distance measured against the picture
  height (same time window as before on the taller pictures); tests `encaixe`, `catalogo` and new blocks in `pagina` (committed red
  before the code); every `.webp` of `personagens/` and `itens/` has a `.png` copy beside it for devices without WebP (kept out of the
  `sw.js` list; redo the copy when a picture changes); shelf 142. Next: owner and daughters play; choosing who shows up from the TV (game PENDENCIAS #20) needs the
  owner's "pode".
- Before: 24/Dez/2026 (cloud coding session, Purpurina conversation) — documents only: proposal for the painted
  character that walks in the Purpurina Nova Era (PENDENCIAS #105; spec `docs/specs/purpurina-personagem-pintada.md`, 5
  slices). A walking proof exists on the owner's private page; no game file changed. Next: owner's "pode" on slice 1, then
  measure on the Fire tablet and prove the colour change before anything else.
- Before: 23/Dec/2026 (cloud coding session, Mão na Massa conversation) — Mão na Massa 0.15.0 (PENDENCIAS #104; spec
  `docs/specs/mao-na-massa-mesa-3d.md`): the last drawn screen is now the family eating in 3D (`cozinha/family3d.js` people,
  `cozinha/dinner3d.js` table, fork to mouth, "want more?" tap, family photo); test `cozinha/teste/mesa3d.test.js` (1 to 6 people
  on 4 screens, 15 recipes); shelf 141. Next: owner tries the whole game on the Fire tablet.
- Before: 23/Dec/2026 (cloud coding session, Vruuum! conversation) — **Vruuum! 2.0.0**, a new game in `vruuum-3d/` (PENDENCIAS
  #103, which closes #62 for Vruuum! and phase 3 of #93; spec `docs/specs/vruuum-3d.md`): the same race with a real 3D world (Three.js from
  `motor-pixel`), next to Vruuum! (1.44.1, unchanged for the player). Rules, menus, sounds and rooms are the files of `vruuum/`; its page
  and file list are generated by `node ferramentas/vruuum-3d.js`: **run it and bump both versions after any change in `vruuum/`**. No `app.js`
  there on purpose. Without WebGL2 it falls back to the earlier drawing. Tests in `vruuum-3d/teste/`; shelf 140. Not tried on a real phone,
  tablet or TV. Next: the owner tries it; then `vruuum-3d/PENDENCIAS.md`.
- Before: 23/Dec/2026 (cloud coding session, Mão na Massa conversation) — Mão na Massa 0.14.0 (PENDENCIAS #102; spec
  `docs/specs/mao-na-massa-passos-3d.md`): the 14 kinds of recipe step in 3D on the game's single stage; the rules left `app.js` for
  `cozinha/passos.js`, the look is `steps3d.js` + `vessels3d.js` (level liquid while tilting) + `food3d.js`; 20 to 37 drawings per
  frame; tests `passos3d` and `passos3d-receitas` (the 15 recipes, committed red before the code); shelf 139. Next: owner tries it
  on the Fire tablet; the final screen (family eating) is still drawn.
- Before: 23/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 1.44.0 (PENDENCIAS #59; spec
  `docs/specs/vruuum-volante-tv.md`): the phone is the steering wheel of the TV (lean, flick, QR code `?controle=CODE`, ray button);
  works on the 2021 LG TV browser (Chromium 79) through `libs/supabase-es2019.js`, loaded by `vruuum/duelo.js` only there (#95 stays
  open for the other games); test `vruuum/teste/wheel.test.js`; shelf 138. Next: Vruuum! 2.0 in 3D (#62, #68).
- Before: 23/Dec/2026 (cloud coding session, Vruuum! conversation) — Vruuum! 1.43.0 (PENDENCIAS #101; spec
  `docs/specs/vruuum-cenarios.md`): scenery of the 11 worlds from our own 3D models, lit and baked to pictures beforehand by the studio
  `ferramentas/cenario-vruuum/` (needs the `motor-pixel` copy at the root; `node bake.mjs`, then `node cards.mjs`); new
  `vruuum/scenery.js` + generated `scenery-data.js`; simpler drawing on slow devices; test `vruuum/teste/scenery.test.js`; shelf 137.
  Next: phone as steering wheel for the TV (#59), then Vruuum! 2.0 in 3D with the same models (#62, #68).
- Before: 23/Dec/2026 (thirty-first, cloud coding session, GLUB GLUB conversation) — GLUB GLUB 0.1.8 (spec
  `docs/specs/glub-glub-dupla-online.md`): Juca and Lili come alive (10 AI-made poses aligned to their own images in
  `glub-glub/img/`, crossfade, breathing, blinking, line from the drawn rod tip); solo leaves the other character out
  (`fora` in `regras.js`: no hook, bucket or score); online duo each on their own phone through `sala-rede.js`
  (`glub-glub/rede.js`: the host runs the lake and sends snapshots 10/s, the guest draws them and sends taps; everything
  through `validar`); shelf 136 (GLUB GLUB in the "Em dois" filter and in the week's news). `teste/clipe.test.js` (telão)
  and `teste/guardar-atualiza.test.js` (Aqua) also fail on `main` without this change: they need the `motor-pixel`
  worktree at the root. Next: owner tests the room on two phones.
- Before: 23/Dez/2026 (cloud coding session, Bagunçolândia conversation) — Bagunçolândia 0.8.53 (game PENDENCIAS #60,
  #61): the landscape hint was drawn over the game (defect of 0.8.52), clean end screen on the device, "Who is playing?" name
  screen, gold for both on a tie; checks CA-9 to CA-13 in `baguncolandia/teste/tela-jogo.test.js`; shelf 135. Next: owner's word on
  the house upright (#59) and on the rooms on 2021 TVs (root #95).
- Before: 23/Dez/2026 (twenty-ninth, cloud coding session, Purpurina conversation) — the 8 scenes of the
  Purpurina Nova Era that were still flat drawings are now paintings, like the other 5 (PENDENCIAS #99; spec
  `docs/specs/purpurina-cenarios-pintados.md`; test `purpurina-nova/teste/cenarios.test.js`); the flat drawing code is gone;
  Nova Era 0.9.22, shelf 134. Next: a painted-character sample for the owner to judge.
- Before: 23/Dec/2026 (twenty-eighth, cloud coding session, conversation "Desenho Meu / Rabiscolândia") — "✨ Dar vida" in
  Rabiscolândia 0.1.24 (PENDENCIAS #98; spec `docs/specs/dar-vida.md`): one tap brings the drawing to life, without AI;
  `motion.js` (pure: motions, splitting ink into parts) and `life.js` (cuts and draws the parts) are used only by this game;
  tests `rabiscolandia/teste/motion.test.js` and `life.test.js` (committed red before the code); shelf 133. Next: hear the
  owner and the child; possible follow-ups: recording a video, a TV remote command.
- Before: 23/Dec/2026 (twenty-seventh, Claude Code cloud) — Mão na Massa 0.13.0 (PENDENCIAS #97): one 3D stage for the
  whole game (`cozinha/stage3d.js`), follow camera and coins on the map, the 9 places in 3D (`places3d.js` is only the look; the
  rules stay in `lugares.js`), town from 963 to under 60 drawings per frame; tests `lugares3d` and `personagens3d`; spec
  `docs/specs/mao-na-massa-3d.md`; shelf 132. Next: owner tries it on the Fire tablet; recipe steps in 3D.
- Before: 23/Dez/2026 (cloud coding session, Bagunçolândia conversation) — Bagunçolândia 0.8.52 (game PENDENCIAS
  #55 to #58, spec `docs/specs/baguncolandia-tela-de-jogo.md`): phone upright, the 6 outdoor modes fill the screen (stage
  720 × available height; the engine gets it in `cfg.stage` and `resizeStage`, the drawing in `Desenho.stage`); score clear of
  the 🏠 🚪 bar; avatar visible by default; ball pit only in the kick part of the mix; "Ouch!" without lives; watcher
  `baguncolandia/teste/tela-jogo.test.js`; shelf 131. Next: owner's word on the house rooms and 2 players upright (#59).
- Before: 23/Dez/2026 (twenty-sixth, Claude Code cloud, Purpurina conversation) — 3D icons on the 6 tabs and 41
  parts of the Purpurina Nova Era studio (PENDENCIAS #96; spec `docs/specs/purpurina-icones-3d.md`; test
  `purpurina-nova/teste/icones.test.js`): `purpurina-nova/icones/<id>.webp`, emoji as fallback; Nova Era 0.9.21, shelf 130.
  Owner's decision of the day: Nova Era evolves again and the 80's stays as the old version (replaces the freeze of
  08/Dez, #79). Next: the 14 songs asked to SonarONE go to Nova Era when they arrive.
- Before: 23/Dec/2026 (twenty-fifth, cloud coding session, Brazino account, conversation that built the first
  Dança na Sala) — Dança na Sala 1.3.13 works on a 2021 TV browser (Chromium 79; PENDENCIAS #94, spec
  `docs/specs/danca-tv-antiga.md`): it loads `libs/supabase-es2019.js` (the same library converted to ES2019 with esbuild;
  regenerate it whenever `libs/supabase.js` changes) and its stylesheet no longer uses `inset`, with margin fallbacks for
  flex `gap` inside `@supports not (inset:0)`; watcher `teste/danca-old-tv.test.js` (no browser); shelf 129. Measured in
  the session with a desktop Chromium 79 as the TV and a current Chromium as the phone through the real room server; not
  tested on the real TV. Open: the other games with rooms have the same defect on old TVs (PENDENCIAS #95, owner's call).
  Next: owner tests on the LG TV; then #95.
- Before: 23/Dec/2026 (twenty-fourth, cloud coding session, Vruuum! conversation) — Vruuum! 1.42.0 (PENDENCIAS #93,
  phase 1; spec `docs/specs/vruuum-veiculos-dois-lados.md`): vehicles right on both sides (motorbike wheels, hollow far wheels,
  van side), rounded shadows, ball that squashes, clown looking back; new `vruuum/teste/lados.test.js`; shelf 128. Next:
  phase 2 (phone as steering wheel for the TV, #59), phase 3 (Vruuum! 2.0 in 3D, #62 and #68; the owner said go on 23/Dec/2026).
- Before: 12/Dec/2026 (twenty-third, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — light GitHub test
  robot (PENDENCIAS #92; owner: the account's free Actions minutes ran out): pull requests run only the quick tests
  (`node ferramentas/testar.js --rapido`, no browser, ~3 min); document-only pull requests run nothing; nothing on push to
  `main`; the full battery runs in the session before every pull request, and on GitHub only by hand. Also 09/Dec:
  PENDENCIAS #91 (owner's "yes" to ready-made premium voice lines for the games; the Contador is left out). Next: the
  list of fixed lines per game when SonarONE answers in the Ponte.
- Before: 09/Dez/2026 (twenty-second, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — Dança na Sala
  1.3.12 uses the shared room piece `sala-rede.js` (closes PENDENCIAS #87): its `validar` lets through only its own messages;
  with `?teste` the TV and the phone find each other in two tabs; watcher `teste/danca-ligacao.test.js` (code, name tile,
  phone camera on the TV, leaving); shelf 127. The big files (review section 4) were reassessed: the mini-games part of
  `cozinha/app.js` uses about 40 things from the rest of the file, so splitting it moves risk around without changing the
  game; done when that game is touched for another reason (PENDENCIAS #78). Next: switch games to SonarONE when its API is
  ready; camera piece (owner and CamTV); Vruuum! 3D on motor-pixel (Ponte).
- Before: 09/Dez/2026 (twenty-first, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — tests for the
  shared pieces that had none (PENDENCIAS #90, organization review section 6): `teste/tela-cheia.test.js`,
  `teste/carrossel.test.js`, `teste/diagnostico.test.js`, `teste/tv-lg.test.js`; spec `docs/specs/testes-pecas-comuns.md`; no
  version bump (tests only). `tela-cheia.js` and `telacheia.js` keep their names (a rename changes stored addresses and makes
  every game download again); the difference is written in section 7. Next: Dança na Sala onto `sala-rede.js` with a
  two-tab link test.
- Before: 09/Dez/2026 (twentieth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — the "Jogar pertinho"
  screens in one shared piece, `pertinho-tela.js` (PENDENCIAS #89, organization review section 3, repetition 6): the swap of
  the two QR codes, warnings, try again and screen kept on; Batalha Naval 0.4.6 and Quem é? 0.6.9 give their own words
  (unchanged) and keep what happens once linked or when the link drops; watcher `teste/pertinho-tela.test.js`; spec
  `docs/specs/pertinho-tela.md`; shelf 126. Next: tests for the shared pieces without tests, then the small clean-ups.
- Before: 09/Dez/2026 (nineteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — one copy of the
  Fredoka font in `fontes/` at the root (PENDENCIAS #88): the 8 copies and the borrowed `../rabiscolandia/fontes/` path are
  gone; 20 games got a new version; watcher `teste/fonte-comum.test.js`; spec `docs/specs/fonte-comum.md`; shelf 125.
  Item 12 (H-rraaa art out of `clipe.js`) reassessed: it lives in the clip screen piece the owner asked not to touch; done
  when that piece is changed for another reason. Next: the organization review list is done; Dança na Sala moves to
  `sala-rede.js` when it is touched again; switch games to SonarONE when its API is ready.
- Before: 09/Dez/2026 (eighteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — item 6 of the
  organization review (PENDENCIAS #87): shared piece `sala-rede.js` at the root (server address and public key, room code,
  channel through the server, `?teste` BroadcastChannel and the "Jogar pertinho" direct channel); Bagunçolândia 0.8.50,
  Peluqueria 0.6.19, Purpurina 80's 1.1.3, Rabiscolândia 0.1.22, Vruuum! 1.41.3, Batalha Naval 0.4.4 and Quem é? 0.6.7 use
  it; Dança na Sala keeps its own copy until it is touched again; watcher `teste/sala-rede.test.js`; spec
  `docs/specs/sala-rede.md`; shelf 124. Next: item 12 (H-rraaa art out of `clipe.js`), Fredoka font copies.
- Before: 09/Dez/2026 (seventeenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — SonarONE's
  answer on the music catalog: fixed `id` per song plus measured `durationS` and `loudnessLufs` (tool
  `ferramentas/medir-musicas.js`, ffmpeg); watcher checks them; step 2 (single folder) postponed until each game moves to
  the SonarONE player (moving files changes URLs that keep each person's offline favorite and muted songs). No version bump
  (data only). Next: item 6 (`sala-rede.js`), item 12 (H-rraaa art out of `clipe.js`), Fredoka font copies.
- Before: 09/Dez/2026 (sixteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — item 7 of the
  organization review (PENDENCIAS #86): Dança na Sala moved into `danca-na-sala/` (`index.html` with CSP, `app.js`,
  `estilo.css`, `manifest.webmanifest` keeping the old app id); the old `danca-na-sala.html` redirects keeping query and
  hash (TV LG app, installed icons, shared room links); catalog, switch, TV shortcut and tests updated; this closes #80;
  watcher `teste/danca-pasta.test.js`; spec `docs/specs/danca-na-sala-pasta.md`; Dança na Sala 1.3.11; shelf 123.
  Next: item 6 (`sala-rede.js`), item 12 (H-rraaa art out of `clipe.js`), Fredoka font copies.
- Before: 09/Dez/2026 (fifteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — shelf CSP
  (PENDENCIAS #80, shelf part) and the two unhandled promises (#82) in `radio.js` and the root `sw.js`; watcher
  `teste/csp-estante.test.js`; spec `docs/specs/seguranca-estante.md`; shelf 122. Item 4 of the organization review was
  reassessed (small gain, 21 version bumps; done only when a game is touched for another reason; see PENDENCIAS #78).
  Next: item 7 (Dança na Sala in its own folder, script out of the page, then its CSP closes #80), item 6 (`sala-rede.js`).
- Before: 09/Dez/2026 (fourteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — item 3 of the
  organization review (PENDENCIAS #85): shared `libs/` folder at the root (supabase-js and MediaPipe out of
  `baguncolandia/libs/`, qrcode-generator and jsQR out of `batalha-naval/libs/`) and `pertinho.js` + `qr.js` moved to the
  root; 10 games point there (versions bumped; frozen Nova Era only got the new path); watcher `teste/libs-comum.test.js`;
  spec `docs/specs/libs-comum.md`; shelf 121. Next: item 4 (translator in `idioma.js`, `versao.js`), then item 6
  (`sala-rede.js`), 7 (Dança na Sala folder), 12 (H-rraaa art out of `clipe.js`); the Fredoka font copies are still open.
- Before: 09/Dez/2026 (thirteenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — music catalog,
  step 1 (PENDENCIAS #84, item 5 of the organization review): `musicas/catalogo.json` (129 songs, use and games checked
  against the code by `teste/catalogo-musicas.test.js`); the shelf music library and the music rule read from it (two
  wrong titles fixed); spec `docs/specs/catalogo-musicas.md`; shelf 120. Next: step 2 (single music folder, without the 13
  duplicates; Peluqueria and `trilha.js` favorites reading the catalog), after SonarONE's answer on the format if it comes.
- Before: 09/Dez/2026 (twelfth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — owner's "pode trocar"
  on Three.js (PENDENCIAS #83): H-rraaa 0.5.6, Aqua 0.4.2 and Mão na Massa 0.12.7 import Three.js r187 from
  `/motor-pixel/1.0/libs/` (their `libs/` copies removed); `sw-comum.js` keeps the engine files once in the shared
  `motor-pixel-<version>` drawer (option `motor`); CI checks out `motor-pixel` beside the games; locally, put a
  `motor-pixel` worktree at the root (ignored by git); spec `docs/specs/three-motor-pixel.md`; shelf 119. Next: music
  catalog (item 5), then the rest of item 3 (root `libs/`, network piece out of Batalha Naval).
- Before: 08/Dez/2026 (eleventh, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — owner's "Pode" on
  PENDENCIAS #81: room codes went from 4 to 6 letters (no I or O) in the 8 games with rooms (Vruuum! 1.41.1, Bagunçolândia
  0.8.48, Batalha Naval 0.4.2, Peluqueria 0.6.17, Purpurina 80's 1.1.1, Quem é? 0.6.5, Rabiscolândia 0.1.20, Dança na Sala
  1.3.9); frozen Nova Era kept 4; spec `docs/specs/codigo-sala-6-letras.md`; shelf 118. Next: item 3 of the organization review.
- Before: 08/Dez/2026 (tenth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — proposal of the platform
  directive "Revisão de código por IA" (`docs/proposta-diretriz-revisao-codigo.md`, sent to the directives conversation
  through the Ponte) and the review findings as PENDENCIAS #80–#82. Next: item 3 of the organization review (root `libs/`,
  pointing to `/motor-pixel/1.0/libs/` for Three.js as PIXEL asked).
- Before: 08/Dez/2026 (ninth, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — owner's Purpurina
  decision: Purpurina 80's 1.1.0 got the painted scenes of Nova Era 0.9.18 and becomes the one that evolves; Nova Era is
  frozen until the new engines; old `purpurina/` stays as it is (redirect + music); shelf 117. Before it (PR #244): the
  GitHub test robot, green on 21 folders after fixing timing-sensitive tests; Mão na Massa 0.12.6.
- Before: 08/Dez/2026 (eighth, Claude Code cloud, project "PIXEL Image Engine") — owner approved 3D DJ videos:
  `clipes/dj-piscina|discoteca|luau.mp4` (720p H.264, no sound, seamless loop) on the DJ screen and the big clip screen, one
  after another, whole (contain), only with music; drawing offline; spec `docs/specs/clipe-dj-videos.md`, `arquitetura.json`
  (module `clipe-dj`, version 116.0), `CREDITOS.md`; shelf 116. Ponte answered below the KIDS sync entry.
- Before: 08/Dez/2026 (seventh, Claude Code cloud, conversation "(KIDS) Bolinho de Chuva") — organization
  review (`docs/revisao-organizacao-08-Dez-2026.md`) item 1: `arquitetura.json` brought up to date (version 115, STUN,
  photo AI, WhatsApp, missing libraries, Spotify off), common block v1.0.3, first spec sheets in `docs/specs/`,
  PENDENCIAS #78. Then item 2: GitHub test robot (`.github/workflows/testes.yml`, runner `ferramentas/testar.js`).
  Next: item 3 (root `libs/` folder, network piece out of Batalha Naval).
- Before: 08/Dez/2026 (sixth, Claude Code cloud, project "PIXEL Image Engine") — owner rejected the DJ video
  (looked like the drawing, cut the scene): removed from the DJ screen and the big clip screen, file deleted; video now
  always shown whole (`object-fit: contain`) if one returns; shelf 115. Next: static 3D prototype images first.
- Before: 08/Dez/2026 (fifth, Claude Code cloud, project "PIXEL Image Engine") — the same DJ video also on the
  big 📺 Clip screen of the radio (`CLIPES_VIDEO.radio`; whole video on an upright phone); shelf 114.
- Before: 08/Dez/2026 (fourth, Claude Code cloud, project "PIXEL Image Engine") — DJ video on the Bolinho FM
  screen: `clipes/radio-dj.mp4` (H.264, no sound) in `CLIPES_VIDEO.telinha`, plays only with music, code drawing offline;
  shelf 113; PENDENCIAS #72 done; new test in `teste/clipe.test.js`.
- Before: 08/Dez/2026 (third) — Dança na Sala YouTube key moved into the shared vault (`api:youtube`) and its
  Supabase library switched from CDN to the local copy (PENDENCIAS #77, test `teste/danca-chave.test.js`).
- Before: 08/Dez/2026 (second) — `arquitetura.json` created (contract v1, validator OK); the code survey found the
  Dança na Sala YouTube key stored outside the vault (PENDENCIAS #77); platform-wide audit asked in the Ponte.
- Before: 08/Dez/2026 — `AGENTS.md` adopted (common block v1.0.2); `CLAUDE.md` became the one line `@AGENTS.md`;
  owner's rules on audio (SonarONE) and ArchONE recorded; requests written in the Ponte for the SonarONE conversation and the
  ArchONE conversation.
- Before: 26/Nov/2026 — Meu Pequeno Amiguinho 0.3.1, shelf 109 (new versions always arrive; no duplicate icons),
  `threejs` skill; owner paused the Bolinho for other priorities (see `PENDENCIAS.md`, "Retomar aqui").
- Who worked when:

  | From | To | Tool | Summary |
  |---|---|---|---|
  | 2026-11-01 | 2026-12-08 | Claude Code (cloud), conversation "(KIDS) Bolinho de Chuva" (old account) | Migration from FeatureTesting, shelf, games, Meu Pequeno Amiguinho, shared pieces, `AGENTS.md` adoption |

- Next step: when the owner resumes, start with `PENDENCIAS.md` "Retomar aqui";
  switch games to SonarONE when its API is ready (answer expected in the Ponte).
