# FAQ

**Question :** L'importation affiche le message « Le fichier n'est pas un paquet IDML (fichier ZIP illisible). »

Réponse : Le fichier sélectionné n'est pas un fichier IDML, mais souvent un fichier `.indd`. Ouvrez
le fichier graphique dans InDesign et exportez-le via **Fichier →
Exporter** au format **InDesign Markup (IDML)**.

**Question :** Pour une image, le message « Exporter vers Illustrator au format PNG/SVG ou enregistrer avec la compatibilité PDF » s'affiche.

Réponse : L’importation convertit les fichiers `.ai` en PNG dans le navigateur. Cela ne fonctionne que
si le fichier est enregistré avec la compatibilité PDF (dans Illustrator,
**Fichier → Enregistrer sous**, option **Créer un fichier compatible PDF** ; c’est
le réglage par défaut). Enregistrez à nouveau le fichier de cette manière, ou exportez-le au format
SVG ou PNG, puis sélectionnez ce fichier via **Sélectionner un fichier**.

**Question :** Puis-je sélectionner un fichier `.ai` depuis la médiathèque ?

Réponse : Oui. Sous « Tous les formats », la barre de la médiathèque affiche tous les médias.
Avec **Depuis la médiathèque**, **Insérer une image** et **Images sans fichier**, vous pouvez
sélectionner des images ainsi que des fichiers `.ai` et PDF, ou les faire glisser vers la liste.
Un fichier `.ai` sélectionné est chargé depuis la médiathèque, converti au format PNG (« en cours
de conversion… »), importé en tant que nouvelle image et inséré ; le fichier `.ai` lui-même
reste inchangé. Les autres fichiers (tels que les `.docx` ou les vidéos) sont surlignés en gris pâle
(« Ne peut pas être utilisé ici ») et sont rejetés avec un message
d'erreur.

**Question :** Quel fichier l’importation retient-elle lorsqu’une image existe sous plusieurs formats ?

Réponse : Le plus net : d’abord le fichier portant exactement le même nom que dans InDesign
(par exemple le fichier `.ai` lui-même), puis un fichier `.svg`, puis une image matricielle (`.png`,
`.jpg`, `.webp`), et enfin un `.pdf`. Si le fichier de meilleure qualité ne peut pas être converti,
l’importation prend le suivant. Le fichier PNG est généré avec une largeur deux fois supérieure à celle du
cadre dans InDesign, avec une limite maximale de 4096 px.

**Question :** Je ne dispose que du fichier IDML et de l’export HTML, pas de fichiers `.ai`.

Réponse : Cela suffit ; l’export HTML est justement là pour ça. Dans le dossier `<name>-web-resources/image` de l’export HTML,
chaque image liée se trouve au format PNG avec le même nom. Faites glisser le
dossier ainsi que le fichier IDML dans l’outil d’importation.

**Question :** Pourquoi l’export HTML ne suffit-il pas ?

Réponse : L’exportation HTML contient les images, mais pas leur emplacement ni leur orientation
par rapport aux textes sur la zone. Ces informations ne figurent que dans le
fichier IDML. C’est donc ce dernier qui reste la source ; l’exportation HTML ne fournit que les
images.

**Question :** Dans l’outil d’importation, il est indiqué « Non attribué : fichier.png ».

Réponse : Le nom du fichier ne correspond à aucune image d’InDesign ; le fichier n’a
pas été importé. Renommez-le comme l’image dans InDesign (l’extension est
peu importe) ou sélectionnez-le à côté de l’image correspondante à l’aide de **Sélectionner un fichier**.

**Question :** En haut de la fenêtre, il est indiqué « 1 image sans fichier ».

Réponse : Une image n’est pas encore associée à un fichier de la médiathèque et reste
vide sur la page. Sélectionnez le fichier à droite sous **Images sans fichier** à l’aide de
**Sélectionner un fichier**. Vous pouvez tout de même valider.

**Question :** Au-dessus de la zone, il est indiqué « Les images insérées sans fichier de la médiathèque ont été supprimées. »

Réponse : Les images provenant du presse-papiers ou du bureau ne sont pas enregistrées dans
la médiathèque et risquent de ne pas s'afficher sur la page. Importez l'
image dans la médiathèque, puis insérez-la via **Insérer une image**.

**Question :** Dans l'éditeur, la police d'écriture est différente de celle affichée sur la page.

Réponse : L’éditeur affiche les textes en Helvetica, tandis que la page les affiche en MAN Europe
Condensed. Les sauts de ligne peuvent donc se produire à des endroits différents. Vérifiez
le résultat dans l’aperçu **Ordinateur** ou **Mobile** en haut de la fenêtre.

**Question :** Après la traduction, un texte est plus petit ou dépasse de son cadre.

Réponse : La traduction est plus longue que le cadre. Le widget réduit alors
la taille de la police à 75 % ; ce qui dépasse encore reste visible,
au lieu d’être tronqué. Agrandissez le cadre de texte dans InDesign
ou dans l’éditeur et prévoyez des marges (voir [Paramètres par défaut pour les
infographies](vorgaben.md)).

**Question :** J’ai supprimé un élément sur mobile, mais il est toujours présent sur ordinateur.

