# Les métriques dans Metabase (création originale, pas de vidéo anglaise)

Livrée : `videos_fr/Les métriques dans Metabase - FR (doublage Clémence).mp4` (74,0 s, 1920×1080, Metabase 0.65.6.3 FR,
édition libre, thème clair sur fond bleu de la série, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §66.

Aucune vidéo officielle Metabase ne traite le sujet : le scénario est écrit d'après la doc (`doc_fr/data-modeling/semantic-layer/metrics.html`),
et **`storyboard.json` tient lieu de vidéo d'origine** (instants cibles des phrases et des actions).

| Fichier | Rôle |
|---|---|
| `storyboard.json` | 14 phrases {t, fin, texte_en (intention en anglais : pivot pour `glossaire.py` et `contexte_ecran.py`), texte (brouillon FR), image} et 4 plans (titre, schéma, démo, fin) |
| `preparer_donnees.py` | nombres au format français ; contenu d'exemple traduit (« Examples » → « Exemples », métrique « Number of Orders » → « Nombre de commandes ») ; métrique d'exemple « Revenue » mise à la corbeille (doublon du sujet) ; `--reset` supprime la métrique et les questions de la prise précédente **et réindexe la recherche** (la page « Métriques » lit l'index) |
| `scenes.js` | accueil (pendant les cartes) → barre latérale « Métriques » → « + » (Créer une nouvelle métrique) → Sample Database > Orders → Formule « Nombre » → « Somme de … » → Total → survol du filtre → « Sauvegarder » → nom « Chiffre d'affaires », collection « Nos analyses » → page de la métrique → « Explorer » (courbe par mois) → « + Nouveau » > Question > Orders → « Choisissez une fonction ou une métrique » → « Métriques » → « Chiffre d'affaires » → regrouper par Product → Category → « Visualiser » → barre latérale → « Métriques » → « Nos analyses » |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte titre ; schéma animé (trois collègues, trois formules, trois montants réels de la base d'exemple : Somme de Total, Somme de Subtotal, Somme de (Total − Tax), puis la métrique et un seul montant) ; carte de fin (disque au logo, vignette = capture réelle du graphique FR). `intro_fond.png`, `fin_fond.png`, `fin_uni.png` repris de 077 (même série), colonnes de bord parasites corrigées |
| `config.json` | viewport 1520×786 CSS à dpr 1,5789 (géométrie de 077), fond `#4F9CE2`, 3 zooms ×1,4 (formule, fenêtre d'enregistrement, « Résumer » + regroupement ; points fixes choisis pour qu'aucune bande bleue n'apparaisse), cartes, `"sans_bulle_url": true` (moteur : pas de bulle d'URL de Chrome au survol des liens) |
| `script_fr.json` (14 répliques), `sous_titres_fr.json` (19) | texte écrit en voyant l'écran FR (0 bloquant) ; réplique 60.6 : `texte_oral` « la liste des métriques » |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/what-is-a-metric/preparer_donnees.py            # une fois (instance neuve)
python3 projets/what-is-a-metric/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/what-is-a-metric)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/what-is-a-metric --record travail/what-is-a-metric/raw.mkv
python3 projets/what-is-a-metric/cartes.py travail/what-is-a-metric/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/what-is-a-metric --raw travail/what-is-a-metric/raw.mkv --audio travail/what-is-a-metric/voix_fr.wav --sortie "videos_fr/Les métriques dans Metabase - FR (doublage Clémence).mp4"
```

Écarts et choix : le menu « + Nouveau » de la 0.65.6.3 ne propose pas « Métrique » : création par Parcourir > « Métriques » > « + »
(aussi possible : Ctrl+K « Nouvelle métrique ») ; l'éditeur de métrique a les étapes Données / Filtre / Formule (« Formule » démarre
sur « Nombre ») ; la dimension de temps par défaut est montrée par « Explorer » (Created At, par mois) sans passer par l'onglet
« Dimensions » ; l'ajout à un tableau de bord n'est que cité (voir la vidéo « Créer un tableau de bord ») ; le badge « vérifiée »
et la Bibliothèque (Pro / Enterprise) sont seulement évoqués par la voix sur la carte de fin. Message vide de l'éditeur :
« C''est ici… » (apostrophe doublée par la traduction 0.65.6.3) corrigé à l'affichage.
