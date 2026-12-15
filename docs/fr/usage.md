# Étape par étape

Avant de créer ou de dessiner un graphique dans InDesign : lisez les
[directives relatives aux infographies](vorgaben.md). Les cadres de texte doivent prévoir une marge pour les
traductions.

## Importer un graphique depuis InDesign

1. Exportez le graphique depuis InDesign via **Fichier → Exporter** au
   format **InDesign Markup (IDML)**. Les graphiques liés (`.ai`,
   `.svg`, `.png`) se trouvent généralement déjà dans le dossier adjacent (**Fichier → Empaqueter**).
   Uniquement s’il n’y a pas de fichiers `.ai` : exportez également via
   **Fichier → Exporter** au format **HTML** ; le dossier
   `<name>-web-resources/image` contiendra alors chaque image liée au format PNG,
   nommée comme dans InDesign (par exemple `eMob_Zellchemie_Laden.png` correspondant à
   `eMob_Zellchemie_Laden.ai`).
2. Placez le widget **Illustration** sur la page et ouvrez ses
   paramètres. La fenêtre **Modifier l'illustration** s'ouvre automatiquement ;
   sinon, cliquez sur **Modifier l'illustration**.
3. Cliquez sur **Importer depuis InDesign (.idml)**. Faites glisser l’
  intégralité du dossier contenant le fichier IDML et les graphiques (`.ai`, `.svg`, `.png`)
   dans la zone prévue à cet effet ou cliquez sur **Sélectionner un dossier** ou **Sélectionner des fichiers**
  . L’importation identifie les graphiques grâce à leur nom de fichier, convertit
  automatiquement les fichiers `.ai` au format PNG, les télécharge dans la médiathèque et
  les associe aux éléments correspondants. Les autres fichiers présents dans le dossier (tels que les fichiers `.html` ou le PDF de la
   page) sont ignorés.
4. Si le message « 2 images trouvées » s’affiche, tout est en place. S’il manque une image, elle apparaît
   en dessous : sélectionnez-la à partir de votre ordinateur via **Sélectionner un fichier** ou via **À partir de la
   la médiathèque** – ces deux options prennent également en charge les fichiers `.ai` et PDF et les convertissent en
   PNG. Si un fichier `.ai` n’est pas convertible, l’importation utilise un
   fichier `.svg` ou `.png` portant le même nom et issu de la même sélection. Vous pouvez également associer ultérieurement les images
   pour lesquelles aucun fichier n’est disponible.
5. S’il y a plusieurs zones remplies, sélectionnez sous **Zone de dessin** celle qui
   forme le cadre du graphique. Par défaut, c’est la plus grande.
6. Sous **Tailles de police pour le Web** (déplier), vous pouvez modifier les tailles en fonction du
   format de paragraphe. `Infographie_Texte` est préréglé à 14 px et `Infographie_En-tête`
   à 28 px ; tous les autres sont réglés sur leur taille d’impression.
7. Cliquez sur **Importer** dès que tous les téléchargements sont terminés. Si l’importation remplace un graphique existant,
   confirmez en cliquant sur **Remplacer**.
8. Lisez les remarques relatives à l’importation (par exemple « 1 polygone a été simplifié en rectangle
   ») et corrigez le graphique si nécessaire dans la zone de travail.
9. Saisissez à droite, sous **Texte alternatif**, ce que représente le graphique.
10. Cliquez sur **Appliquer** et enregistrez la page.

## Dessiner soi-même une illustration

Tous les boutons de la barre située au-dessus de la zone de dessin sont décrits sur la page
[Barre d’outils](toolbar.md).

1. Ouvrez la fenêtre **Modifier l’illustration** comme indiqué ci-dessus et cliquez
   sur **Zone de dessin vide**.
2. À droite, sous **Zone de dessin Bureau**, définissez la **largeur (px)** et
   la **hauteur (px)**, puis choisissez une **couleur d’arrière-plan** ou, via
   **Choisir une image d’arrière-plan**, une image d’arrière-plan.
3. **Formes :** dans le groupe **Outils**, sélectionnez **Rectangle** (R),
   **Ellipse** (O), **Losange** (D) ou **Ligne** (L), puis faites glisser la forme
   sur la zone. La **sélection** est alors à nouveau active. Pour créer plusieurs
   formes à la suite, activez l’option **Conserver l’outil**.
4. **Couleur et trait :** sélectionnez un élément et configurez-le dans le
   groupe **Style** : **Ligne et texte**, **Remplissage**, **Épaisseur du trait**,
   **Type de trait** et **Coins**. Les couleurs MAN apparaissent en haut ; toute autre
   couleur peut être choisie librement. Si aucune sélection n’est effectuée, le réglage s’applique à l’
  élément suivant.
5. **Texte :** sélectionnez **Texte** (T), cliquez sur la zone et
   écrivez. Pour ajouter du texte à une forme, double-cliquez sur celle-ci.
   Vous pouvez définir le **format du texte**, le **gras** et l’alignement dans **Style**
   .
