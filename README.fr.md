# Web Drawing Toolkit (Firefox)

Extension Firefox (WebExtension) qui ajoute un panneau brouillon à droite et permet de dessiner sur toute la page, sur n’importe quel site web.

## Fonctionnalités

- Bouton flottant `✏️ Brouillon`.
- Panneau latéral droit avec les outils.
- Switch On/Off pour revenir au mode souris normal.
- Réglage de la couleur et de la taille du pinceau.
- Mode gomme et bouton pour tout effacer.
- Dessin en superposition sur toute la page.

## Lancer en mode développeur (Firefox)

1. Ouvre `about:debugging`.
2. Clique sur **This Firefox**.
3. Clique sur **Load Temporary Add-on...**.
4. Sélectionne `manifest.json` dans ce projet.
5. Ouvre un site `http` ou `https` et clique sur `✏️ Brouillon`.

## Notes

- L’extension ne fonctionne pas sur les pages restreintes (`about:*`, pages internes Firefox).
- Après une modification de code, recharge l’extension depuis `about:debugging`.