# Barra de ferramentas

A barra de ferramentas encontra-se acima da área de desenho, por baixo dos separadores
**Desktop** e **Móvel**. Está dividida em grupos: **Ferramentas**,
**Estilo**, **Organizar**, **Inserir**, **Blocos** e, à direita, a
**Visualização**. Um botão que não se enquadra na seleção aparece esbatido e bloqueado.
No separador **Móvel**, sem um layout móvel próprio, toda a barra fica bloqueada.

As dicas de ferramenta indicam os atalhos de teclado; os atalhos têm efeito na área de trabalho. No
Mac, prima ⌘ em vez de Ctrl e ⌥ em vez de Alt.

## Ferramentas

| Botão | Atalho | Efeito |
| --- | --- | --- |
| **Seleção** | V | Selecionar e deslocar elementos. Para selecionar vários, utilize Shift+clique ou arraste um retângulo. |
| **Mão** | H | Deslocar a visualização sem selecionar nada. |
| **Retângulo**, **Elipse**, **Losango** | R, O, D | Desenhar uma forma na área de trabalho. |
| **Linha**, **Seta** | L, A | Traçar uma linha ou uma seta. Se uma seta começar ou terminar numa forma, fica ligada a ela. |
| **Ligar** | – | Liga duas formas selecionadas com uma seta acoplada, da primeira selecionada à segunda. A seta fica selecionada a seguir. |
| **Texto** | T | Clicar na área e escrever. |
| **Inserir imagem** | – | Colocar uma imagem da biblioteca no centro da área. A imagem fica selecionada a seguir. |
| **Manter ferramenta** | Q | A ferramenta permanece ativa após o desenho; caso contrário, a barra volta para a **Seleção**. |

A ferramenta ativa fica destacada, mesmo que a tenha selecionado através de um atalho
de teclado.

**Ligar** só está ativo se estiverem selecionadas exatamente duas formas:
retângulos, elipses, losangos, texto livre, imagens ou ícones. Linhas, setas
e elementos bloqueados não contam. Selecione a primeira forma com um clique e
a segunda com Shift+clique. Quando há uma moldura ativa, a seta
aponta da forma inferior para a superior. Uma seta acoplada segue-a quando desloca
uma das formas.

## Estilo

O grupo mostra apenas o que corresponde à seleção. Sem seleção, mostra o que
corresponde à ferramenta de desenho selecionada, definindo assim o próximo elemento.
Se os elementos selecionados tiverem valores diferentes, nenhum botão fica pressionado
(«misto»); um clique aplica-se então a todos os elementos correspondentes.

| Elemento de controlo | aplica-se a | Nota |
| --- | --- | --- |
| **Linha e texto** (cor) | todos os elementos | Cor da linha e do texto. Um ícone assume esta cor. As cores MAN aparecem no topo; qualquer outra cor pode ser escolhida livremente. |
| **Preenchimento** (cor) | Retângulo, elipse, losango | Cor da área de uma forma. |
| **Espessura do traço**: Fina, Média, Grossa | Formas com linha, linhas, setas | Valores intermédios, por exemplo do InDesign, indicam que o botão seguinte está pressionado. Um clique define o valor do botão. |
| **Tipo de traço**: Contínuo, Pontilhado | Linhas, setas | |
| **Cantos**: Quadrados, Arredondados | Retângulos | |
| **Ponta da seta no início**, **Ponta da seta no fim** | Setas | A ponta é sempre um triângulo preenchido. |
| **Conector**: Reto, Perpendicular | Setas | Quando perpendicular, a seta forma ângulos. As extremidades encaixadas deslocam-se, nesse caso, para o centro do lado seguinte da sua forma. |
| **Formato de texto** | textos livres, legendas em formas | A lista apresenta os formatos de texto do gráfico com o respetivo tamanho, por exemplo, «Infografia_Texto (14 px)». O tipo de letra segue, em seguida, o formato. |
| **Negrito** | textos livres, legendas em formas | Desativado se o formato de texto já estiver em negrito. |
| **Alinhamento horizontal**: Alinhado à esquerda, Centrado, Alinhado à direita | textos livres | |
| **Alinhamento vertical**: em cima, centrado, em baixo | textos livres | |

