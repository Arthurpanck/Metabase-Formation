# Les briques du SQL dans Metabase (création, Avancé 03 proposé)

Livraison et rapport : `livraison/` (`RAPPORT.md`, `fiche.json`, vidéo habillée et non habillée, miniature).
Metabase **0.65.9.4** (fr, édition libre), base d'exemple d'origine (SQLite : ORDERS, PRODUCTS, REVIEWS en majuscules,
comme l'Avancé 02), prise en **1024×576 CSS** (dpr 2,34375, capture 2400×1350), voix Clémence (`eleven_v4`, API REST).

Pas de vidéo d'origine : **la voix donne le tempo** (méthode de `what-is-a-metric/refonte` et `sql-ordre-cte-decoupage`).

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | source du texte (28 répliques : partie, plan `anim:` / `demo:`, pause laissée aux gestes, texte, `texte_oral`) → `storyboard.json`, `script_fr.json` |
| `outils_projet/nettoyer_clips.py` | clips propres (claquement final des fichiers ElevenLabs retiré, même sonie) — repris de `what-is-a-metric/refonte` |
| `outils_projet/voix_temps.py` | `plan` : timeline (`temps.json` : début et fin de voix par réplique, t du script, `montage.duree`) ; `coupures.json` = silences insérés à une ponctuation (12, 25), `pauses_en_plus.json` = temps de lecture après un résultat (12, 22) ; `mots` : Whisper medium mot à mot (`mots.json`), une réplique mal retrouvée est retranscrite seule |
| `preparer_donnees.py` | format français des nombres ; question graphique « Commandes par taille » (colonne personnalisée `case`, filtre « Discount est vide », Nombre par Taille) pour le pont ; `--reset` la recrée |
| `scenes.js` | démos de l'éditeur SQL calées sur les mots (`T()`, `W()`), gestes élastiques (`retards.json`), frappe régulière, `verifier()` du SQL après chaque étape, compteur de lignes attendu à chaque exécution |
| `anim/anim.html`, `anim/rendre.js` | motion design, image = `rendre(t)` (pure), rendu image par image en segments (`travail/sql-briques/anim/`) |
| `outils_projet/montage.py` | `montage.plans_originaux` (segments animés plein cadre, fondus 0,4 s) et `montage.zooms` (×1,13 pendant les démos de l'éditeur, entrées/sorties sous les plans animés) |

## Refaire

```bash
P=projets/sql-briques; W=travail/sql-briques
outils/metabase/demarrer_metabase.sh --neuf && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
python3 $P/outils_projet/phrases.py                              # storyboard.json + script_fr.json
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran $W/ecran --glossaire i18n/metabase-v0.65.9.4/fr.json
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips/brut --seul 18   # test, puis sans --seul
python3 $P/outils_projet/nettoyer_clips.py $W/clips/brut $W/clips/propres
python3 $P/outils_projet/voix_temps.py plan $W/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav
python3 $P/outils_projet/voix_temps.py mots $W/voix_fr.wav $W/clips
node $P/anim/rendre.js --segments --jobs 3 && python3 $P/outils_projet/montage.py
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &                  # 1350 + barre de Chrome 87 × 2,34 = 1554 px
python3 $P/preparer_donnees.py && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
node outils/enregistrement/moteur.js $P --debug                   # TERMINÉ, aucun MOT INTROUVABLE, retards.debug.json
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 -c "print(round(float(open('$W/raw.mkv.t0').read())+0.3,4))" > $W/raw.t0lat
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --audio $W/voix_fr.wav --t0 $W/raw.t0lat --sortie $W/rendu.mp4
# habillage : voir livraison/RAPPORT.md
```
