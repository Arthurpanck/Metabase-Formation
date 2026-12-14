# QA v3 : revérification après corrections

Fichier : `01 - Metabase et votre base - SQL, cache, modèles et transformations.mp4`, rendu le 11/12 à 22:03.
Référence : la version jugée dans `QA.md` (v2) et `orig.mp4` (AVANT).

Méthode : décodage complet de la v3. J'ai localisé les modifications par différence image par image avec la v2, à la même
échelle que dans `QA.md`. J'ai regardé en pleine taille (1920 px) ou recadrés chaque constat B1, C1–C12, M1–M9 et M13 aux
mêmes instants et autour, avec des séquences à 5–8 images par événement. J'ai ensuite fait un balayage à 1 image/s des
zones modifiées pour chercher des défauts nouveaux. J'ai aussi revérifié les 22 raccords, les deux fondus et les mesures de
texte.

## Verdict global

**LIVRABLE, avec 1 réserve légère.** Le constat bloquant et 10 des 12 constats « à corriger » sont corrigés proprement. Les
2 restants (C5 et C12) sont partiellement corrigés, et ce qu'il en reste est mineur. Les corrections n'ont introduit aucun
nouveau défaut BLOQUANT ni À CORRIGER, seulement 5 constats MINEURS.

Les contrôles techniques sont toujours conformes :
- **Durée et images** : 426,967 s et 12 809 images, comme l'AVANT.
- **Son** : md5 `24b6edcb846398218f0a38113042a051`, identique à l'AVANT.
- **Hors des bornes de `plans.json`** : écart au plus 0,11/255, aucune modification.
- **Saccades** : aucune image dupliquée au milieu d'un mouvement, aucun saut d'une image. L'ancien saut de 2:38,93 a disparu.
- **Fondus** : celui de la miniature (0:02,13–0:02,50) est inchangé et propre. Celui vers la fin animée (7:03,80–7:04,20) est régulier jusqu'au fond 242/255.
- **Raccords** : les 22 raccords plans / Metabase sont sans image vide ni flash.

## Tableau des constats