Limitações:

- **Pontas de seta** só existem em setas, não em linhas. Para uma linha
  com ponta, desenhe uma seta.
- **Perpendicular** só está disponível para setas.
- **Alinhamento** só está disponível para textos livres. As legendas nas formas
  ficam sempre centradas na página.
- **Formato do texto**, **negrito** e **alinhamento vertical** estão desativados
  enquanto estiver a editar um texto. Clique ao lado do texto para
  terminar a introdução.
- A barra não disponibiliza opacidade, padrões de preenchimento, desenho à mão, outros tipos de letra e outras
  pontas de seta, porque a página não consegue desenhá-las
  (ver [FAQ](faq.md)).

## Organização

| Elemento de controlo | Atalho | Efeito |
| --- | --- | --- |
| **Camada** (menu) | – | **Para a frente**, **Uma camada para a frente**, **Uma camada para trás**, **Para trás**. A área de desenho e a imagem de fundo permanecem sempre na última camada. |
| **Alinhar** (menu) | Ctrl+Shift+tecla de seta | **Esquerda**, **Centralizado na horizontal**, **Direita**, **Topo**, **Alinhar verticalmente ao centro**, **Alinhar ao fundo**. Vários elementos alinham-se entre si, enquanto um único elemento ou grupo se alinha à área de desenho. Os atalhos aplicam-se à esquerda, à direita, ao topo e ao fundo. |
| **Distribuir horizontalmente**, **Distribuir verticalmente** (no menu Alinhar) | Alt+H, Alt+V | Distâncias iguais entre os elementos, a partir de três elementos. |
| **Largura igual**, **Altura igual** (no menu Alinhar) | – | Todas as formas, imagens e textos selecionados assumem a largura ou altura do maior deles. O canto superior esquerdo permanece fixo. Os textos adaptam-se imediatamente à nova largura e mantêm a sua moldura; **Altura igual** também aumenta a altura de um texto livre. |
| **Rodar 90°** | – | No sentido horário. Um elemento roda em torno do seu centro, um grupo em torno do seu centro, vários elementos em conjunto em torno do centro da seleção. |
| **Duplicar** | Ctrl+D | Cópia deslocada 10 px; em seguida, a cópia fica selecionada. Os textos copiados mantêm a altura da sua moldura. |
| **Apagar** | Del | Apaga a seleção. No separador **Móvel**, oculta os elementos apenas na versão móvel. |

Aplicam-se as seguintes regras:

- Um **grupo** selecionado conta como um único elemento: é alinhado,
  distribuído, rodado e duplicado como um todo.
- **Largura igual** e **Altura igual** requerem, no mínimo, duas
  formas, imagens ou textos individuais. Grupos, linhas e setas permanecem tal como
  estão.
- Os elementos **bloqueados** não contam e não se movem.
- As setas e linhas **ancoradas** seguem as suas formas.
- Uma opção de menu que não tem qualquer efeito está bloqueada, como, por exemplo, **Para a frente**
  para o elemento mais à frente.

## Inserir

