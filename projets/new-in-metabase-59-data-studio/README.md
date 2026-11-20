# New in Metabase 59: Data studio (054) → « Le Studio de données »

Livrée : `videos_fr/Le Studio de données - FR (doublage Clémence).mp4` (317,27 s = original, Metabase 0.65.6.2 **édition gratuite** FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §54.

L'original alterne face cam plein cadre (46 % de la durée) et démo du Studio de données : transformations (SQL, Python), Data structure, segments et mesures, bibliothèque, graphe et diagnostic des dépendances. En 0.65 gratuite, le Studio existe (« Studio de données ») avec « Données connectées », « Transformation des données » (constructeur de requêtes, requête SQL, copie de question ; **pas de Python**), segments, mesures et glossaire ; « Couche sémantique » (bibliothèque), « Graphe de dépendances » et le diagnostic sont **Pro** (page « Passer à Pro »).

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 50 phrases, 167 actions à 3-4 i/s, 21 zooms remesurés par SIFT (`detecter_zooms.py` : 0), 20 segments (face cam, cartes de titre, captures incrustées, carte de fin) ; relevé détaillé dans `travail/…/analyse/analyse.md` (non versionné) |
| `preparer_donnees.py` | entrepôt PostgreSQL (conteneur `dwpg`, port 5436) « Notre merveilleux entrepôt de données » = les 8 tables de la base d'exemple (mêmes nombres de lignes que l'original) ; tables et champs traduits ; tags de planification traduits ; 4 transformations (« Entonnoir d'événements », « Comptes - transformés », « Pages vues », « Comptes - enrichis ») ; segment « Utilisateurs actifs » et mesure « LTV » sur « Comptes enrichis » ; question en erreur (capture B) ; administrateur renommé « Camille Martin » (« Admin Person »). `--reset` : supprime « Événements transformés » et sa table, remet à zéro propriétaire / couche de visibilité / style de date, désactive les comptes neufs des prises précédentes |
| `scenes.js` | page animée pendant les passages face cam ; menu « Paramètres » → « Studio de données » ; transformation SQL créée (SQL de l'original collé), enregistrée, exécutée, tag « tous les jours », table de sortie ouverte, Nouveau → Question ; « Comptes - enrichis » (double-clic sur `events_transformed`) ; menu « Nouveau » → « Constructeur de requêtes » (au lieu de Python) ; Données connectées : propriétaire, couche « Final », style de date 31/1/2018 ; segment, mesure (expression), question filtrée par le segment et résumée par la mesure ; pages Pro réelles (Couche sémantique, Graphe de dépendances). Corrige à l'affichage « is true / is not / is false », retire les `href` (bulle d'URL de Chrome), déplie la barre latérale du Studio |
| `anim/` | page animée `anim.html` (1429×849, pilotée par `window.etape`, `etatJusqua`), `etapes.json` (78 étapes datées sur l'original), `textes_fr.json`, polices Lato et Caveat (OFL), `captures/A-E.png` (captures réelles du Metabase FR, `captures.js` ; refaire C et D après une prise, quand « Événements transformés » existe), `tester.js` |
| `config.json` | viewport 1429×849 à dpr 1,6795 (échelle 1:1 de l'original), zooms : points fixes de l'original convertis (fenêtre à x 245,5 / y 115), recalés sur l'écran FR pour les segments, le résumé et le graphe ; page animée plein cadre ×1,3436 ; pas de fondu de fin |
| `script_fr.json` (53 répliques), `sous_titres_fr.json` (74) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; Python, bibliothèque, graphe et diagnostic présentés « avec Metabase Pro » ; ni version, ni abonnement, ni lien |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée (prise 3) |

Refaire une prise :
```bash
python3 projets/new-in-metabase-59-data-studio/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-59-data-studio)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-59-data-studio --record travail/new-in-metabase-59-data-studio/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1600x24` ((849 + 87) × 1,6795 = 1 572 px). Voix : `generer_voix_api.py` (voix `i21CEl4V2LyRfaESBSjO`, `eleven_v4`) puis `assembler_voix.py` ; rendu `rendu_parallele.py` (≈ 9 min 20).
