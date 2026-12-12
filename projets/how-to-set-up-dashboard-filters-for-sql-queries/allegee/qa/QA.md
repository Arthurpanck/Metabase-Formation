# QA indépendante : « Relier un filtre de tableau de bord à une question SQL » (allégée, Avancé 07)

Vidéo contrôlée : `allegee/video.mp4` (1920×1080, 30 i/s, 391,2 s). Référence : version livrée Avancé 08 (398,9 s), non modifiée.
Images de preuve : `travail/c3/qa/` (chemins ci-dessous relatifs à ce dossier). Instants = secondes dans `video.mp4`
(= instants de `travail/c3/remonte.mp4` + 2,5 s, décalage vérifié par comparaison d'images à 20, 100, 320 s).

## Verdict global

**Livrable après corrections légères : 0 bloquant, 4 points à corriger, 9 mineurs.**

Le remontage est propre. Toutes les coupes franches sont invisibles : aucun pixel ne change à part le caret. Le son est
coupé dans des silences numériques. Tout le texte est dit, dans l'ordre et sans mot coupé. La sonie et la crête sont
dans la cible. La miniature et la fin sont propres. Les renvois sont cohérents avec la playlist.

La section nouvelle est bien calée : chaque clic tombe sur le mot qui l'annonce, avec un écart de 0 à 0,8 s. Ses
libellés sont identiques à l'écran.

Les défauts sont surtout de rythme et d'illustration : un enchaînement sans respiration à 297 s, une réplique finale sur
une carte qui ne la montre pas, et un petit saut de curseur dans un fondu. Il reste aussi une question de périmètre : la
création des deux questions SQL est toujours là.

## Mesures et contrôles conformes

| Contrôle | Résultat |
|---|---|
| Sonie intégrée (ebur128, vidéo entière) | **−16,0 LUFS** (cible −16 ± 0,5) ; LRA 5,7 LU |
| Crête vraie | **−1,4 dBFS** (≤ −1) |
| Homogénéité des voix (I par passage) | i1+i2 −16,4 ; démos anciennes −15,9 ; g1-g4 −16,3 à −17,2 ; s1-s8 −16,6 ; récap ancien −16,0 ; e1 −16,3 LUFS |
| Timbre ancien / nouveau | centroïde spectral médian 2,0-2,35 kHz partout, même voix perçue (pas de rupture) |
| Blancs (silencedetect −45 dB, 0,3 s) | plus long 3,6 s (210,0-213,6), puis 3,57 s (88,6-92,2) : **aucun > 4 s** |
| Coupes franches (48,33 ; 153,43 ; 199,5 ; 210,67 ; 245,83 ; 279,9 ; 286,07 ; 388,18) | différence image à image pleine résolution : 0 px, ou 14 à 30 px = caret de l'éditeur SQL ; son à −180 dB de part et d'autre (aucun clic, aucun débordement) |
| Fondus (18,57 ; 296,6 ; 300,78 ; 302,75 ; 341,85) | sans saut d'image (planches 10 i/s `j03_*`, `j10_*`, `j11_*`, `j12_*`, `j13_*`), sauf le curseur du point 3 |
| Texte dit (faster-whisper medium, 7 fenêtres de 58 à 62 s coupées dans des silences) | `whisper_video.txt` : i1, i2, g1-g4, s1-s8, e1 et toute la voix d'origine conservée sont présents et dans l'ordre. s7 et s8 (332,9-339,7) avaient été sautés par Whisper dans la fenêtre 303-363 ; transcrits à part (326-345 s) : « Je choisis trimestre. La carte regroupe les commandes par trimestre. Puis année. » |
| Renvois | i2 « vus dans les deux vidéos précédentes » (05 filtres de champ, 06 paramètres simples) ; s2 « vue dans la vidéo sur les filtres de champ » (05) ; e1 « Prochaine vidéo : les extraits SQL » (08) : cohérents avec le rang 07 |
| Libellés cités / écran | « Regroupement temporel » (menu des types, 317 s), « Période » (liste, 322,5 s), « Mois » (valeur par défaut, 325,6 s), « Trimestre » (333,9 s), « Année » (340 s) : identiques |
| Calage voix / geste, section nouvelle | crayon 314,4 / « En mode édition » 314,2 ; « Regroupement temporel » 317,5 / mot 317,2 ; « Période » 322,5 / mot 322,1 ; « Mois » 325,6 / mot 324,2 ; Sauvegarder 330,1 / « sauvegarde » 330,1 ; Trimestre 333,9 / mot 333,7 ; Année 340,0 / mot 339,3 (`g1_*` à `g7_*`) |
| Répliques de comblement g1-g4 | g4 « Le voici dans la liste » 65,3 : tableau de bord surligné dans la liste ; g1 119,5 : clic Sauvegarder puis ouverture du filtre de date ; g2 136,7 : carte déconnectée (« Sélectionner… ») puis reliée et sauvegarde ; g3 265,0 : seconde carte reliée à 266,9, sauvegarde à 268,3 |
| Demande | intro passée de 56 s à 16 s ; comparaison côté tableau de bord gardée (cartes 146-158 s, 142-161 s « Bref… utilisez les filtres de champ / Mais parfois… CTE ou union ») ; section « Regroupement temporel » mois → trimestre → année sans réexpliquer la syntaxe ; renvoi vers « Extraits SQL » |
| Miniature (0-2,5 s) | titre « Relier un filtre à une question SQL », pastille « Avancé », lisible ; fondu propre vers le titre « Deux types de variables SQL » (`j00_miniature.png`) ; silence pendant la miniature |
| Fin | « À bientôt ! » 388,9-389,6, fondu à 389,95 vers « Merci d'avoir regardé ! », tenu jusqu'à 391,2 (`j15_fin.png`) |

## Défauts

### Bloquant

Aucun.

### À corriger

1. **296,6-297,2 s : passage à la section nouvelle sans respiration.** La dernière phrase des démos, « Voilà deux
   façons de filtrer les questions SQL. », finit à 297,05 s, et s1 « Une variable peut aussi… » commence à 297,2 s :
   **0,15 s** entre les deux. En plus, le fondu vers la diapositive « Changer l'échelle de temps » commence sur
   « questions » (296,6). On entend une seule phrase, alors que c'est un changement de partie.
   *Preuves :* `e01_enchainement_297s_enveloppe.png` (enveloppe 10 ms) et `j10_demo8_diapo.png`.
   *Correction :* dans `monter.py`, ajouter `geler_apres` ≈ 0,7 s à `demo8` (image du tableau de bord tenue, son
   conservé). Le fondu partira alors après « SQL. » et laissera ≥ 0,8 s de silence avant s1. Autre solution : faire
   passer `t_s1` de 0,55 à 1,3 s et allonger `diapo_titre` d'autant. Coût : 0 crédit.

2. **377,2-388,2 s : la réplique finale e1 est dite sur une image qui ne la montre pas.** Pendant « Et pour changer
   l'échelle de temps : un filtre « Regroupement temporel », relié à une variable du même type, avec une valeur par
   défaut. Prochaine vidéo : les extraits SQL. », on voit la carte de récapitulatif d'origine. Elle ne montre que
   « Filtres de champ » et « Paramètres SQL simples », et elle est figée (`geler_apres` 11,08 s). L'apprenant reste
   environ 12 s devant une image immobile sans rapport avec ce qu'il entend.
   *Preuve :* `e02_recap_e1_382s.png` ; planche `p1/s24.png`.
   *Correction :* pendant e1, poser en fondu (0,35 s) la carte `diapos/b_carte.png` « Regroupement temporel / group by
   {{periode}} / Mois → Trimestre → Année ». On peut le faire avec un segment image intercalé avant `bientot`, ou avec une
   `superposition` d'une 3e carte à droite des deux cartes du récapitulatif. Puis revenir au récapitulatif (ou rester
   sur la carte) pour « À bientôt ! ». Coût : 0 crédit.

