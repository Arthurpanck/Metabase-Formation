# How to use dashboard filters (013) — Metabase 0.65.6.1 en français

Livrable : `videos_fr/Utiliser les filtres de tableau de bord - FR (doublage Clémence).mp4` (299,3 s, voix Clémence).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (64 phrases, 111 actions à 4 i/s, 17 zooms dont 6 panoramiques) |
| `preparer_donnees.py` | exemple 0.65 remanié en « Aperçu e-commerce » (filtres Fournisseur / Période / Catégorie / Emplacement, onglet « Démographie ») + « Tableau de bord formidable » (4 cartes, sans filtre) ; `--reset` avant chaque prise |
| `scenes.js` | fusion de `scenes_a.js` (0-65,6 s), `scenes_b.js` (65,6-156,8 s), `scenes_c.js` (156,8-288,9 s) ; notes détaillées `NOTES_A/B/C.md` |
| `config.json` | viewport 1440×836 (proportions de la fenêtre de l'original), zooms à étapes, coupe à 65,6 s (`ecart_ancres_min` 0,02), fin sur logo |
| `script_fr.json`, `sous_titres_fr.json` | voix FR (62 répliques) et sous-titres, 0 bloquant au glossaire |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue (prise 2) |

Refaire une prise :
```bash
python3 projets/how-to-use-dashboard-filters/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-use-dashboard-filters)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-use-dashboard-filters --record travail/how-to-use-dashboard-filters/raw.mkv
```
`TRADUCTION_BRUTE=1` désactive la correction des fautes de traduction de Metabase (trimestres « TT », apostrophes doublées).
