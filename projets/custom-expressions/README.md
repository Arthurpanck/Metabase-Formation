# Custom expressions | Metabase tutorial (016) → « Expressions personnalisées »

Livrée : `videos_fr/Expressions personnalisées - FR (doublage Clémence).mp4` (258,1 s comme l'original, **1920×954 plein cadre**, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres ; prise 2 après QA). Détail : `docs/RETEX.md` §25.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (38 phrases, 70 actions à 4 i/s dont 6 saisies détaillées lettre par lettre, **aucun zoom**, plan continu sans fondu) |
| `preparer_donnees.py` | aucun objet à créer (tout se construit à l'écran sur Orders / Products) : relève les questions d'exemple dans `ids.json`, `--reset` supprime ce qu'une prise a enregistré |
| `scenes.js` | scénario en 3 scènes : `colonne` (colonne personnalisée `[Discount] / [Subtotal]`, glisser, Style « Pourcentage »), `filtres` (deux filtres ET, puis expression `([Total] > 100) OR ([Quantity] > 4)`), `resume` (`Share([Rating] > 4)`, regroupement par Category, barres) |
| `config.json` | viewport **1920×954 CSS, dpr 1,25** (capture 2400×1192), sortie `[1920, 954]`, `fenetre_largeur` 1920 / `fenetre_haut` 0 (plein cadre, sans coins ni ombre), pas de zoom, pas de fondu de fin |
| `script_fr.json` (40 répliques pour 38 générations : 24 et 36 découpées après QA), `sous_titres_fr.json` (38 répliques, version sous-titrée non rendue) | texte FR, 0 bloquant au vérificateur |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise 2 (utilisée) |

Saisie dans l'éditeur d'expressions (CodeMirror, 0.65) : `taper(t0, t1, texte)` répartit les lettres de t0 à t1 ; `valider(t, 'Discount')` attend la suggestion surlignée puis Tab. « ( » ajoute « ) » (la parenthèse tapée ensuite l'écrase) ; une **fonction acceptée par l'autocomplétion** (`Share`) arrive avec ses deux parenthèses : ne pas retaper « ) », passer derrière (`End`).

Refaire : `preparer_donnees.py` (une fois) puis `--reset`, compte neuf, `moteur.js --record`, voix (`generer_voix_api.py`, puis découpe des clips 24 et 36 aux silences 5,45 s et 7,45 s, `assembler_voix.py --duree 258.1`), `rendu_parallele.py`.
