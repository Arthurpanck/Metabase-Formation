# QA indépendante : Débutant 18 « Visualiser autrement dans Metabase : une question, plusieurs vues » (version remontée avec ouverture motion)

Fichier contrôlé : `projets/une-question-plusieurs-vues/motion/18 - Visualiser autrement dans Metabase - une question, plusieurs vues.mp4`
Référence : version publiée `videos_fr_entreprise/1-debutant/18 - …mp4` (62,60 s).
Méthode : images extraites avec ffmpeg (1 i/s sur toute la vidéo, 4 i/s de 0 à 30 s, 30 i/s sur le raccord, les fondus de titres et la fin), PNG regardés ;
Whisper `medium` (fr, horodatage par mot) sur la nouvelle et l'ancienne version ; ebur128 (global, par section, par réplique) ; silencedetect −40 dB ;
enveloppe RMS 5 ms aux jonctions ; hauteur de voix (F0) par réplique ; comparaison image par image démo nouvelle / publiée (décalage, PSNR) ; détection d'images flash.
Rien n'a été modifié dans le dépôt en dehors de ce fichier.

## Déroulé mesuré

| Instant | Contenu |
|---|---|
| 0,00 – 2,50 s | Miniature (pastille « Débutant », « Une question, plusieurs vues »), muette, identique à la version publiée |
| 2,50 – 26,26 s | Ouverture motion : question enregistrée → 3 tableaux de bord (Suivi des ventes / Direction / Produits) ; titres « Une question, plusieurs publics » → « Seule la carte change » → « Une seule source » |
| 26,26 – 26,76 s | Fondu enchaîné vers la démo (tableau de bord « Suivi des ventes ») |
| 26,70 – 28,50 s | t1 « Voyons-le sur un vrai tableau de bord. » (nouvelle réplique, sur la démo) |
| 29,14 – 79,00 s | Démonstration publiée, reprise à partir de sa 2e réplique (décalage exact +20,067 s, image et son) |
| 79,3 – 82,60 s | Fondu puis fin animée commune (logo en points), identique à la version publiée |

Texte entendu (Whisper medium), complet et dans l'ordre : « Une même question peut servir plusieurs publics. / L'un veut la tendance par mois, l'autre la part de chaque catégorie. / Visualiser autrement change l'affichage d'une seule carte, sans copie à maintenir. / La question ne change pas, ni les autres tableaux de bord qui l'utilisent. / Elle reste la source unique. Corrigez-la, et toutes ses cartes suivent. / Voyons-le sur un vrai tableau de bord. / Ici, les commandes par mois et par catégorie. / … / Une question, plusieurs vues, sans en créer d'autre. »
L'ancienne 1re réplique (« Dans un tableau de bord, Visualiser autrement change l'affichage d'une carte sans toucher à sa question ») a bien disparu : silence numérique (−180 dB) de 26,3 à 29,3 s hors t1, aucun reste de « …à sa question ».

## BLOQUANT

Aucun.

## À CORRIGER (souhaitable)

1. **« Suivi des ventes » : l'ouverture dit qu'il ne change pas, la démo le change.**
   - Instants : 18,75 – 26,2 s (pastille « Inchangé » sur « Suivi des ventes / Équipe commerciale », dite sur « ni les autres tableaux de bord qui l'utilisent »), puis 26,7 s « Voyons-le sur un vrai tableau de bord », puis 29 – 79 s : la démo transforme justement la carte de « Suivi des ventes » (fil d'Ariane « Équipe commerciale » visible) en aire, en courbe, puis en camembert.
   - Dans l'ouverture, c'est « Produits / Équipe produit » qui reçoit la part de chaque catégorie (anneau), et « Suivi des ventes » est l'exemple du tableau de bord intact. Un débutant attentif qui retrouve le même nom dans la démo voit l'inverse de ce qu'on vient de lui montrer.
   - Correction (sans nouvelle voix ni nouvelle prise ; o2 et o4 ne nomment aucun tableau de bord) : dans `motion/anim/anim.html`, donner l'anneau « part de chaque catégorie » à « Suivi des ventes / Équipe commerciale » et mettre la pastille « Inchangé » sur un autre tableau de bord (par exemple « Produits », qui garde ses barres). Autre solution : renommer le tableau de bord du haut (« Revue mensuelle »…) pour qu'aucun nom de l'ouverture ne soit celui de la démo. Puis refaire le rendu de `ouverture.mp4` et le remontage (`montage.json` inchangé).

