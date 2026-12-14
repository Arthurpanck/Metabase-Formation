# QA : ouverture motion design de l'Avancé 11 « Transformations Metabase : créer, enchaîner, planifier, accélérer »

Relecture indépendante du 11/12/2026. Vidéo relue : `11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4`
(version habillée, 245,30 s), avec `video_non_habillee.mp4` (239,63 s), l'ancienne vidéo `videos_fr_entreprise/3-avance/11 - …mp4`
(214,83 s), `anim/anim.html`, `anim/timeline.json`, `construire.py`, `montage.json` et les 5 pages de `doc_fr` indiquées.
Méthode : images PNG 1920×1080 extraites toutes les 0,5 s sur 0-52 s et lues en pleine taille ; décalage mesuré en
comparant les images de la vidéo habillée à celles de `ouverture.mp4`, puis la voix par corrélation avec la version non habillée ;
transcription Whisper medium avec mots horodatés ; EBU R128 par réplique ; comparaison image par image et du son avec
l'ancienne vidéo ; rendu de référence de l'Avancé 01 (`motion2`, t = 358 s).

## Verdict

**Livrable après deux corrections (aucun bloquant).** Tous les points de la demande sont là, dans l'ordre demandé, et sont exacts
par rapport à la documentation. Le schéma est lisible : textes de 30 px et plus, titres à 52 px, le schéma occupe toute l'image et
reprend le style de l'Avancé 01. La conversion automatique n'est pas mentionnée, ce qui est juste : le menu d'un modèle dans
l'édition libre ne la propose pas (`travail/tm/ui/menu_modele.png`) et la conversion en masse est réservée aux offres Pro/Enterprise.
Le reste de la vidéo est identique à l'ancienne. Le son est homogène.
Il reste deux choses à corriger :
1. **Dans la version habillée seulement, toute l'animation arrive 0,4 s après la voix.** C'est un oubli de montage :
   `geler_avant: 0.4` n'est pas compensé dans les instants des voix.
2. **La carte « Transformation » de la scène de comparaison reste environ 1 s à l'écran.** C'est trop court pour la lire.

## Constats

