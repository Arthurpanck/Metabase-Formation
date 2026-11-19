# How to create a dashboard | Getting started with Metabase (012) → « Créer un tableau de bord »

Livrée : `videos_fr/Créer un tableau de bord - FR (doublage Clémence).mp4` (315,4 s, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §20.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (70 phrases, 165 actions à 4 i/s, 5 zooms vérifiés par SIFT, découpage en 3 parties) |
| `preparer_donnees.py` | exemple traduit (« Analyses e-commerce », onglet « Données démographiques » + filtre « Lieu » + carte lien), « Collection de tableaux de bord » (9 questions, 3 tableaux de bord) ; `--reset` avant chaque prise |
| `scenes.js` = `scenes_a.js` (0-105 s) + `scenes_b.js` (105-209,7 s) + `scenes_c.js` (209,7-309,4 s) | scénario ; `NOTES_a/b/c.md` : instants, état de fin de chaque partie, libellés FR, écarts. `scenes_a.js` exporte `visiterRecents(M)` |
| `config.json` | viewport 1440×890, 5 zooms en point fixe, carte titre, fondu et logo de fin, voix |
| `capture_intro.js`, `carte_intro.py`, `intro_fr.png` | carte titre FR (vrai tableau de bord « Vue d'ensemble de l'entreprise ») |
| `script_fr.json` | 68 répliques (0 bloquant au vérificateur ; `texte_oral` pour « Cliquez sur T » et « # titre 1 ») |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée (avec la correction QA du clic à 129,35 s) |

Refaire : `preparer_donnees.py` (Metabase neuf configuré) puis `demarrer_metabase.sh --instantane` ; à chaque prise `preparer_donnees.py --reset`, compte neuf, `DISPLAY=:99 moteur.js --record` ; voix (`generer_voix_api.py` puis `assembler_voix.py --duree 315.4`) ; `rendu_parallele.py --audio …`.
`pdftoppm` (poppler) doit être dans le PATH : l'aperçu du PDF exporté (257,4-263,4 s) est construit pendant la prise.