Réponse : C’est voulu. « Supprimé sur mobile » signifie « masqué sur mobile
». À droite, sous **Masqué sur mobile**, vous pouvez le faire réapparaître avec
**Afficher à nouveau**. Si vous le supprimez dans l’onglet **Ordinateur**,
il disparaîtra partout.

**Question :** Après modification, un mot n’est plus en gras ni en couleur.

Réponse : Une ligne que vous modifiez dans l’espace de travail reprend le format, la couleur
et le gras de son premier mot ; les changements effectués au milieu de la ligne sont
perdus. Les lignes inchangées conservent leurs mises en évidence. Modifiez donc
si possible les lignes comportant des mises en évidence mixtes dans InDesign, puis
réimportez-les.

**Question :** Sur le mobile, « Afficher l’infographie » s’affiche à la place de l’image.

Réponse : L’image serait trop petite pour être lisible, et le lien est défini sous **« Si l’image devient trop
étroite »**. Créez votre propre mise en page mobile
ou passez en mode **« Mise à l’échelle »**.

**Question :** Pourquoi l’opacité, le style « dessin à la main » ou d’autres polices sont-ils absents ?

Réponse : La page n’affiche que ce que l’image peut enregistrer. Ne sont pas
pris en charge : l’opacité, les motifs de remplissage, le style « dessin à la main », les autres
polices, les liens, le recadrage d’images, les coins arrondis sur les lignes, les losanges et
les images, les flèches courbes ainsi que les formes en pointillés. La
[barre d’outils](toolbar.md) ne les propose donc pas. Si vous y accédez par
un autre moyen, par exemple via le menu contextuel, l’éditeur les
réinitialise immédiatement. Chaque pointe de flèche devient un triangle rempli, les lignes pointillées
deviennent des lignes en pointillés. Les couleurs, l’épaisseur du trait,
les lignes en pointillés et les flèches, les coins arrondis des rectangles, les flèches à angle droit,
les groupes et le verrouillage restent librement sélectionnables.

**Question :** Un élément ne peut pas être sélectionné.

Réponse : Il est verrouillé. Cliquez sur un emplacement vide de la zone de dessin,
afin qu’aucun élément ne soit sélectionné, puis dans le groupe **Insérer**, cliquez sur **Tout
déverrouiller**. Les éléments déverrouillés sont alors sélectionnés ; verrouillez à nouveau ceux qui
doivent rester verrouillés à l’aide de **Verrouiller**. La zone de dessin et
l’image d’arrière-plan restent toujours verrouillées.

**Question :** Comment remplacer une icône ?

Réponse : Sélectionnez l'icône, puis cliquez dans le groupe **Insérer** sur
**Remplacer l'icône**. Choisissez une autre icône et cliquez sur
**Remplacer**. La couleur, la position, la hauteur, le groupe et le verrouillage sont conservés. Si l’icône se trouve dans
un groupe, par exemple dans la **tuile Icône**, sélectionnez-la d’abord individuellement en
double-cliquant dessus.

**Question :** Je n’arrive pas à activer la pointe de flèche sur ma ligne.

Réponse : Les pointes de flèche n’existent que sur les flèches. Supprimez la ligne et
redessinez-la avec **Flèche** (A), ou reliez deux formes à l’aide de
**Relier**.

**Question :** L’alignement ne s’affiche pas lors de l’ajout d’une annotation à une forme.

Réponse : Les annotations dans les formes sont toujours centrées sur la page. L’
alignement n’est disponible que pour les textes libres. Si vous avez besoin d’un texte aligné à gauche ou
en haut dans une forme, placez un texte libre par-dessus et
regroupez les deux.

**Question :** Les options « Relier » ou « Même largeur » sont désactivées.

Réponse : **Relier** nécessite exactement deux formes sélectionnées (rectangle,
ellipse, losange, texte libre, image ou icône) ; les lignes, les flèches et les éléments désactivés
ne comptent pas. **« Même largeur »** et **« Même hauteur »** nécessitent au moins
deux formes, images ou textes individuels ; les groupes, les lignes et les flèches ne comptent
pas.

**Question :** Ctrl+Z ne permet pas d’annuler l’insertion d’une icône ou d’un bloc.

Réponse : L’éditeur insère les icônes, les blocs et les images dans le graphique lui-même,
et non en tant qu’étape de dessin de la surface ; il remplace également les icônes de la même manière. Cela s’applique également au **formatage du texte**,
**le gras** et **l’alignement vertical**. Annulez ces étapes à l’aide de la
commande **Annuler** en haut de la fenêtre.

**Question :** Un cadre de texte provenant d’InDesign apparaît plus bas sur la zone que sur la page.

Réponse : À l’ouverture, la zone affiche un texte libre dont la hauteur correspond uniquement à celle
de ses lignes. La hauteur de son cadre reste néanmoins enregistrée, et la
page aligne le texte à l’intérieur (**Alignement vertical**). Le cadre
est conservé même en cas de déplacement, de rotation, de duplication et avec l’option **Largeur identique**
; le texte est alors simplement réenchaîné. L’option **Hauteur identique** rend le texte
aussi haut que l’élément le plus haut sélectionné.

**Question :** Dans l’onglet « Mobile », la barre d’outils est verrouillée.

Réponse : Il n’existe pas encore de mise en page mobile distincte ; l’onglet affiche la
mise en page pour ordinateur de bureau réduite. Cliquez sur **Créer une version mobile personnalisée**.
</name>