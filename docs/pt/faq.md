# Perguntas Frequentes

**Pergunta:** A importação apresenta a mensagem «O ficheiro não é um pacote IDML (ZIP ilegível).»

Resposta: O ficheiro selecionado não é um ficheiro IDML, mas sim, frequentemente, um ficheiro `.indd`. Abra
a imagem no InDesign e exporte-a através de **Ficheiro →
Exportar** no formato **InDesign Markup (IDML)**.

**Pergunta:** Numa imagem aparece a mensagem «Exportar para o Illustrator como PNG/SVG ou guardar com compatibilidade com PDF».

Resposta: A importação converte ficheiros `.ai` em PNG no navegador. Isso só é possível
se o ficheiro estiver guardado com compatibilidade com PDF (no Illustrator,
**Ficheiro → Guardar como**, opção **Criar ficheiro compatível com PDF**; essa
é a configuração padrão). Guarde novamente o ficheiro dessa forma ou exporte-o como
SVG ou PNG e selecione esse ficheiro com **Selecionar ficheiro**.

**Pergunta:** Posso selecionar um ficheiro `.ai` da biblioteca?

Resposta: Sim. Em «Todos os formatos», a barra da biblioteca de multimédia mostra todos os ficheiros multimédia.
Nas opções **Da biblioteca**, **Inserir imagem** e **Imagens sem ficheiro**, é possível
selecionar imagens, bem como ficheiros `.ai` e PDF, ou arrastá-los para a lista.
Um ficheiro `.ai` selecionado é carregado a partir da biblioteca de multimédia, convertido para PNG («está
a ser convertido…»), carregado como uma nova imagem e inserido; o próprio ficheiro `.ai`
permanece inalterado. Outros ficheiros (como `.docx` ou vídeos) ficam
destacados a cinzento («Não pode ser utilizado aqui») e são rejeitados com uma mensagem
.

**Pergunta:** Qual é o ficheiro que a importação seleciona se houver várias versões de uma imagem?

Resposta: O de melhor qualidade: primeiro o ficheiro com exatamente o mesmo nome do InDesign
(por exemplo, o próprio `.ai`), depois um `.svg`, depois uma imagem de pixels (`.png`,
`.jpg`, `.webp`), e, por último, um `.pdf`. Se o melhor não puder ser convertido,
a importação seleciona o seguinte. O PNG é gerado com o dobro da largura da
moldura no InDesign, no máximo 4096 px.

**Pergunta:** Só tenho o IDML e a exportação para HTML, não tenho ficheiros `.ai`.

Resposta: Isso é suficiente; a exportação para HTML serve precisamente para isso. Na pasta `<name>-web-resources/image` da exportação HTML,
cada imagem associada encontra-se como PNG com o mesmo nome. Arraste a
pasta, juntamente com o ficheiro IDML, para a importação.

**Pergunta:** Por que razão a exportação HTML não é suficiente?

Resposta: A exportação para HTML contém as imagens, mas não indica onde e como estão viradas
nem a posição dos textos na área. Essas informações só se encontram no
ficheiro IDML. Por isso, este continua a ser a fonte; a exportação para HTML fornece apenas as
imagens.

**Pergunta:** Na importação aparece «Não atribuído: ficheiro.png».

Resposta: O nome do ficheiro não corresponde a nenhuma imagem do InDesign; o ficheiro
não foi carregado. Renomeie-o de acordo com a imagem no InDesign (a extensão é
não importa) ou selecione-o junto da imagem correspondente com **Selecionar ficheiro**.

**Pergunta:** No cabeçalho da janela aparece «1 imagem sem ficheiro».

Resposta: Uma imagem ainda não tem um ficheiro da biblioteca e permanece
em branco na página. Selecione o ficheiro à direita, em **Imagens sem ficheiro**, com
**Selecionar ficheiro**. Pode, mesmo assim, confirmar.

**Pergunta:** Acima da área aparece «As imagens inseridas sem ficheiro da biblioteca foram removidas.»

Resposta: As imagens da área de transferência ou do ambiente de trabalho não são guardadas na
biblioteca de multimédia e podem não aparecer na página. Carregue a
imagem para a biblioteca de multimédia e insira-a através de **Inserir imagem**.

**Pergunta:** No editor, o tipo de letra parece diferente do que na página.

Resposta: O editor apresenta os textos em Helvetica, enquanto a página os apresenta em MAN Europe
Condensed. Por isso, as linhas podem quebrar em locais diferentes. Verifique
o resultado na visualização **Desktop** ou **Móvel**, na parte superior da janela.

**Pergunta:** Após a tradução, um texto fica mais pequeno ou ultrapassa o seu quadro.

Resposta: A tradução é mais longa do que o quadro. O widget reduz
então o tamanho da fonte para 75 %; o que ainda sobressair fica visível,
em vez de ser cortado. Aumente a moldura do texto no InDesign
ou no editor e deixe uma margem de segurança (ver [Predefinições para
infográficos](vorgaben.md)).

**Pergunta:** Apaguei um elemento na versão móvel, mas na versão de secretária ainda lá está.

