# Ficha: pacote de Natal da Peluqueria (8 itens, 2 fundos com neve)

App: kids (Bolinho de Chuva) · Unidade: `peluqueria-natal` · Versão base: Peluqueria 0.7.0 (23/Dez/2026) · Estado: **aprovada pelo
dono em 23/Dez/2026** (à pergunta "Quer que eu gere as imagens do pacote de Natal com os créditos da sua conta e publique na
Peluqueria?" ele respondeu "Pode ser")
Arquivos: só a pasta `peluqueria/`, mais a linha `atualizado` do jogo no `catalogo.js` da raiz e a versão da estante ·
Origem: o dono pediu ideias de melhoria depois de jogar a 0.7.0 e escolheu esta · Pendência: Peluqueria #27

## 1. Para que serve
É véspera de Natal e a família vai jogar. O pacote põe o Natal dentro da rodada: gorro de Papai Noel, chifres de rena, nariz
vermelho de rena e barba de Papai Noel, mais dois fundos com neve caindo. Tudo entra nas listas que já existem; o jeito de
jogar não muda.

## 2. Regras de negócio
- RN-1. São 8 itens novos: 4 em desenho e 4 de verdade. Desenho continua sem se misturar com imagem de verdade (regra da
  ficha `peluqueria-visual-novo.md`).
- RN-2. Gorro e chifres vão na cabeça e caem em todos. O nariz vai no nariz e cai em todos; os 8 bichos de verdade ganham o
  lugar "nariz" (antes só os desenhos tinham).
- RN-3. A barba de Papai Noel é uma peça só, com bigode, e vai no lugar do bigode. Em desenho é item de homem: cai nos homens
  e nos bichos, **nunca em mulher**. De verdade cai nos bichos (não há pessoa de verdade no jogo). A barba pode ficar em cima
  da boca e nunca encosta nos olhos.
- RN-4. São 2 fundos novos, um em desenho (`natal`) e um de verdade (`real-natal`), os dois com neve caindo (peça nova `snow`).
  No modo leve da TV e com "reduzir movimento" a neve não aparece, como as outras peças.
- RN-5. Os itens e os fundos de Natal ficam no jogo o ano todo, sorteados junto com os outros.
- RN-6. Pontos, níveis, músicas, TV e a escolha "Quem aparece?" não mudam.

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | as listas do jogo | são lidas | há 35 itens válidos (21 em desenho, 14 de verdade), com nome em PT, EN e ES; os 8 novos têm o estilo, o grupo e o lugar da seção 5 | `peluqueria/teste/catalogo.test.js` |
| CA-2 | as listas do jogo | são lidas | há 12 fundos válidos (7 em desenho, 5 de verdade); `natal` e `real-natal` têm a peça `snow` | `peluqueria/teste/catalogo.test.js`, `peluqueria/teste/jogo.test.js` |
| CA-3 | os 8 bichos de verdade | são lidos | cada um tem o lugar "nariz", entre os olhos e a boca, em cima do bicho | `peluqueria/teste/catalogo.test.js`, `peluqueria/teste/encaixe.test.js` |
| CA-4 | a barba de Papai Noel em desenho | é sorteada | cai em todo homem e em todo bicho em desenho e em nenhuma mulher | `peluqueria/teste/catalogo.test.js` |
| CA-5 | cada item novo no lugar certo de cada personagem que o recebe | é desenhado | não encosta nos olhos (no máximo 1 % dos pontos que mudam na piscada fica debaixo do item); só a barba pode ficar em cima da boca (a boca é medida como uma zona em volta do lugar dela, 10 % da largura por 2,4 % da altura do personagem; dos outros itens de Natal, no máximo 1 % dessa zona fica debaixo); o lugar cai em cima do personagem | `peluqueria/teste/encaixe.test.js` (confere todos os pares) |
| CA-6 | um fundo com neve, fora do modo leve | passam os quadros | aparecem flocos claros por cima do fundo e eles descem; no modo leve da TV e com "reduzir movimento" não há floco; nenhum degradê e nenhuma sombra borrada por quadro | `peluqueria/teste/pagina.test.js` |
| CA-7 | as pastas de imagens | são medidas | item novo até 110 KB, fundo novo até 100 KB, conjunto que todo aparelho guarda até 6 MB; cada `.webp` novo tem a cópia `.png`; cada imagem nova tem a origem no `CREDITOS.md` | `peluqueria/teste/catalogo.test.js` |
| CA-8 | a versão 0.8.0 | é publicada | versão igual nos três lugares e os 10 arquivos novos na lista do `sw.js` | `peluqueria/teste/arquivos.test.js`, `peluqueria/teste/sw.test.js` |

Os testes que já existiam passam sem mudança, fora os números das listas (27 itens viram 35, 10 fundos viram 12).

## 4. Telas e fluxo
Nenhuma tela nova e nenhum botão novo. Na rodada, os itens e os fundos de Natal aparecem no sorteio.

## 5. Dados
| Item | Estilo | Grupo | Lugar |
|---|---|---|---|
| `gorro-natal` (Gorro de Papai Noel) | desenho | todos | cabeça |
| `chifres-rena` (Chifres de rena) | desenho | todos | cabeça |
| `nariz-rena` (Nariz de rena) | desenho | todos | nariz |
| `barba-noel` (Barba de Papai Noel) | desenho | homem | bigode |
| `real-gorro-natal` | real | todos | cabeça |
| `real-chifres-rena` | real | todos | cabeça |
| `real-nariz-rena` | real | todos | nariz |
| `real-barba-noel` | real | todos | bigode |

Fundos: `natal` (desenho, peças `snow` e `spark`) e `real-natal` (real, peças `bokeh` e `snow`). Nada é guardado no aparelho
além do que já era.

## 6. Desempenho desde o desenho
- Volume: 10 imagens novas (8 itens até 110 KB, 2 fundos até 100 KB). O conjunto que todo aparelho guarda vai de 4,5 MB para
  5,1 MB (medido: 643 KB a mais; teto de 6 MB; o CA-7 confere). As cópias em PNG dos 8 itens (415 KB) ficam fora da lista do
  `sw.js`: só o aparelho que não abre WebP baixa.
- A neve são 32 flocos, cada um um círculo claro desenhado por quadro, atrás do personagem, sem degradê e sem sombra (o
  CA-6 confere). Nada novo é lido da internet durante a rodada.

## 7. Segurança, LGPD e diretrizes
Nenhum dado pessoal, nenhuma chamada nova para fora, nenhuma foto de pessoa. As imagens são feitas com IA no serviço de imagens
contratado pelo dono e entram no `CREDITOS.md`. Som não muda (é do SonarONE).

## 8. Fora desta versão
Aparecer só em dezembro (o dono decidiu em 23/Dez/2026 que os itens ficam o ano todo); um modo "só Natal"; músicas de Natal; escolher "Quem aparece?" pela TV (Peluqueria #20, o dono mandou
deixar para depois em 23/Dez/2026); personagem que reage; mural no fim da rodada.

## 9. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 23/Dez/2026 | 0.8.0 | Ficha criada e aprovada ("Pode ser") | Dono |
| 23/Dez/2026 | 0.8.0 | CA-5 diz como a boca é medida (uma zona, não um ponto só), depois que a revisão independente mostrou o nariz de rena em cima da boca dos gatos; o nariz de rena ficou menor e um pouco mais alto | Revisão independente |
| 23/Dez/2026 | 0.8.0 | Decidido: os itens de Natal ficam no jogo o ano todo ("Pode deixar o ano todo") | Dono |
