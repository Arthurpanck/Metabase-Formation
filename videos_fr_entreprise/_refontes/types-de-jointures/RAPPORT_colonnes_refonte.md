# Intermédiaire 05 (refonte) : section « ne garder que les colonnes utiles » reportée (14 décembre 2026)

Vidéo : `videos_fr_entreprise/2-intermediaire/05 - Jointures Metabase - relier plusieurs tables et choisir le bon type.mp4`
(même nom, même miniature). **Durée : 297,9 s (4:58) → 335,35 s (5:35), +37,43 s.** 1920×1080, 30 i/s, H.264 crf 17,
AAC 48 kHz stéréo, **−16,2 LUFS**, crête vraie −1,2 dBFS (inchangée). Branche `claude/inter05-jointures-colonnes`.

## Demande
« Montrer que parfois on n'a pas besoin de toutes les colonnes, et comment les retirer dans l'éditeur visuel. » Une
section de 37,4 s avait été ajoutée ce matin à l'**ancienne** Intermédiaire 05 (« Comprendre ce qu'est une jointure – de
RECHERCHEX à la base de données », 5:38 → 6:15 ; branche `claude/inter05-retirer-colonnes`, rapport
[`RAPPORT_colonnes.md`](RAPPORT_colonnes.md), QA [`qa/QA_colonnes.md`](qa/QA_colonnes.md)). Entre-temps, cette vidéo a été
remplacée par la refonte du 12 décembre (« Jointures Metabase : relier plusieurs tables et choisir le bon type »), qui ne
montrait pas le choix des colonnes. La section est reportée dans la refonte.

## Emplacement : à la fin de la démo des 4 types, avant « Allons plus loin »
**4:04,3 → 4:41,8** (244,333-281,767 s). La démo des types de la refonte (bloc D de `refonte/montage.json`) est la
vidéo livrée de 5:38, **266,367-315,433 s, reprise image et voix** : elle finit sur le même écran (jointure externe
droite, 13 lignes, 7 colonnes, « Les produits 1, 3 et 10 sont là, sans commande ni total »), et la section de ce matin
partait précisément de cet écran. Les écrans qui suivent ne la contredisent pas : carte « Pour aller plus loin », puis la
jointure sur une expression (autre base, Accounts / People), puis le résumé en motion design. Plus aucun écran de la
question Commandes / Produits après la section.

## Méthode : aucune nouvelle prise, aucune nouvelle voix
- **Image et voix de la section reprises telles quelles** de la vidéo de 6:15 (images 9463-10585, 37,433 s ; voix
  Clémence déjà mixée à −16 LUFS). La dernière image pure de la démo dans la refonte (image 7329, 244,300 s) et la
  1re image de la section : même tableau, même zoom, curseur au même point ; **PSNR 58-60 dB** sur des vignettes
  480×270 en gris, **47,0 dB** en pleine résolution (QA : seul le lissage du texte diffère, aucun décalage).
