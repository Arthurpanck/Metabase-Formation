# How to connect your data source to Metabase (061) → « Connecter sa source de données à Metabase »

Livrée : `videos_fr/Connecter sa source de données à Metabase - FR (doublage Clémence).mp4` (160,0 s = original, Metabase 0.65.6.2 FR, édition gratuite, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §55.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 39 phrases, 40 actions relevées à 4 i/s, 13 zooms (SIFT), fenêtre [177, 121, 1566, 838] à l'échelle 1 sur fond `#EDEDED`, bulle face cam, pastille « ⌘ V », écran de fin (logo de points), inventaire des données |
| `preparer_donnees.py` | PostgreSQL frère `tacoshop` (port 6543) avec la table `taco_shop_orders` (≈ 92 700 lignes de 2024) qui redonne **exactement** les chiffres de l'original (lignes du 1er janvier en tête, Price moyenne 8,57 / 5,30 / 13,06 sur l'empreinte des 10 000 premières lignes, 6 plats, novembre 123 442,68 = −13,18 %, décembre 156 012,28 = +26,38 %, California Burrito 53 911,68) ; rôle `analyste_tacos` ; `--reset` = instance Metabase **vierge** `mbneuf` (port 3001) avec l'alias d'hôte `db.tacoshop.exemple` |
| `scenes.js` | mise en place hors champ (étapes 1-2 de l'assistant : « Clémence », « Analytique en libre-service »), puis « Ajoutez vos données » → PostgreSQL → « Taco Shop », cinq collages avec la pastille « Ctrl V » rejouée dans la page, « Schemas » → « Uniquement ceux-ci… » → public, « Connecter la base de données », « Terminer », « Emmenez-moi sur Metabase », accueil (attente des explorations), « Bases de données » → « Taco Shop » → « Taco Shop Orders », cartes d'Item et de Price, « Total » → « Somme au fil du temps », « par Semaine » → « Mois », infobulles, « Ventiler par… » → Item, barres ; masqués : « Connection string (optional) » (non traduit), encart IA de « Tout est prêt ! », Metabot, sélecteur de langue, notifications « Connecté à… » / « Synchronisation… », infobulles noires des champs ; explorations de l'accueil cachées jusqu'à leur instant de l'original (77,8 s) |
| `config.json` | `sans_connexion` (moteur.js, générique : instance vierge), viewport 1566×838 à dpr 1,5, 13 zooms aux instants et facteurs de l'original (point fixe = curseur), fondus par le noir et fondu au noir de fin (`noir.png`), logo de fin animé (`fin_logo.animation: "assemblage"`) |
| `script_fr.json` (37 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant) ; sans abonnement, description, pouce, version, présentation ni essai gratuit |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise 3 livrée (5 paires recalées sur l'image : 5ᵉ collage, explorations, chargement de la table) et décalage de capture |

Refaire une prise (Xvfb `:99 -screen 0 2400x1700x24`) :
```bash
python3 projets/how-to-connect-your-data-source-to-metabase/preparer_donnees.py
```
```bash
python3 projets/how-to-connect-your-data-source-to-metabase/preparer_donnees.py --reset
```
```bash
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-connect-your-data-source-to-metabase --record travail/how-to-connect-your-data-source-to-metabase/raw.mkv
```
Pas de `nouvel_utilisateur.py` : l'utilisatrice est créée par l'assistant d'installation filmé.