| Instant (habillée) | Gravité | Constat | Suggestion |
|---|---|---|---|
| 2,5 s → 48,7 s (toute l'ouverture) | **à corriger** | **Voix et animation décalées de 0,4 s dans la version habillée.** Dans `montage.json`, le segment `ouverture` a `geler_avant: 0.4` : l'image t = 0 de l'animation est tenue 0,4 s, donc l'animation commence à 2,50 s. Les voix, elles, sont posées à `_t` du segment + `t` (début à 2,10 s), sans ce gel. Mesures : images à 2,50 s + τ (4 points concordants) et voix à 2,10 s + t (corrélation avec la version non habillée). Les avances de 0,1 à 0,3 s prévues dans `anim.html` deviennent des retards de 0,1 à 0,45 s. Exemples : « Ne stocke aucun résultat » à 4,12 s alors que « stocke » est dit à 3,82 s ; panneau « Transformation » à 19,66 s pour « transformation » à 19,52 s ; pastille « Vraie table » à 25,35 s pour « table » à 25,05 s ; « Planifiée » 0,24 s après le mot. La version non habillée est bien synchronisée : elle n'a pas de gel. | Dans `construire.py`, pour la version habillée, soit supprimer `geler_avant` du segment `ouverture` (les 0,4 premières secondes de l'animation ne montrent que le fond et l'en-tête, le fondu enchaîné s'y prête), soit ajouter 0,4 à chaque `t` des voix (`T[k] + 0.4`). Puis relancer `remonter.py`. |
| ≈ 38,0 → 39,5 s | **à corriger** | **Scène « Un modèle trop lent ? Une transformation » trop brève.** La réplique n5 dure 2,86 s et n6 suit 0,6 s après. La carte de droite (« Transformation / Exécutée une fois / Table lue directement », 3 lignes) apparaît sur « transformation » et disparaît dès `T.n6 − 0,45` : elle est pleinement visible ≈ 0,8 s, environ 1,2 s en comptant les fondus. Impossible de la lire, et c'est le message clé « passer d'un modèle lent à une transformation ». La scène entière dure ≈ 3,3 s. | Allonger la respiration après n5 (écart n6 de 0,6 à ≈ 1,6-1,8 s dans `ordre` de `construire.py`) et/ou garder la comparaison jusqu'à `T.n6 + 0,3`. Viser au moins 2 s de carte pleinement visible. |
| 17,98 → 19,5 s | mineur | La pastille rouge « Pour chacun, à chaque ouverture » (31 caractères) reste ≈ 1,2 s, et elle arrive sur « ouverture » à cause du décalage de 0,4 s. | Se règle en partie avec la correction du décalage. Sinon, la faire apparaître sur « chacun » (`T.n2_chacun − 0,2`). |
| 2,1 → 48,2 s | mineur | L'ouverture dure ≈ 46 s (voix de 3,05 à 47,9 s), un peu au-dessus de la fourchette de 30 à 45 s, et la correction ci-dessus l'allongera d'environ 1 s. Le débit reste confortable : 7 respirations de 0,55 à 0,8 s. | Acceptable vu la densité. Si l'on veut tenir 45 s, raccourcir la reprise r1, qui redit en partie n3/n4. |
| 10,4 → 11,8 s | mineur | « Tout est recalculé » est écrit deux fois en même temps : 4ᵉ ligne de la carte « Le modèle » et pastille dans la base. C'est redondant, sans gêner la lecture. | Garder l'une des deux, par exemple la pastille près des engrenages. |
| 36 → 39,5 s | mineur | Dans la scène de comparaison, les deux cartes n'occupent que y = 400-730 : le tiers central de l'image, avec beaucoup de vide au-dessus et en dessous. Partout ailleurs, le schéma remplit l'image. | Agrandir les cartes (hauteur ≈ 420, textes 40 px) ou les remonter, si l'on allonge la scène. |
| 46,5 → 48,7 s | mineur | Pendant « Voyons comment en créer une », seul le titre change : le schéma de la contrepartie reste affiché jusqu'au fondu vers l'accueil de Metabase. La transition passe bien par la voix et le titre, mais l'image ne change pas. | Facultatif : estomper le schéma (opacité ≈ 0,4) à partir de `T.r3 − 0,25` pour signaler le passage à la démonstration. |
| 3,0 → 10,9 s (voix n1) | mineur | « Un modèle ne stocke rien » est vrai par défaut. La doc cite toutefois la persistance des modèles (administrateur, PostgreSQL/MySQL/Redshift, vouée à disparaître) et la mise en cache des résultats. Formulation voulue par la demande. | Aucune action exigée. Si l'on régénère n1 : « Par défaut, un modèle ne stocke rien… ». |
| 26,0 → 29,4 s (voix n3), pastille « Une fois » | mineur | « Elle s'exécute une fois » peut se comprendre « une seule fois ». La suite (« à la demande ou planifiée », puis la planification) lève l'ambiguïté. | Facultatif : pastille « Une fois pour tous » (rappel de l'ancienne réplique r2). |
| 19,2 → 25,4 s (r1, reprise) et panneau « Une requête SQL » | mineur | « Une requête SQL » : la doc prévoit aussi le constructeur de requêtes et Python. C'est cohérent avec la démonstration, faite en SQL. | Aucune action exigée. |
| 39,2 → 48,7 s | mineur | « Dernière exécution : 6:00 » et « Un job relance la transformation » : la typographie française attendrait « 6 h 00 » et la doc FR dit « tâche ». Mais l'écran filmé affiche « 6:00 » et « Job quotidien », et la démonstration dit « On règle l'heure : 6:00 » et « le Job quotidien ». L'écran fait foi. | Garder tel quel, par cohérence avec la démonstration. |

## Vérifié sans constat

- **Points de la demande et ordre.** Chaque point est présent, dans cet ordre :
  - n1 : le modèle ne stocke rien, sa requête repart vers la base à chaque affichage d'une question ou d'un tableau de bord ;
  - n2 : un gros modèle (lignes, jointures, calculs) rend le tableau de bord lent, pour chacun, à chaque ouverture ;
  - r1 + n3 : la transformation exécute la requête une fois, à la demande ou planifiée, et écrit une vraie table ;
  - n4 : Metabase lit la table déjà calculée, affichage rapide ;
  - n5 : un modèle trop lent se refait en transformation ;
  - n6 : contrepartie (table datée de la dernière exécution, nouvelles commandes absentes), d'où la planification et l'incrémental.

  La transition « Voyons comment en créer une » est suivie de « Dans le menu en haut à droite… » 1,1 s plus tard. L'explication est progressive et compréhensible pour un débutant avancé : même schéma tout du long, éléments estompés à mesure qu'on avance.
- **Exactitude par rapport à `doc_fr`.**
  - transforms-overview : « crée dans votre base de données cible une table », « nouvelle table persistante », exécution manuelle (« Exécuter maintenant ») ou planifiée par tags et tâches, « une exécution remplace la table cible par des résultats à jour », incrémental = « ne traitent que les données arrivées depuis l'exécution précédente » ;
  - models : « au lieu d'exécuter la requête en direct à chaque fois » ;
  - conversion automatique non citée : en masse elle est réservée aux offres Pro/Enterprise, et un par un elle est absente du menu du modèle dans l'image filmée.

  Aucun chiffre de performance inventé : « bien plus vite » et « Affiché vite » sont qualitatifs, et « 18 760 » n'est qu'un nombre de carte décorative.
- **Cohérence avec la démonstration.** `{{orders}}` dans le SQL (variable de type Table de la démo), `products`, la table `commandes_nettoyees`, « Exécuter », « Job quotidien », « 6:00 », l'incrémental sur les nouvelles lignes : tout cela correspond à `script_fr.json`.
- **Lisibilité, tailles.** En-tête 34 px, titres 52 px, titres de panneau 44 px, libellés 30 à 36 px, code SQL 30 px. Rien sous 30 px. Contrastes suffisants : marine sur blanc ; gris #69788C sur crème pour « Une requête SQL », à 30 px gras. Les éléments estompés le sont volontairement, pour guider le regard. Aucun chevauchement de texte : la flèche verte de lecture passe dans les 28 px entre le tableau de bord et le panneau Transformation sans rien toucher. Pendant n1 à n4, le schéma remplit l'image : tableau de bord, panneau de droite et base sur toute la largeur.
- **Durées d'affichage**, hors constats : titres de 4 à 10 s, carte « Le modèle » ≈ 8 s, « Un gros modèle » ≈ 7 s, panneau Transformation ≈ 14 s, scène contrepartie ≈ 9,5 s.
- **Style.** Conforme au `motion2` de l'Avancé 01 : fond clair à halo, logo, sur-titre bleu + titre marine, transformation en ambre avec éclair, pastilles « À la demande » / « Planifiée », flèche « écrit », panneaux blancs ombrés.
- **Orthographe et typographie de l'animation.** Toutes les chaînes ont été relues. Pas de faute ; accords justes (« Recalculé » pour le modèle, « Exécutée » pour la transformation) ; espaces avant « ? » et « : » présentes ; points de suspension « … ».
- **Miniature.** Images 0-2,1 s identiques à l'ancienne vidéo (écart moyen 0,13/255). Le fondu de 0,4 s vers l'ouverture est propre.
- **Raccord ouverture → démonstration.** Fondu 48,2 → 48,7 s vers l'accueil de Metabase, net, tenu 0,7 s. Aucune image ni son de l'ancienne carte bleue : la source reprend à 18,40 s, après la fin de son fondu à 18,35 s. L'ancienne réplique r2 (« Une question ou un modèle se recalcule… ») a disparu, aucun doublon. « Voyons comment en créer une » n'est dite qu'une fois.
- **Son.**
  - sonie globale −16,4 LUFS (ancienne −16,3) ;
  - répliques nouvelles entre −16,2 et −16,6 LUFS, reprises r1 −16,5 et r3 −16,0, démonstration −16,5 ;
  - crêtes ≤ −1,4 dBFS ;
  - même voix partout (F0 médiane 219-230 Hz) ;
  - premier mot de chaque réplique entier, transcription conforme au texte ; « jointure/calcul » et « incrémentale » ne sont que des homophones dans la transcription ;
  - fins de clips en fondu (−45/−58 dB vers −100 dB en ≈ 20 ms), sans claquement ;
  - aucun silence de plus de 4 s : le plus long fait 3,75 s, sur la fin animée commune, comme dans l'ancienne vidéo ; puis 3,05 s au début sur la miniature.
- **Reste de la vidéo.** De 48,9 s à la fin, il est identique à l'ancienne avec un décalage de +30,5 s : images à moins de 0,25/255 d'écart moyen, son à −38 dB d'écart (simple réencodage AAC), retard nul. La fin animée commune est intacte (244 et 245,2 s : écart 0,02).
- **Format.** 1920×1080, 30 i/s, H.264 + AAC 48 kHz stéréo, pour les deux versions. La version non habillée est bien synchronisée (voix à 0,9 s, animation à 0) et son contenu après l'ouverture est identique à l'ancienne vidéo.
