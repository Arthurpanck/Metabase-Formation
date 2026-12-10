# La carte arborescente dans Metabase : note de conception

Création originale (pas de vidéo anglaise). **Prototype sous-titré, sans voix** : aucune génération ElevenLabs tant que
le script et l'exemple ne sont pas validés. Metabase **v0.65.9.2** en français, édition libre (aucune fonction payante :
`token-features` vide), base d'exemple.

## Pour qui, où dans les playlists

- **Public** : analystes et utilisateurs métier qui savent déjà résumer une table et choisir un graphique ; ils ont
  un jour un camembert à 40 parts ou des barres qui n'en finissent plus.
- **Place proposée : Intermédiaire, n° 15**, juste après « Diagramme de Sankey » (n° 14) et avant « Boîte à
  moustaches » (qui passerait en 16). C'est le bloc des types de graphiques spécialisés ; le Sankey et la boîte à
  moustaches y sont déjà, et « Choisir le bon graphique » (Débutant 07) annonce la famille « composition ».
- **Prérequis** : Débutant 05 « Résumer des données » (somme, regroupement), Débutant 07 « Choisir le bon graphique »
  (famille composition), Débutant 10 « Camembert lisible » (la part « Autre » ; la vidéo y fait écho).
- **Alternative** à trancher : Débutant 11, juste après « Camembert lisible » (même famille, rien de plus difficile
  que Résumer). Elle allongerait encore la playlist Débutant ; je préfère l'Intermédiaire.

## La question métier et l'exemple retenu

« D'où viennent nos revenus d'abonnement ? De quelle formule, et de quels pays ? »
Base d'exemple, table **Invoices** (factures de l'éditeur fictif d'abonnements), **Somme de Payment** par **Plan**
(3 formules) puis **Account → Country** (134 pays, 209 lignes).