3. **302,95-303,05 s : le curseur saute au début de la section filmée.** Dans les 0,25 premières secondes de
   `section.mp4`, le curseur est au milieu de la carte (≈ 1010, 630 px). Il passe d'un coup à sa position de repos
   (≈ 1530, 810 px). Le saut a lieu pendant le fondu depuis la diapositive, donc à demi-opacité, mais il se voit : un
   curseur apparaît sur la flèche « → Année » de la carte puis disparaît.
   *Preuve :* `e05_curseur_saute_303.png` (10 i/s, zone recadrée). Différence image à image de `section.mp4` à 0,2-0,25 s.
   *Correction :* segment `section` avec `debut` 0,3 et `geler_avant` 0,3, ce qui garde la même durée. Le premier état
   montré est alors celui du repos, et les instants des voix ne bougent pas. On peut aussi recaler l'ancre 0 de
   `scenes.js` après le `moveTo` initial.

4. **18,6-68 s et 154-217 s : la demande « puis directement le branchement » n'est que partiellement respectée (à
   arbitrer).** Après i2 « Voyons comment chacun se branche sur le tableau de bord », la vidéo montre encore environ
   50 s de création de la question SQL dans l'éditeur, avec le réglage des filtres de champ « plan » et « created ».
   On y entend « Metabase ne lit pas ma requête SQL, mais je lui indique explicitement la colonne… ». C'est le contenu
   de la vidéo 05.
   On voit ensuite environ 60 s de recréation de la question avec des paramètres simples : « La syntaxe diffère. La
   colonne est égale à la variable. Je précise explicitement que plan est de type texte… J'entoure aussi la colonne
   created_at de la fonction date. » C'est le contenu de la vidéo 06.
   Au total, environ 1 min 50 répète les deux vidéos précédentes, alors que i2 vient d'y renvoyer.
   *Preuves :* planches `p1/s02.png` à `p1/s05.png` (19-68 s) et `p1/s11.png` à `p1/s14.png` (159-217 s) ; transcription
   19,1-67,9 et 163,2-210,0.
   *Correction proposée, si l'orchestrateur confirme l'intention :*
   - Démo 1 : ne garder qu'un plan court de la requête terminée, avec ses deux filtres de champ, puis enchaîner
     directement sur « Je sauvegarde la question, directement dans le tableau de bord des comptes » (59,4 s).
   - Démo 3 : garder « Mais parfois… Place alors aux paramètres SQL simples » (154,3-165), puis enchaîner sur « Je la
     sauvegarde, elle aussi… » (213,3).
   - Il faudra 1 ou 2 répliques nouvelles courtes (par exemple « Voici la même question, avec deux paramètres simples
     de type texte et date. »), parce que la suite s'appuie sur le type déclaré : « je l'obtiens seulement parce que
     j'ai déclaré ce paramètre simple en texte » (237 s).
   - Gain estimé : environ 1 min 20.
   Si garder ces démos était un choix délibéré, il faut le noter dans le rapport du projet. Dans ce cas, le point
   devient sans objet.

