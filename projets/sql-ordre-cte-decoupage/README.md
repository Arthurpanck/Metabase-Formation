# Comprendre une requête SQL : ordre des clauses, CTE, découpage (création originale)

Livrée : `videos_fr_entreprise/_livraisons/avance-sql-ordre-cte-decoupage.mp4` (≈ 6:30, 1920×1080, Metabase 0.65.8 FR, mode
clair, voix Clémence, sans sous-titres incrustés) + fiche `.md` à côté. Retour d'expérience : `RETEX_session.md`.

Pas de vidéo d'origine. **La voix fait le tempo** : le texte est écrit d'abord (en voyant l'écran réel), les clips sont générés,
puis `outils_projet/temps.py` pose chaque réplique à la suite de la précédente et horodate chaque mot (Whisper medium).
`scenes.js` cale chaque geste sur un mot : `W(id, 'motif')` (instant du mot dans la vidéo finale), `T(id)` / `F(id)` (début /
fin de réplique). Avant la voix, ces fonctions estiment l'instant à partir du storyboard.

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | source des 42 phrases (scène, intention, plan, durée mini des actions) |
| `outils_projet/storyboard.py` → `storyboard.json` | créneaux estimés avant la voix (test à vide, contexte du rédacteur) |
| `script_fr.json`, `sous_titres_fr.json` | texte (rédacteur voyant, 0 bloquant au vérificateur) ; t = instants réels écrits par `temps.py` |
| `outils_projet/temps.py` → `temps.json` | timeline réelle + mots horodatés ; règle `montage.duree` |
| `outils_projet/montage.py` | zooms (`config.json > montage.zooms`) calculés sur `temps.json` |
| `outils_projet/sous_titres.py` | sous-titres recalés sur la voix réelle |
| `outils_projet/apercu_anim.js` | aperçu PNG de l'animation sans Metabase (`node … sortie.png etape1,etape2 …`) |
| `anim/anim.html` | motion design (titre, ordre d'écriture → d'exécution, conséquences, CTE, méthode, résumé), piloté par `window.etape()` |
| `preparer_donnees.py` | copie PostgreSQL de la base d'exemple nommée « Sample Database » (SQLite retirée), format français, 2 questions de départ ; `--reset` |
| `scenes.js` | titre → éditeur graphique + « Afficher le SQL » → animations → pas à pas → animations CTE → découpage → `{{#id}}` → résumé |

Pourquoi PostgreSQL : la base d'exemple de la 0.65 est en SQLite, qui **accepte** un alias du SELECT dans WHERE (extension
propre à SQLite : impossible de montrer l'erreur standard) et sur laquelle le bouton de mise en forme ne fait rien.

## Refaire

```bash
outils/metabase/demarrer_metabase.sh --neuf && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
python3 projets/sql-ordre-cte-decoupage/preparer_donnees.py          # une fois : conteneur samplepg (port 5435) + base
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &
# voix (déjà générée : travail/sql-ordre-cte-decoupage/clips/01..42.mp3), timeline et zooms
python3 projets/sql-ordre-cte-decoupage/outils_projet/temps.py travail/sql-ordre-cte-decoupage/clips
python3 projets/sql-ordre-cte-decoupage/outils_projet/montage.py
python3 outils/doublage/assembler_voix.py projets/sql-ordre-cte-decoupage/script_fr.json travail/sql-ordre-cte-decoupage/clips travail/sql-ordre-cte-decoupage/voix_fr.wav
# prise
python3 projets/sql-ordre-cte-decoupage/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/sql-ordre-cte-decoupage)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/sql-ordre-cte-decoupage --record travail/sql-ordre-cte-decoupage/raw.mkv
python3 -c "print(float(open('travail/sql-ordre-cte-decoupage/raw.mkv.t0').read())+0.2)" > travail/sql-ordre-cte-decoupage/raw.t0corr
python3 outils/montage/rendu_parallele.py --projet projets/sql-ordre-cte-decoupage --raw travail/sql-ordre-cte-decoupage/raw.mkv \
  --t0 travail/sql-ordre-cte-decoupage/raw.t0corr --audio travail/sql-ordre-cte-decoupage/voix_fr.wav --sortie travail/sql-ordre-cte-decoupage/rendu.mp4
python3 outils/montage/ajouter_fin.py travail/sql-ordre-cte-decoupage/rendu.mp4 videos_fr_entreprise/_livraisons/avance-sql-ordre-cte-decoupage.mp4
```
Contrôle avant prise : `--debug` jusqu'à `TERMINÉ`, aucun `MOT INTROUVABLE`, ancres croissantes (`anchors.debug.json`).
