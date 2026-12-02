# New in Metabase 51: Add time grouping to your dashboards (034) → « Nouveautés de Metabase 51 : regroupement temporel dans les tableaux de bord »

Livrée : `videos_fr/Nouveautés de Metabase 51 - regroupement temporel dans les tableaux de bord - FR (doublage Clémence).mp4` (37,5 s = original, Metabase 0.65.6.1 FR, voix Clémence, sans sous-titres ; prise 3, après QA). Détail : `docs/RETEX.md` §31.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (7 phrases, 33 actions à 4 i/s, 0 zoom, coupe à 22,9 s, face cam) |
| `preparer_donnees.py` | 8 questions (combiné, 2 chiffres clés avec tendance, barres empilées, aire avec tendance, tableau croisé, courbes, aire 100 %) dans la collection d'exemple renommée « Exemples » ; deux tableaux de bord « Aperçu e-commerce » identiques : **A** avec le filtre « Intervalle de temps » (regroupement temporel, défaut Mois), **B** sans filtre ; `--reset` remet A et B dans leur état de départ |
| `scenes.js` | partie A (Trimestre, Année, Semaine, défilements) sur A, coupe (`goto`) à 22,9 s, partie B sur B : crayon → « Ajouter un filtre ou un paramètre » → « Regroupement temporel » → « Sélectionner… » → « Created At: Mois » → « Connexion automatique » → « Sauvegarder » → Trimestre, Année |
| `config.json` | départ `/dashboard/2` (id de A dans `ids.json`), viewport 1600×900 (fenêtre 1502×845 de l'original), pas de zoom |
| `script_fr.json` (8 répliques : la 3ᵉ découpée dans son silence), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Données : la base d'exemple 0.65 est **exactement** celle de l'original décalée de +3 ans. Les questions portent sur oct. 2025 → sept. 2027 (oct. 2022 → sept. 2024 dans l'original), et les chiffres clés sur avr. → sept. 2027, comme l'original (256 520,85 en vue Année). Valeurs identiques : 43 988,54 (sept.), 132 631,24 (T3), 1 531,78 (tableau croisé, Affiliate, oct.).

Refaire : `preparer_donnees.py` (une fois ; si les ids changent, refaire `start` de `config.json`) puis `--reset`, compte neuf, `Xvfb :99 -screen 0 2400x1700x24`, `moteur.js --record`, voix (`generer_voix_api.py`, puis découpe du clip 3 à 3,76 s et renumérotation, voir RETEX §31), `assembler_voix.py`, `composer.py`.

## Version refaite pour la playlist Débutant (2026-12, `videos_fr_entreprise/1-debutant/19 - …`)

Le début de l'original ne disait pas de quoi il parlait. Nouvelle prise complète dans **Metabase 0.65.8**, 61,4 s, calée sur
une **nouvelle voix** (14 répliques Clémence ; instants de `script_fr.json`, actions dans le tableau `T` de `scenes.js`) :
**avant** (tableau de bord B sans filtre, tout par mois ; collection « Ventes » avec la même question copiée pour chaque
période), **après** (tableau de bord A, filtre renommé « Regroupement temporel » : menu, Trimestre, Année, Semaine), puis la
démonstration d'origine (ajout du filtre sur B), gestes ralentis (≥ 0,6 s par trajet, pause 0,4 s avant chaque clic).
Rapport : `videos_fr_entreprise/maj_debutant/regroupement.md`. La version `videos_fr/` (37,5 s, 0.65.6.1) n'est pas modifiée ;
l'ancien `script_fr.json` est dans l'historique git.

Refaire : `preparer_donnees.py` (crée aussi la collection « Ventes » et ses 4 copies ; `start` = `/dashboard/<dash_b>`),
`--reset`, compte neuf, `Xvfb :99 -screen 0 2400x1700x24`, `moteur.js --record`, clips (`generer_voix_api.py`, puis découpe
des clips 7 et 9 à leurs silences, voir les `_note` de `script_fr.json`), `assembler_voix.py … --duree 62`, `rendu_parallele.py`.

## Retouche QA (vague 2, `qa-a`)
La vidéo livrée (61,4 s) a été retouchée sans nouvelle prise : `videos_fr_entreprise/maj_debutant/qa-a/ralentir.py`
avec `qa-a/spec19.json` : saut du curseur dans les 7 premières images supprimé, 4 images vides de chargement (19,07 s,
42,97 s, 55,17-55,2 s) remplacées par l'image suivante, trajet vers « Sauvegarder » ralenti (0,5 s → 0,7 s) avec un arrêt
de 0,4 s sur le bouton ; silence de 0,47 s inséré avant « Sauvegardez ». Durée 61,87 s ; instants décalés de +0,47 s après
54,33 s. Détail : `videos_fr_entreprise/maj_debutant/qa-a.md`.
