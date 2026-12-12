# Section « Types de filtres et regroupement temporel » (insérée dans Débutant 15)

Création (pas d'original anglais), Metabase **0.65.9.1** en français, voix Clémence (`eleven_v4`). Elle remplace l'ancienne
vidéo Débutant 16 « Regroupement temporel » (projet `new-in-metabase-51-add-time-grouping-to-your-dashboards`, dont elle
reprend le tableau de bord et la démonstration) et s'insère dans la 15 (`how-to-use-dashboard-filters`) à 233,5 s, après
la partie « filtre de date ». Rapport : `videos_fr_entreprise/maj_debutant/filtres-regroupement.md`.

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | 8 questions par mois (oct. 2025 → sept. 2027) dans « Exemples », un tableau de bord « Ventes au fil du temps » sans filtre ; `--reset` retire filtre et liaisons |
| `scenes.js` | infobulle « par mois », crayon, entonnoir, survol des 7 types, « Regroupement temporel » → « Sélectionner… » → « Created At: Mois » → « Connexion automatique » → « Sauvegarder », menu des unités, Trimestre, Année, défilement ; instants dans `T` |
| `script_fr.json`, `storyboard.json` | 15 répliques (la 15ᵉ est lue sur l'image figée de la vidéo 15) ; `storyboard.json` = intention anglaise de chaque réplique, pour `glossaire.py verifier` |
| `caler_T.py` → `timing.json` | place les répliques et cale chaque geste sur les mots des clips (Whisper) |
| `config.json` | viewport 1440×836 et fenêtre 1458 px / haut 114 : **même cadre que la vidéo 15**, la coupe se fait sans saut |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue |

Refaire :
```bash
python3 projets/filtres-tableau-de-bord-section-regroupement/preparer_donnees.py          # une fois (start = /dashboard/<dash_b>)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/filtres-tableau-de-bord-section-regroupement/script_fr.json travail/rg15/clips
python3 travail/rg15/stt.py travail/rg15/clips/*.mp3 && python3 projets/filtres-tableau-de-bord-section-regroupement/caler_T.py
python3 projets/filtres-tableau-de-bord-section-regroupement/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/filtres-tableau-de-bord-section-regroupement)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/filtres-tableau-de-bord-section-regroupement --record travail/rg15/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/filtres-tableau-de-bord-section-regroupement --raw travail/rg15/raw.mkv --audio travail/rg15/voix.wav --sortie travail/rg15/section.mp4
```
Insertion dans la 15 : voir le rapport (commande ffmpeg `concat`).

## Sous-projet `types/` (11 décembre 2026)

Démonstration des 4 autres types (Emplacement, Nombre, Booléen, ID), filmée en Metabase 0.65.9.3 à partir de la dernière
image de cette section, puis diapositive « Les 7 types de filtres » : version longue « Filtres de tableau de bord Metabase :
les 7 types, créer et relier » (8:33). Tout est dans `types/` (`RAPPORT.md`, `PLAN.md`, `montage.json`, `fiche.json`).
