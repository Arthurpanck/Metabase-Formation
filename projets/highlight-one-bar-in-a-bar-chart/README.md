# Faire ressortir une seule barre d'un graphique (026)

Original : *Highlight one bar in a bar chart | Metabase tutorial* (`videos_en/026_…`, 3 min 39, 1920×1080, Metabase ~0.55-0.56, fenêtre sur fond clair, face cam).
Version FR : `videos_fr/Faire ressortir une seule barre - FR (doublage Clémence).mp4`, Metabase **0.65.6.1** (fr), doublage Clémence, sans sous-titres.

## Fichiers
| Fichier | Rôle |
|---|---|
| `storyboard.json` | 28 phrases, 46 actions, 9 zooms mesurés par SIFT (sous-agent Analyse) |
| `preparer_donnees.py` | question enregistrée « Gizmos » (Nos analyses) : `CountIf` « Gizmos » / « Hors Gizmos » par Category, empilée, orange `#ED8535` / turquoise `#C7EAEA` ; `--reset` la remet dans cet état et supprime le reste |
| `scenes.js` | 6 scènes : aperçu de « Gizmos » (réglages ouverts), nouvelle question, vue tableau, deux métriques `CountIf`, survol des cellules, réglages (retrait de « Nombre », Empiler, couleurs) |
| `cartes.py` | carte de titre FR (0-5,65 s) : image de l'original, texte réécrit (« Trucs et astuces / Faire ressortir une seule barre d'un graphique ») |
| `script_fr.json` | 27 répliques (traducteur voyant) |
| `config.json` | viewport 1332×776 à dpr 1,5 (rapport de la fenêtre de l'original 1656×965 px), fond `#EAF3F9`, zooms à point fixe |

## Points notables
- Couleurs : même position dans la palette que l'original (ligne 2, 7ᵉ pastille ; ligne 3, 6ᵉ) → `#C7EAEA` et `#ED8535` en 0.65.
- Séries de réglages : `button` « grabber icon #XXXXXX <nom> [chevrondown icon] ellipsis icon close icon » (le chevron apparaît après le retrait d'une série).
- Le sélecteur de données 0.65 est un mini-menu « Sample Database » → table : pas de fenêtre « Pick your starting data », ni d'onglets Recents / Tables (pas besoin d'éléments récents).
- Fenêtre « Expression personnalisée » ouverte sous le « + » (l'original l'ouvrait en haut) : point fixe du zoom 104,2-113,1 s recalculé.
- Aide de CountIf « s''évaluer » (apostrophe doublée de la traduction 0.65.6.1) corrigée dans le document HTML (`corrigerTraduction`).

## Écarts de version (0.65)
Voir la ligne de `videos_fr/README.md` et `docs/RETEX.md` §34.
