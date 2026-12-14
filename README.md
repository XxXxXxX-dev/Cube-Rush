# Cube Rush

Un jeu de plateforme à défilement automatique inspiré de Geometry Dash, en une seule page HTML (canvas, aucune dépendance).
**Jouer en ligne : https://xxxxxxx-dev.github.io/cube-rush/** (une fois GitHub Pages activé, voir plus bas). Ou ouvre `index.html` dans un navigateur.

## Contenu

- 6 niveaux (Néon, Pulse, Vertige, Zénith, et les dynamiques Orage et Tempête qui enchaînent modes, vitesses et tailles) et un Laboratoire qui fait défiler les 8 modes.
- 8 modes : cube, vaisseau, boule, OVNI, onde, robot, araignée, planeur.
- Orbes (jaune, rose, rouge, bleue, verte, noire, dash, dash 45°), pads, portails de gravité, de vitesse, de taille et de mode.
- Éditeur de niveaux : palette avec aperçus, sélection, copier-coller, annuler/rétablir, mini-carte, test immédiat.
- Sauvegarde locale des niveaux et partage par code (`Code` puis `Importer un code`).

## Commandes

| Action | Touche |
| --- | --- |
| Sauter / voler / agir | Espace, flèche haut, W, clic ou toucher |
| Afficher les hitbox | H |
| Noclip (traverser piques, scies et murs, sans mourir) | N ou bouton Noclip |
| Menu | Échap |

Avec le noclip actif, aucun meilleur score n'est enregistré.

Dans l'éditeur : Ctrl+Z / Ctrl+Y (annuler, rétablir), Ctrl+C / Ctrl+V (copier, coller), Suppr, R (retourner piques et pads), flèches (déplacer la sélection ou la vue), Ctrl+A (tout sélectionner), Ctrl+D (dupliquer à droite), M (miroir horizontal), F (miroir vertical).

Physique : vitesses de saut du cube, de la boule et du robot selon la vitesse (0,5× à 4×) d'après GD 2.1, orbes rose 0,72, rouge 1,38, bleue 0,4, verte ×1, pad bleu 0,57, pad rouge 1,79.

## Physique

Les valeurs viennent du jeu d'origine : 1 bloc = 30 unités, vitesses de 8,372 / 10,386 / 12,914 / 15,6 / 19,2 blocs par seconde,
saut du cube de 2,13 blocs, hitbox rouge de 30 unités et boîte bleue de 9 unités contre les blocs.
La physique des modes reprend les constantes décompilées (gravité par mode, vitesses maximales, clics).
Quelques valeurs sont ajustées d'après les hauteurs de saut publiées (OVNI, robot, accélérations du vaisseau).

Sources : [portails](https://geometry-dash.fandom.com/wiki/Portals),
[hitbox](https://boomlings.dev/reference/player_physics/hitboxes),
[modes de jeu](https://boomlings.dev/reference/player_physics/gamemodes),
[décompilation](https://github.com/camila314/gdp).

## Outils de vérification

Le dossier `tools/` contient des scripts Node qui simulent le moteur du jeu :

- `node tools/bot.js index.html chunks 10.39` teste que chaque segment généré est franchissable à une vitesse donnée.
- `node tools/bot.js index.html level 0 1 60` cherche un seed franchissable pour le niveau 0.
- `node tools/beam.js index.html 4` vérifie que le Laboratoire (tous modes) est franchissable.
- `node tools/measure.js index.html` mesure les hauteurs de saut de chaque mode.

## Publier en ligne

Dans les réglages du dépôt, Pages, choisis la branche `main` à la racine : le jeu sera jouable à l'adresse donnée par GitHub.

## Mode créateur (propriétaire)

Clique 5 fois de suite sur le titre « Cube Rush » du menu. Au premier usage, choisis un mot de passe (mémorisé dans ton navigateur). Ensuite, chaque niveau de « Mes niveaux » a un bouton « Ajouter au jeu » : tu choisis son nom et sa difficulté, et il apparaît parmi les niveaux du jeu de base. Ces niveaux sont stockés dans ton navigateur uniquement, personne d'autre ne les voit (le jeu n'a pas de serveur). Bouton « Retirer » pour les enlever, « Verrouiller » pour quitter le mode.

### Rendre un niveau permanent pour tout le monde

En mode créateur, « Exporter mes niveaux du jeu » donne un texte (une ligne par niveau : `nom|difficulté|code`). Ce texte se passe à `node tools/bake.js index.html lignes.txt`, qui range les niveaux dans `BAKED` de `index.html` : ils sont alors dans le dépôt et jouables par tous, y compris sur GitHub Pages.
