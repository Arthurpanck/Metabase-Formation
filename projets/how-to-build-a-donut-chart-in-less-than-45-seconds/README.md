# « How to build a donut chart in less than 45 seconds » (010) — version horizontale

Livré : `videos_fr_entreprise/1-debutant/11 - Graphique en anneau dans Metabase en moins de 45 secondes.mp4`
(1920×1080, 30 i/s, **39,8 s**, voix Clémence `eleven_v4`, −16,3 LUFS, sans sous-titres, sans carte de fin).
Metabase **0.65.8** (fr), glossaire `i18n/metabase-v0.65.8/` (extrait par `outils/i18n/extraire_i18n.sh fr`).
La version verticale d'origine (short 1080×1920, `videos_fr/`) est archivée dans [`vertical/`](vertical/).

## Ce qui change par rapport au short
- **Géométrie de la série** (077, kpi-cards) : viewport 1520×786 CSS, dpr 1,5789, fenêtre 1611 px à y = 123 sur fond bleu
  `#4F9CE2`, thème clair. Xvfb `2400x1600`.
- **Tempo = nouvelle voix**, pas l'original : le short enchaîne ~20 clics en 30 s. `planifier.py` pose chaque réplique et
  chaque clic sur un mot de la voix, avec un écart minimal entre deux clics (1,3 s ; 1,4-1,8 s après un chargement), un
  trajet de curseur de 0,7-0,9 s et un arrêt de 0,4 s avant chaque clic (`geste()` de `scenes.js`). Sorties :
  `timeline.json` (lu par `scenes.js`) et les `t` de `script_fr.json`.
- **Répliques** : celles du short, découpées une action par proposition ; « À bientôt ! » retiré (carte de fin ajoutée à
  l'intégration de la playlist).
- **Zooms ×1,6 à point fixe** (aucune bande de fond) : menu « Nouveau » → panoramique vers le sélecteur de données et
  « Résumer » → vers le bas pour « Visualiser » ; types de graphique ; réglages du camembert (« … » de la mesure, style,
  devise, décimales, onglet « Affichage »). Dézoom avant le survol final (infobulle tenue jusqu'à la fin).
- **Carte titre** horizontale (`carte_intro.py`) : titre à gauche, anneau réel de la prise à droite. Pas de fondu de fin
  (`fondu_fin` repoussé après la fin) : la vidéo s'arrête 1 s après le dernier mot.

## Données
`preparer_donnees.py` (inchangé) : modèle SQL « Commandes » dont les totaux par région sont ceux de l'original
(total 2 297 200,86) ; format français des nombres. `--reset` supprime les questions créées par une prise.

## Écarts de version / volontaires
- Sélecteur de données en mini-menu : « Nos analyses » → « Commandes ».
- Devise : **euro** (« Unité de devise » → « Euro » tapé puis choisi) ; Metabase affiche « €2 297 201 ».
- Couleurs automatiques des parts (≠ original).

## Rejouer
```bash
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &
python3 projets/how-to-build-a-donut-chart-in-less-than-45-seconds/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-build-a-donut-chart-in-less-than-45-seconds)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-build-a-donut-chart-in-less-than-45-seconds --record travail/anneau/raw.mkv
python3 -c "print(float(open('travail/anneau/raw.mkv.t0').read())+0.2)" > travail/anneau/raw.t0plus
python3 outils/doublage/assembler_voix.py projets/how-to-build-a-donut-chart-in-less-than-45-seconds/script_fr.json travail/anneau/clips travail/anneau/voix_fr.wav --duree 40.8
python3 outils/montage/rendu_parallele.py --projet projets/how-to-build-a-donut-chart-in-less-than-45-seconds --raw travail/anneau/raw.mkv --t0 travail/anneau/raw.t0plus --audio travail/anneau/voix_fr.wav --sortie travail/anneau/v.mp4
```
Nouvelle voix : `generer_voix_api.py` (une réplique d'abord avec `--seul 1`), mots horodatés (Whisper `medium`,
`word_timestamps`) dans `travail/anneau/mots.json`, puis `python3 planifier.py travail/anneau/mots.json`.
`anchors_reference.json` / `raw_reference.t0` (t0 + 0,2 s) : prise livrée (prise 1).

## Retouche QA (vague 2, `qa-a`)
La vidéo livrée (39,8 s) a été retouchée sans nouvelle prise : `videos_fr_entreprise/maj_debutant/qa-a/ralentir.py`
avec `qa-a/spec11.json`. Deux trajets du curseur, visibles en 0,35-0,4 s pour ≈ 1 200-1 400 px (fin du panoramique vers
le sélecteur de données, puis vers « Choisissez une colonne… »), sont ralentis ×2 ; un silence de même durée est inséré
dans la pause de voix qui précède. Durée 40,77 s ; après 6,55 s, les instants de `timeline.json` sont décalés de +0,5 s,
après 13,5 s de +0,97 s. À la prochaine prise : allonger ces deux trajets dans `planifier.py` (le panoramique de caméra
« mange » le début du trajet). Détail : `videos_fr_entreprise/maj_debutant/qa-a.md`.
