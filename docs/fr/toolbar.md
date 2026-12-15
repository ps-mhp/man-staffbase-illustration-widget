# Barre d'outils

La barre d'outils se trouve au-dessus de la zone de dessin, sous les onglets
**Bureau** et **Mobile**. Elle est divisée en groupes : **Outils**,
**Style**, **Disposition**, **Insérer**, **Blocs** et, à droite,
**Affichage**. Un bouton qui ne correspond pas à la sélection est grisé et désactivé.
Dans l’onglet **Mobile** sans mise en page mobile spécifique, toute la barre est désactivée.

Les infobulles indiquent les raccourcis clavier ; ceux-ci s’appliquent à la zone de dessin. Sur
Mac, appuyez sur ⌘ à la place de Ctrl et sur ⌥ à la place d’Alt.

## Outils

| Bouton | Raccourci | Effet |
| --- | --- | --- |
| **Sélection** | V | Sélectionner et déplacer des éléments. Pour en sélectionner plusieurs, utilisez Maj+clic ou tracez un cadre. |
| **Main** | H | Déplacer la vue sans rien sélectionner. |
| **Rectangle**, **ellipse**, **losange** | R, O, D | Tracer une forme sur la surface. |
| **Ligne**, **flèche** | L, A | Tracer une ligne ou une flèche. Si une flèche commence ou se termine sur une forme, elle s'y accroche. |
| **Relier** | – | Relie deux formes sélectionnées à l'aide d'une flèche ancrée, de la première à la seconde. La flèche est ensuite sélectionnée. |
| **Texte** | T | Cliquer sur la zone et écrire. |
| **Insérer une image** | – | Placer une image de la médiathèque au centre de la zone. L'image est alors sélectionnée. |
| **Conserver l'outil** | Q | L'outil reste actif après le dessin ; sinon, la barre revient à la **sélection**. |

L'outil actif est mis en surbrillance, même si vous l'avez sélectionné à l'aide d'un raccourci
clavier.

**Relier** n'est actif que si exactement deux formes sont sélectionnées :
rectangles, ellipses, losanges, textes libres, images ou icônes. Les lignes, les flèches
et les éléments verrouillés ne comptent pas. Sélectionnez la première forme en cliquant dessus et
la seconde avec Maj+clic. Lorsqu’un cadre est tracé, la flèche
va de la forme inférieure à la forme supérieure. Une flèche ancrée suit lorsque vous
déplacez l’une des formes.

## Style

Ce groupe n’affiche que les options correspondant à la sélection. En l’absence de sélection, il affiche les options correspondant à l’
outil de dessin sélectionné et configure ainsi l’élément suivant.
Si les éléments sélectionnés ont des valeurs différentes, aucun bouton n’est activé
(« mixte ») ; un clic s’applique alors à tous les éléments concernés.

| Commande | s'applique à | Remarque |
| --- | --- | --- |
| **Ligne et texte** (couleur) | tous les éléments | Couleur de la ligne et du texte. Une icône prend cette couleur. Les couleurs MAN apparaissent en haut ; toute autre couleur peut être choisie librement. |
| **Remplissage** (couleur) | Rectangle, ellipse, losange | Couleur de la surface d’une forme. |
| **Épaisseur du trait** : fin, moyen, épais | Formes avec trait, lignes, flèches | Les valeurs intermédiaires, provenant par exemple d’InDesign, indiquent que le bouton suivant est activé. Un clic définit la valeur du bouton. |
| **Type de trait** : continu, pointillé | Lignes, flèches | |
| **Coins** : anguleux, arrondis | Rectangles | |
| **Pointe de flèche au début**, **Pointe de flèche à la fin** | Flèches | La pointe est toujours un triangle rempli. |
| **Liaison** : Droite, À angle droit | Flèches | En mode « À angle droit », la flèche forme des angles. Les extrémités ancrées se déplacent alors vers le centre de la face suivante de leur forme. |
| **Format de texte** | textes libres, légendes dans des formes | La liste indique les formats de texte du graphique avec leur taille, par exemple « Infographie_Texte (14 px) ». La police suit ensuite ce format. |
| **Gras** | textes libres, légendes dans des formes | Désactivé si le format de texte est déjà en gras. |
| **Alignement horizontal** : aligné à gauche, centré, aligné à droite | textes libres | |
| **Alignement vertical** : en haut, au centre, en bas | textes libres | |