Pourquoi c'est un vrai cas de carte arborescente :
- **une composition** (part de chaque formule, de chaque pays, dans le total) ;
- **beaucoup de catégories** : 134 pays ; les **barres** groupées sont illisibles (vu à l'écran : Metabase les propose
  par défaut) ; le **camembert** range 36,46 % du total dans une seule part grise « Autre » (vu à l'écran) ;
- **deux niveaux naturels**, très déséquilibrés : Basic 63,7 %, Business 33,3 %, Premium 3,1 % ; à l'intérieur, une
  longue traîne de pays (États-Unis 7,7 % du total, puis Roumanie, Italie, Mexique…) ;
- **une découverte par l'exploration** : en zoomant sur Premium (un clic), c'est le Guatemala qui arrive en tête
  (19,9 % de Premium), devant les États-Unis. Le lecteur voit l'intérêt du clic.

### Jeux de données essayés et écartés (captures dans `travail/carte-arborescente/sonde*/`, non versionnées)

| Regroupement | Ce qu'on voit | Verdict |
|---|---|---|
| Orders : Product → Category puis Vendor (ou Title), somme de Total | 4 blocs presque égaux (20-28 %), 200 tuiles toutes entre 0,1 et 1 % : une mosaïque régulière, noms de fournisseurs tronqués | écarté : rien à lire, pas de hiérarchie de tailles |
| Orders : People → Source puis State | 5 sources à 19-21 % chacune, États répartis pareil | écarté : plat |
| Orders : People → State (un niveau) | 48 États, Texas 7,2 % puis une traîne : lisible | bon exemple à un niveau ; gardé en réserve (pas de second niveau) |
| Invoices : Account → Country puis Plan (ordre inversé) | 134 blocs multicolores | écarté comme exemple, **gardé comme piège** (« l'ordre compte », montré en direct dans les réglages) |
| **Invoices : Plan puis Account → Country** | voir ci-dessus | **retenu** |
| Jeu de données français sur PostgreSQL (rayons › produits) | aurait des libellés français | écarté pour ce prototype : la base d'exemple est reproductible par chacun et utilisée par toute la série ; à reconsidérer si l'utilisateur veut des libellés français à l'écran |

## Ce que fait la carte arborescente en 0.65.9.2 (vérifié à l'écran)

- Sélecteur « Visualisation » : tuile **« Carte arborescente »** (parmi les graphiques principaux, pas dans « Autres
  graphiques »). Apparue en Metabase 63 (doc officielle), disponible en édition libre.
- Données : **une métrique** (« Valeur ») et **une ou deux dimensions** (« Regroupement », « Sous-regroupement »). Pas
  de troisième niveau. Avec une seule dimension, une carte à plat (essayé : les 48 États).
- En haut : **« Total »** ; bandeau de chaque parent avec sa valeur et sa part ; chaque feuille avec libellé, valeur, part.
- **Clic** sur un rectangle : zoom sur son parent (« ← Premium 204 874,8 »), parts recalculées sur ce parent ; un
  clic sur une feuille dans ce zoom ouvre le menu habituel (« Voir ces enregistrements », « Zoom avant : Pays »,
  « Insights automatiques… », « Copier la valeur », « Filtrer par cette valeur ») ; la flèche ramène à la vue complète.
- **Infobulle** : seulement sur les **petits rectangles sans libellé** ; elle liste tout le groupe (pays, montant, % du
  groupe). Absente en navigateur headless : à juger sur la prise réelle (voir README).
- **Réglages** (engrenage à côté de « Visualisation ») : onglet « Données » (« Regroupement » modifiable par liste,
  couleur et nom de chaque parent, « Sous-regroupement », « Valeur » avec sa mise en forme) ; onglet « Affichage » :
  « Afficher les libellés des parents », « Afficher les valeurs des parents », « Afficher les libellés des feuilles »,
  « Afficher les valeurs des feuilles ».
- **Valeurs négatives** : retirées sans bruit (le total les ignore) ; un triangle d'avertissement apparaît en haut à
  droite (« Les valeurs négatives dans la colonne de mesure ont été omises du graphique en treemap. ») ; testé sur une
  question SQL de six lignes, non montré dans la vidéo (dit par la voix).
- **Formats** : les montants suivent le réglage français de l'instance (« 6 704 097,2 ») ; les **pourcentages restent
  au format anglais à 4 décimales** (« 63.6684% »), ce que Metabase corrige en ce moment (issue GitHub #86840, PR
  ouverte). Écart à signaler, non masqué.

## Structure du script (33 phrases, ≈ 3 min 45 au rythme d'une voix à 14,5 car./s)

1. **Accroche** (1-2) : la question métier, « c'est un travail pour la carte arborescente ».
2. **Construction pas à pas** (3-8) : Nouveau › Question › Invoices ; Résumer : somme de Payment ; par Plan puis
   Account › Country ; « l'ordre compte » ; Visualiser.
3. **Le problème** (9-12) : barres illisibles ; camembert et sa part grise de 36 % ; choix « Carte arborescente ».
4. **Lecture** (13-18) : surface ∝ montant, total ; les trois formules ; les pays de Basic ; montant et part ;
   petits pays et infobulle du groupe.
5. **Exploration** (19-22) : clic sur le bandeau Premium (zoom, parts recalculées, le Guatemala en tête) ; menu d'un
   pays ; retour.
6. **Réglages** (23-28) : engrenage ; onglet Données ; **piège de l'ordre montré en direct** (pays en premier : 134
   blocs multicolores, retour à Plan) ; onglet Affichage, valeurs des feuilles masquées puis réaffichées.
7. **Limites** (29-31) : deux niveaux au plus ; valeurs négatives retirées ; l'œil juge mieux une longueur qu'une
   surface → barres pour comparer quelques valeurs proches, camembert pour trois ou quatre parts.
8. **Conclusion** (32-33) : définition en une phrase et réflexe d'usage.

## Points à faire valider par l'utilisateur

1. **L'exemple** (Invoices, formules × pays, codes pays ISO à l'écran : « US », « RO », « GT ») ou un jeu de données
   français dédié (libellés français, histoire choisie, mais hors base d'exemple).
2. **La place** : Intermédiaire 15 (proposée) ou Débutant 11.
3. **La longueur** (≈ 3 min 45) : on peut couper la partie « Affichage » (phrases 27-28, ≈ 15 s) ou fusionner 30-31.
4. **Le format des nombres** : réglage français de l'instance (« 6 704 097,2 ») alors que beaucoup de vidéos de la
   série gardent « 6,704,097.2 » ; les pourcentages restent au format anglais quoi qu'on fasse.
5. **Habillage** absent du prototype (miniature d'ouverture, carte de fin, voix) : à faire après validation.

## Décisions (session parente, pour l'utilisateur, 10 décembre 2026)

Exemple Invoices formules × pays **gardé** ; place : **Intermédiaire, bloc des graphiques spécialisés, après Sankey**
(rang exact fixé à l'intégration) ; longueur **gardée** ; format des nombres **français** de l'instance gardé.
Version doublée faite dans la foulée : script resserré de ≈ 180 caractères pour tenir le plafond de crédits (mêmes idées,
33 phrases), voix 3:15, vidéo habillée 3:21.
