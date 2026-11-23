# Groupes et autorisations dans Metabase (création originale)

Aucune vidéo officielle Metabase ne traite ce sujet : scénario écrit à partir de la documentation (`doc_fr/permissions/introduction.html`,
`data.html`, `collections.html`, `doc_fr/people-and-groups/managing.html`, guides Learn *Permissions strategy*, *Data permissions*,
*Collection permissions*) et filmé dans Metabase 0.65.6.3 (fr, édition libre). Livrée : `videos_fr/Groupes et autorisations dans Metabase - FR (doublage Clémence).mp4`
(1080p, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` (section « Groupes et autorisations »).

| Fichier | Rôle |
|---|---|
| `storyboard.json` | **référence de tempo** (pas d'original) : plans, 12 phrases avec créneau, `texte_en` (intention avec les libellés anglais officiels, pivot de `glossaire.py` et `contexte_ecran.py`), `intention_fr`, actions ; après la voix, les clics de `scenes.js` ont été recalés sur les mots prononcés (Whisper `medium`) |
| `preparer_donnees.py` | état de départ identique à chaque prise : équipe « Léa Martin » (groupe Finance), « Hugo Bernard », compte technique affiché « Équipe Data » ; groupes Administrateurs, Tous les utilisateurs, Finance ; collections « Rapports de direction », « Équipe Ventes », « Finance » (5 questions) ; droits par défaut ; `--reset` supprime le groupe « Ventes », renomme puis désactive l'ancienne Camille (adresse libérée) et les comptes de prise, remet les graphes d'autorisations |
| `scenes.js` | 5 scènes : `groupes` (« Créer un groupe » → Ventes), `personnes` (« Inviter quelqu’un » → Camille Durand, groupe Ventes, invitation par e-mail via le SMTP factice ; mot de passe posé ensuite par l'API), `donnees` (Tous les utilisateurs → « Non », Ventes → « Constructeur de requêtes uniquement », enregistrement), `collections` (Nos analyses : Tous les utilisateurs → « Aucun accès » + « Aussi modifier les sous-collections » ; Rapports de direction : Ventes → « Voir » ; Équipe Ventes : Ventes → « Gérer »), `camille` (cookies remplacés par la session de Camille : deux collections, pas Finance ; « Nouveau » sans « Requête SQL ») ; nettoyage à l'affichage : « All Users » / « Administrators » non traduits de la grille « Données » → libellés officiels, encart payant « Obtenir des permissions avancées » masqué, Metabot et « Exploration IA » masqués, infobulles natives des champs retirées |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre, schéma animé en calques (personnes → groupes → familles « Données » / « Collections », socle « Tous les utilisateurs », carte « Les droits se cumulent » avec les icônes réelles Gérer / Voir / Aucun accès), badge « Session de Camille », carte de fin (vignette réelle, « Pour aller plus loin » : fonctions Pro et Enterprise citées, non montrées) |
| `config.json` | viewport 1600×900, fenêtre sur fond bleu `#4F9CE2`, 5 zooms ×1,4 à point fixe, cartes calées sur les mots de la voix |
| `script_fr.json` (12 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran, 0 bloquant (`glossaire.py verifier … storyboard.json --ecran`) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée ; `.t0` = t0 de la capture + 0,2 s (latence de peinture) |

Refaire une prise (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/groups-and-permissions/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/groups-and-permissions)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/groups-and-permissions --record travail/groups-and-permissions/raw.mkv
python3 -c "print(float(open('travail/groups-and-permissions/raw.mkv.t0').read())+0.2)" > travail/groups-and-permissions/raw.t0corr
python3 projets/groups-and-permissions/cartes.py travail/groups-and-permissions/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/groups-and-permissions --raw travail/groups-and-permissions/raw.mkv --t0 travail/groups-and-permissions/raw.t0corr --audio travail/groups-and-permissions/voix_fr.wav --sortie "videos_fr/Groupes et autorisations dans Metabase - FR (doublage Clémence).mp4"
```
Voix : `ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/groups-and-permissions/script_fr.json travail/groups-and-permissions/clips`
puis `assembler_voix.py` (clé injectée par le proxy ; `montage.duree` = 75,5 pour ne pas accélérer la dernière réplique).
