# Definições

Na caixa de diálogo de configuração do widget existe apenas um botão: **Editar
ilustração**. Este abre a janela em ecrã inteiro **Editar ilustração**, na
qual tudo é definido. A janela abre-se automaticamente ao aceder às
configurações. **Aplicar** guarda tudo em conjunto no
campo `illustration`.

## Estrutura da janela

| Área | Conteúdo |
| --- | --- |
| Cabeçalho | Nome do widget, estado («1 elemento alterado · 1 imagem sem ficheiro»), Anular/Repetir, botão de alternância **Editor · Computador · Tablet · Telemóvel** para a pré-visualização, Ajuda, **Cancelar** e **Aplicar**. |
| Centro | Os separadores **Desktop** e **Móvel**, ao lado **Importar do InDesign (.idml)**; abaixo, a barra de ferramentas (ver [Barra de ferramentas](toolbar.md)) e a área de trabalho. |
| Direita | **Definições** do layout selecionado e de todo o gráfico. |

**Anular** e **Repetir** no cabeçalho revertem todas as etapas de edição,
incluindo as definições alteradas; Ctrl+Z na área de trabalho apenas
reverte as etapas de desenho. Ícones, blocos e imagens inseridos ou substituídos, bem como
**formato de texto**, **negrito** e **alinhamento vertical** da barra de ferramentas
só são revertidos com **Desfazer** na barra superior. As legendas nas formas recebem um identificador fixo a cada
atualização da área de trabalho; as etapas anteriores de Ctrl+Z para
estas legendas deixam de ter efeito a partir daí.

## Definições à direita

| Definição | Secção | Descrição |
| --- | --- | --- |
| Largura (px), Altura (px) | Área de desenho para computador / telemóvel | Tamanho da área do layout selecionado. O gráfico é sempre redimensionado na página para a largura disponível; os números determinam a proporção da página e o tamanho relativo da fonte. As novas áreas têm 1000 × 600 px. |
| Cor de fundo | Área de desenho | Cor por trás de todos os elementos, consoante o layout. **Nenhuma** torna a área transparente. |
| Imagem de fundo | Área de desenho | Uma imagem da biblioteca de multimédia que preenche a área, consoante o layout. Selecionada através de **Selecionar imagem de fundo** (depois **Alterar imagem de fundo**), removida através de **Remover imagem de fundo**. |
| Ocultar no telemóvel | apenas no separador «Telemóvel» | Elementos que só aparecem no ambiente de trabalho, cada um com **Mostrar novamente**. Para tal, se necessário, a mensagem «Importar 2 novos elementos do ambiente de trabalho?» com **Importar**. |
| Imagens sem ficheiro | aparecem quando necessário | Imagens que ainda não têm um ficheiro da biblioteca multimédia, por exemplo, após uma importação, cada uma com **Selecionar ficheiro**. Permanecem em branco na página. |
| Formatos de texto | Formatos de texto | O tamanho da fonte em px para cada formato de parágrafo (campo «‹Formato›: Tamanho da fonte (px)»), para todos os textos deste formato. |
| Se o gráfico ficar demasiado estreito | Apresentação | `Redimensionar` (predefinição): o gráfico é reduzido ainda mais. `Link «Mostrar infografia»`: em vez do gráfico, aparece um mosaico que o abre em ecrã inteiro. |
| Layout móvel a partir de (px) | Apresentação | A partir de que largura do widget se aplica o layout móvel. Predefinição: 600. Sem layout móvel, não tem efeito. |
| Texto alternativo | Apresentação | Descreve o gráfico para leitores de ecrã. Os textos do gráfico permanecem, além disso, legíveis como texto. |

## O que é traduzido

A tradução automática abrange todos os textos do gráfico, o
texto alternativo e as descrições das imagens. A posição, o tamanho e as cores
permanecem inalterados; um texto traduzido mais longo é quebrado na sua formatação
. Se já não couber, a página reduz o tamanho da fonte para 75 %;
o que ainda sobressair permanece visível (ver [Diretrizes para
infográficos](diretrizes.md)).