| Constat (QA.md) | Instant | État v3 | Constat à l'image |
|---|---|---|---|
| **B1** Panneau « Ce que range la base de l'application » qui déborde | 3:36,0–3:48,5 | **Corrigé** | Le panneau est centré et agrandi (x 360–1560, y 210–970), et le schéma de fond est entièrement masqué. « Valeurs des champs » et « Types de colonnes » sont dans le cadre avec de la marge. Il ne reste aucun libellé tronqué, ni « e » parasite, ni pastille fantôme. L'entrée et la sortie se font en deux temps, sans superposition. |
| **C1** Titre « Tout finit en SQL » sur les cartes, cartes effacées en 1 image | 2:34,5–2:39,3 | **Corrigé** | Le titre est « L'éditeur graphique : toute sa magie ». Les cartes s'effacent en fondu sur ≈ 0,3 s (2:39,00 → 2:39,30), puis le schéma entre. Plus aucun saut d'image. |
| **C2** Table de la transformation hors de « Votre base » | 5:53–6:02, 6:25–7:04 | **Corrigé** | « ventes_mensuelles » est une tranche orange **dans** le cylindre. La flèche aboutit au cylindre et porte le libellé « écrit dans votre base ». |
| **C3** Œil barré sur « Voit : requête + résultats » | 0:41–0:43,7 | **Corrigé** | L'œil est ouvert. L'œil barré reste seulement sur « Ne lit pas le code SQL », où il est juste. |
| **C4** Flèche « envoyée telle quelle » à l'envers | 1:08,5–1:30,6 | **Corrigé** | La chaîne est Votre requête SQL → Metabase → cylindre « Votre base ». « envoyée telle quelle » est sur la flèche Metabase → base. |
| **C5** Jetons mobiles sur les libellés fixes | 9 instants | **Partiellement** | Le libellé fixe s'estompe à ≈ 20 % au passage du jeton du même nom, et plusieurs trajectoires ont changé. C'est propre à 0:24,5, 4:00,3 (le jeton « Métadonnées » ne passe plus sur le libellé), 4:36 et 5:41. **Résidus**, tous de moins de 0,4 s : à 4:37,0 et 5:38,7, le jeton couvre encore en partie le libellé estompé, qui reste lisible dessous. À 4:38,9 et 4:46,3, le jeton « Résultats » passe sur ou sous la pastille « Cache », et la flèche traverse son texte. Preuve : `v3_PARTIEL_C5_jetons_residuels.png`. Gravité désormais MINEUR. |
| **C6** Carte « Résultats » qui percute le panneau | 0:29,6–0:30,3 | **Corrigé** | La carte s'arrête 10 px sous le panneau (y ≈ 495) et s'efface sur place, sans chevauchement. |
| **C7** « Afficher le SQL » affiché 0,6 s | 2:28,9–2:30,97 | **Corrigé** | La pastille apparaît à 148,90 s (« Ce SQL » est dit à 148,98 s) et reste lisible 2,1 s avant la coupe. |
| **C8** « Ventilation » et « exploration » barrées hors champ | 1:20–1:28 | **Corrigé** | Le plan B s'arrête sur « Sans comprendre la requête, pas de : », sans pastilles. Le plan C fait apparaître puis barre les trois pastilles en cascade (87,1 / 87,4 / 87,8 s). |
| **C9** Panneaux de droite hors des marges | 2:55–3:20, 5:30–5:36 | **Corrigé** | « Structure », « Analyse », « Modèle « Commandes » » et « Clients ce trimestre » restent dans x ≤ 1800 et y ≤ 960. « Jamais la colonne entière » est dans le panneau. |
| **C10** Écran vide « Lequel choisir ? » | 6:31,4–6:32,9 | **Corrigé** | Les deux cartes « Modèle » et « Transformation » entrent dès 6:31,6. Il reste 0,2 s de transition, normale. |
| **C11** Textes sous 30 px | 0:29 ; 5:09–7:04 | **Corrigé** | La mini-table « Résultats » est à ≈ 30 px pour les lignes (capitale 21 px, ±1 px de mesure) et ≈ 32 px pour l'en-tête. Le code de la carte « Transformation » est remplacé par « ventes par mois » (monospace, ≈ 32 px). |
| **C12** Pastilles collées au schéma | 3:17,6–3:23 ; 3:48,5–4:04 | **Corrigé** (C12a et C12b) | « Pas à chaque requête » est déplacée en bas à gauche (x 120–485, y 940–995) : plus de contact avec le cylindre, mais elle est éloignée de « Analyse » (voir N4). « Production : PostgreSQL séparé » est sous la base de l'application (x 150–655, y 545–600) : plus de contact avec « Requête ». |
| **M1** Surbrillance plus étroite que « Synchronisation » | 2:51–3:08 | **Partiellement** | Le cadre englobe maintenant la pastille. Les pastilles Synchronisation et Analyse flottent toujours à côté de la courbe, sans être posées dessus (choix acceptable). |
| **M2** Fondus enchaînés superposés | 3:47,6 ; 6:53,8 | **Corrigé** | Les deux transitions se font en deux temps : sortie, ≈ 0,1 s de fond, entrée. Il ne reste aucun texte superposé. |
| **M3** Icône de « Cache » invisible | 4:39 → | **Corrigé** | L'icône est blanche sur fond vert, visible. |
| **M4** Résultats du cache par la flèche « Métadonnées » | 4:46,4–4:47,4 | **Corrigé** | Une flèche verte « Cache → Metabase » distincte a été ajoutée. Voir N3 pour les deux flèches serrées. |
| **M5** Titre « L'éditeur graphique » avant le contenu | 1:29,5–1:30,6 | **Corrigé** | Le titre change à ≈ 1:30,7, avec l'entrée du panneau. |
| **M6** Carte « Transformation » visible 0,5 s au début du plan J | 5:26,4 | **Corrigé** | Le plan J commence sans la carte. |
| **M7** Composition déséquilibrée (tiers droit vide) | 0:09–0:40, 3:21–5:09, 6:33–6:53 | **Non** | Inchangé : le tiers droit reste vide pendant les passages du schéma, et le bas des cartes « Lequel choisir ? » est vide. Reste mineur. |
| **M8** Apostrophes droites | tout le film | **Corrigé** | Partout « l'application », « L'éditeur », « Base de l'application », avec l'apostrophe ’. |
| **M9** « Si… Vous agrégez », icône de « Paramètres » | 2:05–2:39 ; 3:36–3:48 | **Corrigé** | « Si la requête contient… » suivi de « Agrégation / Colonne de date / Catégorie » (≈ 32 px). « Paramètres » a une icône d'engrenage. |
| **M13** Courts écrans « titre seul » | 0:08,6 ; 1:30,5 | **Partiellement** | Ils passent de 0,6 s à 0,33 s (0:08,60) et de 0,37 s à 0,2 s (1:30,47). C'est désormais imperceptible comme blanc. |

