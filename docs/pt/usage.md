# Passo a passo

Antes de criar ou desenhar um gráfico no InDesign: leia as
[Diretrizes para infográficos](diretrizes.md). As caixas de texto precisam de espaço de margem para
traduções.

## Importar um gráfico do InDesign

1. Exporte o gráfico no InDesign através de **Ficheiro → Exportar** no
   formato **InDesign Markup (IDML)**. Os gráficos associados (`.ai`,
   `.svg`, `.png`) já se encontram, na maioria das vezes, na pasta adjacente (**Ficheiro → Empacotar**).
   Apenas caso não existam ficheiros `.ai`: exporte adicionalmente através de
   **Ficheiro → Exportar** como **HTML**; a pasta
   `<name>-web-resources/image` conterá então todas as imagens ligadas em formato PNG,
   com os nomes tal como no InDesign (por exemplo, `eMob_Zellchemie_Laden.png` para
   `eMob_Zellchemie_Laden.ai`).
2. Coloque o widget **Ilustração** na página e abra as suas
   definições. A janela **Editar ilustração** abre-se automaticamente;
   caso contrário, clique em **Editar ilustração**.
3. Clique em **Importar do InDesign (.idml)**. Arraste a
   pasta completa com o ficheiro IDML e os gráficos (`.ai`, `.svg`, `.png`)
   para a área de trabalho ou clique em **Selecionar pasta** ou **Selecionar
   ficheiros**. A importação localiza os gráficos através do nome do ficheiro, converte
   automaticamente os ficheiros `.ai` para PNG, carrega-os na biblioteca de multimédia e
   atribui-lhes a respetiva classificação. Outros ficheiros na pasta (como `.html` ou o PDF da
   página) são ignorados.
4. Se aparecer «2 imagens encontradas», está tudo presente. Se faltar uma imagem, esta aparece
   abaixo: selecione-a com **Selecionar ficheiro** a partir do computador ou com **Da
   Biblioteca de multimédia** – ambas aceitam também ficheiros `.ai` e PDF e convertem-nos para
   PNG. Se um ficheiro `.ai` não for convertível, a importação seleciona um
   ficheiro `.svg` ou `.png` com o mesmo nome da mesma seleção. As imagens sem ficheiro
   também podem ser atribuídas posteriormente.
5. Se houver várias áreas preenchidas, selecione em **Área de desenho** aquela que
   forma a moldura do gráfico. A predefinição é a maior.
6. Em **Tamanhos de letra para a Web** (desdobrar), é possível alterar os tamanhos para cada
   formato de parágrafo. `Infografia_Texto` está predefinido com 14 px e `Infografia_Título`
   com 28 px; todos os outros com o seu tamanho de impressão.
7. Clique em **Importar** assim que todos os uploads estiverem concluídos. Se a importação substituir um gráfico existente,
   confirme com **Substituir**.
8. Leia as notas da importação (por exemplo, «1 polígono foi simplificado como retângulo
  .») e, se necessário, corrija o gráfico na área de trabalho.
9. Introduza à direita, em **Texto alternativo**, o que o gráfico representa.
10. Clique em **Aplicar** e guarde a página.

## Desenhar uma imagem

Todos os botões da barra acima da área de trabalho são descritos na página
[Barra de ferramentas](toolbar.md).

1. Abra a janela **Editar ilustração** como indicado acima e clique
   em **Área de desenho em branco**.
2. À direita, em **Área de desenho do ambiente de trabalho**, defina a **largura (px)** e
   a **altura (px)** e selecione uma **cor de fundo** ou, através de
   **Selecionar imagem de fundo**, uma imagem de fundo.
3. **Formas:** No grupo **Ferramentas**, selecione **Retângulo** (R),
   **Elipse** (O), **Losango** (D) ou **Linha** (L) e arraste a forma
   na área de trabalho. Em seguida, a **seleção** fica novamente ativa. Para criar várias
   formas consecutivamente, ative a opção **Manter ferramenta**.
4. **Cor e traço:** Selecione um elemento e defina-o no
   grupo **Estilo**: **Linha e Texto**, **Preenchimento**, **Espessura do traço**,
   **Tipo de traço** e **Cantos**. As cores MAN encontram-se na parte superior; qualquer outra
   cor pode ser escolhida livremente. Sem seleção, a configuração aplica-se ao
   próximo elemento.
5. **Texto:** Selecione **Texto** (T), clique na área e
   escreva. Para adicionar texto a uma forma, clique duas vezes na forma.
   Defina o **formato do texto**, **negrito** e o alinhamento em **Estilo**
   .
