# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

# SolverONE — regras do projeto para o Claude Code

Antes de qualquer alteração neste repositório, leia e siga **inteira** a diretriz geral da plataforma em
`.claude/skills/diretrizes-gerais-apps/SKILL.md` (ela também é carregada como skill `diretrizes-gerais-apps`).

Resumo do que nunca pode ser esquecido (o detalhe está na diretriz):

- **Regra zero**: antes de implementar no app um requisito da diretriz que ainda não existe aqui, liste o que
  falta e confirme com o dono. Não crie repositórios sem permissão explícita.
  **Publicar é sempre autorizado** (dono, 02/Nov/2026): ao terminar e testar, faça o pull request e o merge sem
  perguntar e conte o que mudou.
- **Segurança**: nenhuma senha, chave de API, token ou segredo entra no código, no repositório, no chat ou em
  arquivo. Chaves de IA ficam só no cofre do navegador da pessoa. Se uma chave aparecer no chat, peça para revogar.
- **Idioma** (dono, 14/Nov/2026): textos para o usuário em **PT (Brasil), EN (EUA) e ES (Espanha)**, tradução
  humanizada; **um seletor só em todo lugar**, bandeira + sigla (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES), componente do módulo comum,
  nunca toggle ou dropdown próprio; ES só aparece num app quando ele está 100 % traduzido (até lá, PT|EN). Detalhe na
  diretriz, "Idioma e datas". Instruções para o dono em português, passo a passo, como para iniciante (ele não é
  desenvolvedor).
- **Entrega**: um `.zip` por app, nome `<NOME APP> <VERSAO> <dd-Mmm-aaaa> <HHhMMm>.zip`, arquivos soltos na
  raiz; atualizar `versoes.json`, a versão no código, o `sw.js` e `ARQUITETURA.md`/`PENDENCIAS.md`.
- **Trabalho demorado** (foto, OCR, IA, importação, áudio) roda no módulo `Fundo`: nunca morre ao sair da tela,
  Wake Lock, aviso antes de fechar, pílula de andamento, resultado entregue onde a pessoa estiver.
- **Feedback dos usuários**: pergunta do dia, 💬 em toda tela e no AssistONE, tudo estruturado no RootifyONE.

# Repositório kids — Bolinho de Chuva (brincadeiras para criança e família)

