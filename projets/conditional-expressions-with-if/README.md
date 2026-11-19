# New in Metabase 53: Conditional expressions with if (018) — Metabase 0.65.6.1 en français

Livrable : `videos_fr/Expressions conditionnelles avec if - FR (doublage Clémence).mp4` (32,9 s, voix Clémence, sans sous-titres).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (9 phrases, 13 actions relevées à 4 i/s, 1 zoom ×1,95 mesuré par SIFT) |
| `preparer_donnees.py` | aucun objet enregistré : la question ad hoc (Orders + colonne personnalisée) passe par l'URL ; `--reset` supprime les questions « Orders… » d'une prise précédente |
| `scenes.js` | une scène : mise en place sans tempo (colonne « Statut de la remise » = `if([Discount] > 0, "Remise disponible", "Aucune remise")`, aperçus des deux étapes ouverts), curseur masqué jusqu'à 12,6 s, clic sur la pastille, pointage des mots de la formule (`posTexte`, plage de texte CodeMirror), « Annuler », défilement doux par JS, survol des cellules |
| `config.json` | viewport 1552×808 (proportions de la fenêtre de l'original), fond uni `#ECF5FA`, carte de titre `montage.intro` (0-7,5 s, à la place de la face cam), zoom à point fixe (coin bas-gauche) |
| `script_fr.json` | voix FR (10 répliques : la réplique de 11,8 s découpée en trois aux silences de son clip après QA), 0 bloquant au glossaire ; `texte_oral` « kéïsse » pour que la synthèse dise *case* à l'anglaise |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue (prise 4) |

Refaire une prise :
```bash
python3 projets/conditional-expressions-with-if/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/conditional-expressions-with-if)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/conditional-expressions-with-if --record travail/conditional-expressions-with-if/raw.mkv
```
