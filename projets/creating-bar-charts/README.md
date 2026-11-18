# Creating bar charts | Metabase tutorial (007) → « Créer des graphiques en barres »

Livrée : `videos_fr/Créer des graphiques en barres - FR (doublage Clémence).mp4` (284,0 s, Metabase 0.65.6 FR, voix Clémence). Détail : `docs/RETEX.md` §16.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (70 phrases, 92 actions à 4 i/s, 2 zooms) |
| `scenes.js` = `scenes_a.js` (0-109,8 s) + `scenes_b.js` (109,8-194,5 s) + `scenes_c.js` (194,5-278 s) | scénario ; `NOTES_A/B/C.md` : instants, libellés FR, données, écarts |
| `config.json` | viewport 1440×890 (proportions de la fenêtre de l'original), zooms en point fixe, carte titre, logo de fin, voix |
| `capture_intro.js`, `carte_intro.py`, `intro_fr.png` | carte titre FR (graphique empilé réel de Metabase FR) |
| `script_fr.json` (68 répliques, dont `texte_oral` pour « Axes »), `sous_titres_fr.json` | texte FR (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire : `preparer_donnees.py --reset`, compte neuf, `moteur.js --record`, voix (`generer_voix_api.py` puis `assembler_voix.py --duree 284.0`), `rendu_parallele.py`.
Après QA, le clip 11 a été coupé en deux (4,7 s) : `travail/…/clips2/` = clips renumérotés (11 → 11+12, puis +1).
