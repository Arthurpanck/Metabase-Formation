# New in Metabase 51: Multiple time breakouts (072) → « Plusieurs regroupements par date »

Livrée : `videos_fr/Plusieurs regroupements par date - FR (doublage Clémence).mp4` (58,86 s = original, 1920×1080, 30 i/s,
Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §57.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (15 phrases, 48 actions relevées à 4 i/s, 0 zoom, face cam plein cadre 0-6,5 s puis bulle) |
| `preparer_donnees.py` | la seule question déjà présente dans l'original : « Graphique annuel » (YoY chart), Orders, somme de Total par Created At: Année et Mois de l'année, barres (mois en abscisse, une série par année) ; `--reset` supprime les questions créées par une prise (ids > celle-ci) |
| `scenes.js` | légende et barres de « Graphique annuel », puis Nouveau → Question → Sample Database → Orders → Nombre de lignes → Created At: Année + Created At: Mois de l'année (« Plus… ») → Visualiser → Barres ; même chose sur Analytic Events (Jour de la semaine + Heure de la journée) → Tableau croisé dynamique → Mise en forme conditionnelle → Plage de couleurs violette (`#A989C5`) → Terminé. Corrige à la volée la traduction 0.65.6.2 (caractères nuls « concernées▯? », « colonne▯… ») et ferme la barre de navigation au départ |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte titre animée à la place de la face cam : titre, sous-titre, schéma « Created At → Created At: Année / Created At: Mois de l'année » (pastilles vertes de l'éditeur) qui se construit sur la 1re réplique |
| `config.json` | départ `/question/<id>` (id de `ids.json`), viewport 1600×900 (fenêtre 1500×844 de l'original), fond `#F0F4FC`, fenêtre en fondu 5,95-6,5 s, cartes |
| `script_fr.json` (11 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Données : la base d'exemple 0.65 est celle de l'original décalée de +3 ans (2025 → 2029 au lieu de 2022 → 2026) ; le tableau
croisé donne exactement les valeurs de l'original (minuit : 22, 50, 113, 123, 108, 49, 27 ; total 492).

Refaire : `preparer_donnees.py` (une fois ; si l'id change, refaire `start` de `config.json`) puis `--reset`, compte neuf,
`Xvfb :99 -screen 0 2400x1488x24`, `moteur.js --record`, `python3 cartes.py`, voix (`generer_voix_api.py`), `assembler_voix.py`,
`rendu_parallele.py`.
