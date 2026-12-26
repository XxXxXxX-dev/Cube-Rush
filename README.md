# Cube Rush

Un jeu de plateforme à défilement automatique en une seule page HTML (canvas, aucune dépendance).
**Jouer en ligne : https://xxxxxxx-dev.github.io/cube-rush/** (une fois GitHub Pages activé, voir plus bas). Ou ouvre `index.html` dans un navigateur.

## Contenu

- 6 niveaux (Néon, Pulse, Vertige, Zénith, et les dynamiques Orage et Tempête qui enchaînent modes, vitesses et tailles) et un Laboratoire qui fait défiler les 8 modes.
- 8 modes : Cube, Ship, Ball, UFO, Wave, Robot, Spider, Swing Copter.
- Orbes (jaune, rose, rouge, bleue, verte, noire, dash, dash 45°), pads, portails de gravité, de vitesse, de taille et de mode.
- Éditeur de niveaux : palette avec aperçus, sélection, copier-coller, annuler/rétablir, mini-carte, test immédiat.
- 3 pièces secrètes par niveau, un défi du jour (niveau différent chaque jour), 3 formes par mode et des couleurs à débloquer avec les succès.
- Installable comme application et jouable hors ligne depuis la page GitHub Pages (menu du navigateur → Installer / Ajouter à l'écran d'accueil).
- Sauvegarde locale des niveaux et partage par code (`Code` puis `Importer un code`).

## Commandes

| Action | Touche |
| --- | --- |
| Sauter / voler / agir | Espace, flèche haut, W, clic ou toucher |
| Afficher les hitbox | H |
| Noclip (traverser piques, scies et murs, sans mourir) | N ou bouton Noclip |
| Entraînement (P), point de contrôle (C), retirer le dernier (Z) | P, C, Z |
| Options, statistiques et succès | boutons du menu |
| Menu | Échap |

Avec le noclip actif, aucun meilleur score n'est enregistré.

Dans l'éditeur : Ctrl+Z / Ctrl+Y (annuler, rétablir), Ctrl+C / Ctrl+V (copier, coller), Suppr, R (retourner piques et pads), flèches (déplacer la sélection ou la vue), Ctrl+A (tout sélectionner), Ctrl+D (dupliquer à droite), M (miroir horizontal), F (miroir vertical).


## Physique

Le jeu est un « auto-runner » à un bouton. 1 bloc = 60 px, vitesses de 8,4 / 10,4 / 12,9 / 15,6 / 19,2 blocs par seconde, saut du mode Saut de 2,13 blocs, simulation fixe à 240 Hz. Hitbox de danger réduite et boîte centrale plus petite pour les blocs : atterrir dessus est sûr, les percuter de face est mortel.
Toutes les constantes sont dans `src/config.js`. Elles ont d'abord été ajustées d'après des mesures publiées d'un jeu du même genre (voir `CREDITS.md`) ; `node tools/calibrate.js` les recale si on les modifie.

## Développement

- Le code source est dans `src/`. `npm run build` assemble `index.html` (le fichier à ouvrir ou à publier).
- `npm test` : tests de physique (hauteurs de saut, déterminisme, FPS identiques) ; `npm run lint` : build à jour, syntaxe, version.
- `npm run test:levels` : vérifie avec des solveurs que chaque niveau est franchissable (plusieurs minutes).
- Les constantes de physique sont dans `src/config.js` ; `node tools/calibrate.js` recale les hauteurs de saut si le pas change.

