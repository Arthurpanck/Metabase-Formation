# Refonte L2 « Fonction if dans Metabase : des conditions, et le lien avec case »

Livrable : `videos_fr_entreprise/_refontes/fonction-if-et-case/`. Prise réelle complète en Metabase 0.65.8 (fr), sans vidéo d'origine
à suivre : `t` = instant de la vidéo FR (`minutage.json`, calé sur les mots de la voix).

| Fichier | Rôle |
|---|---|
| `scenes.js` | question ad hoc Orders (ID, Created At, Total, Discount) + colonne if existante ; formule case tapée ; if à deux conditions tapé |
| `minutage.json` | instants des actions |
| `script_fr.json` | 17 répliques (texte_oral « kéïce » pour case) |
| `cartes.py` → `cartes/` | plan, sections, comparaison if / case, résumé |
| `config.json` | viewport 1600×900 sur fond #4F9CE2, 3 zooms à point fixe, cartes |

```bash
python3 projets/fonction-if-et-case/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/fonction-if-et-case)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/fonction-if-et-case --record travail/l2/if/raw2.mkv
python3 outils/doublage/assembler_voix.py projets/fonction-if-et-case/script_fr.json travail/l2/if/clips travail/l2/if/voix_fr.wav
python3 outils/montage/rendu_parallele.py --projet projets/fonction-if-et-case --raw travail/l2/if/raw2.mkv --audio travail/l2/if/voix_fr.wav --sortie travail/l2/if/rendu3.mp4
ffmpeg -i travail/l2/if/rendu3.mp4 -t 112.65 -c:v libx264 -crf 17 -c:a aac -b:a 192k video.mp4   # fin = dernière parole + 0,5 s
```

## Audit A3b (livré)
Prise : `preparer_donnees.py --reset`, `nouvel_utilisateur.py`, `moteur.js --record` (Xvfb :99). Voix : son de la vidéo
L2 (0-103 s) + 6 nouvelles répliques + réplique « En résumé » déplacée (`videos_fr_entreprise/_refontes/fonction-if-et-case/audit/voix.py`).
Rendu `rendu_parallele.py`, coupe à 144,6 s, vidéo L2 reprise de 0 à 102,5 s (image 3075), puis
`figer_ralentir.py audit/spec_lisibilite.json`. Détails : `videos_fr_entreprise/_refontes/fonction-if-et-case/audit.md`.