2. **Le 3e argument (« corrigez-la, et toutes ses cartes suivent ») se lit mal à l'image.**
   - Instants : 23,25 – 26,2 s. On voit un crayon sur la question, des points qui parcourent les flèches, un cadre bleu sur les trois cartes ; la « correction » elle-même n'est qu'une baisse d'environ 15 % de la hauteur des barres, difficile à remarquer. Par ailleurs, après la correction, l'anneau passe de Gadget 26 % à 27 % et laisse les autres valeurs (23 / 23 / 28) : le total affiché fait 101 % (24,75 – 26,2 s).
   - Correction : rendre la modification visible et nommée sur la question (étiquette « Question corrigée » ou « Filtre : 2026 » qui apparaît sous le titre, barres nettement plus basses ou une barre qui change de couleur), et la même marque qui apparaît ensuite sur chaque carte ; recalculer les pourcentages pour qu'ils fassent 100 % (par exemple 22 / 27 / 23 / 28). Rendu de l'ouverture seulement.

3. **Métadonnées d'intégration à mettre à jour avec la livraison** (hors image, mais obligatoire pour livrer proprement).
   - `videos_fr_entreprise/playlists.json` (rang 18) : `duree_s` 62.6 → 82.6, `duree` « 1:03 » → « 1:23 » ; la description pourrait ajouter une puce « Pourquoi : une même question, plusieurs publics, sans copie à maintenir ».
   - `videos_fr_entreprise/README.md` (ligne « Nouvelle vidéo Débutant n° 17 … (1:03) ») et `integration/controles.md` / `controles.json` (relancer `controles.py`).

## MINEUR / remarques

