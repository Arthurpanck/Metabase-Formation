# Projet : « How to filter data | Getting started with Metabase » (004, 5 min 23)

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase, fenêtre 1600×900 ×1,5, page de départ = table brute Comptes, 8 zooms mesurés sur l'original, carte-titre (`montage.intro`), annotations jaunes (`montage.annotations`), voix |
| `preparer_donnees.py` | traduit les métadonnées affichées (table « Comptes », colonnes « Prénom », « Abonnement actif », « Licences »…), remet les colonnes dans l'ordre de l'original, formats de date et de nombre à la française ; `--reset` supprime les questions d'une prise précédente |
| `scenes.js` | scénario minuté (9 scènes) ; son en-tête liste les écarts de version |
| `storyboard.json`, `transcription_en.json` | analyse de l'original (56 phrases, 95 actions dont 34 mesurées à 0,25 s, zooms remesurés par SIFT, incrustations) |
| `script_fr.json` | 58 répliques françaises (traducteur voyant) ; `annotations_fr.json` les textes des incrustations et de la carte-titre |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée (prise 1) |

Ordre d'une prise :
```bash
python3 projets/how-to-filter-data/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-filter-data)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-filter-data --record travail/how-to-filter-data/raw.mkv
```
