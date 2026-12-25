# Ficha: Meu Pequeno Amiguinho, vozes gravadas

App: kids (Bolinho de Chuva) · Unidade: `meu-amiguinho/` e `meu-amiguinho-3d/` · Versões: 0.3.5 e 0.1.2 · Pendência: #126 · Origem: dono,
25/Dez/2026 ("Tem como substituir as vozes dos personagens (...) por melhores? Ta muito ruim"; ouviu 6 amostras e escolheu "1,3,5")
Estado: aprovada pelo dono (25/Dez/2026).

## 1. Para que serve
A fala era a voz de adulto do tablet com o tom forçado para cima. Agora as frases prontas são gravações de vozes de personagem.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | As 6 frases prontas têm gravação em português, inglês e espanhol, de menininha e de menininho, nos 3 jeitos de falar (fininha, de urso, devagarinho): 108 gravações | 🟢 | dono, 25/Dez/2026 |
| RN-2 | Menininha nunca fala com voz de homem, nem na fala de urso | 🟢 | dono, 22/Nov/2026 |
| RN-3 | A gravação não diz o nome da criança: ele aparece só no balão | 🟢 | combinado com o dono, 25/Dez/2026 |
| RN-4 | Frase escrita pela pessoa usa a voz do aparelho, com o tom mais perto do natural | 🟢 | combinado com o dono, 25/Dez/2026 |
| RN-5 | As gravações ficam no aparelho e tocam sem internet; faltou uma, a voz do aparelho fala no lugar | 🟢 | regra "jogo inteiro no aparelho" |
| RN-6 | Uma cópia só no repositório: o jogo em 3D usa a pasta `meu-amiguinho/vozes/`. São 9 arquivos, um por idioma e jeito de falar (`ferramentas/amiguinho-vozes.js`): com 108 separados, ou com 3 grandes, a versão nova não chegava em internet lenta | 🟢 | regra da casa |
| RN-7 | As gravações foram feitas nesta conversa, exceção do dono à regra "áudio é do SonarONE" ("Pode gravar as amostras aqui mesmo") | 🟢 | dono, 25/Dez/2026 |

## 3. Critérios de aceite
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dada a lista `vozes/lista.json`, então ela tem exatamente as 108 combinações, uma depois da outra no arquivo do idioma e do jeito de falar, sem sobra; cada uma é MP3 mono de 44,1 kHz e dura de 0,6 a 3 s | `meu-amiguinho/teste/arquivos.test.js` |
| CA-2 | Dada cada gravação, então o som começa e termina sem silêncio comprido e o volume é parecido entre todos | `meu-amiguinho/teste/voz.test.js` |
| CA-3 | Dada uma frase pronta, quando a pessoa troca o gênero ou o jeito de falar, então toca a gravação certa, e a voz do aparelho fica quieta, nos dois jogos e nos 3 idiomas | `voz.test.js` dos dois jogos |
| CA-4 | Dada uma gravação que não chega, então a voz do aparelho fala a frase, no mesmo gênero | `voz.test.js` (servidor sem as gravações) |
| CA-5 | Dados toques seguidos, então só a última fala continua tocando | `voz.test.js` |
| CA-6 | Dado o jogo guardado no aparelho, então as gravações estão guardadas e tocam sem internet; e a versão nova continua chegando em internet lenta | `arquivos.test.js`, `files.test.js`, `meu-amiguinho-3d/teste/voice.test.js`, `teste/versao-nova.test.js` |
| CA-7 | Dada uma frase escrita, então fala a voz do aparelho: menininha mais aguda que menininho, sem passar de 1,5 de tom | `voz.test.js` |
| CA-8 | A voz é bonita e combina com o bichinho | sem teste: o dono ouve |

## 4. Fora do escopo
Dizer o nome da criança em voz alta (cada nome seria uma gravação nova). Vozes para frases escritas.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 25/Dez/2026 | 0.3.5 e 0.1.2 | Vozes gravadas nas frases prontas; voz do aparelho com tom mais natural nas escritas | Dono |
