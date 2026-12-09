# Importer un fichier Excel ou CSV dans Metabase : préparer ses données (création, Débutant 06)

Remplace « Importer un fichier Excel ou CSV dans Metabase, pas à pas » (ancienne Débutant 25) et prend sa place
**juste avant « Choisir le bon graphique »**. Metabase 0.65.9.1 en français, mode clair, compte non administrateur, voix
Clémence (`eleven_v4`), ≈ 6:30. Fiche YouTube : [`fiche.json`](fiche.json) ; sous-titres (non incrustés) :
[`sous_titres_fr.json`](sous_titres_fr.json).

**Le fond** : [`TESTS_FORMATS.md`](TESTS_FORMATS.md), plus de 120 fichiers CSV réellement importés (dates, montants,
séparateurs décimaux, pourcentages, valeurs manquantes, codes à zéro, booléens, encodages, en-têtes, ajouts), le code
source de l'import et les issues GitHub et fils du forum Metabase. La vidéo en tire six règles et trois détails.

Pas de vidéo d'origine : **la voix fait le tempo** (même chaîne que `projets/sql-ordre-cte-decoupage/`).

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | les 42 phrases (scène, texte, texte dit, plan, durée mini des actions) |
| `outils_projet/storyboard.py` → `storyboard.json`, `script_fr.json` | créneaux estimés avant la voix |
| `outils_projet/temps.py` → `temps.json` | timeline réelle depuis les clips + mots horodatés (Whisper) ; règle `montage.duree` |
| `outils_projet/montage.py` | zooms, insert LibreOffice (`plans_originaux`), cartes « Dans Excel » ; écrit `tableur/montage/config.json` |
| `outils_projet/cartes.py` → `cartes/*.png` | les deux cartes « Dans Excel » (Ctrl + 1 › Personnalisée ; CSV UTF-8) |
| `outils_projet/sous_titres.py` | sous-titres recalés sur la voix réelle |
| `outils_projet/apercu_anim.js` | aperçu PNG d'une étape d'animation : `node outils_projet/apercu_anim.js out.png r_titre,r1` |
| `outils_projet/placer.py` | place la vidéo habillée en Débutant 06 (renumérotation, playlists.json, documents) |
| `anim/anim.html` | motion design : titre, « comment Metabase lit un fichier », feuille simulée corrigée règle par règle, « À savoir », résumé |
| `preparer_donnees.py` | base `csvpg`, groupe et collection, fichiers de démo (`donnees/`) ; `--reset` avant chaque prise |
| `scenes.js` | Metabase : import tel quel (« Unnamed Column ») → corbeille → import corrigé → Résumer par mois → ajout refusé puis accepté |
| `tableur/lancer.sh`, `tableur/prise.py` | prise réelle LibreOffice Calc 24.2 (écran :98, xdotool, mêmes instants que la voix) |
| `ecran_tableur/*.aria.yml` | libellés LibreOffice filmés et libellés Excel cités, pour le contrôle du glossaire |
| `tests_formats/` | scripts et résultats bruts des tests |

## Refaire

```bash
outils/metabase/demarrer_metabase.sh --neuf && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
python3 projets/importer-csv-preparer-ses-donnees/preparer_donnees.py --fichiers   # une fois
# voix (déjà générée : travail/importer-csv-preparer-ses-donnees/clips/01..42.mp3), timeline, zooms, voix assemblée
python3 projets/importer-csv-preparer-ses-donnees/outils_projet/temps.py travail/importer-csv-preparer-ses-donnees/clips
python3 projets/importer-csv-preparer-ses-donnees/outils_projet/montage.py
python3 outils/doublage/assembler_voix.py projets/importer-csv-preparer-ses-donnees/script_fr.json travail/importer-csv-preparer-ses-donnees/clips travail/importer-csv-preparer-ses-donnees/voix_fr.wav
# prise Metabase (écran 2400x1500 : 810 × 1,6667 + 145 de barre de Chrome > 1488)
Xvfb :99 -screen 0 2400x1500x24 -nolisten tcp &
(cd outils/metabase && python3 ../../projets/importer-csv-preparer-ses-donnees/preparer_donnees.py --reset && python3 nouvel_utilisateur.py ../../projets/importer-csv-preparer-ses-donnees)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/importer-csv-preparer-ses-donnees --record travail/importer-csv-preparer-ses-donnees/raw.mkv
# prise LibreOffice (ne pas la passer dans un tube : lancer.sh reste attaché)
nohup bash projets/importer-csv-preparer-ses-donnees/tableur/lancer.sh > travail/importer-csv-preparer-ses-donnees/lancer.log 2>&1
DISPLAY=:98 python3 projets/importer-csv-preparer-ses-donnees/tableur/prise.py travail/importer-csv-preparer-ses-donnees/tableur.mkv
# rendu : l'insert LibreOffice d'abord (≈ 8 min), puis toute la vidéo
python3 outils/montage/composer.py --projet projets/importer-csv-preparer-ses-donnees/tableur/montage --raw travail/importer-csv-preparer-ses-donnees/tableur.mkv \
  --sortie travail/importer-csv-preparer-ses-donnees/tableur_compose.mp4 --debut 169.989 --fin 268.88
python3 -c "print(float(open('travail/importer-csv-preparer-ses-donnees/raw.mkv.t0').read())+0.2)" > travail/importer-csv-preparer-ses-donnees/raw.t0corr
python3 outils/montage/rendu_parallele.py --projet projets/importer-csv-preparer-ses-donnees --raw travail/importer-csv-preparer-ses-donnees/raw.mkv \
  --t0 travail/importer-csv-preparer-ses-donnees/raw.t0corr --audio travail/importer-csv-preparer-ses-donnees/voix_fr.wav --sortie travail/importer-csv-preparer-ses-donnees/rendu.mp4
```
Puis habillage (`outils/montage/habiller.py`, miniature + carte de fin, puis `ajouter_fin.py --depuis-carte`) et
`outils_projet/placer.py VIDEO MINIATURE`.

Contrôle avant prise : `--debug --explore` jusqu'à `TERMINÉ`, aucun `MOT INTROUVABLE` ; glossaire :
`outils/i18n/glossaire.py verifier … --ecran` sur les captures Metabase + `ecran_tableur/` (0 bloquant).

## Écarts connus

- **Excel n'est pas filmé** (pas de licence ni de Windows dans l'environnement) : le tableur filmé est LibreOffice Calc
  24.2 en français, et deux cartes « Dans Excel » donnent les équivalents (Ctrl + 1 › Personnalisée › aaaa-mm-jj ;
  « CSV UTF-8 (délimité par des virgules) »). Les libellés Excel cités viennent de la documentation Microsoft française.
- L'en-tête « Unnamed Column » est un libellé de Metabase non traduit : la voix le dit en anglais.
- Bandeau « Ce/Cette model est dans la corbeille » (traduction défectueuse de la 0.65.9) et boutons Metabot masqués.
- La boîte de dialogue « Ouvrir » du navigateur est dessinée par la page (sélecteur de fichiers natif non filmable sous
  Xvfb) ; le fichier est réellement envoyé à Metabase.
- Le réglage des nombres de l'instance est « 1 234,56 » (français) : la règle 4 dit de s'y conformer, l'exemple montré
  est donc à la virgule.