### Mineur

5. **323,0-324,0 s : zoom « aller-retour ».** La sortie du zoom sur « Connecter à » (322,95-323,45) est suivie 0,05 s
   plus tard de l'entrée du zoom sur « Valeur par défaut » (323,5-323,95). On voit deux mouvements de caméra
   d'affilée, dézoom puis rezoom. *Preuve :* `e03_zoom_aller_retour_323.png` ; pics de différence image à image à
   323,3 et 323,8 s. *Correction :* dans `regroupement/config.json`, enchaîner les deux zooms en un seul déplacement :
   même facteur, sortie de Z2 = entrée de Z3 avec transition de centre. Ou supprimer la sortie de Z2.

6. **2,5-10,9 s : titre seul figé pendant 8,4 s.** Pendant toute la réplique i1 et le début de i2, l'écran reste sur le
   titre « Deux types de variables SQL » (gel de 5 s ajouté). *Preuve :* `e09_titre_fige_10s.png`, `j00_miniature.png`.
   *Correction (facultative) :* raccourcir le gel d'environ 2 s en faisant apparaître les cartes sur « Deux types »
   (≈ 9,5 s), sans toucher à la voix.

7. **Débit des répliques nouvelles plus serré que la voix d'origine.** i1+i2 et s1+s2 font environ 13 caractères/s
   sans respiration, contre 10 à 11 pour les démos anciennes et le récapitulatif. C'est sensible sur i2 (9,3-18,2 s)
   et s2 (303-313 s). Ce n'est pas gênant pour la compréhension. Pas de nouvelle génération à prévoir. Au besoin,
   insérer 0,3 s de silence après « …dans les deux vidéos précédentes. » (≈ 15,2 s).