6. **Connecteurs :** sélectionnez une forme, puis une deuxième en appuyant sur Maj + clic,
   et cliquez sur **Connecter**. La flèche relie la première à la
   deuxième forme et suit le mouvement lorsque vous déplacez l’une des formes. Sous
   **Style**, sélectionnez **Perpendiculaire** dans **Liaison**. De même,
   une flèche que vous tracez d’une forme à l’autre à l’aide de **Flèche** (A) s’aligne automatiquement.
7. **Icônes :** dans le groupe **Insertion**, cliquez sur **Insérer une icône**,
   recherchez une icône et insérez-la en double-cliquant dessus ou en cliquant sur **Insérer**
  . Vous pouvez modifier la couleur via **Ligne et texte**. Si une icône est sélectionnée,
   remplacez-la via **Remplacer l’icône**.
8. **Blocs :** Sous **Blocs**, vous pouvez insérer des modèles prêts à l’emploi, tels que
   **Indicateur**, **Séquence d’étapes** ou **Ligne du temps**. Remplacez les
   textes de remplacement : un double-clic sélectionne une partie, un autre
   double-clic sur un texte permet de le modifier.
9. **Images :** cliquez sur **Insérer une image** et sélectionnez une image
   dans la médiathèque, ou faites-la glisser depuis la médiathèque vers la zone de travail. L’
  image est alors sélectionnée.
10. **Disposition :** sélectionnez plusieurs éléments à l’aide de Maj+clic ou d’un
    cadre tracé. Dans le groupe **Disposition**, vous pouvez les aligner à l’aide de
    **Aligner** ou les répartir uniformément ; **Calque** permet de
    placer les éléments au premier plan ou à l’arrière-plan.
11. **Grouper :** sélectionnez les éléments apparentés et cliquez sur
    **Grouper** (Ctrl+G). Le groupe se déplace, s’aligne et pivote
    alors dans son ensemble. **Verrouillez** les éléments qui ne doivent pas bouger, comme un
    cadre en arrière-plan.
12. **Mobile :** si nécessaire, créez votre propre mise en page pour mobile (voir
    ci-dessous).
13. Saisissez le **texte alternatif**, cliquez sur **Appliquer** et
    enregistrez la page.

Pour revenir en arrière d’une étape, utilisez **Annuler** en haut de la fenêtre.
La combinaison Ctrl+Z sur la zone d’édition n’annule pas l’insertion ou le remplacement d’icônes, de modules et d’images
(voir [Barre d’outils](toolbar.md)).

## Créer sa propre mise en page mobile

1. Au-dessus de la zone de travail, passez à l’onglet **Mobile**. En l’absence de
   mise en page personnalisée, il affiche le graphisme de l’ordinateur de bureau réduit.
2. Cliquez sur **Créer une version mobile personnalisée**. La mise en page mobile
   commence par une copie de la mise en page pour ordinateur de bureau.
3. Réorganisez les éléments pour le mobile, par exemple en les plaçant les uns sous les autres, et
   ajustez la taille de la zone de travail à droite. La barre d’outils
   s’applique désormais à la mise en page mobile ; les groupes et le verrouillage s’appliquent à chaque mise en page.
   Les modules **Chaîne d’étapes**, **Ligne du temps** et **Comparaison** placent
   leurs éléments les uns sous les autres dans l’espace étroit.
4. Pour supprimer un élément qui ne doit pas apparaître sur le mobile, supprimez-le dans la zone
   de l’onglet **Mobile**. Il reste dans la mise en page pour ordinateur de bureau et apparaît à droite sous
   **Masqué sur mobile** ; vous pouvez le réafficher à cet endroit à l’aide de **Réafficher**
  .
5. Si des éléments sont ajoutés ultérieurement dans la mise en page pour ordinateur de bureau, la section
   **Masqué sur mobile** vous demande s’ils doivent être repris dans la mise en page mobile ;
   confirmez en cliquant sur **Appliquer**.
6. À droite, sous **Mise en page mobile à partir de (px)**, vous définissez à partir de quelle
   largeur du widget la mise en page mobile s’applique (valeur par défaut : 600 px).

## Modifier ultérieurement

1. Ouvrez les paramètres du widget ; la fenêtre affiche l’
  image enregistrée.
2. Modifiez les textes en double-cliquant sur la zone correspondante. Un texte modifié
   s'applique à toutes les mises en page.
3. Les actions de déplacement et de redimensionnement ne s'appliquent que dans l'onglet sélectionné.
4. L'en-tête de la fenêtre indique ce qui a été modifié (par exemple « 2 éléments
   modifiés »). **Appliquer** enregistre les modifications, **Annuler** les rejette.

## En cas de problème

1. Vérifiez les remarques dans la section « Importation » et dans l’en-tête de la fenêtre, par exemple
   « 1 image sans fichier ». Vous pouvez associer ces images à droite sous **Images sans
   fichier** à l’aide de **Sélectionner un fichier**.
2. Si le fichier IDML ne peut pas être lu, exportez-le à nouveau dans InDesign
   au format IDML ; un fichier `.indd` ne fonctionne pas.
3. Si l’éditeur ne se charge pas, cliquez sur **Réessayer** dans la fenêtre.
   Si cela ne fonctionne pas, fermez la fenêtre et rouvrez les
   paramètres.
</name>