# Consignes relatives aux infographies (InDesign et Editor)

Les textes d'une infographie restent de véritables textes : ils sont traduits avec la page
et composés dans la police de la page. Pour que le résultat soit esthétique dans toutes les langues,
veuillez respecter les consignes suivantes lors de la création de l'infographie.

## Cadres de texte

- **Prévoyez des marges de sécurité.** Prévoyez pour chaque cadre de texte une largeur
  et une hauteur supérieures d’au moins 30 % à celles requises par le texte allemand. Les traductions sont souvent plus longues
  (français, espagnol, italien : jusqu’à environ +30 %), tandis que les
  composés sont de longs mots uniques.
- **N’ajustez pas les cadres au texte.** Dans InDesign,
  n’utilisez pas **Objet → Ajuster → Ajuster le cadre au contenu**. Utilisez le
  **redimensionnement automatique** (options du cadre de texte) uniquement dans le
  sens de l’extension, par exemple « hauteur uniquement » avec un bord supérieur fixe.
- **Pas de sauts de ligne manuels dans le corps du texte.** Un saut de ligne avec
  Maj+Entrée ne convient qu’à la version allemande et se trouve au mauvais endroit dans chaque
  traduction. Laissez le texte passer à la ligne dans le cadre
  ; les nouveaux paragraphes (Entrée) sont acceptables.
- **Respectez les espacements.** Ne placez pas les légendes trop près d’autres
  éléments ou du bord du graphique. Un texte plus long a besoin d’espace pour
  s’étendre : le texte aligné en haut s’étend vers le bas, celui aligné en bas
  vers le haut, et celui centré dans les deux sens.

## Texte à traduire

- **Le texte doit rester du texte.** Ne convertissez pas le texte en tracés et ne
  l'intégrez pas dans des images (par exemple dans un fichier `.ai`). Ce type de texte ne sera
  ni traduit ni détecté.
- **Taille de police.** Sur la page, la taille web s'applique en fonction du format de paragraphe
  (`Infografik_Text` est préréglé à 14 px, `Infografik_Head` à 28 px).
  Ne prévoyez pas de texte dont la taille Web est inférieure à 14 px. Si l’infographie devient
  si petite sur des écrans étroits que la plus petite police passerait en dessous de 11 px,
  le paramètre **« Si l’infographie devient trop étroite »** s’applique.
- **Police.** Sur la page, tous les textes sont en MAN Europe Condensed
  (normal et gras), tandis que dans l’éditeur, ils sont en Helvetica. Les autres polices provenant d’InDesign
  sont remplacées ; leur espacement peut varier. C’est également pour cette raison que chaque
  cadre doit disposer d’une marge de sécurité.

## Créer dans l’éditeur

- **Formats de texte.** Utilisez `Infografik_Text` et `Infografik_Head`. Chaque
  module les crée s’ils manquent (respectivement 14 px et 28 px en gras).
- **Marges de sécurité également dans l’éditeur.** Un texte que vous saisissez d’un simple clic a
  exactement la même largeur que le texte allemand. Élargissez-le ensuite en le faisant glisser sur le côté
  ; il s’ajustera alors au cadre et laissera de la place pour les traductions. Les
  espaces réservés des modules sont courts ; laissez des marges de sécurité lors du remplacement.
- **Couleurs.** Les couleurs MAN se trouvent dans la palette de couleurs du groupe **Style**
  en haut.

## Images

- Enregistrez les fichiers `.ai` en mode compatible PDF (Illustrator :
  **Fichier → Enregistrer sous**, option **Créer un fichier compatible PDF**)
  ou fournissez les images au format PNG ou SVG.
- Ne modifiez pas les noms de fichiers des liens. L’importation attribue les
  images en fonction de leur nom de fichier.

## Livraison

- Un fichier IDML par illustration.
- Fournissez un dossier contenant le fichier IDML et toutes les images associées,
  le plus simplement via **Fichier → Empaqueter** dans InDesign.
- Couleurs : utilisez de préférence les couleurs MAN (anthracite, rouge, jaune,
  vert, bleu, argent, blanc, noir). D’autres couleurs sont possibles.

## Appareils mobiles

- Si la largeur du widget est inférieure à 600 px (réglable), la page affiche la
  mise en page mobile ; sinon, c'est l'illustration de bureau réduite qui s'affiche. Pour les visuels larges
  avec une petite police, créez votre propre mise en page mobile (voir
  [Étape par étape](usage.md)).
- La même règle s'applique à la mise en page mobile : cadres de texte avec marge de sécurité, espacement par rapport aux
  autres éléments.

## Ce que le widget gère lui-même

- **Réduction jusqu’à 75 %, jamais en dessous de 11 px.** Si un texte dans la langue
  de la page ne tient pas dans son cadre, le widget réduit sa police
  progressivement, jusqu’à 75 % au maximum. La plus petite taille de police du texte reste
  au moins de 11 px à l’écran ; si elle est déjà aussi petite,
  elle n’est pas réduite. Un mot isolé plus large que le cadre
  est pris en compte au même titre qu’un nombre excessif de lignes.
- **Césure.** Les textes sont césurés selon la langue du contenu.
- **Ne jamais tronquer.** Ce qui ne tient pas même après réduction dépasse visiblement
  du cadre au lieu d’être tronqué. Cela peut alors recouvrir d’autres
  éléments. Sur la page, la coupure s’effectue uniquement sur les marges droite et gauche
  du widget, afin d’éviter tout défilement latéral. En
  mode plein écran, l’image dispose d’une marge de 4 rem (64 px) tout autour ;
  le contenu débordant vers le haut ou vers la gauche reste accessible tant qu’il tient dans cette marge ; s’il dépasse, il sera
  coupé à cet endroit.
- **Remarque concernant l’aperçu.** L’aperçu dans l’éditeur entoure en jaune les
  textes réduits et en rouge ceux qui débordent, et indique leur nombre. Sur la page,
  rien de tout cela n’apparaît.
- Cela ne remplace pas une marge de sécurité : vérifiez l’image après son importation dans les
  vues **Ordinateur** et **Mobile** en haut de la fenêtre. L’aperçu
  affiche la police de la page, contrairement à la zone de l’éditeur.
