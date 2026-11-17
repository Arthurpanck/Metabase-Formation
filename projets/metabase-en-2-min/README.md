# Projet de référence : « See what Metabase can do in 2 mins »

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase (URL, compte), fenêtre 1600×900 ×1,5, zooms du montage, voix choisie |
| `preparer_donnees.py` | crée les 3 questions + le tableau de bord présents dans l'original ; `--reset` entre deux prises |
| `scenes.js` | le scénario minuté (10 scènes, ~85 actions) |
| `transcription_en.json` | transcription Whisper horodatée de la voix d'origine |
| `script_fr.json` | les 23 répliques françaises envoyées au TTS, avec leur instant cible |
| `sous_titres_fr.json` | sous-titres FR (46 segments) pour la version sous-titrée |
| `anchors_reference.json` + `raw_reference.t0` | points de calage de la prise qui a servi à la livraison (la capture brute n'est pas versionnée) |