6. **Conector:** Selecione uma forma, depois, com Shift+clique, uma segunda,
   e clique em **Ligar**. A seta vai da primeira à
   segunda forma e acompanha-a quando deslocar uma das formas. Em
   **Estilo**, selecione **Retangular** na opção **Conector**. Também
   uma seta que arrastar de forma para forma com **Seta** (A) se acopla.
7. **Ícones:** No grupo **Inserir**, clique em **Inserir ícone**,
   procure um ícone e insira-o com um duplo clique ou com **Inserir**
  . Pode alterar a cor em **Linha e Texto**. Se um ícone estiver selecionado,
   substitua-o através de **Substituir ícone**.
8. **Blocos:** Em **Blocos**, insira modelos pré-definidos, como
   **Indicador**, **Sequência de passos** ou **Linha do tempo**. Substitua os
   textos de preenchimento: um duplo clique seleciona uma parte; outro
   duplo clique num texto permite editá-lo.
9. **Imagens:** Clique em **Inserir imagem** e selecione uma imagem
   da biblioteca de multimédia, ou arraste-a da biblioteca de multimédia para a área de trabalho. A
   imagem fica então selecionada.
10. **Organizar:** Selecione vários elementos com Shift+clique ou com uma
    moldura arrastada. No grupo **Organizar**, alinhe-os através de
    **Alinhar** ou distribua-os uniformemente; **Camada** coloca
    os elementos à frente ou atrás.
11. **Agrupar:** Selecione elementos relacionados e clique em
    **Agrupar** (Ctrl+G). O grupo passa a ser movido, alinhado e rodado
    como um todo. Os elementos que não devem deslocar-se, como, por exemplo, uma
    moldura no fundo, devem ser **bloqueados**.
12. **Disposição para dispositivos móveis:** Se necessário, crie uma disposição específica para dispositivos móveis (ver
    abaixo).
13. Introduza o **texto alternativo**, clique em **Aplicar** e
    guarde a página.

Pode voltar atrás um passo com **Anular** na parte superior da janela.
Ctrl+Z na área de trabalho não anula ícones, blocos e imagens inseridos ou substituídos
(ver [Barra de ferramentas](toolbar.md)).

## Criar um layout móvel personalizado

1. Na área de trabalho, selecione o separador **Móvel**. Sem um
   layout personalizado, este mostra a imagem do ambiente de trabalho reduzida.
2. Clique em **Criar versão móvel personalizada**. O layout para dispositivos móveis
   começa por ser uma cópia do layout para computador.
3. Reorganize os elementos para o telemóvel, por exemplo, colocando-os uns abaixo dos outros, e
   ajuste o tamanho da área de trabalho à direita. A barra de ferramentas
   aplica-se agora ao layout para dispositivos móveis; os grupos e o bloqueio são específicos de cada layout.
   Os módulos **Cadeia de passos**, **Linha do tempo** e **Comparação** colocam
   as suas partes umas abaixo das outras na área estreita.
4. Para eliminar um elemento que não deve aparecer no telemóvel, elimine-o na área
   do separador **Telemóvel**. Este permanece no layout do ambiente de trabalho e aparece à direita em
   **Ocultado no telemóvel**; a partir daí, pode recuperá-lo com **Mostrar novamente**
  .
5. Se, posteriormente, forem adicionados elementos ao layout de computador, a secção
   **Ocultado no telemóvel** perguntará se estes devem ser transferidos para o layout do telemóvel;
   confirme com **Aplicar**.
6. À direita, em **Layout do telemóvel a partir de (px)**, defina a partir de que
   largura do widget que o layout móvel se aplica (padrão: 600 px).

## Alterar posteriormente

1. Abra as definições do widget; a janela mostra o
   gráfico guardado.
2. Altere os textos clicando duas vezes na área. Um texto alterado
   aplica-se a todos os layouts.
3. As funções de deslocar e alterar o tamanho só têm efeito no separador selecionado.
4. O cabeçalho da janela indica o que foi alterado (por exemplo, «2 elementos
   alterados»). **Aplicar** guarda as alterações, **Cancelar** descarta-as.

## Se algo não funcionar

1. Verifique as indicações na secção «Importação» e no cabeçalho da janela, por exemplo,
   «1 imagem sem ficheiro». Atribua essas imagens à direita, em **Imagens sem
   ficheiro**, utilizando **Selecionar ficheiro**.
2. Se o ficheiro IDML não puder ser lido, exporte-o novamente no InDesign
   como IDML; um ficheiro `.indd` não funciona.
3. Se o editor não carregar, clique em **Tentar novamente** na janela.
   Se isso não resolver, feche a janela e abra as
   definições novamente.
</name>