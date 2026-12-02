# Version 2 — « Trouver ses données dans Metabase » (playlist Débutant, édition communautaire)

Nouvelle prise complète dans Metabase **0.65.8 OSS** (fr), 275,97 s. Rien de Pro / Enterprise à l'écran ni dans la voix.

## Fichiers
- `scenes.js` : scénario unique ; instants = **vidéo finale**, lus dans `script_fr.json` (`T(n)`, `W(n, mot, k)`).
- `v2/repliques.py` : répliques gardées (n° v1, bornes dans la voix livrée, écart avant), découpe des clips, écriture de
  `script_fr.json` (avec les mots horodatés), transcription EN recalée (`v2/transcription_en_v2.json`) pour `glossaire.py`.
- `v2/montage.py` : `config.json > montage` (durée, carte de titre, 8 zooms) calculé depuis `script_fr.json`.
- `preparer_donnees.py` : contenu d'exemple traduit ; plus de collection « Analyses d'utilisation » reconstituée.

## Refaire
```bash
git show b95d3de:"videos_fr_entreprise/1-debutant/04 - Trouver ses données dans Metabase - recherche, palette et collections.mp4" > travail/trouver/livree.mp4
ffmpeg -i travail/trouver/livree.mp4 -vn -ac 1 -ar 48000 travail/trouver/livree.wav
python3 outils/analyse/transcrire.py travail/trouver/livree.wav travail/trouver/livree_tr.json --modele medium --langue fr
python3 projets/how-to-explore-data-in-metabase/v2/repliques.py extraire travail/trouver/livree.wav travail/trouver/clips
#   + clips/04.mp3 = r04_palette_actions_brut.mp3 à +5,4 dB, clips/04.json = sa transcription Whisper
python3 projets/how-to-explore-data-in-metabase/v2/repliques.py script travail/trouver/clips travail/trouver/livree.wav travail/trouver/livree_tr.json
python3 projets/how-to-explore-data-in-metabase/v2/montage.py
python3 outils/doublage/assembler_voix.py projets/how-to-explore-data-in-metabase/script_fr.json travail/trouver/clips travail/trouver/voix_fr.wav --tempo-max 1.0
# Metabase neuf + preparer_donnees.py, puis à chaque prise : --reset, nouvel_utilisateur.py, moteur.js --record, rendu_parallele.py
```

## Écarts avec la v1
Palette : les actions sont montrées en tapant « nouveau » (Nouveau modèle / tableau de bord / question) ; page Modèles :
2 modèles (Exemples) ; « Champs de cette table » : liste des types de Subtotal (visible sans défilement) ; « Nouvelle
collection » montrée dans la palette puis Échap (rien n'est créé) ; pas de survol de « Questions potentiellement utiles ».
