# Débutant 18 « Visualiser autrement » : ouverture en motion design et léger remontage (11 décembre 2026)

**Demande** (retour de l'utilisateur) : le passage « Visualiser autrement » est bien, mais on ne comprend pas son
**intérêt** (on a l'impression d'en faire une tout autre question). (1) Ouverture en motion design qui explique pourquoi
changer la visualisation d'une même question sur un tableau de bord ; (2) léger remontage du reste pour que la
démonstration s'appuie sur cette ouverture, sans nouvelle prise.

**Cible** : d'abord écrite pour l'ancienne Intermédiaire 15 « Combiner des graphiques » (retirée de la playlist à
l'intégration du 10 décembre) ; la session parente a confirmé que l'utilisateur parle de la playlist actuelle, donc de
**Débutant 18** « Visualiser autrement dans Metabase : une question, plusieurs vues ». Les 5 répliques de l'ouverture
étaient génériques et ont servi telles quelles ; la réplique de pont prévue pour l'ancienne vidéo n'a pas été générée.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `18 - Visualiser autrement dans Metabase - une question, plusieurs vues.mp4` | vidéo habillée (miniature Débutant, fin animée commune), **82,6 s (1:23)**, 1920×1080, 30 i/s, −16,4 LUFS |
| `video_non_habillee.mp4` | la remontée avant habillage, 76,97 s |
| `miniature.png` | miniature 1280×720 (même titre court et même vignette que l'actuelle : identique) |
| `fiche.json` | entrée de `playlists.json` mise à jour (description, durée 1:23, retouche, crédits) |
| `ouverture.mp4` | l'ouverture seule, muette (24,27 s) |
| `anim/anim.html`, `anim/rendu.js`, `anim/timeline.json` | l'animation (SVG piloté image par image) et son rendu |
| `montage.json` | entrée de `outils/montage/remonter.py` |
| `script_nouveau.json`, `storyboard_nouveau.json`, `glossaire_verif.md` | répliques nouvelles, intentions anglaises, contrôle terminologique (0 bloquant) |
| `voix/01-06.mp3`, `voix/mots.json` | clips ElevenLabs payés, mots horodatés (Whisper medium) |
| `verif/` | vérification des arguments dans l'interface réelle (scripts, captures, résultats API) |
| `qa/QA.md` | rapport de la QA indépendante |
| `planche_habillage.png` | planche de `habiller.py` (miniature, 1re image, dernière image, carte de fin) |

## Texte de l'ouverture (voix Clémence, `eleven_v4`)

Titre animé : « Pourquoi « Visualiser autrement » ? », puis trois étapes « Une question, plusieurs publics » /
« Seule la carte change » / « Une seule source ».

| # | Réplique | Car. | À l'image |
|---|---|---|---|
| o1 | Une même question peut servir plusieurs publics. | 48 | la question enregistrée « Commandes par mois et par catégorie » (barres empilées, vraies données de la démo), reliée à trois tableaux de bord : « Produits » (Équipe produit), « Direction » (Comité de direction), « Suivi des ventes » (Équipe commerciale, le tableau de bord de la démo) |
| o2 | L'un veut la tendance par mois, l'autre la part de chaque catégorie. | 68 | la carte de Direction passe en aire (tendance), celle de Suivi des ventes en anneau (part de chaque catégorie, comme dans la démo) |
| o3 | « Visualiser autrement » change l'affichage d'une seule carte, sans copie à maintenir. | 82 | barre d'outils de la carte, infobulle « Visualiser autrement », « Seule cette carte change » ; une « Copie de la question » glisse, est barrée, disparaît → « Aucune copie à maintenir » |
| o4 | La question ne change pas, ni les autres tableaux de bord qui l'utilisent. | 74 | halo vert sur la question → « Question inchangée » ; « Produits » reste en barres → « Inchangé » |
| o5 | Elle reste la source unique : corrigez-la, et toutes ses cartes suivent. | 72 | « Source unique » ; crayon sur la question, étiquette « Filtre : sans Widget », Widget disparaît de la question ; une onde part vers les trois cartes, qui reçoivent la même étiquette et perdent Widget (anneau recalculé à 100 %) |
| t1 | Voyons-le sur un vrai tableau de bord. | 38 | (transition) fondu vers le tableau de bord réel « Suivi des ventes » |

**Total : 382 caractères** (plafond 400). Une génération par réplique, test sur o1 d'abord, aucune régénération.

## Arguments vérifiés (avant l'écriture du texte)

Metabase v0.65.9.3 (FR), base d'exemple. Une question rangée dans une collection, posée sur deux tableaux de bord A et B
(`verif/preparer.py`) ; « Visualiser autrement » → « Aire » → « Sauvegarder » sur A, dans l'interface (`verif/verif.js`) ;
relecture de l'API (`verif/controler.py` → `verif/resultat.json`) ; captures dans `verif/captures/`.

| Argument (réplique) | Vérification | Source |
|---|---|---|
| Seule la carte change ; la question n'est pas modifiée (o3, o4) | après l'enregistrement, la question garde `display: bar`, sa requête et ses réglages à l'identique ; la vue est stockée sur la carte du tableau de bord (`dashcard.visualization_settings.visualization`, `display: area`, colonnes `sourceId: card:40`) | doc : *« Changing a card's visualization settings will only affect how the question appears on that dashboard card »*, *« these changes won't affect the original question's visualization settings »* ([dashboards/introduction](https://www.metabase.com/docs/latest/dashboards/introduction)) ; interface : `resultat.json`, `captures/6_question_apres.png` |
| Aucune copie à maintenir (o3) | 40 questions avant, 40 après ; « Dupliquer » une carte crée une carte de plus qui pointe sur **la même** question (40 → 40, `resultat_dupliquer.json`) | interface (la doc ne le dit pas) |
| Les autres tableaux de bord qui l'utilisent ne changent pas (o4) | la carte du tableau de bord B (même question) reste en barres, `visualization: null` | interface : `resultat.json`, `captures/5_B_apres.png` (la doc ne le dit pas) |
| Source unique : corrigez-la, toutes ses cartes suivent (o5) | filtre « Catégorie = Gizmo » posé sur la **question** (API) : la carte « Visualiser autrement » de A n'affiche plus que Gizmo (193 → 48 lignes), puis revient à 4 catégories quand la question est remise | interface : `resultat.json`, `captures/7_A_question_filtree_Gizmo.png`, `captures/8_A_question_remise.png` (`verif/suivi.js`) |
| Un public, un angle (o1, o2) | exemple d'usage, pas une fonction : c'est ce que montre la démonstration (aire / courbe = tendance par mois ; date retirée + camembert = part de chaque catégorie) | — |
| Infobulle « Visualiser autrement » | libellé réel (barre d'outils de la carte en mode édition) | `captures/2_infobulle.png`, `moteur.js --debug --explore` |

Limite connue, non dite (inutile pour un débutant) : une question **enregistrée dans un tableau de bord** ne peut pas être
ajoutée à d'autres tableaux de bord (doc : *« You can't add questions that are saved to other dashboards »*) ; « ses
autres tableaux de bord » ne concerne donc que les questions rangées dans une collection.

## Remontage (plages reprises)

Source de la démonstration : la vidéo habillée publiée (`videos_fr_entreprise/1-debutant/18 - …mp4`, 62,6 s) ; aucune
version non habillée n'était dans git (la livraison a été habillée directement depuis `travail/`). Son contenu est
[2,50 ; 59,43] s (miniature 2,1 s + fondu 0,4 s avant, RETEX §93 ; coupe documentée 56,93 + 2,5 ; fin animée après).

| Segment | Source | Plage | Remarque |
|---|---|---|---|
| ouverture | `ouverture.mp4` | 0 → 24,27 s | voix o1-o5 posées à 0,90 / 4,21 / 9,04 / 14,50 / 19,01 s, gain ×1,17 (+1,4 dB : niveau mesuré −17,8 LUFS contre −16,4 pour la démo au calage automatique) |
| demo | vidéo publiée | **6,20 → 59,40 s** | fondu enchaîné 0,5 s ; son d'origine muet sur [0 ; 2,65] s locaux (fin de la 1re phrase, jusqu'à 8,78 s) ; t1 posée à 0,30 s, gain ×1,15 |

Retiré : la 1re phrase d'origine (« Dans un tableau de bord, Visualiser autrement change l'affichage d'une carte sans
toucher à sa question. », 2,4-8,8 s), redite de o3/o4 juste après l'ouverture. Gardé tel quel : toute la démonstration,
dont les phrases qui renvoient déjà à l'intérêt annoncé (« la part de chaque catégorie », « Seule la carte a changé : la
question reste en barres », « Une question, plusieurs vues, sans en créer d'autre »).

Habillage : `habiller.py --titre $'Une question,\nplusieurs vues' --playlist Débutant --mode remplacer --coupe 76.93
--vignette 40.04` (même vignette que la miniature actuelle : 19,97 s de l'ancienne vidéo non habillée), puis
`ajouter_fin.py --depuis-carte` (même chaîne que la livraison du 10 décembre).

## Contrôles

- **Whisper medium** sur la vidéo finale : tout le texte, dans l'ordre (34 segments, de « Une même question… » à « …sans
  en créer d'autres. ») ; « Aire » entendu « R » (déjà le cas dans la version publiée).
- **Sonie** −16,4 LUFS (publiée : −16,3), crête −2,7 dBFS ; ouverture et démonstration au même niveau de parole.
- **Respirations** aux jonctions : o5 → t1 0,7 s ; t1 → « Ici, les commandes… » 0,64 s ; entre répliques de
  l'ouverture 0,4 à 1,0 s.
- **Claquements** : aucun en fin de clip (fin de parole par fenêtres de 10 ms, bruits < 40 ms ignorés, RETEX §94) ; reprise
  du son d'origine après la zone muette en silence numérique (aucun saut).
- **Fin** : dernière parole 79,0 s, carte de fin à 79,4 s, fichier 82,6 s (même structure que la version publiée).
- **Planches** : `planche_habillage.png` et planches à 1 i/s regardées (raccord ouverture → démo à 26 s sans saut).
- **QA indépendante** (Opus, effort high, sans mes conclusions) : `qa/QA.md`, verdict **LIVRABLE, 0 bloquant**.
  Corrigé ensuite, image seulement (nouveau rendu de l'ouverture, son identique au bit près, 0 crédit) :
  - « Inchangé » était posé sur « Suivi des ventes », que la démo passe justement en camembert : les tableaux de bord
    sont réordonnés (Produits inchangé ; Suivi des ventes reçoit l'anneau, comme dans la démo) ;
  - « corrigez-la » peu lisible (barres −15 %) et anneau à 101 % : la correction devient un filtre nommé « Filtre : sans
    Widget » (étiquette sur la question puis sur chaque carte, Widget disparaît partout), pourcentages arrondis à 100 ;
  - mineurs : titres d'étape qui se chevauchaient (l'ancien sort puis le nouveau entre), croix qui cachait « Copie de la
    question », public « Direction » redondant → « Comité de direction ».
  Non repris : aire de Direction en une seule série (c'est « la tendance par mois », un total) ; petits textes des
  mini-cartes (14-15 px, lisibles en plein écran) ; défauts déjà présents dans la version publiée (« Aire » entendu
  « R », deux silences de 3,1 s, 2 images vides de « Gérer les données » au sortir du zoom). À l'intégration (hors
  périmètre) : durée 1:23 dans `playlists.json` et `README.md`, puis `controles.py`.

## Crédits ElevenLabs

382 caractères envoyés (6 répliques, une génération chacune, aucune régénération), soit ≈ 382 crédits. Compteur :
125 036 / 131 000 au départ, 126 356 à la fin (+1 320 : une autre session, refonte des métriques, puise dans le même compte
en même temps ; le compteur se met en outre à jour en différé). Reste ≈ 4 600 crédits.

## Durée

1:03 → **1:23** (82,6 s) : ouverture 24,3 s − 1re phrase 6,2 s + transition. Un peu sous la fourchette « environ
1:30 à 2:00 » indiquée par la session parente : rien n'a été ajouté pour allonger.

## Écarts connus

- « Corrigez-la » est illustré par un filtre « sans Widget » sur la question ; la démonstration ne montre pas cette
  mise à jour (vérifiée à part dans l'interface avec un filtre « Gizmo », `verif/`).
- « Produits », « Direction », « Équipe produit », « Comité de direction » n'existent pas dans la démo (seul « Suivi des
  ventes » / « Équipe commerciale » y figure) : publics illustratifs.
- La barre d'outils de la carte dans l'animation est un dessin simplifié (filtre, icône « Visualiser autrement »,
  remplacer, dupliquer, supprimer), pas une capture.
- Réutilise la vidéo **habillée** comme source (réencodage H.264 crf 17 de plus) faute de version non habillée dans git.
