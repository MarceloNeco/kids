# Ficha: Dança na Sala, modo leve que alivia o que pesa de verdade

App: kids (Bolinho de Chuva) · Unidade: `danca-modo-leve` · Versão base: Dança na Sala 1.3.13 (23/Dez/2026) · Estado: aprovada pelo dono (24/Dez/2026, "pode fazer o passo 2": tirar a pausa do pódio e medir os efeitos no navegador antigo)
Arquivos: `danca-na-sala/app.js`, `danca-na-sala/estilo.css`, `teste/danca-modo-leve.test.js` (novo) · Pendência: #106

## 1. Para que serve
Quando a TV não dá conta dos efeitos, o jogo entra sozinho num "modo leve". Até a 1.3.13 esse modo só diminuía os fogos.
A medição desta ficha mostrou que o peso está em outro lugar: nos filtros de cor e nas camadas de brilho por cima da câmera.

## 2. O que foi medido (24/Dez/2026)
Chromium 79 de computador como TV, sem placa de vídeo, um celular pareado pelo servidor de verdade, 8 s por linha:

| Efeitos | Como publicado (1.3.13) | Sem os filtros e brilhos da câmera |
|---|---|---|
| Sem | 60 quadros/s, nenhum quadro lento | 60, nenhum |
| Suave | 53,6 quadros/s, 5 quadros lentos | 60, nenhum |
| Forte | 50,5 quadros/s, 8 quadros lentos | 60, nenhum |

Os fogos e clarões (canvas) não custaram nada mensurável; os filtros da câmera custaram tudo. Num computador a queda é
pequena; a TV tem um processador muito mais fraco.

## 3. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | No modo leve a TV desliga os filtros de cor da câmera e as camadas de brilho por cima dela; fogos, placar e nomes continuam | 🟢 | medição acima |
| RN-2 | O modo leve entra sozinho, como hoje: quadros acima de 45 ms durante 2 s | 🟢 | comportamento atual |
| RN-3 | Sai sozinho depois de 8 s de folga, como hoje; mas, se precisar entrar pela segunda vez, fica até a página ser aberta de novo (senão a cor da câmera ficaria ligando e desligando) | 🟡 | proposta desta ficha |
| RN-4 | Em aparelho que dá conta, nada muda | 🟢 | dono, 09/Dez/2026 ("não estrague os joguinhos") |

## 4. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | a TV aberta com quadros rápidos | passam 5 s | a TV não está no modo leve e a câmera tem o filtro de cor | `teste/danca-modo-leve.test.js` |
| CA-2 | a TV aberta | os quadros ficam acima de 45 ms por mais de 2 s | a TV entra no modo leve: a câmera fica sem filtro e as camadas de brilho somem | `teste/danca-modo-leve.test.js` |
| CA-3 | a TV no modo leve pela primeira vez | os quadros voltam a ser rápidos por 8 s | sai do modo leve | `teste/danca-modo-leve.test.js` |
| CA-4 | a TV que já saiu do modo leve uma vez | os quadros ficam lentos de novo e depois rápidos | entra e não sai mais | `teste/danca-modo-leve.test.js` |

## 5. Telas, dados, segurança
Nenhuma tela nova, nenhum dado, nada muda em segurança.

## 6. Diretrizes da plataforma que valem aqui
Definição de pronto: (1) testes; (8) registro; (11) versão; (12) documentos. `arquitetura.json`: sem mudança. Os outros
pontos: não aplicável hoje.

## 7. Lacunas e perguntas
- Medido num Chromium 79 de computador, não na TV. Na TV o ganho pode ser maior ou o gargalo pode ser outro (o vídeo do YouTube).
- No modo leve a câmera fica com a cor natural, menos viva.

## 8. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 24/Dez/2026 | Dança na Sala 1.3.14 | Ficha criada; modo leve desliga filtros e brilhos da câmera | dono, 24/Dez/2026 |
