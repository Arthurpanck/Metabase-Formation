# Projet : « How to summarize data | Getting started with Metabase » (005, 4 min 28)

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase, fenêtre 1600×900 ×1,5, compte « Alex Y. », carte de titre (`fondu_debut` + titres), questions incrustées sur la fenêtre (`sur_fenetre`, `boite`), zooms à point fixe (`zoom_point_fixe`), voix |
| `preparer_donnees.py` | aucun objet à recréer (l'original part des tables brutes Orders et Accounts) ; note l'existant puis `--reset` supprime ce qu'une prise a créé |
| `scenes.js` | fusionne `scenes_a.js` (0–98 s), `scenes_b.js` (98–170 s), `scenes_c.js` (170–262,5 s), écrits par 3 sous-agents |
| `NOTES_A/B/C.md` | instants mesurés, libellés FR, écarts de version de chaque partie |
| `storyboard.json`, `transcription_en.json` | analyse de l'original |
| `script_fr.json` | 59 répliques (traducteur voyant) ; `sous_titres_fr.json` ; `titres_fr.json` (carte de titre et 4 questions incrustées) |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée |

Ordre d'une prise :
```bash
python3 projets/how-to-summarize-data/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-summarize-data)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-summarize-data --record travail/how-to-summarize-data/raw.mkv
```
Voix : `ELEVENLABS_API_KEY=… python3 outils/doublage/generer_voix_api.py projets/how-to-summarize-data/script_fr.json travail/how-to-summarize-data/clips`
puis `assembler_voix.py … --duree 268.3`.