4. **Fondus de titres en surimpression** : 11,30 – 11,50 s (« Une question, plusieurs publics » → « Seule la carte change ») et 21,23 – 21,45 s (→ « Une seule source ») : pendant environ 6 images, les deux titres se superposent au même endroit et forment un pâté illisible. Correction : sortie puis entrée (0,15 s + 0,15 s) ou léger glissement vertical.
5. **Croix rouge sur « Copie de la question »** (15,0 – 16,2 s) : elle couvre le libellé (« Copie de la questi… »). La placer sur le mini graphique ou barrer le libellé d'un trait. À 16,0 s, la boîte qui s'efface chevauche un instant la pastille « Aucune copie à maintenir ».
6. **Carte « Direction » en aire d'une seule série** (≈ 8 – 26 s) : le tracé montre un total, alors que l'« Aire » essayée dans la démo (44,7 s) reste empilée par catégorie. Simplification acceptable ; pour la cohérence, dessiner une aire empilée en 4 couleurs.
7. **« Tableau de bord Direction / Direction »** : le public répète le nom du tableau de bord. Préférer « Comité de direction » comme public.
8. **Petits textes** des mini-cartes de l'ouverture : « Tableau de bord » ≈ 14 px, titres de carte ≈ 15 px à 1080p. Lisibles en plein écran, justes sur un téléphone ; ce ne sont pas des informations essentielles (titres, pastilles et noms de tableaux de bord sont grands).
9. **Raccord ouverture → démo** (26,26 – 26,9 s) : fondu de 0,5 s propre (pas d'image vide, pas de flash) ; le curseur de la prise d'origine apparaît déjà en mouvement pendant le fondu (il glisse vers le haut de la carte). Ce n'est pas un saut ; on peut figer les 0,5 premières secondes de la démo si l'on veut un départ immobile.
10. **Redites** : « Seule la carte a changé : la question reste en barres » (69,8 s) et « sans en créer d'autre » (75,9 s) reprennent o3/o4. Elles fonctionnent comme une conclusion qui boucle avec l'ouverture ; à garder.
11. **Défauts déjà présents dans la version publiée** (pas de régression, image et son identiques, simple décalage) : « Aire » transcrit « R » (homophone) ; silences de 3,1 s à 46,9 – 50,0 s et 72,8 – 75,8 s ; fenêtre « Gérer les données » vide pendant 2 images (39,83 – 39,87 s) au sortir du zoom ; libellés de la base d'exemple en anglais.
12. L'ouverture occupe 24 s sur 83 (29 %) avant la première image de Metabase : c'est la demande, et elle ne traîne pas (5 répliques serrées).

## Ce qui est conforme (mesures)

- **Compréhension** : l'ouverture donne l'intérêt en trois idées simples, chacune montrée au moment où elle est dite (écart ≤ 0,4 s) : plusieurs publics (les cartes passent des barres à l'aire sur « tendance par mois » ≈ 8 s, à l'anneau sur « part de chaque catégorie » ≈ 10 s), pas de copie (« copie » dite à 15,38 s, boîte « Copie de la question » barrée à 15,0 – 15,5 s), question et autres tableaux de bord inchangés (« La question » 17,08 s → pastille « Question inchangée » 17,25 s ; « ni les autres » 18,72 s → « Inchangé » 18,75 s), source unique (« source » 22,28 s → pastille 22,25 s). La démo reprend exactement ces vues (aire, courbe, camembert = la part de chaque catégorie) et finit sur « la question reste en barres ».
- **Exactitude des affirmations** : cohérentes avec Metabase 0.65 et avec `projets/une-question-plusieurs-vues/motion/verif/resultat.json` : la vue est stockée sur la carte du tableau de bord (`dashcard.visualization`), la question 40 reste `bar`, l'autre carte (B) n'a pas de vue propre, aucune question créée (40 avant / 40 après), un filtre ajouté à la question se répercute sur la carte modifiée (A : 193 → 48 lignes, Gizmo seul). Nuance non dite (inutile pour un débutant) : une correction qui supprime une colonne utilisée par une vue personnalisée casserait cette carte.
- **Données et couleurs** : mêmes noms (« Commandes par mois et par catégorie », « Suivi des ventes », « Équipe commerciale », « Question enregistrée » = glossaire), mêmes couleurs de catégories et même ordre d'empilement que la démo (Widget orange en bas, Gizmo violet, Gadget jaune, Doohickey vert en haut), 12 mois comme la démo, pourcentages de l'anneau = ceux du camembert de la démo arrondis (Doohickey 22,6 → 23, Gadget 26,3 → 26, Gizmo 23,3 → 23, Widget 27,7 → 28). Le camembert de Metabase s'affiche en anneau : l'anneau de l'ouverture lui correspond.
- **Habillage de série** : fond clair (#EAF2F7), Lato (`anim.html`), bleu #509EE3 (sur-titre, flèches, crayon), logo en points en haut à gauche ; aucune image flash ou vide dans l'ouverture (détection image par image).
- **Son** : sonie intégrée −16,4 LUFS (publiée −16,3) ; ouverture −16,4 LUFS contre démo −16,3 ; répliques de l'ouverture entre −15,8 et −18,0 LUFS, démo entre −14,9 et −18,6 : niveau homogène. Crête vraie −2,7 dBFS. Même voix (F0 médiane 205 – 246 Hz dans l'ouverture, 209 – 242 Hz dans la démo). Respirations entre répliques : 0,79 / 0,88 / 0,75 / 0,87 / 0,80 (o5 → t1) / 0,81 s (t1 → démo), toutes ≥ 0,5 s. Fins de répliques : décroissance jusqu'à −55 / −65 dB puis silence, aucun claquement ni remontée. Aucun mot coupé.
- **Synchronisation de la démo** : image et son décalés tous deux de +20,067 s par rapport à la version publiée (vérifié par corrélation d'images et par les silences), lèvres sans objet mais gestes toujours sur leurs mots.
- **Format** : 1920 × 1080, 30 i/s (2 478 images), H.264 High yuv420p, AAC 48 kHz stéréo, 82,60 s (1:23).
- **Miniature** : identique à la version publiée (pastille « Débutant », titre sur 2 lignes, vignette réelle), muette (parole à 3,12 s).
- **Fin** : dernière parole finie à 79,00 s ; fondu dès 79,3 s, fond uni à 79,8 s, logo à 80,6 s, fin du fichier 82,60 s ; « fin après parole » 3,60 s, dans la norme de la série (3,58 – 3,74 s dans `integration/controles.md`, fin animée de 3,2 s comprise) ; images de fin identiques à la version publiée.

## Verdict

**LIVRABLE.** Aucun défaut bloquant : texte complet, son homogène à −16,4 LUFS, raccords propres, habillage conforme, affirmations exactes. Avant publication, il est fortement conseillé de corriger le point 1 (le nom « Suivi des ventes » marqué « Inchangé » dans l'ouverture, puis modifié dans la démo) : il suffit de refaire le rendu de l'animation, sans voix ni prise nouvelles. Le point 2 peut être corrigé au même moment. Le point 3 (durées et métadonnées) est à faire à l'intégration.
