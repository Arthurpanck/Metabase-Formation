# QA indépendante : « Collections et droits Metabase : ranger et partager son travail »

- Vidéo finale : `videos_fr_entreprise/_refontes/droits-utilisateur-collections/Collections et droits Metabase - ranger et partager son travail.mp4` (177,80 s, 1920×1080, 30 i/s, AAC stéréo).
- Rendu non habillé : `travail/droits-utilisateur/video.mp4` (175,03 s).
- **Décalage mesuré : instant final = instant du rendu + 2,50 s** (et non + 2,9 s). Corrélation d'images (écart moyen 0,03 à +2,5 s contre 3,5 à +2,4 s et 30 à +2,7 s) et silences de la piste son (3,625 → 6,125 ; 7,71 → 10,21). Le fondu de 0,4 s chevauche la miniature. Tous les instants ci-dessous sont donnés « rendu / final ».

## Verdict : LIVRABLE

Aucun bloquant. Deux défauts MOYENS sont à corriger si l'on refait une prise, sans aucun crédit ElevenLabs. Les autres constats sont mineurs.

Contrôles passés :
- glossaire : `glossaire.py verifier … --ecran` donne **0 bloquant** (`qa/glossaire.md`) ;
- sonie intégrée de la vidéo finale : **−16,4 LUFS** (cible −16 ±0,5), crête vraie −4,1 dBFS ;
- aucune image blanche, aucun aller-retour d'image isolé (différence image à image sur les 5 248 images) ;
- aucune barre de navigateur, aucun Metabot visible ;
- « To » et « Subject » sont bien remplacés par « À » et « Objet » ;
- toutes les affirmations de la voix se vérifient à l'écran.

---

## 1. Gestes calés sur la voix (tolérance −0,4 … +0,7 s)

Méthode : l'appui visible est calculé en projetant l'instant réel de l'appui (arrivée + 0,4 s) par les ancres (`anchors.json`, même interpolation que `composer.py`). Ce calcul a été vérifié sur les images extraites à 4 et 30 i/s.