Restrictions :

- Les **pointes de flèche** ne s’appliquent qu’aux flèches, pas aux lignes. Pour obtenir une ligne
  avec une pointe, dessinez une flèche.
- L'option **« Perpendiculaire »** n'est disponible que pour les flèches.
- L'**alignement** n'est disponible que pour les textes libres. Les annotations dans les formes
  sont toujours centrées sur la page.
- Les options **Format du texte**, **Gras** et **Alignement vertical** sont désactivées
  tant que vous modifiez un texte. Cliquez à côté du texte pour
  terminer la saisie.
- La barre d’outils ne propose pas d’opacité, de motif de remplissage, de dessin à la main, d’autres polices ni d’autres
  pointes de flèche, car la page ne peut pas les dessiner
  (voir [FAQ](faq.md)).

## Organisation

| Commande | Raccourci | Effet |
| --- | --- | --- |
| **Calque** (menu) | – | **Tout devant**, **Un calque vers l'avant**, **Un calque vers l'arrière**, **Tout derrière**. La zone de dessin et l’image d’arrière-plan restent toujours tout à l’arrière. |
| **Aligner** (menu) | Ctrl+Maj+touche fléchée | **À gauche**, **Centré horizontalement**, **À droite**, **en haut**, **centré verticalement**, **en bas**. Plusieurs éléments s’alignent les uns par rapport aux autres, tandis qu’un élément isolé ou un groupe isolé s’aligne par rapport à la zone de dessin. Les raccourcis s’appliquent à gauche, à droite, en haut et en bas. |
| **Répartir horizontalement**, **Répartir verticalement** (dans le menu Aligner) | Alt+H, Alt+V | Espaces égaux entre les éléments, à partir de trois éléments. |
| **Même largeur**, **Même hauteur** (dans le menu Aligner) | – | Toutes les formes, images et textes sélectionnés prennent la largeur ou la hauteur du plus grand d’entre eux. Le coin supérieur gauche reste fixe. Les textes s’ajustent immédiatement à la nouvelle largeur tout en conservant leur cadre ; **Hauteur identique** augmente également la hauteur d’un texte libre. |
| **Pivoter de 90°** | – | Dans le sens des aiguilles d’une montre. Un élément pivote autour de son centre, un groupe autour de son centre, plusieurs éléments ensemble autour du centre de la sélection. |
| **Dupliquer** | Ctrl+D | Copie décalée de 10 px ; la copie est ensuite sélectionnée. Les textes copiés conservent la hauteur de leur cadre. |
| **Supprimer** | Suppr | Supprime la sélection. Dans l’onglet **Mobile**, cela masque les éléments uniquement sur mobile. |

À noter :

- Un **groupe** sélectionné compte pour un seul élément : il est
  aligné, réparti, pivoté et dupliqué dans son ensemble.
- Les options **Même largeur** et **Même hauteur** nécessitent au moins deux
  formes, images ou textes distincts. Les groupes, lignes et flèches restent tels quels
 .
- Les éléments **verrouillés** ne sont pas pris en compte et ne se déplacent pas.
- Les flèches et les lignes **ancrées** suivent leurs formes.
- Une option de menu qui n’a aucun effet est verrouillée, par exemple **Mettre au premier plan**
  pour l’élément situé tout en haut.

## Insérer

| Commande | Raccourci | Effet |
| --- | --- | --- |
| **Insérer une icône** (menu) | – | Ouvre l’explorateur d’icônes avec la fonction de recherche et l’historique « Récemment utilisés ». Un clic sélectionne une icône, un double-clic ou **Insérer** l’insère. L’icône s’affiche au centre de la zone visible, avec une taille de 48 px, dans la dernière couleur de ligne sélectionnée (sinon anthracite MAN), et reste ensuite sélectionnée. |
| **Remplacer l’icône** (menu) | – | Apparaît à la place de **Insérer une icône** lorsqu’une seule icône est sélectionnée. L’icône actuelle est présélectionnée dans l’Explorateur d’icônes ; un double-clic ou **Remplacer** permet de la remplacer. La couleur, le centrage, la hauteur, la rotation, le regroupement et le verrouillage restent inchangés ; la largeur s'adapte à la forme de la nouvelle icône. |
| **Regrouper** | Ctrl+G | Regroupe au moins deux éléments sélectionnés en un seul groupe. Activé lorsqu'un groupe est sélectionné. |
| **Dégrouper** | Ctrl+Maj+G | Dégroupe le groupe sélectionné. |
| **Verrouiller** | Ctrl+Maj+L | Les éléments verrouillés ne peuvent plus être sélectionnés, déplacés ni réorganisés. Appuyez sur cette combinaison lorsque tous les éléments sélectionnés sont verrouillés ; un clic permet alors de les déverrouiller. |
| **Tout déverrouiller** | – | Uniquement sans sélection et si un élément est verrouillé : déverrouille tous les éléments et les sélectionne. |

