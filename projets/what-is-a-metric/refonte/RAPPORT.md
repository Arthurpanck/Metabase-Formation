# Rapport : refonte de l'Intermédiaire 08, « Métriques Metabase »

## Livraison (dans ce dossier)

| Fichier | Contenu |
|---|---|
| `Métriques Metabase - créer, réutiliser et ventiler un calcul officiel.mp4` | vidéo **habillée** : miniature 2,5 s, vidéo, carte de fin commune ; **4 min 57 s** (297,1 s), −16,2 LUFS, stéréo |
| `Métriques Metabase - créer, réutiliser et ventiler un calcul officiel (sans habillage).mp4` | même vidéo **sans habillage** : **4 min 54 s** (293,5 s), −16,2 LUFS |
| `Métriques Metabase - créer, réutiliser et ventiler un calcul officiel - miniature.png` | miniature YouTube 1280×720 : pastille Intermédiaire, « Les métriques dans Metabase », image réelle (deux métriques côte à côte, par catégorie) |
| `fiche.json` | fiche prête à intégrer (titre, playlist, rang, description, hashtags, documentation, prérequis…) |
| `RETEX_session.md` | pièges et apprentissages de la session, à reporter par la session principale dans `docs/RETEX.md` / `docs/PIEGES.md` |

Rien n'a été modifié dans `videos_fr_entreprise/`, `playlists.json` ni `PLAYLISTS.md`. La vidéo remplace
`videos_fr_entreprise/2-intermediaire/08 - Métriques Metabase - un calcul officiel, défini une fois pour tous.mp4` (1 min 26).

Metabase **0.65.9.3** (français, édition libre), base d'exemple aux noms traduits, compte neuf et
`preparer_donnees.py --reset` avant chaque prise. Plein cadre 1600×900 CSS (dpr 1,5). Voix : Clémence, `eleven_v4`.
Aucun personnage.

## Plan (instants de la version non habillée ; + 2,9 s dans la version habillée)

| Instant | Partie | Contenu |
|---|---|---|
| 0:00 | Ouverture en motion design (51 s) | trois collègues, trois calculs du chiffre d'affaires, trois montants réels (1 510 622 ≠ 1 448 188 ≠ 1 438 233) → une métrique = un calcul officiel, défini une fois, réutilisé par tous → données + formule + dimensions → somme ou ratio : CA, panier moyen (80,52), taux de commandes remisées (10,21 %, « condition intégrée ») → utilisée partout (questions, tableaux de bord) → ventilée par mois, catégorie, région ; le calcul ne bouge pas |
| 0:51 | Créer « Chiffre d'affaires » (34 s) | Métriques › +, table Commandes, Somme de Total, filtre facultatif, nom, description, collection, page de la métrique |
| 1:24 | Créer un taux (37 s) | Expression personnalisée `Share([Remise] > 0)`, condition dans la formule (pas de filtre), 10,21 % |
| 2:02 | La retrouver dans l'éditeur (16 s) | Nouvelle question › Commandes › Résumer › section « Métriques », comme une fonction de base |
| **2:18** | **Ventiler dans une question (54 s)** | par mois (courbe) → par catégorie → par État (carte) → mois × catégorie → deux métriques côte à côte par catégorie ; Widget = 423 667,5 ; question enregistrée |
| **3:12** | **Ventiler depuis sa page (37 s)** | onglet « Dimensions » (Catégorie, État) → « Explorer » : catégorie, État, puis « Ajouter un regroupement de série » (mois × catégorie) |
| 3:49 | Modifier la définition une fois (35 s) | Définition : Somme de Total → Somme de Sous-total ; description mise à jour ; la question a suivi : Widget = 406 109,88 |
| 4:24 | Quatre bonnes pratiques (18 s) | nom clair, description, collection partagée, comparaison à un chiffre connu |
| 4:42 | Récapitulatif (12 s) | |

