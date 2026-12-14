# Intermédiaire 16 « Graphique complexe dans Metabase : au-delà du graphique combiné » (11 décembre 2026)

**Demande** : les spectateurs ne voyaient pas en quoi « Répartition et total sur un même graphique Metabase, sans SQL »
diffère d'un simple graphique combiné (Débutant 12 « Personnaliser un graphique » : « Affichons-la en courbe, sur l'axe
de droite : c'est un graphique combiné »). Nouveau titre, nouvelle miniature, ouverture en motion design qui explique la
différence, vidéo actuelle à la suite légèrement remontée, sans nouvelle prise.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `Graphique complexe dans Metabase - au-delà du graphique combiné.mp4` | vidéo habillée (miniature Intermédiaire, fin animée commune), **272,7 s (4:33)**, 1920×1080, 30 i/s, −16,3 LUFS |
| `video_non_habillee.mp4` | la remontée avant habillage, 266,9 s |
| `miniature.png` | miniature 1280×720 « Graphique complexe / au-delà du combiné », pastille Intermédiaire, vignette = l'ouverture à 22,5 s (combiné « Même découpage » et complexe « Deux découpages » côte à côte) |
| `fiche.json` | titre, titre_miniature, rang 16, description (commence par la différence avec le graphique combiné), À voir avant, durée |
| `ouverture.mp4` | l'ouverture seule, muette (42,37 s) |
| `anim/anim.html`, `anim/rendu.js`, `anim/timeline.json` | l'animation (SVG piloté image par image, Lato, #509EE3, panneaux blancs ombrés) et son rendu |
| `donnees_2026.json` | données réelles des graphiques (base d'exemple, requêtes MBQL sur l'API) |
| `script_nouveau.json`, `storyboard_nouveau.json`, `glossaire_verif.md` | répliques nouvelles, intentions anglaises, contrôle terminologique (0 bloquant) |
| `voix/*.mp3`, `voix/mots.json`, `voix_clips.py` | clips ElevenLabs payés, clips utiles et mots horodatés (Whisper medium) |
| `construire.py`, `montage.json` | minutage de l'ouverture sur les mots de la voix ; entrée de `outils/montage/remonter.py` |
| `planche_habillage.png`, `qa_whisper_final.json`, `qa/QA.md` | planche de `habiller.py` ; transcription Whisper medium de la vidéo finale ; rapport de la QA indépendante |

## Titre

**« Graphique complexe dans Metabase : au-delà du graphique combiné »** (63 caractères comptés par Python) : le mot-clé
« graphique complexe » en tête, « Metabase » dedans, et la 2ᵉ partie nomme exactement la confusion signalée (la vidéo
prise pour un graphique combiné) ; elle attire aussi qui cherche « graphique combiné ». Écartés : « Créer un graphique
complexe dans Metabase : répartition et total » (le mot-clé n'est pas en tête, et « répartition et total » ne lève pas
l'ambiguïté, c'était déjà le défaut de l'ancien titre) ; « … : barres empilées et total sur 2 axes » (70 caractères ;
« 2 axes » décrit aussi un graphique combiné). Miniature : « Graphique complexe / au-delà du combiné ».

## Texte de l'ouverture et des répliques nouvelles (Clémence, `eleven_v4`)

Sur-titre animé « Graphique combiné ou graphique complexe ? », puis quatre étapes : « Le graphique combiné », « Le
graphique complexe », « Pourquoi ça bloque », « Deux méthodes sans SQL ».

