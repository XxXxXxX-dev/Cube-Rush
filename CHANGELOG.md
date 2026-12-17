# Changelog

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions [SemVer](https://semver.org/lang/fr/).

## [1.1.1] - non publiée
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
