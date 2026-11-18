# Projet : « How to summarize data | Getting started with Metabase » (005, 4 min 28)

| Fichier | Rôle |
|---|---|
| `config.json` | Metabase, fenêtre 1600×900 ×1,5, départ `/browse/databases/1`, 2 zooms (centre auto), **cartes** de montage, voix |
| `preparer_donnees.py` | rien à créer (l'original part de la base d'exemple seule) ; `--reset` supprime ce qu'une prise aurait enregistré |
| `scenes.js` | scénario minuté (8 scènes) : Orders → Nombre de lignes → Somme de Total → Created At par mois, glissé (déc. 2026 → déc. 2027), infobulles → par année → Somme cumulée → tableau → Visualisation → Accounts → Active Subscription (barres) → Country (carte) |
| `storyboard.json`, `transcription_en.json` | analyse de l'original (59 phrases, 41 actions relevées à 4 i/s, titres incrustés, face cam) |
| `script_fr.json` | 59 répliques françaises (traducteur voyant ; celle de 79,3 s découpée en 3 dans son clip) ; `titres_fr.json` : carte de titre et 4 questions incrustées |
| `capture_menu.js`, `cartes.py`, `cartes/` | carte de titre (capture FR réelle ×3 du menu « Résumer par »), 4 questions bleues (PNG transparents, Lato extraite de l'image Metabase), carte de fin (image de l'original) |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée |

Ordre d'une prise :
```bash
python3 projets/how-to-summarize-data/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-summarize-data)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-summarize-data --record travail/how-to-summarize-data/raw.mkv
node projets/how-to-summarize-data/capture_menu.js && python3 projets/how-to-summarize-data/cartes.py   # cartes (une fois)
```

Écarts de version (0.65.6) gérés dans le scénario :
- la page « Bases de données » ouvre la barre de navigation de gauche : refermée par le raccourci `[` (absente de l'original) ;
- après un choix dans le menu de la pastille d'agrégation, le menu reste ouvert (Échap) et la pastille reste `aria-expanded` (un 1er clic la refermerait) : `ouvrirPastille()` / `fermerPop()` ;
- table Accounts plus large : la colonne Country est hors champ, d'où un défilement horizontal à 219 s ;
- Active Subscription vaut 0/1 (false/true dans l'original) ; dates de la base d'exemple +3 ans (2025-2029).
