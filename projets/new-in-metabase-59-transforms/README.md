# New in Metabase 59: Transforms (055) → « Les transformations »

Livrée : `videos_fr/Les transformations - FR (doublage Clémence).mp4` (144,9 s = original, Metabase 0.65.6.2 FR, édition libre, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §52.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 24 phrases, 76 actions relevées à 4 i/s, 8 zooms (SIFT), fenêtre [250, 115, 1420, 850] sur fond `#ECF5FA`, bulle face cam, 5 passages face cam plein cadre, incrustations (liste de tables Stripe, aperçu d'événements, schéma du pipeline de 23 boîtes), écran de fin, objets existants (transformations, jobs, SQL) |
| `preparer_donnees.py` | entrepôt PostgreSQL frère (`entrepot`, port 5433) avec Accounts et Analytic Events recopiées de la base d'exemple, base « Notre formidable entrepôt de données » ; `transforms-enabled` ; étiquettes intégrées renommées (`quotidien`, `toutes_les_heures`, `hebdomadaire`, `mensuel`) ; propriétaire « Admin Démo » ; 5 transformations de l'original traduites (dont « Comptes - enrichis », SQL de l'original sur `events_transform`) ; tâches intégrées exécutées une fois ; `--reset` supprime ce qu'une prise a créé (transformation, étiquette, exécution, table `events_transform`) |
| `anim/anim.html`, `anim/textes_fr.json`, `anim/logo_studio.svg` | passages sans interface rejoués en français et plein écran : titre, « Données brutes » (liste de tables qui défile + aperçu d'événements qui défile en largeur), schéma du pipeline (types traduits), « tout se fait dans Metabase », cartes de section, illustrations Python (Pro) et Metabot, « Studio de données », écran de fin (ciel qui grandit, sans « Subscribe ») ; pilotés par `window.etape()` |
| `scenes.js` | menu des applications → « Studio de données » → « Transformation des données » → « Nouveau » → « Requête SQL », SQL collé, fenêtre « Enregistrez votre transformation » (coupe de l'original), variables de table posées par l'API pendant la coupe (incrémental possible), « Exécuter maintenant », « Paramètres » → « Traiter uniquement les nouvelles données », table produite, « Comptes - enrichis », « Graphe de dépendances » (page Pro), tag `jours_ouvres_9h`, onglet « Exécutions » → « Jours ouvrés 9 h », cron `0 9 ? * MON-FRI`, ordre d'exécution ; menu « Nouveau » (sans Python) ; menu des applications → outils du Studio |
| `config.json` | viewport 1380×826 à dpr 1,739, zooms aux instants de l'original (Z1-Z8 sauf Z7), passages animés agrandis ×1920/1420 (plein cadre) |
| `script_fr.json` (27 répliques), `sous_titres_fr.json` (32) | texte FR écrit en voyant l'écran (0 bloquant) ; sans version, abonnement, description ni documentation |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-59-transforms/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-59-transforms)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-59-transforms --record travail/new-in-metabase-59-transforms/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1700x24` (826 × 1,739 + 151 px de barre = 1 588 px).
