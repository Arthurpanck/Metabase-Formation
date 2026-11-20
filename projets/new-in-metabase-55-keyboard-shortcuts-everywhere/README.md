# New in Metabase 55: Keyboard shortcuts everywhere (074) → « Des raccourcis clavier partout »

Livrée : `videos_fr/Des raccourcis clavier partout - FR (doublage Clémence).mp4` (45,05 s = original, Metabase 0.65.6.2 FR,
thème clair, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §57.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 11 phrases, 25 actions (touches déduites de l'écran, instants à 30 i/s), 5 zooms ×1,77 mesurés par SIFT (`detecter_zooms.py` n'en trouvait aucun), fenêtre [290,110,1340,860] sur fond `#4F9CE2`, bulle face cam, carte de fin, contenu complet de la fenêtre « Shortcuts » |
| `preparer_donnees.py` | traduit le tableau de bord d'exemple « E-commerce Insights » (questions, onglets, filtres, textes, séries ; mêmes traductions que 001 / 037) ; `--reset` : état de départ, timelines et questions créées supprimées |
| `scenes.js` | touches 1, 2, 3, 2 (onglets) ; `[` deux fois (barre latérale) ; C puis D (« Nouveau tableau de bord »), croix ; C puis M (nouveau modèle) ; `?` (fenêtre « Raccourcis »), défilement animé de « Général », catégories Tableaux de bord → Collections → Questions → Admin → Questions → Collections → Général ; Metabot masqué, `href` retirés |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de fin de l'original (identique à celle de 059) refaite en français : coupe au noir, voile clair qui descend, paysage, disque au logo de points, vignette = capture réelle du tableau de bord FR, « Merci de votre attention ! », sans « Subscribe » |
| `config.json` | viewport 1477×948 à dpr 1,6249 (échelle 0,907 mesurée sur la barre latérale : 294 px dans l'original, 324 px CSS), zooms de l'original (points fixes convertis en px CSS, panoramique final), cartes |
| `script_fr.json` (11 répliques), `sous_titres_fr.json` (15) | texte FR écrit en voyant l'écran (0 bloquant) ; sans version, abonnement ni appel à commenter |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1700x24`) :
```bash
python3 projets/new-in-metabase-55-keyboard-shortcuts-everywhere/preparer_donnees.py --reset
```
```bash
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-55-keyboard-shortcuts-everywhere)
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-55-keyboard-shortcuts-everywhere --record travail/new-in-metabase-55-keyboard-shortcuts-everywhere/raw.mkv
```
```bash
python3 projets/new-in-metabase-55-keyboard-shortcuts-everywhere/cartes.py travail/new-in-metabase-55-keyboard-shortcuts-everywhere/raw.mkv
```

Écarts avec l'original : pas de barre Chrome ni de bulle face cam ; tableau de bord d'exemple de la 0.65 (valeurs relatives à la
date du jour, boîtes à moustaches au lieu du nuage de points dans « Performance du portefeuille ») ; catégorie « Questions »
au lieu de « Querying & the notebook » et liste « Général » plus longue (0.65) ; la croix de « Nouveau tableau de bord » ne
fait pas passer le champ « Nom » en rouge ; défilement de la liste rejoué par la page (pas à la molette).
