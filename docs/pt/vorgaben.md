# Diretrizes para infográficos (InDesign e Editor)

Os textos de um infográfico continuam a ser textos normais: são traduzidos juntamente com a página
e compostos com o tipo de letra da página. Para que fiquem com bom aspeto em qualquer idioma,
tenha em conta as seguintes diretrizes ao criar o infográfico.

## Quadros de texto

- **Deixe margem de manobra.** Planeie cada quadro de texto com, pelo menos, 30 % de largura
  e altura a mais do que o texto em alemão necessita. As traduções são frequentemente mais longas
  (francês, espanhol, italiano até cerca de +30 %), e as
  são palavras únicas longas.
- **Não ajuste as molduras ao texto.** No InDesign,
  não utilize **Objeto → Ajustar → Ajustar moldura ao conteúdo**. Utilize o
  **Ajuste automático de tamanho** (Opções do quadro de texto) apenas na
  direção de expansão, por exemplo, «apenas altura» com borda superior fixa.
- **Não insira quebras de linha manuais no texto corrido.** Uma quebra de linha com
  Shift+Enter só se adequa à versão alemã e fica na posição errada em todas as
  traduções. Deixe o texto quebrar dentro da moldura;
  novos parágrafos (Enter) são aceitáveis.
- **Mantenha distância.** Não coloque legendas muito próximas de outros
  elementos ou da margem do gráfico. Um texto mais longo precisa de espaço para
  crescer: o texto alinhado à parte superior cresce para baixo, o alinhado à parte inferior
  cresce para cima e o alinhado ao centro cresce em ambas as direções.

## Texto a traduzir

- **O texto tem de permanecer texto.** Não converta o texto em caminhos nem
  o insira em imagens (por exemplo, num ficheiro `.ai`). Esse tipo de texto
  não é traduzido nem encontrado.
- **Tamanho da fonte.** Na página, aplica-se o tamanho web por formato de parágrafo
  (`Infografik_Text` está predefinido com 14 px, `Infografik_Head` com 28 px).
  Não planeie texto com tamanho inferior a 14 px na Web. Se o gráfico ficar
  tão pequeno em ecrãs estreitos que a fonte mais pequena fique abaixo de 11 px,
  será aplicada a configuração **Se o gráfico ficar demasiado estreito**.
- **Tipo de letra.** Na página, todos os textos estão em MAN Europe Condensed
  (normal e negrito); no editor, em Helvetica. Outros tipos de letra do InDesign
  são substituídos; o seu espaçamento pode variar. Também por isso, cada
  moldura necessita de uma margem de segurança.

## Desenhar no editor

- **Formatos de texto.** Utilize `Infografik_Text` e `Infografik_Head`. Cada
  módulo cria-os, caso faltem (14 px e 28 px a negrito, respetivamente).
- **Espaço de segurança também no editor.** Um texto que escreva com um clique tem
  exatamente a mesma largura que o texto em alemão. Em seguida, alargue-o arrastando-o pela lateral
 ; assim, o texto quebra na moldura e fica com espaço para as traduções. Os
  marcadores de posição dos módulos são curtos; deixe margens de segurança ao substituí-los.
- **Cores.** As cores da MAN encontram-se na seleção de cores do grupo **Estilo**
  na parte superior.

## Imagens

- Guarde os ficheiros `.ai` com compatibilidade para PDF (Illustrator:
  **Ficheiro → Guardar como**, opção **Criar ficheiro compatível com PDF**)
  ou forneça as imagens em formato PNG ou SVG.
- Não altere os nomes dos ficheiros dos links. A importação atribui as
  imagens com base no nome do ficheiro.

## Entrega

- Um ficheiro IDML por elemento gráfico.
- Entregue uma pasta com o ficheiro IDML e todas as imagens associadas,
  o mais simples é através de **Ficheiro → Empacotar** no InDesign.
- Cores: utilize preferencialmente as cores MAN (antracite, vermelho, amarelo,
  verde, azul, prateado, branco, preto). São possíveis outras cores.

## Dispositivos móveis

- Se a largura do widget for inferior a 600 px (ajustável), a página apresenta o
  layout para dispositivos móveis; caso contrário, é apresentada a imagem reduzida para computador. Para imagens largas
  com letras pequenas, crie um layout específico para dispositivos móveis (consulte
  [Passo a passo](usage.md)).
- No layout para dispositivos móveis aplica-se a mesma regra: caixas de texto com margem de segurança e espaçamento em relação a
  outros elementos.

## O que o próprio widget trata

- **Redimensionamento até 75 %, nunca abaixo de 11 px.** Se um texto no idioma
  da página não couber no seu quadro, o widget reduz a sua fonte
  gradualmente, até um máximo de 75 %. A menor dimensão da fonte do texto mantém-se,
  nesse caso, com pelo menos 11 px no ecrã; se já for tão pequena,
  não é reduzida. Uma única palavra que seja mais larga do que o quadro
  conta da mesma forma que um número excessivo de linhas.
- **Separação silábica.** Os textos são separados de acordo com o idioma do conteúdo.
- **Nunca cortar.** O que não couber mesmo depois de reduzido ultrapassa visivelmente
  o quadro, em vez de ser cortado. Pode, então,
  ocultar outros elementos. Na página, o corte ocorre apenas nas margens direita e esquerda
  do widget, para que a página não tenha de ser percorrida lateralmente. Na
  visualização em ecrã inteiro, o gráfico tem uma margem de 4 rem (64 px) à sua volta;
  o excesso para cima ou para a esquerda permanece visível, desde que caiba nessa margem; o que ultrapassar essa margem será
  cortado nesse ponto.
- **Nota na pré-visualização.** A pré-visualização no editor destaca os textos reduzidos
  a amarelo e os que ultrapassam a margem a vermelho, indicando o respetivo número. Na página
  nada disso aparece.
- Isto não substitui uma margem de segurança: verifique a imagem após a importação nas
  visualizações **Desktop** e **Móvel** no cabeçalho da janela. A pré-visualização
  mostra o tipo de letra da página, mas a área do editor não.