| Geste | Mot (rendu) | Geste visible (rendu) | Écart | Pause vue avant l'appui |
|---|---|---|---|---|
| survols barre latérale : personnelle / Rapports / Équipe / « Finance » | 49,78 / 50,86 / 52,14 / 53,82 | identiques | 0,00 | – |
| clic « Rapports de direction » | 56,34 | 56,26 | −0,08 | 0,32 |
| survol icône (pas de case) | 59,34 | 59,34 | 0,00 | – |
| clic « … » (Voir) | 60,78 | 60,77 | −0,01 | 0,38 |
| survol « Dupliquer » | 62,66 | 62,66 | 0,00 | – |
| clic « Équipe Ventes » | 63,98 | 64,14 | +0,16 | 0,32 |
| survol case (Gérer) | 65,70 | 65,70 | 0,00 | – |
| clic « … » (Gérer) | 67,78 | 67,77 | −0,01 | 0,39 |
| survols « Déplacer » / « corbeille » | 68,92 / 70,40 | identiques | 0,00 | – |
| **clic « Commandes par canal »** | 73,08 | **72,79** (page change à 72,90) | **−0,29** | **0,11** |
| clic « Visualisation » | 77,64 | 77,61 | −0,03 | 0,37 |
| clic « Camembert » / « Terminé » (non nommés) | – | 78,89 / 80,45 | – | 0,20 / 0,22 |
| clic « Sauvegarder » | 82,76 | 82,71 | −0,05 | 0,35 |
| survols « Remplacer… » / « service » | 87,12 / 90,22 | identiques | 0,00 | – |
| clic « Enregistrer en tant que nouvelle question » | 92,06 | 92,02 | −0,04 | 0,36 |
| clic Nom (renomme) | 94,92 | 94,95 | +0,03 | 0,43 |
| clic emplacement (ranger) | 98,00 | 97,92 | −0,08 | 0,32 |
| clic « Rapports de direction » (sélecteur) | 98,92 | 99,21 | +0,29 | 0,26 |
| survol « Sélectionner cette collection » (refusée) | 100,20 | 100,38 | +0,18 | – |
| clic collection personnelle / Sélectionner / Sauvegarder | 105,52 / 106,98 / 108,54 | 105,40 / 107,05 / 108,43 | −0,12 / +0,07 / −0,11 | 0,28 / 0,37 / 0,29 |
| clic « … » (« pour l'instant ») | 110,70 | 110,66 | −0,04 | 0,36 |
| clic « Ajouter au tableau de bord » | 112,22 | 112,15 | −0,07 | 0,33 |
| survol collection personnelle | 115,16 | 115,16 | 0,00 | – |
| clic « … » (dans le silence après « partager ») | 116,98 | 117,92 | +0,94 (voulu, dans la pause) | 0,41 |
| clic « Déplacer » | 119,14 | 119,14 | 0,00 | 0,29 |
| clic « Équipe Ventes » (fenêtre Déplacer) | 121,60 | 122,16 | +0,56 | 0,37 |
| clic « Suivi des ventes » | 124,26 | 124,16 | −0,10 | 0,30 |
| clic bouton « Déplacer » (non nommé) | – | 125,36 | – | 0,15 |
| clic « Sauvegarder » (tableau de bord) | 127,76 | 127,68 | −0,08 | 0,28 |
| survol carte « question » / « service » | 129,00 / 131,80 | 129,56 / 131,80 | +0,56 / 0,00 | – |
| clic « Part » (« savoir ») / survol « Copier le lien » | 134,02 / 135,04 | 134,02 / 135,04 | 0,00 | 0,40 |
| clic « Abonnements » | 141,54 | 141,54 | 0,00 | 0,24 |
| survols « voyez » / « droits » | 143,68 / 145,12 | identiques | 0,00 | – |

Tous les gestes sont dans la tolérance. Le clic « … » de e2 (+0,94 s) tombe volontairement dans le silence ajouté après « partager ». Les pauses avant l'appui sont souvent inférieures à 0,4 s (règle 7), au pire 0,11 s : voir M1.

Trajets : chaque départ et chaque arrivée garde un rapport temps réel / temps du montage de 0,98 à 1,03. Il n'y a **aucune téléportation du curseur**.

---

## BLOQUANT

Aucun.

## MOYEN

### M1. Ouverture de « Commandes par canal » : clic sans arrêt, puis 8 images de chargement
- **Instants** : rendu 72,68 → 73,13 ; final 75,18 → 75,63.
- **Constat** : le curseur arrive sur le nom à 72,68, mais l'appui est vu dès 72,79 (pause de 0,11 s au lieu de 0,4 s). Puis 8 images (0,27 s, de 72,90 à 73,13) montrent « Chargement… » sur une page vide, puis « On fait de la science… ». La page change 0,18 s **avant** le mot « canal » (73,08). Cause : aucune ancre n'est posée à l'appui, donc l'attente de 0,4 s est comprimée avec le chargement (×3,5 entre les ancres 72,68 et 73,48), comme décrit dans PIÈGES v71 et RETEX §89 pièges 6 et 8.
- **Preuves** : `qa/planches/canal30.png` (images 9 à 16 à 30 i/s, départ 72,60) et `qa/planches/canal.png`.
- **Correctif** (dans `scenes.js` du projet, nouvelle prise) :
  - dans `clic()`, poser `anchor(ta + 0,4)` juste avant l'appui, comme `cliquer()` de `types-jointures/scenes.js` ;
  - pour ce clic, faire une coupe sèche avec deux ancres à 0,023 s d'écart (RETEX §89 piège 8) : la première juste avant l'appui, la seconde une fois le graphique prêt (`montage.ecart_ancres_min` vaut déjà 0,02).
  - Même traitement, moins urgent, pour le bouton « Déplacer » (pause 0,15 s, 125,21 → 125,36) et pour « Camembert » (0,20 s, suivi de 6 images où le graphique est vide, 79,10 → 79,27 ; `qa/planches/anneau30.png`).

### M2. Infobulle parasite « Déplacer, mettre à la corbeille, et plus… » sur le bouton « … » de la question (deux fois)
- **Instants** : rendu ≈ 110,3 → 111,6 et ≈ 117,4 → 118,5 ; final ≈ 112,8 → 114,1 et ≈ 119,9 → 121,0.
- **Constat** : la bulle noire s'affiche au survol du bouton, au-dessus de « + Nouveau », et reste à l'image pendant que le menu s'ouvre. Ce texte est absent de la voix et brouille le geste.
- **Preuves** : `qa/planches/menu_plus.png` (110,5 / 110,9 / 111,5 / 112,1) et `qa/planches/menu_plus2.png` (117,6 / 118,0).
- **Correctif** : dans `nettoyage()`, masquer `[role="tooltip"]` quand il contient « et plus… » ; à défaut, masquer toutes les infobulles sauf « Abonnements ».

## MINEUR

1. **Infobulle « Part »** (traduction de « Share » dans Metabase 0.65.9.1) au survol du bouton de partage.
   - Instants : rendu 133,7 → 134,1 ; final 136,2 → 136,6. Preuve : `qa/planches/tooltips.png`.
   - La voix ne la cite pas, mais c'est un libellé faux. Correctif : la remplacer par « Partager » à l'affichage (table `TR`), ou la masquer.
2. **Le curseur couvre le mot clé.**
   - « Copier le lien » : le curseur couvre « le » (rendu 135,0 → 140,5 ; final 137,5 → 143,0 ; `qa/img/r_135.3.png`). Correctif : survol `ox: 0.9`.
   - Avertissement de l'abonnement : à « voyez » (rendu 143,7 ; final 146,2), la main couvre « droits » à la ligne suivante (`qa/img/r_144.0.png`). À « droits » (rendu 145,1 ; final 147,6), le curseur montre « quels que » et non « droits » (`qa/planches/abo.png`). Correctif : `oy` vers la 3ᵉ ligne et `ox` vers 0,3 pour le survol « droits ».
   - Sélecteur : le curseur couvre « cette » de « Sélectionner cette collection » (rendu 100,4 ; final 102,9 ; `qa/img/r_100.5.png`). Lisible quand même.
3. **« en anneau » contre le libellé « Camembert ».** Le bouton cliqué s'appelle « Camembert » (rendu 78,7 ; final 81,2 ; `qa/planches/vis.png`). La voix dit « en anneau », sans guillemets, et le résultat est bien un anneau. Un apprenant qui cherche « anneau » ne le trouvera pas. À noter pour une prochaine version : « en camembert (anneau) ».
4. **Zooms ×1,5 et ×1,8 qui débordent la fenêtre.** Une bande de fond bleu (≈ 120 px) et le bord de la fenêtre apparaissent à droite.
   - Instants : rendu 61,1-63,6 ; 68,1-71,3 ; 142,5-147,2 (final +2,5). Preuves : `qa/img/r_61.6.png`, `qa/img/r_68.9.png`, `qa/img/r_144.0.png`.
   - Rien d'utile n'est coupé. Correctif : centres x ≈ 1380 / 1360 / 1380, ou bornage du centre dans la fenêtre.
5. **Silence de 1,84 s après « elle la déplace dans »** (rendu 119,76 → 121,60 ; final 122,26 → 124,10).
   - Le silence coupe le groupe « dans | Équipe Ventes ». On l'entend comme une hésitation, mais l'écran le remplit (fenêtre Déplacer, clic « Collections »). Il gêne peu.
   - Correctif sans crédit : ramener la pause à ≈ 1,2 s (`pauses.py`, e2 `(2.20, 1.2)`) et cliquer « Collections » à `o4 + 0,7`.
   - Les silences de b6 (0,93 s après « accès Gérer. », rendu 66,43-67,36) et de e2 (1,16 s après « partager, », rendu 117,52-118,68) tombent sur une fin de phrase ou une virgule et sont naturels : **acceptés**.
   - Autres silences longs, tous remplis par l'action : 78,48-81,78 (3,3 s, après « Elle change la visualisation… »), 95,4-97,5 (saisie du nom) et 125,3-127,5 (chargement du tableau de bord).
6. **Chargements brefs.** « Chargement… » pendant 3 images à l'ouverture de « Rapports de direction » (rendu 56,48-56,55 ; final 58,98-59,05 ; `qa/planches/rap30.png`). Acceptable.
7. **Badge de session.** Il apparaît à 43,79 (final 46,29), environ 0,3 s avant la fenêtre filmée, sur le fond du motion design « Où ranger votre travail ? » (`qa/planches/p00.png`, image 43,75).
   - Il est par ailleurs lisible (24 pt, dans la barre du haut entre le logo et la recherche) et ne couvre rien d'utile (`qa/img/r_53.9.png`).
   - Correctif : `cartes[0].debut` = 44,09.
8. **Prononciation de « cases à cocher ».** Whisper medium entend « casse à cocher », small entend « case » (rendu ≈ 58,4 ; final ≈ 60,9). C'est ambigu mais compréhensible. Ne pas régénérer ; à surveiller pour une prochaine voix.
9. **Anglais à l'écran.** Il s'agit de noms de **données** : « Sample Database » dans le fil d'Ariane de la question (rendu 73-110), et les valeurs Affiliate / Organic, Doohickey… Pas de correctif nécessaire. Il n'y a pas d'anglais d'interface non expliqué, en dehors de « Part » (point 1).
10. **Focus après clic.** Après « Enregistrer en tant que nouvelle question », le cadre bleu de focus est sur « Description » et le curseur se retrouve sur ce champ, parce que la fenêtre s'agrandit (rendu 92,2-94,5 ; final 94,7-97,0 ; `qa/img/r_92.5.png`). Sans gravité.

---

## 2. La voix dit vrai (libellés entre « »)

Chaque libellé cité par la voix est présent et identique à l'écran :

| Réplique | Libellé ou affirmation de la voix | À l'écran |
|---|---|---|
| b2 | barre latérale | « Votre collection personnelle », « Rapports de direction », « Équipe Ventes », pas de Finance (`qa/img/r_53.9.png`) |
| b4 | accès Voir : pas de case, menu réduit | aucune case ; menu « Ajouter aux favoris » / « Dupliquer » seulement (`qa/img/r_59.4.png`, `qa/img/r_61.6.png`) |
| b6 | accès Gérer | cases ; menu « Sélectionner », « Épingler ceci », « Ajouter aux favoris », « Déplacer », « Déplacer vers la corbeille » (`qa/img/r_68.9.png`) |
| c4 | « Remplacer la question d'origine » coché d'office | bouton radio coché, libellé « Remplacer la question d'origine, "Commandes par canal" » (`qa/img/r_87.4.png`) |
| c6 | « Enregistrer en tant que nouvelle question » | identique |
| c8 | « Rapports de direction » refusée | sélectionnée, mais « Sélectionner cette collection » reste grisé, comme « Nouvelle collection » (`qa/img/r_100.5.png`) |
| e1 | « Ajouter au tableau de bord » | identique ; la fenêtre ne propose que « Éléments récents » et « Collection personnelle de Camille Durand » (`qa/planches/e1.png`) |
| e2 | « Équipe Ventes », « Suivi des ventes » | identiques ; le tableau de bord s'ouvre en édition (« Vous êtes en train d'éditer ce tableau de bord. ») avec la question, puis le fil d'Ariane indique « Équipe Ventes » (`qa/planches/e2.png`, `qa/planches/e4.png`) |
| h1 | « Copier le lien » | identique ; le menu contient aussi « Exporter en PDF » (`qa/img/r_135.3.png`) |
| h4 | droits des destinataires | bandeau « Les destinataires verront ces données exactement comme vous les voyez, quels que soient leurs droits. » (`qa/img/r_144.0.png`) |