8. **339,7-341,9 s : le résultat « Année » est montré peu de temps.** Le graphique annuel apparaît à 340,1 s, puis le
   dézoom dure jusqu'à 340,4 s, avec du flou. « En résumé » commence à 341,36 s et le fondu vers le récapitulatif à
   341,85 s. Le résultat se voit environ 1 s en plein cadre. *Preuves :* `g7_annee.png`, `j13_section_recap.png`.
   *Correction :* `geler_apres` ≈ 0,7 s sur `section`, ou `son_avant` réduit de 1,1 à 0,5 s sur `recap`.

9. **342,25-344,6 s : fond vide pendant environ 2,3 s** au début du récapitulatif, pendant « pour relier des filtres de
   tableau de bord… ». Le défaut vient de la version livrée (animation d'entrée d'origine). *Preuve :* `p1/s22.png`.
   Aucune action requise.

10. **Écarts de version 0.65.6.2 / 0.65.9.4, sans gêne pour l'apprenant.** La carte en édition affiche « Colonne à
    filtrer » pour les filtres texte et date de l'ancienne partie (76 s), et « Connecter à » pour le filtre
    « Regroupement temporel » de la section (319 s). L'onglet « Filtres liés » n'apparaît que dans l'ancienne partie.
    C'est cohérent avec le type de filtre, et la voix dit « je le connecte », comme l'écran. Le reste de
    l'interface (barre d'édition bleue, menu « Ajouter un filtre ou un paramètre », panneau de réglages) est
    identique. *Preuve :* `e08_libelles_ancien_76s_vs_nouveau_319s.png`. Aucune action requise.

11. **Formulation des cartes différente selon le moment (hérité).** On lit « Sur de vraies colonnes de la base » sur les
    cartes de 146-158 s et sur la miniature, mais « Associés à des colonnes de la base » sur le récapitulatif (≥ 358 s).
    *Preuves :* `p1/s10.png`, `p1/s23.png`. Pour harmoniser, il faudrait refaire la carte ; c'est facultatif.

12. **324,1-324,6 s : infobulle sur le libellé.** L'infobulle « Aucune valeur par défaut » couvre le libellé « Valeur
    par défaut » au moment du survol, juste avant que la voix le prononce. *Preuve :* `g4_defaut_mois.png`. Correction
    facultative : survol plus court (0,2 s) avant le clic.

13. **264,0 s : « …et je le relie. » dit environ 1,6 s avant le geste.** La carte est reliée à 265,6 s. Cette réplique
    vient de l'ancienne voix et le décalage était déjà dans la version livrée. g3 enchaîne ensuite correctement.
    *Preuve :* `o_g3_relie.png`. Aucune action requise.

## Annexes

- Planches 1 i/s de toute la vidéo : `p1/s01.png` à `p1/s25.png`. Planches 10 i/s : jonctions `j*.png`, gestes de la
  section `g1_*.png` à `g7_*.png`, autres `o_*.png` et `e*.png`.
- Transcription mot à mot : `whisper_video.txt` (début, fin, probabilité, mot) et `whisper_video.json`.
- Silences : `silences.txt`. Différences image à image (30 i/s, 192×108) : `diff.npy`.
- Remarque de travail : `travail/c3/jonctions.txt` est périmé. Il date d'un montage antérieur, par exemple demo2 à
  46,23 s au lieu de 45,83 s. Le minutage à jour est celui de `remonter.py montage.json --essai`.