| Elemento de comando | Atalho | Efeito |
| --- | --- | --- |
| **Inserir ícone** (menu) | – | Abre o Explorador de Ícones com pesquisa e «Usados recentemente». Um clique seleciona um ícone; um duplo clique ou **Inserir** insere-o. O ícone é inserido com 48 px no centro da área visível, na cor de linha selecionada mais recentemente (caso contrário, MAN-Antracite), e fica selecionado a partir daí. |
| **Substituir ícone** (menu) | – | Aparece em vez de **Inserir ícone** quando está selecionado exatamente um ícone. O ícone anterior está pré-selecionado no Explorador de Ícones; um duplo-clique ou **Substituir** troca-o. A cor, o alinhamento central, a altura, a rotação, o agrupamento e o bloqueio mantêm-se; a largura adapta-se à forma do novo ícone. |
| **Agrupar** | Ctrl+G | Agrupa pelo menos dois elementos selecionados num único grupo. Ativa-se quando um grupo está selecionado. |
| **Desagrupar** | Ctrl+Shift+G | Desagrupa o grupo selecionado. |
| **Bloquear** | Ctrl+Shift+L | Os elementos bloqueados deixam de poder ser selecionados, movidos ou organizados. Aplicável quando todos os elementos selecionados estiverem bloqueados; um clique desbloqueia-os. |
| **Desbloquear tudo** | – | Apenas sem seleção e quando algum elemento estiver bloqueado: desbloqueia todos os elementos e seleciona-os. |

- Um clique num elemento de um grupo seleciona todo o grupo. Um
  duplo clique seleciona o elemento individualmente.
- Pode colorir um ícone através de **Linha e Texto** no grupo **Estilo**.
- Os grupos e o bloqueio aplicam-se apenas no editor e por layout. A página apresenta os
  elementos como se não existissem.

## Blocos

**Blocos** insere modelos de infográficos prontos a usar. Cada entrada no menu
apresenta uma pequena pré-visualização.

| Bloco | Conteúdo |
| --- | --- |
| **Indicador** | Número grande com legenda |
| **Sequência de passos** | Três passos numerados com setas |
| **Linha do tempo** | Linha com quatro marcadores, data e texto |
| **Legenda** | Três pontos coloridos com texto |
| **Caixa de texto** | Nota numa moldura com seta |
| **Mosaico de ícone** | Ícone com título e texto num mosaico |
| **Comparação** | Duas colunas com título e pontos |

- O bloco é colocado no centro da área visível do separador selecionado,
  como um grupo nas cores da MAN, e fica então selecionado.
- Os textos são espaços reservados, como «Indicador» ou «Descrição». Um
  duplo clique seleciona uma parte do bloco; um novo duplo clique num
  texto permite editá-lo. Os espaços reservados são traduzidos juntamente com a página,
  tal como qualquer outro texto.
- Os textos utilizam os formatos de texto `Infografik_Head` e `Infografik_Text`.
  Se algum estiver em falta, o bloco cria-o (28 px a negrito ou 14 px). Os formatos
  existentes permanecem inalterados.
- Em layouts estreitos, como no separador **Móvel**, as partes de
  **Cadeia de passos**, **Linha do tempo** e **Comparação** aparecem uma abaixo da outra.
- Para substituir o ícone do **bloco de ícones**, selecione-o individualmente com um duplo clique
  e clique em **Substituir ícone**. O grupo permanece
  intacto.

## Visualização

| Botão | Atalho | Efeito |
| --- | --- | --- |
| **Reduzir**, **Ampliar** | Ctrl+−, Ctrl++ | Zoom em incrementos de 10 %. |
| Exibição de percentagem | Ctrl+0 | Mostra o nível de zoom; um clique reporá o valor para 100 %. |
| **Ajustar tudo** | Shift+1 | Mostra todos os elementos, com um máximo de 100 %. |
| **Grelha** | Ctrl+' | Mostrar ou ocultar a grelha; os elementos alinham-se a ela. |
| **Alinhar** | Alt+S | Os elementos alinham-se a outros elementos. |

A grelha e o alinhamento são mutuamente exclusivos. A visualização não altera o
gráfico.

## Voltar atrás

A barra não possui botões próprios para voltar atrás. **Anular** e
**Repetir**, na parte superior da janela, anulam cada passo.

Ctrl+Z na área de trabalho anula passos de desenho e a maioria dos passos da
barra, tais como cores, traço, organizar, agrupar, bloquear e
ligar. Os ícones, blocos e imagens inseridos ou substituídos, bem como o **formato do texto**,
**negrito** e **alinhamento vertical**, só podem ser revertidos com a opção **Desfazer**, na parte superior da
janela.
