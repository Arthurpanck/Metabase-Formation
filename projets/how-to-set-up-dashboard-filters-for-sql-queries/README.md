# How to set up dashboard filters for SQL queries (044) → « Filtres de tableau de bord pour les questions SQL »

Livrée : `videos_fr/Filtres de tableau de bord pour les questions SQL - FR (doublage Clémence).mp4` (362,35 s, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §40.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 48 phrases, 104 actions relevées à 4 i/s (arrivée `t` et clic `t_clic`), 3 zooms caméra mesurés par SIFT, 3 passages face cam plein cadre et leurs incrustations (instants, positions, couleurs) |
| `preparer_donnees.py` | « Commandes par catégorie et par mois » (éditeur), « Question SQL » (SQL sans variable, aires empilées, SQL compatible SQLite), « Tableau de bord des commandes », « Tableau de bord des comptes » (vide), « Entonnoir de prospects » (UNION de trois questions « Prospects / Contactés / Convertis », valeurs de l'original) ; `--reset` supprime les questions créées par la prise, vide le tableau de bord des comptes et retire le filtre du tableau de bord des commandes |
| `scenes.js` | 11 scènes : intro (bloc-notes → tableau de bord → filtre), question SQL, message de la carte SQL, 3 passages animés, démo 1 (filtres de champ), démo 2 (paramètres simples) ; coupes calées sur la grille 30 i/s + `M.recaler` |
| `anim/anim.html`, `anim/textes_fr.json` | remplace les 3 passages face cam : cartes « Filtres de champ » / « Paramètres SQL simples » (syntaxe `where {{plan}}` / `where plan = {{plan}}`), puces et petits widgets aux instants des incrustations de l'original ; servie sur l'origine de Metabase (polices Lato), montrée plein cadre (zoom ×1,286) |
| `config.json` | viewport 1700×940 à dpr 1,4, fenêtre 1518 px à y = 119 sur fond `#EEF4FC`, zooms en point fixe, écran de fin logo seul (fond `#EDF5FA`) |
| `script_fr.json` (47 répliques), `sous_titres_fr.json` (125) | texte FR écrit en voyant l'écran (0 bloquant) ; renvois aux autres tutoriels remplacés |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/how-to-set-up-dashboard-filters-for-sql-queries/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-set-up-dashboard-filters-for-sql-queries)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-set-up-dashboard-filters-for-sql-queries --record travail/how-to-set-up-dashboard-filters-for-sql-queries/raw.mkv
```

Écarts de version (0.65.6.2) gérés dans le scénario :
- enregistrement **directement dans le tableau de bord** (l'original : « Save » puis « Yes please! » → choix du tableau de bord) ;
- la liste des tables de « Champ à associer » s'ouvre d'elle-même après « Filtre de champ » (parfois vide : refermer / rechoisir le type) ;
- changer l'« Opérateur de filtre » (« Mois et année », « Date unique ») **déconnecte les cartes** : reconnexion rapide ;
- base d'exemple **SQLite** : `cast(created_at as date)` renvoie l'année → `date(created_at)` ;
- panneau « référence des données » ouvert avec l'éditeur SQL : refermé par un clic synthétique sur sa croix (`aside`, pas de `role` explicite) ;
- filtres renommés « Plan » / « Date de création » hors champ pendant le 2ᵉ passage animé (l'original : « Plan » / « Created »).
