# Partie B — 98,0 → 170,0 s (« How to summarize data », Metabase 0.65.6 FR)

Scénario : `scenes_b.js` (via `scenes.js`). Instance : http://localhost:3002. Contrôle : après `--reset` et un compte neuf,
TERMINÉ en `--debug --explore` (d3, d4) et en prise réelle chronométrée sur un écran à part (`essai.mkv`, aucun RETARD, glisser réussi
du premier coup, infobulles stables). Captures vérifiées : d4/ (état de chaque étape), planches de `essai.mkv`.

## Scènes et instants (original relevé à 2 i/s, ±0,25 s)
| Scène | Plage | Gestes (t = arrivée du curseur) |
|---|---|---|
| `b_amorce` | sans tempo | ouvre le panneau « Résumer » (à SUPPRIMER à la fusion : la partie A le laisse ouvert) |
| `b_regrouper` | 98,0 → 123 | anchor(98) ; survol `Total` 104,75 (affiche « Regroupement en classes automatique » ≈ « Auto bin ») ; survol `Created At` 105,25 ; clic 106,2 ; anchor(106,75) quand la courbe (49 lignes) est là. Le curseur reste sur Created At jusqu'à 123 (dans l'original il est masqué de 107,5 à 122,5). |
| `b_glisser` | 123 → 128 | survol du graphique 123,5 (juste à gauche du point décembre 2026) ; `dragAt(123,5)` : appui ≈ 124,25, glisser 0,8 s jusqu'au point décembre 2027, relâché ≈ 125,35 (anchor) ; nouvel essai automatique si l'URL ne change pas (`dragAt(-1,…)`, pas d'anchor parasite) ; anchor(126,0) au rendu filtré. |
| `b_infobulles` | 128 → 152,6 | point décembre 2026 : arrivée 131,2 (départ 129,7) ; point janvier 2027 : arrivée 138,2 (départ 137,15) ; 149,5 : léger écart du point, l'infobulle se ferme (comme l'original). |
| `b_retirer_filtre` | 152,6 → 156,8 | survol ✕ de la pastille 153,75 ; clic 154,1 ; anchor(154,75) (49 lignes) ; survol « Résumer » 155,75 ; clic 156,1 ; anchor(156,3). |
| `b_par_annee` | 156,8 → 170 | survol « par mois » 158,0 ; clic 159,6 (menu) ; survol « Plus… » 161,6 ; clic 162,0 (le menu s'allonge, le curseur se retrouve sur « Jour de l'année » comme l'original) ; 163,6 sort du menu à droite ; survol « Année » 165,75 ; clic 165,9 ; anchor(166,1) (5 lignes) ; 166,1-167 sur le champ « Rechercher… » ; 167,0 bord gauche du panneau à hauteur de « Regrouper par » ; anchor(170). Pendant le zoom ×1,47 (159,6-168,3) le curseur reste dans le coin haut droit (menu / panneau). |

## État de fin à 170 s (pour la partie C)
Question ad hoc Orders non enregistrée, titre « Somme de Total par Created At: Année », courbe 5 points (2025 → 2029),
pied « Voir [Tout le temps] par [Année] », « Affichage de 5 lignes ». Panneau « Résumer » OUVERT : pastille « Somme de Total »,
dans « Regrouper par » la ligne sélectionnée « Created At — par année » en tête de liste (au-dessus de ORDERS). Aucun filtre.
Curseur ≈ (1258, 306) px CSS (bord gauche du panneau, sous « Regrouper par »). Aucun menu ouvert.

## Données réellement montrées (base d'exemple 0.65.6 = original décalé de +3 ans, mêmes valeurs)
- Courbe mensuelle : 49 points, avril 2025 → avril 2029 (original : janv. 2023 → janv. 2026 sur l'axe). Le « pic au début de 2024 »
  de l'original est ici **janvier 2027** (saut de 24 730 à 38 570). La phrase 116-120 s doit donc dire « début 2027 ».
- Glisser : filtre « Created At: Mois est déc. 1, 2026, 12:00 AM – déc. 1, 2027, 12:00 AM », 13 points (déc. 2026 → déc. 2027).
  Original : « Created At is Dec 1, 2023, 12:00 AM – Dec 1, 2024, 12:00 AM ». Le panneau « Résumer » se ferme, comme l'original.
- Infobulle décembre 2026 : « décembre 2026 / ● Somme de Total 24,730.43 » (original : December 2023, 24,730.43).
- Infobulle janvier 2027 : « janvier 2027 / ● Somme de Total 38,569.7 +55.96% » (original : January 2024, 38,569.7,
  « Compared to previous month: +55.96% »). **Écart 0.65** : pas de libellé « Comparé au mois précédent », seulement « +55.96% »
  à droite de la valeur. Voix : « décembre 2026… plus de 24 000 », « janvier 2027… plus de 38 000 », « +55 % ».
- Courbe annuelle : 2025 ≈ 42 157 ; 2026 ≈ 205 256 ; 2027 ≈ 510 045 ; 2028 ≈ 577 067 (maximum) ; 2029 ≈ 176 097 (année partielle).
  Original : 2022 → 2026, mêmes valeurs.
- Nombres au format anglais à l'écran (1,510,621.68 ; 24,730.43) malgré l'interface FR.

## Libellés FR exacts vus à l'écran (pour le traducteur)
- Panneau : « Résumer par », pastille « Somme de Total », « Regrouper par », champ « Rechercher... », groupes « ORDERS », « PRODUCT »,
  bouton « Terminé ». Survol d'une ligne : date → « par mois » ; nombre → « Regroupement en classes automatique » (tronqué
  « Regroupement en … »).
- Ligne Created At sélectionnée : « Created At » + « par mois » (puis « par année ») + ✕ ; au survol de « par mois », petite infobulle « par mois ».
- Titre : « Somme de Total par Created At: Mois » puis « … : Année » ; axes « Somme de Total » / « Created At: Mois » / « Created At: Année ».
- Libellés d'axe mensuels : « juillet 2025 », « janvier 2027 »… ; filtré : « décembre 2026 », « janvier 2027 », « février 2027 »… « décembre 2027 ».
- Bas du graphique : « Voir [Tout le temps ▾] par [Mois ▾] » ; filtré : « Voir [déc. 1, 2026, 12:00 AM – déc. 1, 2027, 12:00 AM ▾] par [Mois ▾] ».
  Pied : « Visualisation », « Affichage de 49 lignes » / « 13 lignes » / « 5 lignes ».
- Pastille de filtre (violette, sous le titre) : « Created At: Mois est déc. 1, 2026, 12:00 AM – déc. 1, 2027, 12:00 AM ✕ » (✕ = bouton
  « Supprimer ») ; en-tête : « Filtre » + badge « 1 » (bouton « Masquer les filtres »), « Résumer », « Éditeur ».
- Chargement : « On fait de la science... » (original « DOING SCIENCE... »).
- Menu temporel : Minute, Heure, Jour, Semaine, **Mois** (surligné), Trimestre, **Année**, « Plus… ». Après « Plus… » : + Minute de l'heure,
  Heure de la journée, Jour de la semaine, Jour du mois, Jour de l'année, Semaine de l'année, Mois de l'année, Trimestre de l'année,
  Ne pas regrouper en classes. Voix 156-166 s : « à côté de Created At, cliquez sur “par mois” » ; « choisissons “Année” ».

## Écarts de version / adaptations
- Dates +3 ans (voir ci-dessus) ; mêmes valeurs, mêmes 13 mois, même pourcentage.
- « Année » est visible dès le premier menu (comme dans l'original) ; on garde le clic sur « Plus… » de l'original (geste visible, phrase
  « You will see a list of different time periods »).
- Infobulle de comparaison sans libellé (seulement « +55.96% »).
- Le curseur reste visible pendant les temps morts (l'original le masque de 98 à 104,5 et de 107,5 à 122,5 s).

## Points fragiles
- Infobulle ECharts : arrivée directe d'un point à l'autre → l'infobulle s'ouvre puis se referme ≈ 0,2 s après. Solution : s'arrêter
  16 px SOUS le point, 350 ms, puis monter sur le point (`survolPoint`) ; contrôle 1,5 s et nouvelle approche si elle se referme
  (n'arrive qu'en `--debug`, mouvements en 3 pas ; jamais en prise réelle).
- Glisser : positions calculées depuis les libellés « janvier 2027 / janvier 2028 » et les graduations ; départ à −6 px du point
  décembre 2026, arrivée à +4 px du point décembre 2027 (sûr que Metabase arrondisse au mois le plus proche ou par excès/défaut).
- En prise réelle, la courbe mensuelle met ≈ 1 s à s'afficher (anchor 106,75 après le rendu) et la courbe annuelle ≈ 0,8 s (anchor 166,1).
