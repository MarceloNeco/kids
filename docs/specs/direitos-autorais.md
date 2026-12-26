# Ficha: direitos autorais no fim da página inicial

App: kids (Bolinho de Chuva) · Unidade: rodapé de `index.html` e `LICENSE` · Versão: estante 196 · Pendência: #141 · Origem: dono, 26/Dez/2026
("gostaria de um disclaimer no final da página (...) direitos autorais, propriedade intelectual, alguma coisa assim")
Estado: aprovada pelo dono (26/Dez/2026).

## 1. Para que serve
Dizer de quem é o Bolinho e que ninguém recebeu permissão para copiar. O repositório é público, e até aqui nada dizia isso.
O aviso avisa e ajuda a cobrar; ele não impede tecnicamente a cópia e não cria direito novo.

## 2. Regras
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | No fim do rodapé da estante, discreto: titular, ano, "Todos os direitos reservados" e o que não pode ser feito, em PT, EN e ES. Só a linha da versão vem depois | 🟢 | dono |
| RN-2 | O aviso vale só para o que é nosso. O que é de terceiros continua dos seus autores, e o texto diz isso | 🟢 | dono; licenças em `CREDITOS.md` |
| RN-3 | A raiz tem um `LICENSE` com a mesma regra, no modelo de `rootify-one`, mais a exceção de terceiros | 🟢 | diretriz, "Propriedade intelectual e termos" |
| RN-4 | Não fala em LGPD: ela trata de dados pessoais, não de autoria | 🟢 | Lei 13.709/2018 |
| RN-5 | Os jogos não mudam | 🟢 | dono ("não mexa nos joguinhos") |

## 3. Critérios
| # | Critério | Teste (`teste/copyright.test.js`) |
|---|---|---|
| CA-1 | O aviso é o último texto do rodapé antes da versão, com titular, ano e a ressalva de terceiros, só no idioma escolhido | sim |
| CA-2 | De 320 a 1366 px: inteiro, letra de 12 px ou mais, contraste de 4,5 ou mais, sem ficar atrás da barra do rádio | sim |
| CA-3 | O `LICENSE` existe em português e inglês, reserva os direitos e deixa de fora o que é de terceiros | sim |

## 4. Fora desta ficha
Registro da marca e do programa no INPI (pago, decisão do dono). `LICENSE` nos outros repositórios públicos.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 26/Dez/2026 | estante 196 | Primeira versão | Dono |
