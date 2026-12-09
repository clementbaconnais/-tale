# Étale

Prototype d'application de pêche en mer : cartes marines, météo, marée, indice par espèce, carnet de prises.

En ligne : https://clementbaconnais.github.io/-tale/

## Développement

Le code source est découpé dans `src/` :

- `src/shell.html` : la structure de la page ;
- `src/styles.css` : les styles ;
- `src/js/NNN-nom.js` : un fichier par partie de l'app, concaténés dans l'ordre des numéros.

Après une modification : `python3 tools/build.py` reconstruit `index.html` (un seul fichier, qui marche hors ligne), puis `cd tests && npm install && npm test`.
Les mêmes vérifications tournent automatiquement sur GitHub à chaque envoi (onglet Actions).

- `proto/maplibre.html` : prototype de carte vectorielle (MapLibre), indépendant de l'app.
- `docs/synchro.md` : activer la synchronisation du carnet entre appareils.