## 3. Motion design

- **Textes justes et sans faute.** Contrôlés sur `motion.py` et sur les images `qa/planches/motionA1.png`, `motionA2.png`, `motionI.png` et `sync_I.png` : titre, « Les droits ne se règlent pas élément par élément », les trois accès (Gérer / Voir / Aucun accès), « Où ranger votre travail ? » (1 personnelle, 2 équipe, 3 communes), « Déplacer », « À retenir » (4 réflexes), « Modèles · Métriques : mêmes règles », « Un autre accès ? Demandez à votre administrateur ».
- **Synchronisation avec la voix.** Gérer 16,5 ; Voir 20,5 ; Aucun accès 24,2 ; les cartes 1 à 4 de « À retenir » apparaissent à 149,2 / 152,3 / 157,6 / 162,7, pour des mots à 149,08 / 152,32 / 157,52 / 162,70 ; Modèles 167,0 ; administrateur 169,1. Tout tombe sur le mot.
- **Fin habillée.** Elle est propre : la voix finit à 174,27 (final), « À retenir » s'efface de 174,7 à 175,0, puis le logo animé suit en silence, comme sur les autres vidéos livrées (`qa/planches/habillage.png`, `qa/planches/fin_final.png`). La carte « Perso, équipe ou tout le monde ? » du rendu (172,4-175) est remplacée par la fin commune, ce qui est voulu.
- **Début.** Miniature 0-2,5 s, fond uni, puis le titre (`qa/planches/habillage.png`).

## Fichiers de preuve

`travail/droits-utilisateur/qa/` :
- `planches/` : `p00…p15` (4 i/s sur 43,5-147,5), `canal30.png`, `rap30.png`, `anneau30.png`, `vis.png`, `e1.png`, `e2.png`, `e4.png`, `menu_plus*.png`, `tooltips.png`, `abo.png`, `motionA*.png`, `motionI.png`, `sync_I.png`, `habillage.png`, `fin_final.png` ;
- `img/` : images pleine résolution ;
- `glossaire.md`.
