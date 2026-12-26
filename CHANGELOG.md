# Changelog

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions [SemVer](https://semver.org/lang/fr/).

## [1.9.1] - non publiée
### Corrigé
- Noclip et entraînement : désactiver l'option juste avant la fin ne valide plus le niveau, les pièces ni le record. Une tentative est marquée dès que l'option a été activée et ne redevient valable qu'après un nouveau départ depuis le début.

## [1.9.0] - non publiée
### Ajouts
- Pièces secrètes : 3 par niveau (18 au total), posées sur une trajectoire vérifiée franchissable ; elles ne comptent qu'à la fin du niveau, hors entraînement et noclip.
- Défi du jour : un niveau généré chaque jour à partir d'une graine vérifiée franchissable.
- Installation en application et jeu hors ligne (manifeste, service worker, icônes) sur GitHub Pages.
- Succès : Chasseur, Collectionneur, Chasseur de trésors, Rendez-vous, Régulier.
- Couleurs à débloquer : Soleil, Spectre, Quotidien.
- Outils : tools/coins.js, tools/daily-seeds.js.

## [1.8.0] - non publiée
### Ajouts
- 3 formes au choix pour chacun des 8 modes (Options → Forme), 24 designs en tout.
- 8 nouvelles couleurs de héros à débloquer avec des succès (Lave, Abysse, Orage, Forêt, Bonbon, Menthe, Obsidienne, Platine).
### Changements
- Nouveaux designs par défaut pour Spider (corps cube, pattes anguleuses, crocs) et Swing Copter (ailes à réaction qui battent).

## [1.7.1] - non publiée
### Changements
- Sprites des modes : contours plus épais et cube biseauté pour une meilleure lisibilité (rendu uniquement).

## [1.7.0] - non publiée
### Changements
- Nouveaux designs pour les 8 modes (Cube, Ship, Ball, UFO, Wave, Robot, Spider, Swing Copter) : reflets, flamme du Ship, engrenage du Ball, lumières de l'UFO, antenne du Robot, quatre yeux et huit pattes du Spider, patins du Swing Copter.
- Rendu uniquement : hitboxes et physique inchangées.

## [1.6.2] - non publiée
### Changements
- Le mode « Araignée » s'appelle maintenant « Spider ».

## [1.6.1]
### Corrections
- Collisions : percuter un bloc de face tue maintenant le joueur ; auparavant le cube (et le Ship, l'UFO, le Swing Copter dans Tempête) remontait sur un bloc posé au sol au lieu de mourir. On n'atterrit (ou ne se cogne au plafond) que si le bord est dans la tolérance de la boîte bleue. Les 7 niveaux restent franchissables.
- Entraînement : désactivé automatiquement à chaque nouveau niveau ; les points de contrôle sont visibles dans le décor (losange et ligne pointillée, le dernier est en surbrillance).
- Statistiques et succès : migration des records déjà enregistrés (100 % = niveau terminé), compteur de tentatives, un succès par niveau et « Opiniâtre » ; une notification résume les succès débloqués d'un coup.
### Changements
- Modes renommés : Cube, Ship, Ball, UFO, Wave, Robot, Araignée, Swing Copter (à la demande de l'utilisateur).
- Tests : 5 tests de régression (bloc 1×1, mur bas en Ship, UFO et Swing Copter).
### Problèmes connus
- Les anciens totaux de sauts, d'échecs et de temps de jeu ne peuvent pas être reconstitués : seuls les niveaux terminés le sont. Les records sont propres à chaque adresse (GitHub Pages et claude.ai ont des données séparées).

## [1.6.0]
### Nouveautés
- Options : volumes musique et effets séparés, réduction des flashs et tremblements, contraste élevé, limite d'images par seconde (30 / 60), touche de saut supplémentaire au choix, 6 palettes de couleurs pour le héros ; tout est mémorisé.
- Manette : un bouton (A, B, X ou Y) fait sauter, avec horodatage des appuis.
- Statistiques (victoires, échecs, sauts, temps de jeu) et 8 succès avec notification.
### Problèmes connus
- Pas encore de pièces secrètes, de traînées ou d'effets de mort personnalisables, ni de réglage de toutes les touches.

## [1.5.0]
### Nouveautés
- Éditeur : zoom (boutons, touches + et -, Ctrl+molette), repères de rythme calés sur les temps de la musique du jeu (bouton Rythme).
- Format de niveau JSON versionné (`format`, `version`), avec export (éditeur et menu) et import ; validation stricte (types, bornes, whitelist d'objets, taille) et aucun code exécuté ; les anciens codes `CR1.` restent importables.
- Tests : aller-retour sans perte et rejet de 13 types de contenus invalides.
### Problèmes connus
- Les repères de rythme n'ont pas de réglage de BPM ni de décalage : ils suivent le temps fixe du jeu (2,2 blocs). Pas de calques, groupes ni canaux de couleur.

## [1.4.0]
### Nouveautés
- Mode entraînement (touche P ou bouton) : points de contrôle manuels (C), retrait du dernier (Z) et automatiques (toutes les 3 s au sol). Chaque point restaure tout l'état : position, vitesse, mode, gravité, taille, objets déjà utilisés, horloge de simulation et musique. Aucun record n'est enregistré en entraînement.
- Test automatique : après restauration, le futur est identique à l'octet près.
### Problèmes connus
- Pas de repères visuels des points de contrôle dans le décor, pas de réglage de latence audio ni d'horloge musicale de référence (la musique suit la position du joueur).

## [1.3.0]
### Nouveautés
- Identité originale : modes renommés (Saut, Vol, Bascule, Impulsion, Zigzag, Saut chargé, Téléportation, Dérive), orbes devenues « anneaux » et pads « ressorts » avec des noms et une palette propres.
- Références à un autre jeu retirées du jeu, du README et du texte de recherche ; origine des valeurs de physique expliquée dans `CREDITS.md`.
### Problèmes connus
- Les modificateurs « miroir » et « duo » ne sont pas encore implémentés.

## [1.2.0]
### Nouveautés
- Simulation fixe à 240 Hz (au lieu de 120 Hz), indépendante de la fréquence d'affichage.
- Entrées horodatées : un appui est appliqué au bon pas de simulation, même plus court qu'un pas ; les trajectoires sont identiques à 30, 60, 144 et 240 FPS (test automatique).
- Code découpé dans `src/` (config, core, ui, head/tail) et assemblé en un seul `index.html` par `npm run build` ; les constantes de physique sont toutes dans `src/config.js`.
- Outils : `tools/calibrate.js` (recalage des hauteurs de saut), `tools/verify-levels.js`.
### Corrections
- Hauteurs de saut recalées au nouveau pas (cube 2,13 blocs, mini 1,36, OVNI 1,57, robot 3,52) ; les 7 niveaux restent franchissables.
### Problèmes connus
- Pas encore de collision continue (balayée) ni de pentes : à 240 Hz le déplacement maximal par pas reste inférieur à la plus petite hitbox, un test vérifie qu'un pique n'est jamais traversé à toutes les vitesses.

## [1.1.1]
### Corrections
- Changement de taille ou de mode : le joueur garde le côté posé et reste dans le niveau (plus de mort à tort de mini vers normal).
- Fichier `owner.png` retiré du dépôt.
### Ajouts
- Version affichée dans le menu, `CHANGELOG.md`, `CREDITS.md`, `.gitignore`, `package.json`.
- Tests automatisés (`npm test`) et vérification de syntaxe/version (`npm run lint`).
- Intégration continue GitHub Actions (lint et tests à chaque push et pull request).
### Problèmes connus
- Les entrées ne sont pas encore horodatées au pas de simulation (prévu en 1.2.0).
- Pas de collision continue entre deux pas, pas de pentes (prévu en 1.2.0).

## [1.1.0]
### Nouveautés
- Niveaux dynamiques Orage et Tempête, physique affinée par vitesse, outils d'éditeur (dupliquer, miroir, tout sélectionner), noclip.
