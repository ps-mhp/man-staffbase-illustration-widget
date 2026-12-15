# Paramètres

La boîte de dialogue de configuration du widget ne comporte qu'un seul bouton : **Modifier l'illustration**.
Il ouvre la fenêtre plein écran **Modifier l'illustration**, dans
laquelle toutes les modifications sont effectuées. La fenêtre s'ouvre également automatiquement lorsque vous accédez aux
paramètres. Le bouton **Appliquer** enregistre l'ensemble des modifications dans le
champ `illustration`.

## Structure de la fenêtre

| Zone | Contenu |
| --- | --- |
| En-tête | Nom du widget, état (« 1 élément modifié · 1 image sans fichier »), Annuler/Rétablir, bouton de basculement **Éditeur · Bureau · Tablette · Mobile** pour l’aperçu, Aide, **Annuler** et **Appliquer**. |
| Centre | Les onglets **Ordinateur de bureau** et **Mobile**, à côté **Importer depuis InDesign (.idml)** ; en dessous, la barre d’outils (voir [Barre d’outils](toolbar.md)) et la zone de dessin. |
| À droite | **Paramètres** de la mise en page sélectionnée et de l’ensemble du graphique. |

**Annuler** et **Rétablir** dans l’en-tête annulent toutes les étapes d’édition,
y compris les paramètres modifiés ; Ctrl+Z sur la zone de travail n’annule que
les étapes de dessin. Les icônes, modules et images insérés ou remplacés, ainsi que
le **formatage du texte**, le **gras** et l’**alignement vertical** de la barre d’outils
ne peuvent être annulés que par la commande **Annuler** en haut de la fenêtre. Les libellés dans les formes reçoivent un identifiant fixe à chaque
mise à jour de la zone ; les anciennes étapes Ctrl+Z pour
ces libellés ne sont alors plus effectives.

## Paramètres à droite

| Paramètre | Section | Description |
| --- | --- | --- |
| Largeur (px), Hauteur (px) | Zone de dessin Bureau / Mobile | Taille de la zone de la mise en page sélectionnée. Le graphique est toujours redimensionné sur la page en fonction de la largeur disponible ; les chiffres déterminent le rapport hauteur/largeur et la taille relative de la police. Les nouvelles zones mesurent 1 000 × 600 px. |
| Couleur d’arrière-plan | Zone de dessin | Couleur derrière tous les éléments, selon la mise en page. **Aucune** rend la zone transparente. |
| Image d'arrière-plan | Zone de dessin | Une image de la médiathèque qui remplit la zone, selon la mise en page. Sélectionnée via **Choisir une image d'arrière-plan** (puis **Modifier l'image d'arrière-plan**), supprimée via **Supprimer l'image d'arrière-plan**. |
| Masqué sur mobile | uniquement dans l’onglet Mobile | Éléments qui n’apparaissent que sur le bureau, chacun avec **Afficher à nouveau**. Pour cela, si nécessaire, répondre à la question « Reprendre 2 nouveaux éléments du bureau ? » en cliquant sur **Reprendre**. |
| Images sans fichier | s’affichent si nécessaire | Images qui ne disposent pas encore de fichier dans la médiathèque, par exemple après une importation ; sélectionnez-les individuellement via **Sélectionner un fichier**. Elles restent vides sur la page. |
| Formats de texte | Formats de texte | La taille de police en px pour chaque format de paragraphe (champ « ‹Format› : taille de police (px) »), pour tous les textes de ce format. |
| Si l’image devient trop étroite | Affichage | `Redimensionner` (par défaut) : l’image est encore réduite. `Lien « Afficher l’infographie »` : à la place de l’image, une vignette apparaît qui l’ouvre en plein écran. |
| Mise en page mobile à partir de (px) | Affichage | À partir de quelle largeur du widget la mise en page mobile s’applique. Valeur par défaut : 600. Sans mise en page mobile, cette option n’a aucun effet. |
| Texte alternatif | Affichage | Décrit l’image pour les lecteurs d’écran. Les textes de l’image restent en outre lisibles sous forme de texte. |

## Ce qui est traduit

La traduction automatique couvre tous les textes de l’infographie, le
texte alternatif et les descriptions des images. La position, la taille et les couleurs
restent inchangées ; un texte traduit plus long est renvoyé à la ligne
automatiquement. S'il ne tient plus, la page réduit la taille de la police jusqu'à 75 % ;
ce qui dépasse alors reste visible (voir [Directives pour les
infographies](vorgaben.md)).