- Un clic sur un élément d’un groupe sélectionne l’ensemble du groupe. Un
  double-clic sélectionne l’élément individuellement.
- Vous pouvez modifier la couleur d’une icône via **Ligne et texte** dans le groupe **Style**.
- Les groupes et le verrouillage ne s’appliquent que dans l’éditeur et par mise en page. La page affiche les
  éléments comme s’ils n’étaient pas verrouillés.

## Blocs

**Blocs** permet d’insérer des modèles d’infographies prêts à l’emploi. Chaque entrée du menu
affiche un petit aperçu.

| Bloc | Contenu |
| --- | --- |
| **Indicateur** | Grand chiffre avec légende |
| **Séquence d'étapes** | Trois étapes numérotées avec des flèches |
| **Ligne du temps** | Ligne avec quatre repères, une date et du texte |
| **Légende** | Trois points de couleur avec du texte |
| **Légende** | Remarque dans un cadre avec une flèche |
| **Tuile d’icône** | Icône avec titre et texte sur une tuile |
| **Comparaison** | Deux colonnes avec un titre et des points |

- Le bloc apparaît au centre de la zone visible de l’onglet sélectionné
  sous forme de groupe aux couleurs de MAN, et est alors sélectionné.
- Les textes sont des espaces réservés tels que « Indicateur » ou « Description ». Un
  double-clic sélectionne une partie du bloc, un autre double-clic sur
  un texte permet de le modifier. Les espaces réservés sont traduits avec la page
  comme n’importe quel autre texte.
- Les textes utilisent les formats de texte `Infografik_Head` et `Infografik_Text`.
  Si l’un d’entre eux manque, le module le crée (28 px en gras ou 14 px). Les formats
  existants restent inchangés.
- Dans les mises en page étroites, par exemple dans l’onglet **Mobile**, les éléments de
  **Chaîne d’étapes**, **Ligne du temps** et **Comparaison** s’affichent les uns sous les autres.
- Pour remplacer l’icône de la **tuile d’icône**, double-cliquez dessus
  pour la sélectionner individuellement, puis cliquez sur **Remplacer l’icône**. Le groupe est
  conservé.

## Affichage

| Bouton | Raccourci | Effet |
| --- | --- | --- |
| **Réduire**, **Agrandir** | Ctrl+−, Ctrl++ | Zoom par paliers de 10 %. |
| Affichage du pourcentage | Ctrl+0 | Affiche le niveau de zoom ; un clic le réinitialise à 100 %. |
| **Tout ajuster** | Maj+1 | Affiche tous les éléments, avec un zoom maximal de 100 %. |
| **Grille** | Ctrl+' | Affiche ou masque la grille ; les éléments s'y alignent. |
| **Alignement** | Alt+S | Les éléments s’alignent sur d’autres éléments. |

La grille et l’alignement sont incompatibles. L’affichage ne modifie en rien le
graphisme.

## Annuler

La barre ne dispose pas de boutons dédiés à l’annulation. **Annuler** et
**Rétablir** en haut de la fenêtre permettent d’annuler chaque étape.

La combinaison Ctrl+Z sur la zone de travail annule les étapes de dessin et la plupart des étapes de la
barre d’outils, telles que les couleurs, le trait, l’agencement, le regroupement, le verrouillage et
la fusion. Les icônes, modules et images insérés ou remplacés, ainsi que le **formatage du texte**,
le **gras** et l'**alignement vertical** ne peuvent être annulés qu'à l'aide de la commande **Annuler** située en haut de la
fenêtre.
