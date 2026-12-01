# « How to build a donut chart in less than 45 seconds » (010) — short vertical

> **Archive de la version verticale** (short 1080×1920, `videos_fr/`). La version horizontale de la playlist Débutant est à la racine du projet. Pour rejouer celle-ci : `moteur.js projets/<slug>/vertical` (même `preparer_donnees.py`, à la racine), Xvfb 2400×2700.

Livré : `videos_fr/Un graphique en anneau en moins de 45 secondes - FR (doublage Clémence).mp4` (1080×1920, 40,05 s, voix Clémence, sans sous-titres).
Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/`.

## Particularités de ce format
- L'original est un **short vertical** : fenêtre de navigateur **en portrait** (966×1602 px dans le cadre, rapport 0,60) posée sur un
  fond bleu `#4F9CE2`, cinq zooms ×1,66, face cam plein cadre (0-3,65 s) puis bulle ronde, sous-titres mot à mot incrustés.
- Rejoué avec un viewport **1000×1658 CSS** (même rapport), DPR 1,5, Xvfb **2400×2700** (la fenêtre Chromium fait 1000×1745 CSS).
- Montage : `montage.sortie = [1080, 1920]`, `montage.fond = "#4F9CE2"`, `fin_logo.fond`, fenêtre à 966 px de large, 159 px du haut
  (options génériques ajoutées à `composer.py`).
- Face cam remplacée par une carte titre (`carte_intro.py` : titre FR + anneau réel de la prise) ; pas de bulle face cam ; pas de sous-titres incrustés.

## Données
`preparer_donnees.py` crée un **modèle SQL « Commandes »** (colonnes du jeu « Superstore » traduites, 8 lignes littérales) dont les
totaux par région sont ceux de l'original (Ouest 725 457,82 ; Est 678 781,24 ; Centre 501 239,89 ; Sud 391 721,91 ; total 2 297 200,86).
Il règle aussi le format des nombres de l'instance (« 2 297 200,86 »). `--reset` supprime les questions créées par une prise.

## Écarts de version / volontaires
- Sélecteur de données 0.65 en mini-menu : « Nos analyses » → « Commandes » (étape en plus, faite en 0,5 s).
- Devise : **euro** (étape « Unité de devise » → « Euro » en plus, 26,3-26,95 s) ; Metabase affiche « €725 458 ».
- Accueil « Salut, Alex » (barre latérale fermée avant la prise, comme l'original).
- Couleurs des parts automatiques (Ouest bleu, Est turquoise, Centre rouge, Sud violet ≠ original).

## Rejouer
```bash
Xvfb :99 -screen 0 2400x2700x24 -nolisten tcp &
python3 projets/how-to-build-a-donut-chart-in-less-than-45-seconds/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-build-a-donut-chart-in-less-than-45-seconds)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-build-a-donut-chart-in-less-than-45-seconds --record travail/<slug>/raw.mkv
```
`anchors_reference.json` / `raw_reference.t0` : anchors et t0 de la prise livrée (prise 3).
