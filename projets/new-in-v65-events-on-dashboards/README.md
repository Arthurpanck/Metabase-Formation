# New in v65: Events on dashboards (037) → « Les événements sur un tableau de bord »

Livrée : `videos_fr/Les événements sur un tableau de bord - FR (doublage Clémence).mp4` (56,2 s, 1668×1080 comme l'original, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §36.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (11 phrases, 16 actions à 4 i/s, pas de zoom, coupe de montage à 31,4 s, carte de fin à 46 s) |
| `textes.json` | nom FR du tableau de bord, de la timeline et des 2 événements (dates et icônes de l'original) |
| `preparer_donnees.py` | tableau de bord d'exemple « E-commerce Insights » **traduit** (« Aperçu e-commerce », onglets, filtres, textes, noms des questions, séries) + timeline « Événements Exemples » dans la collection « Exemples » : « Lancement de produit » (18/02/2026, étoile) et « Refonte marketing » (16/04/2025, gâteau) ; `--reset` recrée la timeline (cases décochées au départ) |
| `scenes.js` | une scène : « … » de l'en-tête → « Événements » ; coupe de l'original rejouée par un saut de défilement entre deux ancres ; remontée animée ; case « Événements Exemples » ; survol des marqueurs des graphiques du haut et du bas |
| `config.json` | viewport 1600×868 (page de l'original 1574×854 sous la barre du navigateur), sortie 1668×1080, fond `#3B9CE8`, carte de fin |
| `carte_fin.py`, `fin_fr.png` | carte de fin de l'original, « Merci d'avoir regardé ! », « Subscribe » et sa flèche **effacés** (consigne : pas d'invitation à s'abonner) |
| `script_fr.json` (11 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; ni version, ni « nouveauté », ni appel à l'action |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-v65-events-on-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-v65-events-on-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-v65-events-on-dashboards --record travail/new-in-v65-events-on-dashboards/raw.mkv
```
Le conteneur de défilement du tableau de bord est en `scroll-behavior: smooth` : `scenes.js` le remet à `auto` pour que le saut de la coupe ne s'anime pas.