**Bilan** : 19 corrigés, 4 partiellement corrigés (C5, M1 et M13 sont mineurs, et C12 est corrigé avec une remarque, N4),
1 non corrigé (M7, mineur).

## Nouveaux constats (introduits ou révélés par les corrections)

### BLOQUANT
Aucun.

### À CORRIGER
Aucun.

### MINEUR

| # | Instant | Constat | Correction proposée |
|---|---|---|---|
| N1 | 6:00–7:04 (dès que la tranche est en surbrillance, nette à 6:28,3) | Le halo orange (ellipse) autour de la tranche « ventes_mensuelles » déborde du cylindre : il coupe le « u » de « une vraie table » et croise la courbe de synchronisation. Preuve : `v3_MINEUR_halo_table_sur_une_vraie_table.png`. | Réduire le halo à la largeur du cylindre (rx ≤ 135), ou décaler les libellés « ventes_mensuelles / une vraie table » de 30 px vers la droite. |
| N2 | 1:18–1:22,9 | « Sans comprendre la requête, pas de : » reste affiché ≈ 5 s, suivi de rien, jusqu'à la coupe. Les deux-points appellent une suite qui n'arrive qu'au plan C. | Écrire « Sans comprendre la requête… » dans le plan B, ou n'afficher le libellé qu'au plan C. |
| N3 | 4:46 → 7:04 | Les deux flèches vertes Metabase → Cache et Cache → Metabase sont presque parallèles, à ≈ 20 px l'une de l'autre, et leurs extrémités se touchent près de la pastille « Cache ». Le jeton « Résultats » sort de « Cache » en passant sous la pastille (4:46,3, voir C5). | Écarter les deux flèches (au moins 40 px) ou les courber en sens opposés, et faire partir le jeton du bord droit de la pastille. |
| N4 | 3:17,6–3:23,3 | « Pas à chaque requête » est isolée en bas à gauche (y ≈ 965), loin de la pastille « Analyse » qu'elle complète et de la courbe de synchronisation. | La placer à droite de l'interrupteur d'« Analyse » (même ligne, x ≈ 740) ou juste sous « Analyse » (y ≈ 820). |
| N5 | 2:55–3:20 ; 6:30 | Espacements serrés : 20 px entre le panneau « Structure de votre base » (x 1300) et le panneau Metabase (x 1280). 15 px entre « Rapide, gros volumes » et « écrit dans votre base » à 6:30. Rien ne se touche. | Laisser au moins 40 px : décaler les panneaux de droite de 20 px et remonter la pastille « Rapide, gros volumes » d'une ligne. |

## Mesures de texte v3 (nouveaux textes)

| Texte | Corps mesuré |
|---|---|
| Titres de plan (« La base de l'application ») | 53–54 px ✔ |
| « Si la requête contient… » | ≈ 32 px ✔ |
| Mini-table « Résultats » (lignes / en-tête) | ≈ 30 px / 32 px ✔ |
| « ventes par mois » (monospace) | ≈ 32 px ✔ |
| « écrit dans votre base », « + nouvelles lignes », « Pas à chaque requête » | 31–34 px ✔ |

Aucun texte n'est sous 30 px dans les zones modifiées.

## Images jointes (v3)
- `v3_PARTIEL_C5_jetons_residuels.png`
- `v3_MINEUR_halo_table_sur_une_vraie_table.png`
