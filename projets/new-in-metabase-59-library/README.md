# New in Metabase 59: Library (057) → « La Bibliothèque »

Livrée : `videos_fr/La Bibliothèque - FR (doublage Clémence).mp4` (105,17 s = original, 1920×1080, 30 i/s, voix Clémence,
sans sous-titres). Metabase **0.65.6.3** FR, **édition libre**, **thème sombre**. Détail : `docs/RETEX.md` §63.

La Bibliothèque est une fonction **Pro / Enterprise** (jeton de l'édition libre : `library: false`, la page
« Couche sémantique » n'affiche que « Passer à Pro »). Choix de l'utilisateur : **illustrer**. Tout ce qui existe dans
l'édition libre est filmé tel quel (accueil, menu des applications, Studio de données, « Données connectées », fiche de la
table avec Détails / Champs / Segments / Mesures, appli principale, « + Nouveau » > Question, sélecteur de données) ; les
écrans propres à la Bibliothèque sont **recomposés dans la page filmée à partir de vrais composants Metabase** capturés
ailleurs dans la même instance (arborescence de « Extraits SQL », fenêtre du sélecteur de données, boutons, icônes), avec
les libellés officiels de la traduction 0.65.6.3 et un badge « Illustration · Metabase Pro ».

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original : 28 phrases, 53 actions (clics à 4 i/s), 12 zooms ×1,59 mesurés par ORB (`detecter_zooms.py` : 0), segments, habillage (fond bleu #4D9BE0, fenêtre flottante, face cam, carte de fin), contenu exhaustif des écrans de la Bibliothèque |
| `preparer_donnees.py` | descriptions FR de la table Products et de ses champs ; collection d'exemples « Exemples » et ses questions en français (noms de 001) ; administrateur « Camille Martin » ; collection « Données » avec la question brute « Products » (page de la section « Bibliothèque > Données » de l'appli principale). Idempotent (`--reset` = même chose) |
| `illus.js` | bibliothèque d'illustration injectée dans la page filmée (`window.ILL`) : page « Couche sémantique » (Données / Métriques / Extraits SQL, état vide ou Products publiée), fenêtre « Sélectionnez une table à publier », notifications « Publié » / « Dépublié », onglet « Dépendances » (graphe, « Utilisé par 13 questions », « Questions qui utilisent Products »), section « Bibliothèque » de la barre latérale, Products en tête de « Choisissez vos données de départ », « Parcourir tout » (Bibliothèque > Données > Products), menu « Dépublier », fenêtre « Dépublier Products ? ». Un `MutationObserver` (`ILL.auto`) réapplique l'illustration avant la peinture quand la page réelle apparaît |
| `scenes.js` | `modeles()` capture les composants réels dans un navigateur sans tête à part (même session) : HTML, icônes, feuilles de style chargées à la demande, styles Mantine en ligne renommés (`__m__-` → `illm-`) ; puis la démo minutée sur les instants de l'original |
| `tester_illus.js` | banc d'essai des illustrations, sans tempo (`node tester_illus.js biblio|publier2|dep|nav|mini|parcourir|depublier`), après une passe `--debug` (modèles en cache dans `travail/`) |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte de titre en trois temps (remplace la face cam 0-11,45 s) et carte de fin « Merci d'avoir regardé ! » sur le fond de la carte de fin de l'original (titre, « Subscribe » et flèche effacés) ; noir puis révélation haut → bas comme l'original |
| `config.json` | viewport 1747×807 à dpr 1,6 (échelle 0,96 de l'original), thème sombre, fond bleu, fenêtre 1677 px à y = 153, 12 zooms ×1,59 (points fixes convertis puis recalés sur l'écran FR), cartes |
| `script_fr.json` (30 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant) ; ni version, ni abonnement, ni pouce, ni lien ; « Pro et Enterprise » conservé |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise livrée |

Refaire une prise :
```bash
Xvfb :99 -screen 0 2800x1500x24 -nolisten tcp &
python3 projets/new-in-metabase-59-library/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-59-library)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-59-library --record travail/new-in-metabase-59-library/raw.mkv
python3 projets/new-in-metabase-59-library/cartes.py
```