| # | Réplique | Car. | À l'image |
|---|---|---|---|
| o1 | Le graphique combiné, vous connaissez : deux indicateurs découpés de la même façon, par mois. | 93 | panneau « Chiffre d'affaires et commandes par mois » : barres du CA 2026 qui poussent, courbe des commandes sur l'axe de droite ; zone « Découpage » : CA « par mois », Commandes « par mois » ; pastille « Même découpage » |
| o2 | Chiffre d'affaires en barres, commandes en courbe à droite : un simple réglage d'affichage. | 91 | les barres (bleu clair) puis la courbe (marine) soulignées à leur mot ; pastille « Un réglage d'affichage » ; rappel « Vu dans « Personnaliser un graphique » (playlist Débutant) » pendant toute la réplique |
| o3 | Un graphique complexe va plus loin : le chiffre d'affaires est réparti par catégorie, mais la courbe des clients reste globale. | 127 | le combiné passe à gauche ; à droite « Chiffre d'affaires par catégorie et clients par mois » : barres empilées Doohickey / Gadget / Gizmo / Widget (couleurs de la démonstration), puce « par catégorie » au mot « réparti », courbe pointillée des clients distincts au mot « globale » |
| o4 | Les séries n'ont plus le même découpage, or une question applique le même regroupement à toutes les métriques. | 110 (+69) | pastille « Deux découpages » ; titre « Pourquoi ça bloque » ; le combiné sort ; à droite l'étape « Résumer » (pastilles réelles « Somme de Total », « Valeurs distinctes de Client » par « Date de commande: Mois », « Produit → Catégorie ») ; flèches du regroupement vers les deux métriques, « Le même regroupement pour toutes les métriques » ; la pastille « Deux découpages » s'efface et la courbe des clients se répartit en 4 courbes par catégorie (légende « Clients par catégorie », puce « par catégorie » sur Clients) |
| o5 | Et ce total ne s'additionne pas : un client qui achète dans deux catégories compterait deux fois. | 97 | décembre en surbrillance ; « Clients de décembre 2026 » (même ordre d'empilement que le graphique) : 114 + 109 + 92 + 90 = **405** additionnés contre **360** clients réels ; un client relié à Gizmo et à Widget, « compté deux fois » ; « 405 ≠ 360 : le total ne s'additionne pas » |
| o6 | Voici deux méthodes sans SQL : réunir deux questions sur un tableau de bord, ou SumIf dans une seule question. | 110 | la courbe redevient globale, « Le graphique visé » ; carte 1 « Réunir deux questions — sur un tableau de bord » (deux mini-cartes qui fusionnent, « « Visualiser autrement » puis « Ajouter plus de données » ») ; carte 2 « SumIf — dans une seule question » (métriques Doohickey, Gadget, Gizmo, Widget, Clients par « Date de commande: Mois ») ; « Sans SQL » |
| t1 | Voyons-le dans Metabase. | 24 | (transition) fondu vers le tableau de bord réel, image tenue 1,9 s |
| n4 | Ouvrons cette question pour voir le blocage de près. | 52 | (remplace les répliques 3 et 4) le curseur va au titre « Chiffre d'affaires par catégorie » et l'ouvre |

