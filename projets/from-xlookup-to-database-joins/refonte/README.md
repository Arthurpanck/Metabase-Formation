# Refonte de l'Intermédiaire 05 : « Jointures Metabase : relier plusieurs tables et choisir le bon type »

Refonte didactique (11 décembre 2026) de « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données »,
qui fusionne aussi l'Intermédiaire 06 « Jointure sur une expression personnalisée ». Rapport complet : `RAPPORT.md`.
Il n'y a pas de vidéo d'origine : **la voix donne le tempo** (`plan.py`), le motion design et les gestes de la démo sont
calés sur ses mots.

| Fichier | Rôle |
|---|---|
| `script_fr.json`, `storyboard.json` | 24 répliques nouvelles (o1-o6, c1-c5, k1-k3, d1-d7, t1, f1-f2) ; storyboard minimal pour `glossaire.py verifier` (0 bloquant) |
| `mots_voix.py` → `mots_voix.json` | bornes de parole et mots (Whisper medium) de chaque clip de `travail/jr/voix/<id>.mp3` |
| `plan.py` → `temps.json`, `mots.json` | minutage complet : blocs A (motion), B (démo), C (types, voix reprise), D (démo des 4 types reprise), E1 (carte), E2 (Intermédiaire 6), F (conclusion) ; gestes `G`, durées des trajets `DUR` (distance à l'écran / 700 px/s), zooms ; d2, d5, d6 coupés en deux au creux entre deux mots pour laisser le temps aux gestes |
| `anim/anim.html`, `anim/rendre.js`, `anim/logo_points.png` | motion design, fonction pure du temps `rendre(t)` (temps de la vidéo finale), rendu image par image (`--plage A B sortie.mp4`, `--apercu t1,t2`) |
| `preparer_donnees.py` | base d'exemple traduite (Commandes, Produits, « ID produit » des deux côtés), remappage et clé étrangère de `Product ID` retirés (condition choisie à la main, colonnes « Produits - ID produit → … »), descriptions anglaises retirées, colonnes secondaires en « détails seulement » ; `--reset` avant chaque prise |
| `scenes.js`, `config.json` | démo Metabase 0.65.6.1 (prise 6) ; `cliquer()` : attente que la page ait fini de se redessiner, trajet de durée `DUR`, arrêt de 0,55 s ancré ; `config.json > ease_curseur: "sinus"` |
| `montage.py` → `montage.json` | segments et voix pour `outils/montage/remonter.py` (fondus de 0,4 s) |
| `ecrire_fiche.py` → `fiche.json` | fiche d'intégration (durées mesurées) |
| `pastille_test.py` → `pastille_test.png` | pastille posée au début de la démo des 4 types (base « test ») |
| `anchors_reference.json`, `raw_reference.t0` | calage de la prise livrée (prise 6) ; rendu avec `--t0` = `raw.mkv.t0` + 0,27 s (retard d'affichage mesuré) |

Refaire :
```bash
R=projets/from-xlookup-to-database-joins/refonte
METABASE_IMAGE=mirror.gcr.io/metabase/metabase:v0.65.6.1 bash outils/metabase/demarrer_metabase.sh --neuf
(cd outils/metabase && python3 configurer_metabase.py --langue fr)
python3 $R/mots_voix.py && python3 $R/plan.py --voir
python3 $R/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$R)
DISPLAY=:99 node outils/enregistrement/moteur.js $R --record travail/jr/prise/raw.mkv
python3 -c "print(float(open('travail/jr/prise/raw.mkv.t0').read())+0.27)" > travail/jr/prise/raw_027.t0
python3 outils/montage/composer.py --projet $R --raw travail/jr/prise/raw.mkv --t0 travail/jr/prise/raw_027.t0 --debut <B0> --fin <B1> --sortie travail/jr/prise/demo.mp4
node $R/anim/rendre.js --plage 0 <A1+0,5> travail/jr/motion/A.mp4     # puis C, E1, F (bornes : temps.json > blocs)
# C : image de C.mp4 + voix reprise (192,40-266,367 s de la vidéo livrée, « notre left join » 209,62-211,14 retiré)
python3 $R/montage.py && python3 outils/montage/remonter.py $R/montage.json
# limiteur : volume=0.4dB,alimiter=limit=0.85 (−16,1 LUFS, crête −1,2 dBFS)
python3 outils/montage/habiller.py travail/jr/refonte_non_habillee.mp4 --titre $'Les jointures\ndans Metabase' --playlist Intermédiaire --mode contenu --vignette 50 --sortie …
```
Sources reprises (non versionnées dans `travail/`) : la vidéo livrée de 5:38 (`videos_fr_entreprise/2-intermediaire/05 …`,
commit 2ae4b0c) et la 048 remontée sans « 1 = 1 » (`videos_fr/Jointures avec des expressions personnalisées - FR
(doublage Clémence).mp4` de la branche `main`, commit deab66e).
