# A3b — Audit de « Mode Recherche de Metabase : l'IA explique une hausse, et on partage » (L2)

Fichier livré : `videos_fr_entreprise/_refontes/mode-recherche-ia-partager/video.mp4`, **222,93 → 236,30 s** (3:56),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,1 LUFS** (crête −0,7 dBFS).
Branche `claude/audit-a3-l2-f2`. Instants « livrée » = vidéo L2 (222,93 s) ; instants « sortie » = vidéo corrigée.

**Verdict : corrigé.** Le passage ajouté sur le partage (3:01 → fin) était juste sur le fond et bien raccordé, mais ses
gestes allaient trop vite pour être refaits : menu « … » ouvert ≈ 1 s, deux clics à 0,4 s d'intervalle dans la boîte
« Déplacer », saut du curseur de 1 664 px en 0,1 s vers la barre latérale, trois clics en 0,6 s dans l'arbre de la
Recherche, et un éclair de rechargement (ancien fil d'Ariane, image blanche, « Chargement »). Tout est corrigé sans
nouvelle prise et sans nouvelle voix. La partie d'origine (0:00-3:01, jugée parfaite) n'est pas touchée.

## Méthode
- **Vidéo regardée en entier** : planches à 0,5 image/s de la partie d'origine (0-181 s), à 2 images/s du passage
  ajouté et du raccord (172-223 s), bandes à 10 images/s (et 30 images/s aux raccords et à l'arbre) sur chaque geste.
- **Transcription** Whisper `small` de toute la vidéo et `medium` de la fin (165 s → fin), mots horodatés.
- **Règle 7** : `outils/analyse/vitesse_curseur.py` à 10 i/s sur 181-223 s (30 i/s sur 203,5-205,2 s), propositions de
  `outils/analyse/proposer_ralentis.py --recomposer`, retenues ou ajustées une à une à l'image.
- **Correction** : `outils/montage/figer_ralentir.py`, spec [`audit/spec.json`](audit/spec.json) (15 images figées,
  6 ralentis, 7 trajets recomposés avec `"sprite": "curseur"`, 1 réplique déplacée), puis volume +3,0 dB (la sortie de
  l'outil est mono : −19,1 → −16,1 LUFS), image copiée sans réencodage.
- **Logo** : `maj_debutant/qa-globale/logos.py` à 2 i/s + logo de la barre de navigation agrandi (partie d'origine et
  passage ajouté).

## Passages relevés et décision
| Passage (livrée) | Geste | Avant | Décision | Après (sortie) |
|---|---|---|---|---|
| 182,7-183,7 | vers le fil d'Ariane « Collection personnelle de … » | 1 446 px en 1,0 s (pointe 3 900 px/s) | ralenti ×2 | 183,0-184,7 : 1 460 px en 1,7 s |
| 187,7-188,6 | du titre de la ligne au « … » de la ligne, clic | 1 350 px en 0,5 s (pointe 4 900), clic sans arrêt | trajet recomposé 1,42 s (sprite du seul curseur), image figée 0,4 s avant le clic | 188,7-190,3 : 1 334 px en 1,0 s puis arrêt 0,4 s |
| 188,6-189,6 | menu de la ligne (Sélectionner, Épingler ceci, Ajouter aux favoris, **Déplacer**, Déplacer vers la corbeille) | ouvert ≈ 1,0 s, trajet de 0,3 s vers « Déplacer » | image figée 0,6 s menu ouvert, ralenti ×1,6, image figée 0,3 s sur « Déplacer » | menu lisible ≈ 2,1 s (190,7-192,8) |
| 192,9-193,8 | boîte « Déplacer … » : vers « Nos analyses », clic | saut de 659 px en 0,3 s, arrêt 0,1 s | trajet recomposé 0,97 s, image figée 0,3 s | 196,3-197,7 |
| 194,4-195,0 | de « Nos analyses » au bouton « Déplacer », clic | 852 px en 0,3 s, 2 clics à 1,2 s sans arrêt | ralenti ×2,6, image figée 0,4 s sur le bouton | 198,7-200,2 |
| 195,3-195,6 | vers « Afficher/masquer la barre latérale » (en haut à gauche), clic | **saut de 1 664 px en 0,1 s** (pointe 16 300) | trajet recomposé 1,71 s (fond fixe), image figée 0,3 s barre ouverte | 200,6-202,7 |
| 196,1-196,5 | barre latérale : Accueil → … → « Nos analyses », clic | 0,35 s, 3 survols | ralenti ×2, image figée 0,3 s ; liste « Nos analyses » tenue 1,0 s | 203,1-205,7 |
| 203,6-203,7 | ouverture de la Recherche | **éclair** : 2 images avec l'ancien fil d'Ariane, 1 image blanche, 1 « Chargement » | ces 4 images retirées (ralenti ×0,02), image précédente tenue 0,17 s (durée inchangée) | 212,3-212,4 : liste → page de la Recherche en chargement, sans éclair |
| 204,1-204,4 | vers « Analyse initiale », clic | 745 px en 0,3 s (pointe 5 600) | trajet recomposé 0,86 s, image figée 0,4 s | 212,8-213,9 |
| 204,5-205,1 | **3 clics en 0,6 s** : Analyse initiale, Panier moyen (le curseur y saute en 1 image), puis retour en haut et descente vers Date de commande | illisible | images figées 0,5 s (les trois métriques), trajet recomposé 0,6 s vers « Panier moyen », image figée 0,5 s (ses dimensions), trajet 0,5 s vers « Date de commande », image figée 0,4 s | 214,2-217,0 : un geste toutes les ≈ 0,9 s |
| 206,1-206,9 | vers « … » (infobulle « Plus d'actions »), clic | 1 187 px en 0,6 s (pointe 3 700) | trajet recomposé 1,27 s, image figée 0,4 s | 218,0-219,8 ; menu « Copier le lien / Masquer » ouvert 3,4 s (inchangé) |
| 218,2-218,6 | « Envoyer » du commentaire | 121 px en 0,2 s, clic sans arrêt | ralenti ×1,35, image figée 0,3 s | 231,2-231,9 |

**Voix** : découpée aux silences, jamais ralentie. « La voici dans « Nos analyses » » est déplacée sur l'arrivée dans
« Nos analyses » (sinon dite 1,8 s avant que la page s'affiche). « puis « Déplacer » » arrive 0,7 s après « puis »,
pendant que le menu reste ouvert. « ouvrez-le » est suivi de 3 s sans voix pendant les clics, visibles, dans l'arbre.

**Laissés tels quels** : le dernier survol d'un point du graphique (232,9-233,4 sortie, 727 px en 0,5 s) : pas un geste
à refaire, la voix conclut juste après ; les survols de 0,2-0,7 s dans les listes, déjà lisibles.

Mesure après correction (`vitesse_curseur.py`, 10 i/s) : plus aucun saut ; trajets de 0,5 à 1,7 s, pointes ≤ 2 630 px/s
(hors survol final) ; chaque clic précédé d'au moins 0,3 s d'arrêt (images figées).

## Logo
Aucune grille de points hors interface relevée par le détecteur. Le logo de la barre de navigation de Metabase a le vrai
motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` dans la partie d'origine et dans le passage ajouté.

## Contrôles
- **Demande d'origine (REFONTE §2, ligne 26 : « ajouter à la fin comment on partage / utilise le résultat »)** :
  - partager : la Recherche est dans la collection personnelle → « … » → « Déplacer » → « Nos analyses » : **oui**, avec la
    phrase sur les droits (« selon leurs droits sur les données ») ;
  - utiliser : ouvrir un graphique précis, « Copier le lien » (« Lien copié »), le coller dans un message, « Ajouter un
    commentaire » : **oui** ;
  - reproductible par un débutant : **oui** après correction (chaque menu reste ouvert au moins 1,4 s, chaque clic est
    précédé d'un arrêt). Libellés dits = libellés à l'écran : « Déplacer », « Nos analyses », « Copier le lien » (dit
    « copiez le lien »), « Ajouter un commentaire » (infobulle). Le bouton de la barre latérale n'est pas nommé (écart).
- **Raccord (3:01)** : fondu 0,4 s sur la même Recherche, même titre, même compte « Camille Martin », même collection,
  même résumé ; seuls « 2min » → « maintenant » et le toast « Document enregistré » changent. Même voix (Clémence,
  `i21CEl4V2LyRfaESBSjO`, `eleven_v4` dans les deux projets), même niveau (−16,1 LUFS sur 130-181 s, −16,0 sur le passage
  ajouté) ; propos enchaîné : « Le résumé est prêt à partager avec l'équipe. » → « Où est enregistrée cette Recherche ? ».
  Versions 0.65.6.3 / 0.65.8 : aucune différence visible hormis la bande d'étapes du haut, propre à la partie d'origine.
- **Administration / Cloud** : rien de montré ni de dit (aucune page d'administration, aucun réglage d'IA ; la
  Recherche filmée a été créée sans IA, voir RETEX). La barre latérale affiche « Ajoutez vos données » (menu standard,
  non commenté). Description de `fiche.json` : la phrase « fournisseur d'IA configuré par un administrateur » est
  remplacée par « Prérequis : le mode Recherche activé sur votre Metabase et au moins une métrique définie. »
- **Transcription** (`small`, toute la vidéo) : toutes les répliques dans l'ordre ; aucune mention de version, de
  nouveauté, de YouTube, d'URL, d'offre Cloud ; aucun « Merci d'avoir regardé ».
- **Silences** (−45 dB, > 4 s) : 4,9 s à 3:19-3:24 (validation, toast, ouverture de la barre latérale, gestes visibles)
  et 5,0 s à 3:48-3:53 (saisie du commentaire, visible). Aucun > 6 s. **Tics** (`clics.py`) : 0.
- **Glossaire** : aucune réplique nouvelle, aucune génération.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono, 7 089 images = 236,30 s. **Début** : première image utile,
  voix à 0,5 s. **Fin** : 0,6 s après « À vous de lancer votre propre recherche ! » (dernier mot à 235,70 s), sans carte.

## Prise à refaire
Aucune n'est indispensable. Si une prise est refaite un jour (projet `projets/recherche-ia-partager/`), y ajouter :
1. après « Recherche déplacée », dire et montrer l'ouverture de la barre latérale (« Afficher/masquer la barre
   latérale », en haut à gauche), au lieu d'un clic muet ;
2. dans l'arbre, déplier « Panier moyen » directement (sans repasser par le haut de l'arbre : `T.deplier` puis
   `T.graphique` espacés d'au moins 0,9 s, `dur` ≥ 0,6) ;
3. après « Envoyer », montrer le commentaire publié (icône de commentaire du graphique, en haut à droite).

## Écarts restants
- Clic sur la barre latérale non dit (voir plus haut).
- Quelques points pâles suivent parfois le curseur pendant le trajet recomposé de 3:08-3:10 (sous le titre de la ligne).
- Durée +13,4 s (`fiche.json` : `duree_s` 236,3).

## ElevenLabs
Aucune génération (0 caractère).
