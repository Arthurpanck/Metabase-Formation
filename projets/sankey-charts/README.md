# Sankey charts | Metabase tutorial (051) → « Les diagrammes de Sankey »

Livrée : `videos_fr/Les diagrammes de Sankey - FR (doublage Clémence).mp4` (220,8 s = original, Metabase 0.65.6.2 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §51.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 41 phrases, 74 actions relevées à 4 i/s, 4 zooms mesurés par SIFT (le 4ᵉ avec panoramique et changement de facteur), 3 coupes franches, fenêtre 1503 px sur fond `#ECF5FA`, logo de fin animé décrit point par point |
| `preparer_donnees.py` | PostgreSQL frère `pg-sankey` (port 5435, base « Analyse du site ») : table `vues_pages` (506 vues de pages, mêmes 10 couples provenance → page et mêmes effectifs que l'original, chemins traduits `/accueil`, `/panier`…) et table `parcours` (10 lignes) ; crée le modèle « Vues de pages utilisateurs », la question « Parcours utilisateur » (Sankey) et, sur la base d'exemple, « Catégorie vers source » (Sankey, 20 lignes) ; `--reset` supprime les questions qu'une prise aurait enregistrées |
| `scenes.js` | une scène : survols du Sankey « Parcours utilisateur » → coupe « Catégorie vers source » → retour, tableau (zoom 1) → coupe vers le modèle (zoom 2) → « Éditeur » → « Résumer » « Nombre de lignes » par « Chemin de provenance » et « Chemin de la page » → « Visualiser » (barres) → « Visualisation » → « Sankey » → survols, tableau (zoom 3) → réglages : « Données » (« Cible », format de « Valeur », « Style », suffixe « visites ») et « Affichage » (« Couleur des liens » Cible puis Gris, « Aligner » Droite puis Justifier, « Afficher les étiquettes des liens ») ; liens et nœuds survolés d'après la géométrie SVG du graphique (`geo()`) |
| `config.json` | viewport 1712×965 à dpr 1,4 (échelle de l'interface de l'original : 0,878 px vidéo par px CSS) ; zooms de l'original convertis en px CSS ; fin : logo de points qui s'assemble (`fin_logo.animation: "assemblage"`, composer.py) |
| `script_fr.json` (40 répliques), `sous_titres_fr.json` (54) | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) ; sans mention de version, d'abonnement ni de pouce |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée (prise 4) |

Refaire une prise :
```bash
python3 projets/sankey-charts/preparer_donnees.py          # une fois (Postgres + objets), idempotent
python3 projets/sankey-charts/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/sankey-charts)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/sankey-charts --record travail/sankey-charts/raw.mkv
```
Écran virtuel : `Xvfb :99 -screen 0 2400x1488x24`. Les identifiants des objets (`ids.json`, non versionné) sont relus par `scenes.js`.