- Publicado em **solverone.com.br/kids/** (GitHub Pages deste repositório; o domínio vem do Portal). A marca na tela é
  **Bolinho de Chuva** (em inglês **Rainy Day Donuts**, em espanhol **Buñuelos de Lluvia** — dono, 14/Nov/2026; exceção à
  regra de não traduzir nome de app; no código, `BolinhoIdioma.marca()`); `kids` é só o nome curto do endereço.
- Veio do FeatureTesting e do Portal em 02/Nov/2026, **com o histórico**. Os endereços antigos
  (`/FeatureTesting/<jogo>/`, `/FeatureTesting/danca-na-sala.html`, `/bolinho-de-chuva/`) só redirecionam para cá:
  **não mexa nos jogos lá — é aqui.**
- O dono não é desenvolvedor: responda em português simples; passo a passo de iniciante quando ele precisar agir.
- **Publicar é sempre autorizado** (dono, 02/Nov/2026): ao terminar e testar, pull request + merge sem perguntar.

## O que tem aqui (mapa completo em ARQUITETURA.md)

- Raiz = **estante** (página inicial com todos os jogos): `index.html`, `catalogo.js` (**lista única dos jogos**: jogo
  novo = uma entrada lá), `jogos.js`, `kids.js` (controle da TV), `instalar.js`, `radio.js`, `tela-cheia.js`,
  `estante.css`, `sw.js`, `manifest.webmanifest`, `musicas/`, `CREDITOS.md`.
- Uma pasta por jogo: `baguncolandia/`, `peluqueria/`, `vruuum/`, `purpurina/`, `rabiscolandia/`, `campo-minado/`,
  `batalha-naval/`, `enigmas/`, `labirinto/`, `cozinha/`, `aqua/`, `glub-glub/`, `purpurina-80s/` (**Purpurina 80's**: desde 24/Nov/2026 é a cópia congelada da Nova Era de 22/Nov; `purpurina/` virou biblioteca — desenho, músicas e personagem que outros jogos usam — e o endereço dela leva para `purpurina-80s/`, o jogo antigo só com `?antiga`), `purpurina-nova/` (**Purpurina Nova Era**, a que evolui: fundos do Higgsfield, recursos do Poki), `jogoteca/` (a **Jogoteca**, biblioteca de clássicos: jogo novo dentro dela segue `jogoteca/LEIA-ME.md`), `fruta-podre/` (**FRUTA PODRE**, estilingue com física: Matter.js em `fruta-podre/libs/`; especificação do dono em `fruta-podre/ESPECIFICACAO.md`), `tijolaco/` (**TIJOLAÇO**, o jogo da obra: hoje o modo TijoLinto; proposta e referências em `docs/tijolaco/`), `meu-amiguinho/` (**Meu Pequeno Amiguinho**, oficina de pelúcia em 7 etapas, 2º na estante: turma em `dados.js`, desenho em SVG com pontos de ancoragem por bichinho em `arte.js`, pelúcia viva em `vivo.js`; voz gravada só no aparelho; exporta cada amiguinho para `personagens.js`), e `danca-na-sala.html` na raiz. Atalhos de TV LG: `tv-lg*/`.
- Peças compartilhadas na raiz, usadas pelos jogos com `../`: `recursos.js` (interruptores do RootifyONE), `idioma.js`
  (PT/EN/ES escolhido na estante),
  `navegacao.js` (🏠 Início e 🚪 Saída), `atualizar.js` (aviso de versão nova), `telacheia.js`, `cofre.js`, `janela.js`, `trilha.js` (música dos jogos novos), `clipe.js` (📺 Clipe: telão com bichinhos dançando a música que toca, na rádio e no H-rraaa);
  `personagens.js` — personagens que viajam entre os jogos (`BolinhoPersonagens`: um jogo exporta, outro importa; contrato no começo do arquivo; dono, 22/Nov/2026);
  `carrossel.js` (roda em perspectiva que gira sozinha, em pé, nos jogos com vários joguinhos dentro: Jogoteca e TIJOLAÇO; dono, 20/Nov/2026);
  bibliotecas em `baguncolandia/libs/`. Cartões da estante (dono, 15/Nov/2026): compactos, montados pelo `catalogo.js` — ícone,
  nome inteiro, "? ⌄" que abre a explicação, ícones do campo `rec` (TV, corpo, inclinar, dois; sem internet/precisa de internet
  vêm de `instalar`/`soOnline`; tocar explica), ⬇ Instalar e **Jogar sempre na ponta direita**. Vigia: `teste/estante-cartoes.test.js`.
  Jogo novo: diga no `rec` o que ele usa (é também o que os **filtros da estante** usam: Todos · Sem internet · Em dois · Com o corpo · Na TV · Inclinar, dono 20/Nov/2026; a fileira fica presa no alto ao rolar; vigia `teste/estante-filtros.test.js`). (`cartoes-fundos.css` não é mais usado pela estante.)
- Interruptores: todos os jogos obedecem o app **`kids`** ("Bolinho de Chuva") do RootifyONE, um interruptor por jogo.
- **Backlog do Bolinho** (o dono chama de "backlog do Bolinho", "do hub" ou "da estante"): `PENDENCIAS.md`, seção
  "Backlog da estante e do acesso" (15/Nov/2026: cartões rodada 2, textos dos ícones, degustação/login/planos pelo RootifyONE,
  licença que se renova ao ficar online) e as linhas ainda abertas acima dela. Referências visuais do dono em `docs/referencias/`.
  Ideia nova do dono para a estante ou para o acesso: anote lá, com data, antes de responder.

## Regras de cada jogo

- **Idioma (dono, 14/Nov/2026; diretriz "três idiomas"): português (Brasil), inglês (EUA) e espanhol (Espanha), em tudo,
  com tradução humanizada.** A escolha é feita **só na estante**, num **botão só** com o idioma atual (bandeira SVG + sigla);
  tocando, ele pergunta se continua nesse idioma ou troca (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) (dono, 14/Nov/2026), e vale para todos os jogos — **nenhum jogo tem botão de idioma próprio**. Peça comum: `idioma.js` (logo depois do
  `recursos.js`, na estante e em todo jogo): guarda a escolha em `localStorage` "bolinho:idioma"; o jogo lê
  `BolinhoIdioma.atual()` ('pt' | 'en' | 'es'), usa `BolinhoIdioma.t(pt, en, es)` e, na fala, `BolinhoIdioma.voz()`
  (pt-BR / en-US / es-ES), sempre com uma voz do mesmo idioma. Todo texto novo nasce nos três (`data-t="pt|en|es"`,
  `t(pt, en, es)`). Espanhol da Espanha: móvil, ordenador, coger, gafas, zumo; datas `14/nov/2026`. Vigia:
  `teste/idioma.test.js`. Não existe mais o interruptor `ingles` do RootifyONE.
- **Navegação padrão (dono, 07/Nov/2026): todo jogo tem 🏠 Início e 🚪 Saída no canto de cima, pela peça comum
  `navegacao.js`.** `<script src="../navegacao.js" data-fora-do-arquivo>` logo depois do `../idioma.js`, `'../navegacao.js'`
  no `ARQUIVOS` do `sw.js` e `BolinhoNav.iniciar({ jogo, noInicio, irParaInicio, emAndamento })` no `app.js` (detalhe no
  começo do arquivo). 🏠 só aparece fora da tela de começo e volta para ela; 🚪 sai (pergunta antes com partida rolando;
  vai para a estante `/kids/`). O Voltar do celular numa tela de dentro volta (o jogo que não cuida do histórico passa
  `cuidarDoVoltar: true`); na tela de começo o 1º Voltar avisa "toque de novo para sair" e só o 2º sai, e a guarda do
  histórico (posta no primeiro toque) faz o jogo voltar ao começo em vez de fechar quando o Chrome pula uma entrada (dono,
  14/Nov/2026). Aberto sem a estante antes na aba (link de fora, hub de projetos; a estante marca a aba em `sessionStorage` "bolinho:estante", no `jogos.js`), o Voltar na tela de começo leva para a estante em vez de sair (dono, 14/Nov/2026). Jogo com aviso próprio passa `guarda: false`. Nada de 🏠, ✕ ou "← menu" próprio no canto: o jogo abre espaço para a barra com as classes
  `bn-nav`/`bn-dentro` e as medidas `--nav-alto`/`--nav-largo` no `<html>`. Na TV (`?tv=`) a barra some. Vigia:
  `teste/navegacao.test.js`.
- **Personagem montado por partes = teste de alinhamento obrigatório (dono, 22/Nov/2026):** "não pode deixar nada
  desalinhado... teste básico, não tem que ficar pedindo". Todo jogo que monta personagem por partes (cabeça, corpo, patas,
  roupa, acessório — Meu Pequeno Amiguinho, Purpurinas, pilotos do Vruuum!, jogo novo) tem um teste que desenha **toda
  combinação** e olha os pixels: uma peça só (nada solto ou flutuando), apoiado no chão, nada cortado, cabeça e corpo no eixo.
  Modelo: `meu-amiguinho/teste/alinhamento.test.js`. Mexeu no desenho? Esse teste tem que passar antes de publicar; nunca
  afrouxar o teste nem diminuir o personagem para passar. Texto ou balão nunca tampa o rosto: some sozinho e fecha num toque.
- **Escolhas em etapas e Jogar sempre à vista (dono, 20/Nov/2026; vale para todo jogo, atual e novo):** nada de uma
  coluna comprida de opções (jogadores, nível, personagem, carrinho, cenário, música…) com o Jogar lá no fim. No celular
  em pé, a tela de começo **não rola**: escolhas demais viram **etapas curtas** (ex.: 1 Quem joga e nível · 2 Cenário ·
  3 Personagem), com "1 de 3", Voltar/Próximo, cada etapa cabendo na tela (fileira ou roda horizontal dentro da etapa
  pode; o Voltar do celular volta uma etapa). O **Jogar fica visível em todas as etapas**, com escolha padrão (ou a da
  última vez): dá para jogar sem passar pelas etapas. Tablet, computador e deitado podem juntar tudo numa tela, se
  couber. Vigia: `teste/jogar-a-vista.test.js` (jogo novo = uma linha lá, com o botão de jogar dele).
- A cada versão de um jogo: subir `APP_VERSION` no `app.js`, `VERSAO` no `sw.js` e a entrada nova em `versoes.json`
  (PT/EN, data e hora) — os testes conferem que os três são iguais. Arquivo novo do jogo entra no `ARQUIVOS` do `sw.js`.
  **Mudou algo que a pessoa vê ou joga?** Troque também o `atualizado: { data, pt, en, es }` do jogo no `catalogo.js` (a data
  do dia e uma frase curta do que mudou): por 7 dias ele aparece em "✨ Novidades da semana", em "jogos que ganharam
  novidades" (dono, 20/Nov/2026). Ajuste só técnico (carregamento, cache) não entra. Vigia: `teste/novidades.test.js`.
- Testes: `node --test <jogo>/teste/*.test.js` (rodar da raiz deste repositório).
- Jogo novo: pasta própria + entrada em `catalogo.js` (com `novo: 'AAAA-MM-DD'`, a data do dia: por 7 dias o cartão
  ganha "✨ Novo" e o jogo aparece na janela "✨ Novidades da semana" toda vez que a estante abre (não ao voltar de um jogo), até "Não mostrar mais esta
  mensagem", `novidades.js`) + entrada em `recursos-do-app.json` (interruptor) + `data-app="kids"`
  no `../recursos.js` + `../idioma.js` logo depois + `../navegacao.js` (🏠 e 🚪) + `sw.js` pelo `../sw-comum.js` + `../carregando.js` + 3 níveis (fácil, médio, difícil) + pelo menos 10 músicas (`trilha.js`). Vigia: `node --test teste/*.test.js`.
- **Versão nova grande de um jogo = jogo novo ao lado, o antigo continua (dono, 19/Nov/2026):** quando um jogo for refeito
  (ex.: com o motor-pixel), a versão de hoje **não é apagada nem substituída**: a nova ganha pasta, nome e cartão próprios
  e fica **logo ao lado** da antiga no `catalogo.js`. Combinado: **Vruuum!** (o de hoje) + **Vruuum! 2.0 / Pro** (com o
  motor); **Purpurina** em duas, "Purpurina 80s" e "Purpurina New Age" (pendência 68).
- A cada mudança na estante (raiz), subir a `VERSAO` do `sw.js` da raiz.
- **Jogo íntegro no aparelho (dono, 15/Nov/2026):** o `sw.js` de todo jogo usa a peça comum `../sw-comum.js` (`importScripts` +
  `BolinhoSW({ prefixo, versao: VERSAO, arquivos: ARQUIVOS })`): versão nova só entra quando chega inteira, senão fica a
  anterior; tudo abre da gaveta do próprio jogo. Todo arquivo do `ARQUIVOS` tem que existir (senão a versão nova nunca
  instala). E todo jogo tem `<script src="../carregando.js" data-fora-do-arquivo></script>` logo depois do manifest (tela
  "Carregando…" até o jogo estar pronto). **Mudou uma peça comum da raiz** (`idioma.js`, `navegacao.js`, `trilha.js`…)?
  Rode `node ferramentas/pecas-comuns.js`. Vigia: `teste/sw-jogos.test.js`.
- **Recursos compartilhados, uma cópia só no aparelho (dono, 16/Nov/2026; vale sempre, venha ou não nos pacotes de pesquisa):**
  tudo o que mais de um jogo (ou app da SolverONE no mesmo endereço, como o RiseONE) usa para rodar — o **motor gráfico**,
  bibliotecas (Three.js, PixiJS, Rive, MediaPipe), peças comuns, personagens do perfil local, cenários, sons e músicas
  repetidos — é baixado **uma vez**, guardado numa **gaveta compartilhada** (Cache Storage com nome próprio, como a
  `bolinho-musicas`) e usado por todos, **com e sem internet**. Nunca uma cópia por jogo (hoje o H-rraaa e o Mão na Massa
  carregam cada um o seu Three.js: juntar quando o motor existir). A gaveta compartilhada segue a regra do jogo íntegro:
  versão nova só entra inteira; o jogo diz o que precisa e só o que ele usa é baixado. Medir o peso antes e depois de
  cada mudança e contar ao dono.
- **3D com Three.js = skill `threejs`** (`.claude/skills/threejs/`, dono 24/Nov/2026): instruções oficiais do Three.js para
  IAs adaptadas às regras daqui (Three.js só o do motor-pixel, sem CDN; WebGL por padrão, o tablet Fire não tem WebGPU).
- **Regra da música (pedido do dono, 06/Nov/2026), vale para todo jogo e para a rádio da estante:**
  - **Com internet**: tocam **todas** as músicas gravadas do jogo (instrumentos de verdade), em **ordem sorteada**. A
    favorita do jogo (a música "simples" de sem internet) **nunca é a primeira**: vai para o **fim** da volta.
    Use `Trilha.embaralhar(lista, jogo)` do `trilha.js` (o `Trilha.iniciar` já faz isso).
  - **Sem internet**: toca **só uma** música simples, a favorita guardada no aparelho (`Trilha.offline`, cache
    `bolinho-musicas`), mesmo que outras estejam no cache do jogo. Só se nem ela estiver guardada, toca a música feita
    no código ("estilo Atari") — ou silêncio, se o jogo não tiver.
  - Música feita no código (som de "Atari", 8 bits) **nunca toca com internet**, nem intercalada.
  - **Aberto pelo Bolinho, já começa com a música** (dono, 20/Nov/2026): o toque em "Jogar" na estante vale para a página
    do jogo. O `Trilha.iniciar` já tenta tocar ao abrir; tocador próprio pergunta `Trilha.podeTocarJa()` ao abrir e liga a
    música. Aberto direto, pelo ícone ou no iPhone, começa no primeiro toque. Vigia: `teste/musica-ao-abrir.test.js`.
  - Prefira sempre gravações com instrumentos de verdade. Música gravada com som de videogame / 8 bits (chiptune) não
    entra na lista (deixe o arquivo na pasta, só tire da lista). Cada jogo continua com pelo menos 10 músicas.
  - **Biblioteca de músicas (dono, 14/Nov/2026):** o botão "Bolinho FM" (radinho tocando) da estante lista todas as músicas gravadas dos jogos e da
    rádio (`biblioteca.js` + `biblioteca-musicas.js`, gerado). Mudou a música de um jogo (ou jogo novo)? Ponha a lista dele
    em `teste/listas-musica.js`, o crédito no `CREDITOS.md`/`LICENCAS.md` e rode `node ferramentas/biblioteca-musicas.js`.
    Em cada música, "✓ No jogo" / "🚫 Fora" tira a música do repertório daquele jogo no aparelho (`Trilha.desligar`;
    `Trilha.embaralhar` já pula as desligadas; tocador próprio pergunta `Trilha.desligada(jogo, url)`; todas fora = toca
    todas). Vigia: `teste/biblioteca-musicas.test.js`.
  - A favorita de cada jogo (`FAVORITAS` no `trilha.js`) é de instrumentos de verdade, animada, até 2,5 MB e o jogo a
    toca. Vigia: `teste/regra-musica.test.js`.

## Aviso do dono (13/Nov/2026): Definition of done com 12 pontos — até sair a diretriz nova

- A DoD da plataforma passa a ter 12 pontos: manual e orientações, AssistONE, Novidades da versão, termos, comunicações e
  e-mails, RootifyONE, ArchONE, EaglePlanONE (roadmap), retrocompatibilidade, segurança e LGPD, qualidade verificável e
  registro. Vai nascer uma teia de integrações (eventos e comandos com aprovação) entre os apps, o RootifyONE, o ArchONE e
  o EaglePlanONE; quando a diretriz nova sair (conversa de diretrizes da SolverONE), siga-a.
- Aplicabilidade: cada ponto vale quando se aplica ao estágio deste app (hoje: site aberto, sem login e sem banco, só no
  GitHub Pages). **Não** criar login, banco nem integração por causa do aviso; o que não se aplica hoje, dizer "não
  aplicável hoje" e o motivo em uma linha. Ganhando login, banco ou integração, o app já nasce cumprindo os pontos.
- Em cada entrega, dizer no resumo o que o RootifyONE, o ArchONE ou o EaglePlanONE precisariam saber (integração nova ou
  removida, recurso/interruptor novo, item do roadmap concluído). Nada de integração nova sem a regra zero.

## Várias conversas ao mesmo tempo (dono, 14/Nov/2026): cuidado com conflitos

O dono mexe em vários jogos em paralelo, cada um numa conversa. Para uma não estragar o trabalho da outra:
- **Comece do `main` mais novo** (`git fetch origin main` e o ramo de trabalho saindo dele) e **mexa só na pasta do seu
  jogo**. Não altere pasta de outro jogo, nem "aproveite para arrumar" algo fora do pedido.
- **Arquivos comuns da raiz** (`catalogo.js`, `recursos-do-app.json`, `sw.js`, `index.html`, `trilha.js`, `navegacao.js`,
  `idioma.js`, `CLAUDE.md`, `ARQUITETURA.md`, `PENDENCIAS.md`, `teste/`): mudanças pequenas e só no que é seu (a sua
  entrada no catálogo, o seu interruptor, a sua linha nas pendências). Nunca reescreva o arquivo inteiro.
- **Antes de cada pull request**: busque o `main` de novo e **junte com merge** no seu ramo (nunca rebase nem force push).
  Se der conflito, **mantenha os dois lados**. Em versões (`APP_VERSION`, `VERSAO`, `versoes.json`, `data-versao`), fique
  com a do `main` e suba **uma acima** dela; no `versoes.json` a entrada nova vai por cima das que vieram do `main`.
- **Depois de juntar**, rode de novo os testes do seu jogo e os vigias da raiz (`node --test teste/*.test.js`), um de cada
  vez. Só publique com tudo passando.
- **Pull requests pequenos e frequentes**, publicados assim que testados, para os outros pegarem logo o `main` novo.
- Se um conflito mexer na lógica de outro jogo e não der para juntar sem perder algo, **pare e conte ao dono** em vez de
  escolher um lado.

## AssistONE: quem cuida (decisão do dono, 26/Nov/2026)

- O **AssistONE** (personagem, balão, tour, busca, passo a passo e "Perguntar ao assistente") é desenvolvido, melhorado e
  controlado pela **conta nova do Claude, conversa ASSISTONE**. Registrado na `01-PONTE-GERAL`
  (Drive "0-Orchestration": índice, "Quem escreve onde" e "Pedidos e conflitos").
- O **master** mora no repositório privado **`MarceloNeco/assist-one`**: `balao/assistone.js` (o balão), `balao/visual/` (o
  visual novo: personagem, menu, conversa, cores, fontes), `servidor/` (cópia sem segredos do leitor da fila e do Hermes da
  VPS) e os testes. O **visual novo**, aprovado no Claude Design em 26/Nov/2026, é o padrão para todos os apps; a
  especificação está em `assist-one/docs/desenho-pacote/ESPECIFICACAO.md`.
- São da conversa ASSISTONE, além do master: as cópias nos apps (`assistone.js` e a pasta `assistone/`, sempre idênticas ao
  master; **nunca editar a cópia**); no MoneyTRIO, o objeto `AssistOne` do `index.html` e `modulos/assist-hermes.js`; no
  `solverone-app`, a fila e as funções `assist_*` e `admin_assist_*` (SQL 2026-11-26b a 26g) e o medidor de uso de IA
  (`ia_consumo` / `admin_ia_uso`); no RootifyONE, a tela Atendimento → AssistONE (`rootify-assistone-adm.js`); na VPS, o
  leitor da fila e o Hermes (com a conversa HOSTINGER).
- **Qualquer sessão desta conta que precise mexer num desses itens pede antes na Ponte**, em "Pedidos e conflitos", para a
  ASSISTONE, e **não mexe sozinha**.
- Continua igual: os interruptores e as regras por app, plano, conta e família ficam no **RootifyONE**, e o AssistONE obedece a
  eles; a **diretriz master** continua com a conversa de diretrizes (conta antiga).
- **Toda IA da plataforma mede tokens e custo no porteiro `solverone-ia`** (decisão D-A17, 26/Nov/2026); nenhum app fala
  direto com provedor de IA.
- **Conhecimento do app no `assistone.json` da raiz (contrato 1, `assist-one/docs/specs/pacote-assistone-v1.md`); Base de
  conhecimento no EaglePlanONE** (dono, 01/Dez/2026). O AssistONE não guarda conhecimento de app; nenhum app faz AssistONE
  próprio; Definição de pronto, ponto 2: a entrega só está pronta se o `assistone.json` passa no validador do AssistONE.
  "Dar uma opinião" e "Abrir um chamado" ficam fora do balão até existirem de verdade. Detalhe na diretriz geral do
  `rootify-one`, seção "AssistONE", bloco "O pacote do AssistONE".
