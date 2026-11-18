# Projet : « How to ask a question in the query builder | Getting started with Metabase » (003, 4 min 05)

Livré : `videos_fr/Poser une question dans l'éditeur - FR (doublage Clémence).mp4` (245,4 s, 1080p, 30 i/s, doublage sans sous-titres).

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase local, fenêtre 1600×900 ×1,5, compte « Alex Y. », fenêtre de montage 1472 px (comme l'original), zooms (1er et dernier = plein écran pour l'intro et la carte de fin), voix |
| `intro/intro.html` | animation d'ouverture 0 → 53,5 s **rejouée en français** (titre, blocs Données / Filtre / Résumer…), servie sur l'origine de Metabase (polices Lato, logo et illustration extraits de Metabase, capture réelle de l'éditeur FR `editeur_fr.png`) ; pilotée par `window.etape()` |
| `intro/textes_fr.json` | textes à l'écran (intro + incrustation de la question), validés par le traducteur voyant |
| `scenes_intro.js` | pilotage minuté de l'intro (instants relevés à 4 i/s) |
| `scenes_metabase.js` | partie Metabase 53,4 → 245,4 s : accueil, Nouveau → Question, Parcourir tout, éditeur, aperçu, filtre, résumé, graphique, tri, réglages, barres horizontales, Voir ces enregistrements, filtre sur données résumées, carte de fin |
| `scenes.js` | assemble les deux |
| `preparer_donnees.py` | mémorise les questions d'exemple présentes ; `--reset` supprime ce qu'une prise a créé |
| `recents.js` | APRÈS `nouvel_utilisateur.py` : ouvre Accounts, Invoices, Analytic Events, Feedback, Products avec le compte neuf, pour que « Éléments récents » montre la même liste que l'original |
| `storyboard.json`, `transcription_en.json` | analyse de l'original (49 phrases, 40 actions mesurées à 4 i/s, zooms, titres) |
| `script_fr.json` | 42 répliques françaises (traducteur voyant), 0 bloquant au vérificateur |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée (prise 3, après QA) |

Ordre d'une prise :
```bash
python3 projets/how-to-ask-a-question-in-the-query-builder/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-ask-a-question-in-the-query-builder)
node projets/how-to-ask-a-question-in-the-query-builder/recents.js
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-ask-a-question-in-the-query-builder --record travail/how-to-ask-a-question-in-the-query-builder/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/how-to-ask-a-question-in-the-query-builder --raw travail/how-to-ask-a-question-in-the-query-builder/raw.mkv --audio travail/how-to-ask-a-question-in-the-query-builder/voix/voix_fr.wav --sortie "videos_fr/Poser une question dans l'éditeur - FR (doublage Clémence).mp4"
```

## Écarts de version (original → Metabase 0.65.6 FR)
1. **Intro animée** (0-53,5 s) : recréée en HTML, pas d'image retouchée ; mêmes instants, même mise en page.
2. **Accueil** : « Content de te voir, Alex » + radiographies, au lieu de « How's it going, Abed? » + « Pick up where you left off ».
3. **Choix des données** : la 0.65 affiche une liste en ligne (Sample Database, Nos analyses, Parcourir tout) ; « Parcourir tout » (62,6 s, étape en plus) ouvre une fenêtre à colonnes **sans onglets** : Éléments récents (65,0) → Bases de données → Sample Database (66,3-67,1) → Nos analyses → Examples (questions enregistrées, 68,8-69,6) → retour Sample Database → Products (79,1). Pas d'onglet « Models ».
4. **Menu Résumer** : « Fonctions de base » sans « Écart type » ; le curseur survole « Maximum de … » à la place.
5. **Type de graphique** : « Barres horizontales » (Row) est la 2ᵉ icône de la 1ʳᵉ ligne.
6. **Barre cliquée** : après tri décroissant, la plus haute est Widget (Gadget dans l'original) ; « Voir ces enregistrements » (au lieu de « See these Products »), 4 lignes (5 dans l'original). La pastille affiche « Category is Widget » : Metabase ne traduit pas ce libellé.
7. **Bouton Éditeur** : libellé « Éditeur » (icône seule dans l'original).
8. **Données** : base d'exemple décalée (2025-2028) ; sommes Doohickey 159,73, Gadget 55,20, Gizmo 215,95, Widget 255,71 ; filtre « > 200 » → 2 catégories, comme l'original.
9. Pas de face cam ; carte de fin = logo Metabase sur fond bleu clair (fondu dans la page puis plein écran).
10. Courte bulle d'URL de Chrome « localhost:3000/question/notebook » vers 60 s (le `href` long du menu « Question » est raccourci).

## Pièges trouvés
- `typeLines` envoie Échap après chaque ligne : dans une fenêtre de filtre, Échap la **ferme**. Saisir avec `page.keyboard.type`.
- Deux ancres à moins de 0,05 s d'intervalle : `composer.py` ignore la seconde (le chargement de la page suivante est alors étiré jusqu'à l'ancre suivante). Espacer de ≥ 0,06 s.
- La pastille de filtre d'une exploration apparaît avant les lignes : attendre `[data-testid="cell-data"]` avant l'ancre, sinon « On fait de la science… » reste à l'écran.
- Sélecteurs 0.65.6 : aperçu `getByTestId('step-preview-button')` ; fermeture de l'aperçu `getByRole('img', {name:'close icon'})` ; bascule tableau/graphique `getByRole('radio', {name:'Basculer vers les données'}).locator('..')` ; opérateur `getByRole('button', {name:'Opérateur de filtre'})` puis `menuitem` « Supérieur à » ; bouton Filtre du bas `getByTestId('action-buttons').getByRole('button', {name:'Filtre'})`.
- La base d'exemple de la 0.65.6 est en **SQLite** (et non H2) : le SQL natif de `preparer_donnees.py` doit en tenir compte.

## QA (sous-agent Opus, `high`) et suites
- Aucun bloquant ; tempo des actions clés à ±0,3 s ; 4 zooms au bon moment et sur le bon sujet ; -16,5 LUFS ; 245,40 s pour 245,46 s.
- Corrigé (prise 3) : logo de la carte de fin 5× trop petit (attributs `width/height` du SVG + règles `img` de Metabase → taille forcée en `!important`) ; panneau des types de graphique fermé par « Terminé » à 183,0 s comme l'original ; survol Gizmo puis Widget (153,0 / 154,5 s) ; centre du zoom 132,8 s remonté.
- Restent (mineurs) : coupe intro → Metabase suivie d'un zoom arrière de 0,5 s au lieu d'un fondu enchaîné ; infobulle « Aucune description » ~0,3 s au survol de l'en-tête « Somme de Price » ; le haut du menu « Fonctions de base » touche le bord pendant le zoom 2 ; la dernière réplique déborde de 1,7 s sur la carte de fin.
