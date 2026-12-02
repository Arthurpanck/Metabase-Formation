# Refonte L2 « Mode Recherche de l'IA » : passage ajouté « partager et utiliser le résultat »

Livrable : `videos_fr_entreprise/_refontes/mode-recherche-ia-partager/`. Passage de ≈41 s filmé en Metabase 0.65.8 (fr) sur une
instance dédiée (`config.base` = http://localhost:3001), ajouté après le résumé sauvegardé (source 181,2 s) par `montage.json`.
La Recherche filmée est créée par l'API pendant la mise en place (plan manuel, aucun appel d'IA, aucune clé) : voir le RETEX du livrable.

```bash
docker run -d --name mb2 --network host -e MB_JETTY_PORT=3001 mirror.gcr.io/metabase/metabase:latest
(mkdir -p travail/l2/rech && cd travail/l2/rech && python3 ../../../outils/metabase/configurer_metabase.py --base http://localhost:3001 --langue fr --sans-smtp)
MB_BASE=http://localhost:3001 MB_SESSION_FILE=travail/l2/rech/session.txt python3 projets/recherche-ia-partager/preparer_donnees.py
(cd outils/metabase && MB_BASE=http://localhost:3001 MB_SESSION_FILE=../../travail/l2/rech/session.txt python3 nouvel_utilisateur.py ../../projets/recherche-ia-partager)
DISPLAY=:97 node outils/enregistrement/moteur.js projets/recherche-ia-partager --record travail/l2/rech/raw.mkv
python3 outils/doublage/assembler_voix.py projets/recherche-ia-partager/script_fr.json travail/l2/rech/clips travail/l2/rech/voix_fr.wav
python3 outils/montage/rendu_parallele.py --projet projets/recherche-ia-partager --raw travail/l2/rech/raw.mkv --audio travail/l2/rech/voix_fr.wav --sortie travail/l2/rech/passage.mp4
ffmpeg -ss 181.85 -t 2.3 -i travail/l2/src/recherche.mp4 -vn -ac 2 -ar 48000 -af "afade=t=in:d=0.03,afade=t=out:st=2.2:d=0.1" travail/l2/rech/a_vous.wav
python3 outils/montage/remonter.py projets/recherche-ia-partager/montage.json
```
