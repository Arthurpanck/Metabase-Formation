# Projet : « Metabase concepts | Getting started with Metabase » (001, 4 min 55)

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase, fenêtre 1600×900 ×1,5, compte « Alex Y. », zooms (centres explicites), titres de section FR, voix |
| `preparer_donnees.py` | traduit le contenu d'exemple de Metabase 0.65 (questions, onglets, filtres, textes) et recrée collections, tableaux de bord, modèles, métriques ; `--reset` avant chaque prise ; `--perso` APRÈS `nouvel_utilisateur.py` (collection personnelle du compte neuf) |
| `scenes.js` | fusionne `scenes_a.js` (0–67 s), `scenes_b.js` (67–167 s), `scenes_c.js` (167–289 s), écrits par 3 sous-agents |
| `NOTES_A/B/C.md` | instants mesurés, libellés FR, écarts de version de chaque partie |
| `storyboard.json`, `transcription_en.json` | analyse de l'original (phrases, actions, titres, coupes, inventaire des objets) |
| `script_fr.json` | 48 répliques françaises (traducteur voyant), `titres_fr.json` les 8 titres de section |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée (prise 3) |

Ordre d'une prise :
```bash
python3 projets/metabase-concepts/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/metabase-concepts)
python3 projets/metabase-concepts/preparer_donnees.py --perso
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabase-concepts --record travail/metabase-concepts/raw.mkv
```

## Version ralentie (playlist Débutant, `videos_fr_entreprise/maj_debutant/concepts.md`)

Les scènes gardent les instants de l'original ; `etirement.py` définit la carte de temps origine → vidéo livrée
(`etirement.json`), appliquée par `scenes.js` à toutes les fonctions horodatées (déplacements allongés, pause avant chaque
clic, pause réduite si elle empiète sur le geste suivant grâce à `etirement_actions.json`, relevé au dernier `--debug`).
La voix livrée est reprise réplique par réplique et recalée (`etirement.py voix`), plus 4 répliques nouvelles
(`voix_ralenti/N1-N4.mp3`). Zooms, titres et durée de `config.json` sont recalculés par `etirement.py carte` depuis
`etirement_montage_origine.json`. `script_fr.json` est désormais en instants de la vidéo livrée
(version précédente : `etirement_script_origine.json`). Durée 295,2 s → 338,76 s.

```bash
python3 projets/metabase-concepts/etirement.py carte
# prise : mêmes commandes que ci-dessus, puis
python3 outils/montage/rendu_parallele.py --projet projets/metabase-concepts --raw travail/metabase-concepts/raw.mkv --audio travail/concepts/voix_fr.wav --sortie …
```