o6 est lue avec le `texte_oral` « seum if » (comme la réplique 27). **o4** : la fin « à toutes ses métriques » était
entendue « toutes symétriques » par Whisper medium, large-v3 et small ; la 1re phrase du clip est gardée (coupée au creux
d'énergie avant « Or », `voix_clips.py`) et seule la fin a été régénérée, reformulée « Or une question applique le même
regroupement à toutes les métriques. » (69 caractères). Total envoyé : **786 caractères** (plafond 800).

## Affirmations vérifiées (avant l'écriture)

Metabase **v0.65.9.3** FR (image du jour ; la vidéo a été filmée en 0.65.9.2), base d'exemple, données de la démonstration
(`preparer_donnees.py` du projet).

| Affirmation | Vérification | Source |
|---|---|---|
| Graphique combiné = deux indicateurs au même découpage, l'un en barres, l'autre en courbe sur un second axe ; réglage d'affichage | doc : *« Use a combo chart to plot two metrics with very different ranges, like order count against total revenue. »*, *« By default, Metabase displays one series as a line and another as a bar. »*, position d'axe par série « Auto, Left, Right » ; Débutant 12 le montre ainsi (CA par mois + « Nombre de lignes » renommé « Commandes », en courbe sur l'axe de droite) | [line-bar-and-area-charts](https://www.metabase.com/docs/latest/questions/visualizations/line-bar-and-area-charts), `projets/customize-your-charts/script_fr.json` (répliques `second_axe`, `combine`) |
| Une question applique le même regroupement à toutes ses métriques | doc : *« You can pick one or more metrics, and optionally group those metrics by one or more dimensions »* (les regroupements appartiennent à l'étape « Résumer ») ; interface : 2 métriques + 2 regroupements → la 2ᵉ métrique est calculée par mois ET par catégorie, et n'est pas tracée | [summarizing-and-grouping](https://www.metabase.com/docs/latest/questions/query-builder/summarizing-and-grouping) ; `recherche/captures/01_blocage_2_metriques_2_regroupements.jpg` ; API (ci-dessous) |
| Le total ne s'additionne pas : un client dans deux catégories compte deux fois | requête MBQL « valeurs distinctes de User ID » par mois et catégorie : décembre 2026 = 90 + 92 + 109 + 114 = 405, contre 360 par mois seul | API `/api/dataset`, `donnees_2026.json` |
| Chiffres des graphiques animés (CA, commandes, clients, CA et clients par catégorie, 2026) | requêtes MBQL sur la base d'exemple, mêmes valeurs que la démonstration (janvier 11 095 / 185 clients, décembre 24 730 / 360) | `donnees_2026.json`, `recherche/RECHERCHE.md` |
| Deux méthodes sans SQL : réunir deux questions sur un tableau de bord ; SumIf dans une seule question | ce sont les deux démonstrations de la vidéo ; doc : *« Combine multiple questions on one dashboard card that share a common dimension (like time) »* | [multiple-series](https://www.metabase.com/docs/latest/dashboards/multiple-series), `recherche/RECHERCHE.md` (A et C) |
| Libellés à l'écran de l'animation | « Résumer », « Somme de Total », « Valeurs distinctes de Client », « Date de commande: Mois », « Produit → Catégorie », « Visualiser autrement », « Ajouter plus de données » : tous relevés dans l'interface (`moteur.js --debug --explore`, 414 libellés) | `travail/graphique-complexe/ecran2/*.aria.yml` (non versionné) |

## Remontage (plages reprises ou retirées)

Pas de version non habillée dans git : source = la vidéo habillée livrée
(`videos_fr/Répartition et total sur un même graphique Metabase, sans SQL - FR (doublage Clémence).mp4`), contenu à
partir de 2,50 s (RETEX §93). Instants ci-dessous en temps **non habillé** (nh) de l'ancienne vidéo.

| Segment | Plage reprise (nh) | Remarque |
|---|---|---|
| ouverture | `ouverture.mp4` 0 → 42,37 s | o1-o6 aux débuts calés par `construire.py` (écart 0,5-0,65 s) |
| tdb | 0 → 10,6 s | répliques 1-2 (tableau de bord « Suivi des ventes 2026 ») ; fondu enchaîné 0,5 s depuis l'ouverture ; 1re image tenue 1,9 s sous t1 |
| editeur | 19,4 → 36,2 s (+ 0,4 s tenue) | coupe franche (curseur immobile de 16,0 à 19,6 s) ; son d'origine coupé jusqu'à 22,34 s, n4 posée à 0,15 s ; répliques 5, 6 et 1re phrase de 7 (« Mais le regroupement vaut pour toutes les métriques. ») ; image arrêtée sur le curseur posé sur « Produit → Catégorie » |
| suite | 42,2 → 53,8 s | même position du curseur qu'à 36,2 s : coupe sans saut ; son coupé 0,6 s (fin de « …deux fois. ») |
| suite1b | 55,85 → 105,34 s | coupe franche sur image fixe (2 pixels d'écart) |
| suite2 | 106,14 → 240,5 s | coupe franche entre deux images identiques ; jusqu'à la fin (répliques 9 à 39) |

**Retiré** : réplique 3 « J'aimerais les réunir : les catégories en barres empilées, et les clients en courbe, sur leur
propre axe. » et réplique 4 « Mais l'éditeur de requête ne sait pas le faire directement. Voyons pourquoi. » (nh
10,8-21,4 ; image : survols du tableau de bord), redites de o3-o4 ; fin de la réplique 7 « Les clients seraient comptés
par catégorie, et un client qui achète deux catégories, compté deux fois. » (nh 36,8-42,4 ; image : survols des
pastilles), redite de o5 ; 2ᵉ phrase de la réplique 10 « Voici deux façons de s'en passer. » (nh 54,0-55,6, image fixe), redite de o6 ; 0,8 s d'un silence de 4,26 s sur image fixe (renommage des séries, nh 104,84-107,82).
**Gardé** : toute la démonstration, dont l'ajout de « Valeurs distinctes de Client » dans l'éditeur, le regroupement
désigné par le curseur et le graphique où la 2ᵉ métrique n'est pas tracée (réplique 9), l'astuce SQL (1re phrase de la réplique 10).

Habillage : `habiller.py --titre $'Graphique complexe\nau-delà du combiné' --playlist Intermédiaire --mode contenu
--vignette 22.5` (image de l'ouverture qui oppose les deux graphiques), puis `ajouter_fin.py --depuis-carte`.

## Contrôles

- **Whisper medium** sur la vidéo finale (`qa_whisper_final.json`) : tout le texte, dans l'ordre (627 mots attendus,
  96,7 % identiques ; écarts = homophones ou graphies : « barre », « some if », « prêt », « do hickie », « visualisez ») ;
  « Une condition » (réplique 23) sautée par Whisper sur la piste entière, entendue sur l'extrait (comme dans l'ancienne
  vidéo). Clips nouveaux : premier mot présent, aucun claquement (bruit isolé ≤ 0,03 s, retiré).
- **Sonie** −16,3 LUFS (ancienne : −16,3). Par réplique : nouvelles −15,9 à −16,7 LUFS, reprises −15,4 à −17,1 (aucune
  correction de gain nécessaire).
- **Respirations** aux jonctions : o6 → t1 0,66 s ; t1 → réplique 1 0,52 s ; réplique 2 → n4 0,6 s ; n4 → réplique 5
  0,4 s ; « …fausse catégorie. » → réplique 11 1,0 s ; « …toutes les métriques. » → réplique 9 1,48 s ; entre répliques de l'ouverture 0,5 à 0,65 s.
- **Silences** : le plus long silence de parole fait 3,44 s (l'ancien de 4,26 s ramené) ; 3,35 s au début = miniature
  muette + entrée de l'ouverture ; 3,7 s à la fin = carte de fin.
- **Planches** aux raccords à 10 i/s (ouverture → tableau de bord, tableau de bord → éditeur, éditeur → suite) et images
  de l'ouverture à chaque étape : regardées.
- **QA indépendante** : voir ci-dessous.

## Crédits ElevenLabs

786 caractères envoyés (o1-o6, t1, n4 : 717 ; fin de o4 régénérée : 69), une génération par réplique, test sur o1
d'abord, aucune relance. Compteur : 126 701 / 131 000 au départ, 127 709 juste après les générations, 128 138 à la livraison sans aucune
génération de plus (+1 437 au total : le compteur est partagé avec d'autres sessions et se met à jour en différé,
RETEX §103). Reste ≈ 2 860 crédits sur le compte.

## Durée

4:06 → **4:33** (272,7 s) : ouverture 42,4 s + transition, moins les répliques 3-4 (≈ 8,8 s d'image), la fin de la 7
(≈ 6 s), « Voici deux façons de s'en passer » (≈ 2 s) et 0,8 s de silence. L'ouverture (42,4 s) dépasse un peu la
fourchette « environ 20-40 s ».

## Écarts connus

- Graphiques de l'ouverture dessinés (vraies données 2026), pas des captures de Metabase ; l'étape « Résumer » y est
  simplifiée (pastilles réelles, sans les boutons ni les croix).
- Raccord tableau de bord → éditeur (≈ 57 s) : coupe franche, le curseur passe d'une image à l'autre du titre « Clients
  par mois » au milieu du graphique de droite (aucune position commune dans la prise ; un fondu montrait deux curseurs).
- Dans l'ouverture, la courbe des clients est bleu foncé pointillée sur des barres aux couleurs de la question d'origine
  (Doohickey vert, Gadget jaune, Gizmo violet, Widget orange) ; dans la démonstration, le visualiseur réattribue les
  couleurs des catégories (écart déjà connu de la vidéo).
- Numéros de playlist de la fiche alignés sur `origin/claude/cool-keller-y1bf76` (8d08135), où se fera l'intégration :
  « Personnaliser un graphique » Débutant n° 12, « Créer un tableau de bord » Débutant n° 16, vidéo suivante
  « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » Intermédiaire n° 17 (**titre appelé à
  changer** : une autre session la recentre sur « filtrage croisé et filtres liés » ; mettre à jour la fiche avec son
  nouveau titre à l'intégration), « Graphiques trompeurs » Intermédiaire n° 20. L'image de l'ouverture ne porte pas de
  numéro (« playlist Débutant »).
- Écarts hérités de la vidéo d'origine (inchangés) : voir `fiche.json`.

## QA indépendante

Sous-agent Opus 5.5, effort `high`, sans mes conclusions (≈ 9 min, 67 actions) : rapport complet dans `qa/QA.md`.
Verdict **À CORRIGER** : 1 bloquant, 3 à corriger, 9 mineurs. Tout est corrigé par un nouveau rendu de l'ouverture et
un nouveau montage, sans voix ni prise nouvelles (0 crédit), sauf ce qui est indiqué.

| Point | Constat | Suite |
|---|---|---|
| **B1** bloquant | « J'aimerais les… » (début de la réplique 3) entendu juste avant n4 : `tdb` finissait à 11,3 s, la réplique 3 commence à 10,76 s | `tdb` arrêté à 10,6 s ; Whisper ne l'entend plus |
| C1 | renvoi « (Débutant, n° 12) » faux sur la branche (n° 11) et lisible 0,7 s ; vidéo rendue avant la dernière modification de `anim.html` | « (playlist Débutant) », affiché pendant toute la réplique o2 (≈ 5 s) ; ouverture, montage et habillage refaits |
| C2 | miniature identique à l'ancienne (seul le titre changeait) | vignette = l'ouverture à 22,5 s, combiné et complexe côte à côte |
| C3 | saut de curseur avec deux curseurs visibles dans le fondu de 0,3 s (≈ 57 s) | coupe franche (aucune position commune du curseur dans la prise : écart connu) |
| mineur | « Voici deux façons de s'en passer » redit o6 | retiré (image fixe) |
| mineur | légende « Clients » pendant les 4 courbes par catégorie ; « Deux découpages » affiché pendant la répartition ; ordre d'empilement inversé dans « Clients de décembre » | légende « Clients par catégorie » ; pastille effacée au mot « métriques » ; même ordre que le graphique |
| mineur | titre « Une question, une étape « Résumer » » inexact (une question peut avoir deux étapes) | « L'étape « Résumer » de la question » |
| mineur | courbe « Commandes » peu distincte des barres (deux bleus proches) | barres bleu clair, courbe marine |
| mineur | texte o4 « ses métriques » alors que la voix dit « les métriques » | texte mis à jour |
| mineur, gardés | intonation de « Mais le regroupement vaut pour toutes les métriques. » (Whisper y met un point final) ; couleurs du visualiseur différentes de l'ouverture (Metabase) ; ouverture de 42,4 s ; fondu de 0,5 s ouverture → tableau de bord | écarts acceptés |

Vérifié correct par la QA : titre (63 caractères), déroulé complet de l'ouverture, style, synchronisation (≤ 0,3 s),
chiffres, libellés, affirmations contre la documentation, texte entendu en entier, sonie et niveaux (< 1 LU d'écart),
aucun claquement, silence maximal 3,42 s, aucune démonstration perdue, coupes de 74,55 et 137,69 s sans saut.