- **Fondu de sortie recalculé.** La refonte passe de la démo à la carte « Pour aller plus loin » par un fondu enchaîné
  de 0,4 s (12 images, `remonter.py`) qui partait du tableau à 7 colonnes. La démo est immobile pendant ce fondu ; chaque
  image vaut X = w·D + (1−w)·E, donc X' = X + w·(S − D) remplace la démo D par la dernière image de la section S, sans
  connaître la carte E. w = 1 − i/12 (rampe linéaire, mesurée sur les contours horizontaux : 0,915 0,829 0,743…).
  Une 1re estimation sur les niveaux bruts (fond de la carte qui s'anime) sous-estimait w : fantôme de la table à
  7 colonnes et de l'ancien curseur, vu sur la planche, corrigé. Il en reste une trace à peine visible en arrêt sur
  image (bruit de compression de l'ancien fondu, recopié par la formule ; voir écarts connus).
- Script : [`projets/from-xlookup-to-database-joins/colonnes/inserer_refonte.py`](../../../projets/from-xlookup-to-database-joins/colonnes/inserer_refonte.py)
  (refonte [0, 7330) + section + fondu recalculé + refonte [7342, fin) ; son : coupe dans un silence numérique de la
  refonte, 244,05-244,70 s).
- **Scène revérifiée dans la version filmée** : Metabase 0.65.6.1 neuf, `colonnes/preparer_donnees.py --reset`, compte
  neuf, `moteur.js colonnes --debug --explore` : TERMINÉ, mêmes 5 colonnes à l'arrivée
  (`ID commande | Quantité | Total | Produits → Nom | Produits → Prix`), 33 captures.

## Texte (inchangé)
| id | texte |
|---|---|
| c01 | Dernier conseil, pour tous les types : une jointure ajoute toutes les colonnes de la table jointe, et le résultat s'allonge vers la droite. |
| c02 | Gardons l'utile. Dans l'éditeur, la flèche à côté de « Produits » liste ses colonnes : la case « Tout sélectionner » les décoche toutes, puis on recoche « Nom » et « Prix ». |
| c03 | Même sélecteur pour « Commandes », dans le bloc « Données » : l'« ID produit » a servi à relier les tables, inutile de l'afficher. |
| c04 | Puis « Visualiser » : cinq colonnes au lieu de sept, c'est plus lisible. Et une colonne retirée revient en la recochant. |

Le texte reste juste dans la refonte : la phrase précédente est la même (« Les produits 1, 3 et 10 sont là… »), et la
suivante (« Allons plus loin : sans identifiant commun… ») ouvre un autre sujet ; « Dernier conseil, pour tous les
types » clôt bien la partie sur les types. La démo sur la base d'exemple (1:20-2:04) avait dit « les colonnes de
Produits arrivent à droite » : la section y fait écho.

**ElevenLabs : 0 génération, 0 caractère.** Compteur du compte relevé avant : 132 944 / 158 500 (le compteur est
différé ; la consigne en annonçait ≈ 6 000 restants).

## Contrôles
- **Glossaire** : `glossaire.py verifier colonnes/script_fr.json colonnes/storyboard.json --ecran travail/jc/ecran
  --glossaire i18n/metabase-v0.65.6.1/fr.json` : **0 bloquant** (151 libellés relevés à l'écran).
- **Raccords** (toutes les images, pleine résolution, mesure de la QA) : avant 244,333 s, identique à la version
  précédente (PSNR moyen 59-61 dB, minimum 50,8 dB : simple réencodage) ; section identique à la vidéo de ce matin
  (minimum 48,7 dB) ; après le fondu, identique à la version précédente décalée de 1 123 images (minimum 52,7 dB) ;
  entrée : 47,0 dB entre la dernière image de la démo et la 1re de la section (45,5 dB entre les sources). Planche du
  fondu à 30 i/s : il part bien du tableau à 5 colonnes (poids 0,915 → 0,084, rampe 1 − i/12).
- **Son** : −16,2 LUFS global, crête −1,2 dBFS ; jonctions dans des silences (≈ 1,0 s avant c01, ≈ 1,5 s avant
  « Allons plus loin »).
- **Transcription** (Whisper small, 236-291 s) : tout le texte, dans l'ordre ; seuls écarts, les homophones déjà notés
  (« non / Nom », « pris / Prix », « donné / Données », « idée produit / ID produit », « tout sélectionnée »).
- **Intégration** : `maj_durees.py` (Intermédiaire 05 297,9 → 335,35 s ; playlist 88:53 → 89:31), `generer_docs.py`,
  `controles.py -j 4` : **0 écart** (59 vidéos, 28/21/10, 257 liens ; ligne de la 05 : −16,2 LUFS, fin animée en place).
- **QA indépendante** (Opus 5.5, `high`) : **livrable**, 0 bloquant, 0 majeur, 3 mineurs
  (m1 gardé, voir écarts connus ; m2 chiffres de ce rapport et m3 ordre des puces de la fiche, corrigés) —
  [`qa/QA_colonnes_refonte.md`](qa/QA_colonnes_refonte.md), images dans [`qa/colonnes_refonte/`](qa/colonnes_refonte/).

## Écarts connus
- **Trace de l'ancien tableau dans le fondu** (QA m1, 281,97-282,07 s, images 8459-8462) : en arrêt sur image, on
  devine la table à 7 colonnes et l'ancienne main (écart moyen 7,6 niveaux sur ses contours, au plus 22) ; invisible
  en lecture normale (0,13 s, pendant le fondu). Bruit de compression de l'ancien fondu ; l'effacer demanderait de
  re-rendre les 0,4 premières secondes de la carte (motion design) : non fait.
- Ceux de la section d'origine (QA de ce matin, mineurs) : quelques trajets à 713-823 px/s ; « une colonne retirée
  revient en la recochant » dit sur la table finale ; petit exemple (7 → 5 colonnes) ; écran « On fait de la science… »
  bref après « Visualiser ».
- La section repose sur deux générations d'encodage (vidéo de ce matin, puis insertion) : PSNR ≥ 58 dB, invisible.
- Le résumé final (f1-f2) n'évoque pas le choix des colonnes (non modifié : une génération de plus).
