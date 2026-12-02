# Refonte L2 « Graphiques trompeurs » : passage ajouté dans l'interface (second axe Y, réglages d'une série)

Livrable : `videos_fr_entreprise/_refontes/graphiques-trompeurs-et-axes/`. Passage de ≈55 s filmé en Metabase 0.65.8 (fr),
inséré par `montage.json` (remonter.py) entre le récapitulatif des remèdes (source 484,6 s) et la conclusion d'origine.

```bash
python3 projets/graphiques-trompeurs-axes/preparer_donnees.py      # question « Commandes et chiffre d'affaires par mois » -> ids.json
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/graphiques-trompeurs-axes)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/graphiques-trompeurs-axes --record travail/l2/tromp/raw.mkv
python3 outils/doublage/assembler_voix.py projets/graphiques-trompeurs-axes/script_fr.json travail/l2/tromp/clips travail/l2/tromp/voix_fr.wav
python3 outils/montage/rendu_parallele.py --projet projets/graphiques-trompeurs-axes --raw travail/l2/tromp/raw.mkv --audio travail/l2/tromp/voix_fr.wav --sortie travail/l2/tromp/passage.mp4
python3 outils/montage/remonter.py projets/graphiques-trompeurs-axes/montage.json
```
`travail/l2/src/trompeurs.mp4` = lien vers la vidéo entreprise 2-intermediaire/20.