La ventilation (2:18 → 3:49, **91 s**, près d'un tiers de la vidéo) est la partie centrale et la plus longue.

## Texte intégral

47 répliques ; *(reprise)* = clip de l'ancienne voix réutilisé tel quel (8 répliques).

**Ouverture**
1. Les métriques comptent parmi les notions les plus importantes de Metabase.
2. Trois collègues calculent le chiffre d'affaires… Trois résultats différents ! *(reprise)*
3. Chacun a fait ses choix : avec ou sans les taxes, avant ou après les remises.
4. Une métrique règle ça : un calcul officiel, défini une fois, réutilisé par tous. *(reprise)*
5. Elle réunit trois choses : des données, une formule, et des dimensions pour l'analyser.
6. La formule peut être une simple somme, ou un ratio : un panier moyen, un taux de remise, avec sa condition intégrée.
7. Ensuite, tout le monde l'utilise de la même façon, dans ses questions et ses tableaux de bord…
8. …et la ventile comme il veut : par mois, par catégorie, par région. Le calcul, lui, ne bouge pas.

**Créer « Chiffre d'affaires »**
9. Créez-en une : ouvrez « Métriques », puis cliquez sur le plus. *(reprise)*
10. Les données : la table « Commandes ».
11. Dans la formule, choisissez « Somme de… » la colonne « Total ». *(reprise)*
12. Le filtre, lui, reste facultatif. *(reprise)*
13. Sauvegardez-la sous le nom « Chiffre d'affaires », dans une collection. *(reprise)*
14. Ajoutez une description : ce que ce chiffre compte, et ce qu'il ne compte pas.
15. Elle a sa propre page. *(reprise)*

**Créer un taux en expression personnalisée**
16. Deuxième métrique, un taux : la part des commandes qui ont une remise.
17. Même table, mais dans la formule, choisissez « Expression personnalisée ».
18. Tapez la formule : la part des commandes dont la remise est supérieure à zéro.
19. La condition fait partie de la formule : pas besoin de filtre.
20. Nommez-la « Taux de commandes remisées », et sauvegardez.
21. Un peu plus de dix pour cent des commandes.

**La retrouver dans l'éditeur de requête**
22. Elles sont à la disposition de tous. Nouvelle question, sur « Commandes ».
23. Dans « Résumer », sous « Métriques » : la voilà ! *(reprise)*
24. Elle s'utilise comme une fonction de base, sans réécrire le calcul.

**Ventiler la métrique dans une question**
25. Ventilons-la, c'est-à-dire découpons-la selon un axe. D'abord par mois : une courbe.
26. Par catégorie de produit ? Changez simplement le regroupement.
27. Par région : l'État du client.
28. Et deux axes à la fois : chaque mois, par catégorie.
29. Ajoutez le taux de commandes remisées : deux métriques, côte à côte, par catégorie.
47. Retenez le chiffre d'affaires de Widget : on y reviendra.
30. Sauvegardez la question : elle pointe vers les métriques, sans recopier leur calcul.

**Ventiler depuis sa page : Dimensions et Explorer**
31. Autre façon de la ventiler : depuis la page de la métrique.
32. Dans « Dimensions », choisissez les axes proposés : la catégorie, l'État du client.
33. Puis cliquez sur « Explorer ».
34. Changez d'axe en un clic : par catégorie… par État…
35. …ou ajoutez une deuxième dimension : chaque mois, par catégorie.
36. Sous tous les angles, c'est toujours le même chiffre officiel.

**Modifier la définition une fois**
37. Un jour, la finance tranche : le chiffre d'affaires se compte hors taxes, avant remises, sur le « Sous-total ».
38. Onglet « Définition » : remplacez « Total » par « Sous-total », et sauvegardez.
39. Mettez aussi la description à jour.
40. Rouvrez la question : elle a déjà suivi. Une seule modification, et tout est à jour.

**Quatre bonnes pratiques**
41. Quatre bonnes pratiques. Un nom clair, compris par tous.
42. Une description : ce qui est compté, et ce qui ne l'est pas.
43. Une collection partagée, où chacun la trouve.
44. Et une vérification avant de la diffuser : comparez-la à un chiffre que vous connaissez.

**Récapitulatif**
45. En résumé : une métrique, c'est un calcul officiel, défini une fois.
46. On la retrouve dans « Résumer », on la ventile dans tous les sens, et une modification suit partout.

Terminologie : `outils/i18n/glossaire.py verifier … --ecran` à **0 bloquant** avant toute génération (y compris après
l'ajout de la réplique 47). Libellés dits = libellés réels à l'écran : Métriques, Commandes, Formule, Somme de…, Total,
Sous-total, Filtre, Sauvegarder, Description, Expression personnalisée, Résumer, Fonctions de base, Regrouper par,
Catégorie, État, Dimensions, Dimensions disponibles, Explorer, Ventiler, Ajouter un regroupement de série, Définition,
À propos.

## Affirmations vérifiées

Sources : **[M]** `doc_fr/data-modeling/semantic-layer/metrics.html` ; **[E]** `doc_fr/questions/metrics-explorer.html` ;
**[X]** `doc_fr/questions/query-builder/expressions-list.html` ; **[BD]** requêtes en lecture seule sur la base
d'exemple (18 760 commandes, dont 1 915 avec remise ; Total = Sous-total + Taxe − Remise sans exception) ; **[UI]**
interface filmée. Vérifiées par l'auteur puis, indépendamment, par chacun des contrôles qualité (QA 1 à 4).

| Affirmation (voix ou écran) | Vérification | Source |
|---|---|---|
| Une des notions les plus importantes de Metabase | reprise de la vidéo officielle d'origine (« one of the most important concepts in Metabase ») ; [M] : « la façon officielle de calculer les chiffres importants » | vidéo d'origine, [M] |
| Trois calculs, trois montants : Somme de Total 1 510 622 (« taxes comprises, remises déduites »), de Sous-total 1 448 188 (« hors taxes, avant remises »), de Total − Taxe 1 438 233 (« hors taxes, remises déduites ») | 1 510 621,68 ; 1 448 188,17 ; 1 438 233,34 ; Total = Sous-total + Taxe − Remise | [BD] |
| Un calcul officiel, défini une fois, réutilisé par tous | « créez vos agrégations une fois… pour que chacun puisse y faire référence » | [M] |
| Trois choses : données, formule, dimensions | « Les métriques ont trois composantes » | [M] |
| Somme ou ratio, condition intégrée ; « pas besoin de filtre » | expressions personnalisées, ratios ; « nous déconseillons d'ajouter des filtres… utilisez CountIf, SumIf… » | [M] |
| Panier moyen = Somme de Total ÷ Nombre de lignes = 80,52 (exemple non créé à l'écran) | 1 510 621,68 / 18 760 | [BD] |
| `Share([Remise] > 0)` = part des commandes remisées = 10,21 % | « renvoie le pourcentage de lignes… qui correspondent à la condition » ; 1 915 / 18 760 | [X], [UI], [BD] |
| Utilisée dans les questions et les tableaux de bord | bloc Résumer ; « un filtre de tableau de bord peut se connecter aux dimensions » | [M] |
| Ventilée par mois, catégorie, région ; le calcul ne bouge pas | « Dimensions : les champs… pour ventiler » ; formule inchangée | [M], [UI] |
| Histogrammes du motion design : Doohickey < Gizmo < Gadget < Widget ; TX > MN > MT > CO > WI (5 premiers États) | 297 271 < 383 062 < 406 621 < 423 667 ; 108 467 > 65 955 > 65 645 > 57 577 > 56 339 | [BD] |
| Ouvrez « Métriques », cliquez sur le plus | « Parcourir > Métriques… cliquez sur + » | [M], [UI] |
| Le filtre reste facultatif | « Seules les étapes des données et de la formule sont obligatoires » | [M] |
| Sauvegardez-la dans une collection | « vous devez choisir une collection » | [M], [UI] |
| Elle a sa propre page | « page d'accueil de la métrique » | [E], [UI] |
| Dans « Résumer », sous « Métriques » ; comme une fonction de base | « dans le bloc Résumer, sous Métriques » ; « fonctionnent exactement comme les métriques intégrées (Count, Sum…) » | [M], [UI] |
| Deux métriques côte à côte ; Widget 423 667,5 et 10,69 % | « inclure plusieurs métriques » ; valeurs exactes | [M], [BD] |
| La question pointe vers les métriques, sans recopier leur calcul | « Metabase remplace en coulisses la métrique par la formule enregistrée » | [M] |
| « Dimensions » : choisir les axes proposés ; « Explorer » ; changer d'axe ; ajouter une deuxième dimension | « Dimensions disponibles » ; « cliquez sur Explorer » ; barre « Ventiler » ; « Ajouter un regroupement de série » | [M], [E], [UI] |
| Modifier la définition : la question a déjà suivi | « toutes les questions qui l'utilisent adoptent immédiatement la nouvelle définition » ; Widget 406 109,88 = Somme de Sous-total de Widget ; page 1 448 188,17 | [M], [BD], [UI] |
| Elles sont à la disposition de tous | vrai dans « Nos analyses » sur une instance par défaut ; la doc subordonne l'usage aux autorisations | [M] (simplification, voir écarts) |
| Bonnes pratiques | conseils cohérents avec [M] ; « vérification » = comparaison manuelle, pas la fonction payante « métrique vérifiée » (icône : balance, pas de coche) | [M] |

Aucune mention de version (voix ni écran), aucune fonction Pro/Enterprise montrée, aucune IA visible (bouton Metabot et
« Exploration IA » masqués).

## Crédits ElevenLabs

- Compteur relevé au début de la tâche : **125 036** / 131 000 (offre Creator) ; juste avant la première génération :
  125 205 ; à la fin : **126 674**.
- Envoyé à la génération : **2 675 caractères** (plafond de la tâche : 3 000), en 39 appels, une réplique par appel :
  test sur une réplique, puis les 37 autres nouvelles répliques (2 618 caractères avec le test), puis la réplique 47
  ajoutée après la première QA (57 caractères). **Aucune régénération.** 8 répliques reprises de l'ancienne voix.
- Le compteur a augmenté de 1 638 depuis le début de la tâche, moins que les 2 675 caractères envoyés : il est partagé
  avec d'autres sessions et mis à jour en différé, il ne permet donc pas d'isoler exactement la consommation de cette tâche.
- Chaque clip a été contrôlé par Whisper (texte, premier mot) et nettoyé du claquement de fin (`nettoyer_clips.py`,
  RETEX §94).

## Contrôles

- Planches à 1 image / 2 s et planches denses autour des gestes ; transcription Whisper medium de la vidéo finale : les
  47 répliques complètes et dans l'ordre, aucune phrase coupée par un silence.
- Sonie : −16,2 LUFS (habillée et non habillée).
- Calage voix → geste (passage `--debug`) : écart mot → geste ≤ 1,43 s ; puis, sur le rendu de la prise, réaction
  visible de chaque clic mesurée image par image (médiane 0,15 s après correction de la latence de capture).
- Lisibilité : `vitesse_curseur.py`, `proposer_ralentis.py`, puis `lisibilite_sync.py` (gels et ralentis gardés hors des
  fenêtres mot → geste ; + 9 s) et `figer_ralentir.py`.
- Aucun silence de plus de 3 s sur une image fixe (maximum 2,7 s).
- Flash de rechargement de la page « À propos » (0,6 s : page blanche, puis barre latérale) recouvert au montage par la
  première image chargée.

## Contrôle qualité indépendant (Opus, effort high, sans les conclusions de l'auteur)

| Passe | Vidéo | Verdict | Bloquants | Corrigé par |
|---|---|---|---|---|
| QA 1 | v3, 4 min 48 | À CORRIGER | 10 désynchronisations voix / geste de 2,5 à 4,4 s | calage élastique des gestes, réplique 47 ajoutée |
| QA 2 | v9, 4 min 57 | À CORRIGER | 7 désynchronisations de 2,7 à 6,1 s | calage mot par mot (`synchroniser.py`) |
| QA 3 | v11, 5 min 31 | À CORRIGER | 1 : 7,8 s de silence au milieu de la réplique 26 ; 9 « à corriger » | voir ci-dessous |
| QA 4 | v16, 5 min 20 | À CORRIGER | 5 désynchronisations de 4 à 5,5 s dans la ventilation | latence de capture corrigée au rendu ; lisibilité sans gel entre mot et geste |
| **QA 5** | **v17, 4 min 54** | **OK** | **aucun** ; 2 « à corriger » (ci-dessous) | — |

Corrections après la QA 3 :
- le silence de la réplique 26 et les coupures au milieu d'un groupe de mots (répliques 20, 22, 28, 38) venaient du calage :
  silences empilés au même endroit. Le calage ne coupe plus qu'après une ponctuation forte, une seule fois par endroit ;
  les chaînes de gestes partent plus tôt ;
- la description de la 2ᵉ métrique, tapée sans annonce, a été retirée ;
- le retrait de la date (réplique 29) se fait sur « Ajoutez… », sans infobulles parasites ;
- le retour à la date dans l'explorateur se fait sur « ajoutez » (réplique 35) ;
- le zoom sur « Résumer » dure jusqu'après le clic sur « Chiffre d'affaires » ;
- le flash de rechargement est recouvert ;
- l'icône de coche de « Une vérification » est remplacée par une balance.

Après la QA 4 : la prise était juste au temps du script ; la dérive venait (1) de la latence de capture (l'image de la
page arrive ≈ 0,45 s après l'horloge du moteur, puis l'ancre suivante fige l'image d'avant), corrigée au rendu par
`--t0` + 0,45 s, et (2) de la passe de lisibilité, dont les gels et ralentis repoussaient l'image derrière la voix,
désormais exclus des fenêtres mot → geste (`lisibilite_sync.py`). Voir `RETEX_session.md`.

QA 5 (v17, version livrée) : **OK**. Les 6 critères sont tenus ; 27 affirmations vérifiées, chiffres recalculés par
l'API ; −16,2 LUFS ; aucun silence de plus de 3 s sur image fixe ; aucune coupure au milieu d'une phrase ; 47 répliques
complètes. Rapport complet : `travail/metriques/qa5/RAPPORT_QA.md` (non versionné).

## Écarts connus

- QA 5, à corriger (non bloquant) : « D'abord par mois : une courbe » est dit 1,2 s avant l'apparition de la courbe
  (2:23) ; « Ajoutez le taux de commandes remisées » précède de 2,1 s le choix du taux (2:47 ; le curseur passe par
  « Fonctions de base » avant la section « Métriques »).
- Le retrait du regroupement « Date de commande » avant d'ajouter le taux (2:42–2:46) n'est pas annoncé.
- Quelques infobulles parasites au passage du curseur (1:03, 2:44, 2:52, 3:25), un trajet très rapide après
  « Visualiser » (2:25) et de brefs écrans de chargement.
- L'ancien montant reste affiché 0,25 s après la sauvegarde de la nouvelle définition (4:06).
- Ventilation : partie la plus longue (91 s), mais de peu devant la création des deux métriques (≈ 87 s selon la QA 5).
- « Les métriques comptent parmi les notions les plus importantes de Metabase » : reprise de la vidéo officielle
  d'origine, pas de phrase équivalente dans `doc_fr/`.
- « Elles sont à la disposition de tous » : simplification ; l'accès dépend des autorisations de la collection et des données.
- Longs silences entre deux répliques pendant des actions non annoncées mais visibles (4 à 6 s) : après « Sauvegardez »
  de la définition, puis pendant la modification de la description et le retour à la question (le curseur se déplace ;
  image fixe au plus 2,7 s).
- Données de la base d'exemple et chaîne d'interface « Ctrl + enter » en anglais à l'écran (non traduisibles) ; tables
  Accounts, Invoices… non traduites dans le sélecteur.
- Whisper transcrit « et la ventile » (réplique 8) en « et l'avent-il » : homophones ; la même voix est reconnue
  « on la ventile » dans le récapitulatif. Pas de régénération.
- Une métrique « Nombre de commandes » (collection Exemples, livrée avec Metabase) apparaît dans les listes sans être
  expliquée.
