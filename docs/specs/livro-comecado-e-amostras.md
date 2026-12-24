# Ficha: livro com os desenhos já começados e pincéis com amostra do traço (Rabiscolândia)

App: kids (Bolinho de Chuva) · Unidade: `rabiscolandia` · Versão base: 0.1.29 · Estado: aprovada pelo dono (24/Dez/2026: "Sim tudo",
itens 5 e 6 da lista de seis melhorias); os detalhes marcados 🟡 são propostas
Arquivos: `rabiscolandia/app.js`, `pintura.js`, `estilo.css` · Pendência: Rabiscolândia #25

## 1. Para que serve
Um desenho pela metade aparecia em branco no livro, como se nada tivesse sido feito, e tocar nele começava outro do zero. E o painel de
pincéis mostrava só figurinhas: para saber como é o giz ou o neon, era preciso escolher e riscar.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | No livro e nos números, o desenho já começado aparece com o que ela pintou, e um toque continua dali | 🟢 | dono |
| RN-2 | Vale o mais recente daquele desenho, naquele modo: colorir e números não se misturam | 🟡 | proposta |
| RN-3 | O cartão começado diz "▶ Continuar" e tem um botão com nome, "Folha nova", que abre o mesmo desenho em branco. O começado não se perde: continua em Meus desenhos | 🟡 | proposta |
| RN-4 | Números já terminado continua como hoje: ✓, todo colorido, e um toque começa outra vez | 🟡 | proposta |
| RN-5 | O cartão não muda de lugar na lista quando a figura chega | 🟡 | proposta |
| RN-6 | No painel, cada pincel mostra um risco feito por ele mesmo, na cor escolhida; os vivos se mexem | 🟢 | dono |
| RN-7 | Cor muito clara aparece sobre fundo escuro, para dar para ver | 🟡 | proposta |
| RN-8 | Com "reduzir movimento" ligado no aparelho, as amostras ficam paradas | 🟢 | regra do jogo |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | pintei uma parte no livro, ou alguns números, e saí | volto ao livro | o cartão tem a figura pintada e "▶ Continuar"; os outros estão em branco | `teste/started.test.js` |
| CA-2 | esse cartão | toco nele | o desenho abre com o que foi pintado, e continua o mesmo em Meus desenhos | `teste/started.test.js` |
| CA-3 | esse cartão | toco em "Folha nova" | abre em branco e o começado continua guardado | `teste/started.test.js` |
| CA-4 | começado no modo colorir | abro a lista de números | aparece em branco lá | `teste/started.test.js` |
| CA-5 | números terminado | abro a lista | ✓ e colorido; tocar abre em branco | `teste/started.test.js` |
| CA-6 | saio do desenho e toco no cartão na mesma hora | o jogo ainda está guardando | abre com o último risco | `teste/started.test.js` |
| CA-7 | 360, 412, 768, 860 pontos, PT, EN e ES | olho o cartão começado | textos inteiros e botões com 40 pontos ou mais | `teste/started.test.js` |
| CA-8 | painel de pincéis aberto | olho | nove amostras, cada uma diferente das outras, na cor escolhida, com nome inteiro | `teste/brush-samples.test.js` |
| CA-9 | painel aberto | espero | as quatro vivas mudam e as cinco comuns não; fechei o painel, nada mais é desenhado | `teste/brush-samples.test.js` |
| CA-10 | reduzir movimento | abro o painel | nada se mexe | `teste/brush-samples.test.js` |
| CA-11 | cor branca | abro o painel | dá para ver as amostras | `teste/brush-samples.test.js` |
| CA-12 | celular e tablet em pé e deitado | abro o painel | os nove pincéis cabem sem rolar | `teste/brush-samples.test.js` |

## 4. Telas e fluxo
Livro: mesmo lugar e mesma ordem de hoje. O cartão começado ganha a figura, "▶ Continuar" e, embaixo, "Folha nova". Painel de pincéis: a
figurinha vai para junto do nome e o lugar dela fica com o risco.

## 5. Dados
Nada novo é guardado: a figura é a que já existe em Meus desenhos (40 desenhos no máximo).

## 6. Desempenho desde o desenho
A lista aparece na hora, como hoje, e as figuras entram depois de uma leitura só do que está guardado no aparelho (até 40 figuras de 300
pontos). As amostras só são desenhadas com o painel aberto: quatro quadros pequenos, no máximo 30 vezes por segundo.

## 7. Segurança e LGPD
Tudo no aparelho; nada é enviado. Não aplicável hoje: termos, e-mails, AssistONE (o jogo não usa) e banco (não existe).

## 8. Fora desta versão
Amostras no controle da TV; mostrar no cartão quanto falta; apagar pelo livro (continua em Meus desenhos).

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | 0.1.30 | Ficha criada e primeira versão | Dono (24/Dez/2026) |