Resposta: Isso é intencional. «Eliminado no telemóvel» significa «ocultado no telemóvel».
À direita, em **Ocultado no telemóvel**, pode recuperá-lo com
**Mostrar novamente**. Se o eliminar no separador **Desktop**,
desaparece em todo o lado.

**Pergunta:** Após a edição, uma palavra já não aparece a negrito nem a cores.

Resposta: Uma linha que altere na área de trabalho herda o formato, a cor
e o negrito da sua primeira palavra; as alterações a meio da linha são, nesse caso,
perdidas. As linhas inalteradas mantêm os seus destaques. Por isso, altere
linhas com destaques mistos, sempre que possível, no InDesign e
importe-as novamente.

**Pergunta:** No telemóvel, em vez do gráfico, aparece «Mostrar infográfico».

Resposta: O gráfico seria demasiado pequeno para ser lido e, em **Se o gráfico ficar demasiado
estreito**, o link está configurado. Crie um layout específico para dispositivos móveis
ou mude para **Escalar**.

**Pergunta:** Por que razão faltam a opacidade, o estilo de desenho à mão ou outros tipos de letra?

Resposta: A página apenas reproduz o que o gráfico consegue guardar. Não
são suportados a opacidade, os padrões de preenchimento, o estilo de desenho à mão, outras
tipografias, links, recorte de imagens, cantos arredondados em linhas, losangos e
imagens, setas curvas, bem como formas tracejadas. A
[barra de ferramentas](toolbar.md) não as disponibiliza por esse motivo. Se forem
introduzidas de outra forma na área de trabalho, por exemplo, através do menu de contexto, o editor
reverte-as imediatamente. Cada ponta de seta transforma-se num triângulo preenchido, as linhas pontilhadas
passam a ser tracejadas. Permanecem livres de escolha as cores, a espessura do traço,
as linhas tracejadas e as setas, os cantos arredondados nos retângulos, as setas
retangulares, os grupos e o bloqueio.

**Pergunta:** Não é possível clicar num elemento.

Resposta: Está bloqueado. Clique numa área vazia da área de trabalho,
para que nada fique selecionado, e, em seguida, no grupo **Inserir**, clique em **Desbloquear
tudo**. Os elementos desbloqueados ficam então selecionados; bloqueie novamente o que
deve permanecer bloqueado com **Bloquear**. A área de desenho e
a imagem de fundo permanecem sempre bloqueadas.

**Pergunta:** Como substituo um ícone?

Resposta: Selecione o ícone e clique no grupo **Inserir** em
**Substituir ícone**. Selecione outro ícone e clique em
**Substituir**. A cor, a posição, a altura, o grupo e o bloqueio permanecem inalterados. Se o ícone estiver num
grupo, por exemplo, no **bloco de ícones**, selecione-o primeiro com
um duplo clique.

**Pergunta:** Não consigo ativar a ponta da seta na minha linha.

Resposta: As pontas de seta só existem nas setas. Apague a linha e
desenhe-a novamente com **Seta** (A), ou ligue duas formas com
**Ligar**.

**Pergunta:** Ao colocar uma legenda numa forma, falta o alinhamento.

Resposta: Os textos dentro de formas ficam sempre centrados na página. A
alinhamento só está disponível para textos livres. Se precisar de um texto alinhado à esquerda ou
à parte superior dentro de uma forma, coloque um texto livre por cima e
agrupe os dois.

**Pergunta:** As opções «Ligar» ou «Largura igual» estão bloqueadas.

Resposta: A opção **Ligar** requer exatamente duas formas selecionadas (retângulo,
elipse, losango, texto livre, imagem ou ícone); linhas, setas e elementos bloqueados
não contam. **Largura igual** e **Altura igual** requerem, no mínimo,
duas formas, imagens ou textos individuais; grupos, linhas e setas não contam
.

**Pergunta:** Ctrl+Z não anula um ícone ou um bloco inserido.

Resposta: O editor insere ícones, blocos e imagens diretamente no próprio gráfico,
e não como um elemento de desenho da área; da mesma forma, substitui os ícones. Isto também se aplica ao **formato de texto**,
**negrito** e **alinhamento vertical**. Anule esses passos com
**Desfazer** na parte superior da janela.

**Pergunta:** Uma moldura de texto do InDesign parece mais baixa na área do que na página.

Resposta: Ao abrir, a área apresenta um texto livre apenas com a altura das
suas linhas. A altura da sua moldura permanece, no entanto, guardada, e a
página alinha o texto no seu interior (**Alinhamento vertical**). A moldura
mantém-se mesmo ao deslocar, rodar, duplicar e ao selecionar **Largura igual**
; o texto apenas é quebra-linha novamente. **Altura igual** torna o texto
tão alto quanto o elemento mais alto selecionado.

**Pergunta:** No separador «Móvel», a barra de ferramentas está bloqueada.

Resposta: Ainda não existe um layout específico para dispositivos móveis; o separador mostra a
imagem do ambiente de trabalho reduzida. Clique em **Criar versão móvel própria
**.
</name>