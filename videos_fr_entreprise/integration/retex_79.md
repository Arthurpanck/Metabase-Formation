## 79. Refonte de décembre 2026 de la playlist Intermédiaire et intégration des trois playlists

**Demande** : retours de l'utilisateur vidéo par vidéo sur `2-intermediaire/` (`videos_fr_entreprise/REFONTE_2026-12.md` §2) :
théories incompréhensibles, vidéos trop brèves, fins blanches, « bot par commande ? », une vidéo à supprimer, trois
vidéos à passer en Débutant, une à passer en Avancé, miniature et carte de fin identiques partout. Intégration finale :
Débutant 25, Intermédiaire 20, Avancé 17 vidéos. Consigne commune : `REFONTE_2026-12.md` §1 ; plan d'assemblage :
`_refontes/PLAN_INTEGRATION.md`.

### Ce qui a été fait (un dossier `_refontes/<slug>/` par livraison, avec `video.mp4`, `fiche.json`, `RETEX.md`, `audit.md`)
- **Créations ou refontes longues sans original (R1-R6)** : `expressions-personnalisees` (fusion 02 + 03, 6 min 31 puis
  7 min 07 après audit), `interactive-dashboards-in-depth` (7 min 08, remplace 22 + 23), `events-and-timelines` (4 min 12),
  `customize-your-charts` (Débutant), `documents-metabase-debutant` (Débutant),
  `models-single-source-of-truth` (9 min 35, puis 10 min 33 après lisibilité).
- **Remontages L2** (vidéo rendue gardée, passage ajouté ou nouvelle prise) : `fonction-if-et-case` (32 s → 1 min 53,
  tout refilmé), `graphiques-trompeurs-et-axes` (+55 s en interface réelle), `mode-recherche-ia-partager` (+41 s),
  `importer-un-fichier-csv` (nouvelle prise du tableur, administration coupée).
- **Retouches F2** (`_refontes/RETOUCHES_F2.md`, six vidéos `*-retouche/`) : fins coupées, deux renommages, une réplique
  reprise (36 caractères de voix en tout). **F1** (`_refontes/HABILLAGE.md`) : miniature + carte de fin sur 46 vidéos.
- **Audits** : A1-A3b sur les livraisons, A4 (Intermédiaire 01, 12-19), A5 (Avancé 01-08), A6 (Avancé 09-16) sur les
  vidéos jamais auditées. Toutes les vidéos ont été corrigées sur le rendu : **aucune n'est « à reprendre »**.

### Didactique et scénario
- **Un retour du type « on ne sent pas le découpage » se règle par la structure, pas par le débit** : carte de plan, une
  partie par notion ouverte par une carte de section numérotée (fil d'étapes), fonction **réglée et testée à l'écran**
  (l'ancienne vidéo montrait des réglages déjà faits), récapitulatif « besoin → fonction ». Appliqué à R1, R2, R3, R4, R5, R6.
- **Partir d'un problème concret avant le concept** : le chiffre d'affaires bondit de 56 % (événements), « nos clients
  sont-ils satisfaits ? » (modèles). La théorie vient après, sous forme de schéma ; la vidéo « incompréhensible » faisait
  28 s de tableau de bord immobile sous des phrases abstraites.
- **Motion design image par image** (R6, `anim/anim.html` + `anim/rendre.js`) : chaque image est une fonction **pure** du
  temps, calée sur les mots de la voix comme les clics ; rendu en segments posés dans `montage.plans_originaux`, sans
  toucher `composer.py` (≈ 300 s d'animation rendus en ≈ 6-7 min). Avant/après : montrer la même règle recopiée trois fois,
  puis corrigée une seule fois et propagée.
- **Inventaire de l'interface avant tout texte** : sondes `--debug --explore` d'une minute par question préparée (R4 : 8
  sondes), ou scripts Playwright à étapes (R3 : 10 sondes en ≈ 15 min). Elles ont écarté ce qui n'existe pas (type
  « Catégorie » sur une colonne personnalisée sans effet, abonnement aux documents, « Demander à Metabot » sans IA).
- **Les consignes de l'utilisateur sont à vérifier une à une dans la version livrée** (tableau « demande → réponse ») :
  R1 « aucun calcul de date » (le mot « date » n'est plus prononcé), R5 « à quoi ça sert ? imprimer, partager, abonner ».

### Prise Metabase et interface en français
- **Voix d'abord, prise ensuite** : générer les répliques, horodater chaque mot, puis écrire chaque geste sur le mot qui le
  décrit : `W(id, /mot/)` ou `T(id, …)` dans `scenes.js`, instants lus dans `temps.json`, `mots.json` ou `instants.json`
  (R1, R2, R3, R4, R5, R6). Résultat R2 : 53 gestes sur 54 entre +0,03 et +0,2 s après leur mot ; **changer une réplique
  ne demande plus de réécrire le scénario**. Id stables par phrase (insertions sans renuméroter).
- **Motifs de mots larges** (`/join/`, `/sauvegard/`, racine à 4-6 lettres) : le transcripteur écrit « tirer » pour
  « tiret », « Montons » pour « Montant » ; préciser l'occurrence (`W('loc1','Admin')` tombait sur « administrateur », geste
  2,6 s trop tôt). Ne pas passer de texte attendu (`initial_prompt`) pour horodater : il fait « oublier » le début du clip.
- **Contrôler les ancres non monotones après chaque `--debug`** (R2 : 6 collisions, dont une inversion de clics).
- **Traces à masquer à l'affichage** : « Metabot Demo » comme auteur (renommé au `--reset`), site-url factice, URL du lien
  public (champ flouté), `placeholder` d'URL, pied de page d'impression (`@page { margin: 3mm 14mm }`), vidéo YouTube
  intégrée des pages vides, caractères de contrôle des traductions 0.65.8 (boîtes « ETX », `TreeWalker` dans `nettoyer()`).
- **Bulle d'URL de Chrome** : `outils/enregistrement/sans_bulle_url.js` masque désormais tout lien survolé 3 s après un clic ;
  insuffisant, car Chrome ne retire sa bulle qu'au **mouvement suivant** : micro-déplacement de 2 px après le clic (à
  généraliser dans `moteur.js`, non fait).
- **Boîte du navigateur filmée** (impression) : lancer avec `LANGUAGE=fr LANG=fr_FR.UTF-8`, fermer par `xdotool key Escape`
  (`window.print()` fige la page, `xdotool` à prévoir dans `installer.sh`). **Tableur filmé** (LibreOffice sous Xvfb) :
  `locale-gen fr_FR.UTF-8`, plugin GTK3, `GDK_SCALE=2` réduit en 1080p, `HOME` hors du dépôt.

### Voix et prononciation
- **Un mot anglais se vérifie à chaque occurrence, sur le clip seul** (transcription en mode anglais en complément) :
  « case » était lu « caisse », « KC », « cases » selon la phrase ; graphie retenue « kéïce », phrases où il n'est jamais en
  fin de groupe après « avec » / « ou ». « But : » lu à l'anglaise (« bot par commande ? ») : phrase complète à la place.
- **Le trait d'union est lu** (« caount tiret if ») ; « Modèles » isolé entre guillemets est lu « Models » : `texte_oral`
  « la page des modèles ». Une seule réplique régénérée à chaque fois, jamais « pour voir ».
- **Une réplique ajoutée de quelques mots suffit à combler un blanc** (13 caractères : « On visualise. », 7,2 s sans voix
  sinon). Totaux : R1 5 561 caractères, R2 ≈ 5 700, R4 ≈ 6 100, R6 ≈ 7 750 ; les audits et F2 en ont utilisé presque aucun.
- `assembler_voix.py` garde 1,5 s libre à la fin et **accélère la dernière réplique** (×1,07 à ×1,12) si `--duree` est
  trop court : toujours passer une durée ≥ fin + 1,6 s, puis couper le rendu. Le compteur ElevenLabs est **partagé** entre
  sessions : il ne mesure jamais une session seule.

### Lisibilité des gestes (règle 7, d'après §78)
- **Un relevé à 10 i/s ne voit pas les sauts d'une image** : relevé complet à 30 i/s (4 morceaux en parallèle, ≈ 8 min pour
  7 min de vidéo) et liste des écarts > 220 px ; re-mesurer **toute** la vidéo après chaque passe (les ralentis décalent
  les instants, des trajets deviennent rapides).
- **Écrire des gestes lents dès `scenes.js`** (durée ≥ 0,6 s, pause ≈ 0,4 s avant un clic, ni `locator.click()` ni
  `hover()` qui téléportent le curseur, glisser lent) : corriger après coup a coûté à R6 4 rendus de 10 min et +2 min de vidéo.
- **Choix du remède** : un ralenti à images répétées ne corrige **pas** un saut d'une image (recomposer le trajet) ; un
  trajet recomposé fige l'écran de départ (`"fond": "t0"`), donc **à ne pas utiliser** quand l'écran réagit au geste (glisser
  de carte, survol de graphique et son infobulle, glisser de la poignée du notebook) : ralenti, ou fond d'arrivée.
- **Fantômes et points pâles** : `"sprite": "curseur"` (forme seule du curseur, départ gommé) quand un fond survolé ou un
  soulignement change près du point de départ ; `"masque": "curseur"` (contour noir limité à la taille d'un curseur) ;
  `"ref"` (image nette où le curseur a déjà quitté son départ, quand l'arrivée est floue). Pendant une transition de zoom, ne
  pas recomposer : à-coup pire que la saccade.
- **Chaque gel ajouté éloigne la voix de son geste** (R6 : 2 s sur la v6, 6 à 8 s sur la v13) : après plusieurs passes, revoir
  la synchronisation réplique par réplique (`deplacer_voix`, viser l'**instant exact du gel**).

### Logo
- **Trois sortes de faux logos dans les anciennes cartes** : damier inversé, losange de 13 points qui pulse (Avancé 14),
  grille 4 × 5 (Avancé 16). Sur fond bleu à points pâles (Avancé 04, 06), le détecteur `logos.py` ne voit rien : **regarder
  chaque carte de titre**, aussi dans la section de la carte (« Améliorations des visualisations » restait dans une carte
  alors que la voix avait été nettoyée).
- Un logo qui glisse ou grossit pendant son fondu ne se corrige pas à position fixe : corriger le plateau, reconstruire
  l'entrée en fondu enchaîné (`A6/fondus.py`). Opacité : retrancher le plancher mesuré hors carte.

### Habillage et fins
- **Fin de parole = enveloppe du son (≈ −38 dB sous la parole), pas l'horodatage du transcripteur** (un « ! » final déborde de
  0,1 à 0,7 s). `retoucher.py` gagne `fin_parole` + `marge_fin`. L'instant donné par l'utilisateur est un repère : vérifier
  image et son autour (06, 08, 21 tombaient sur la carte ou au milieu d'une phrase).
- **Masquer un titre sur une carte animée laisse des fantômes** : remplacer par l'image finale fixe, titre effacé, avec un
  fondu depuis le contenu. Une coupe sur image fixe et silence numérique est sans risque ; ailleurs, ne jamais toucher au rythme.
- **« Merci » dit avant ou sur la carte officielle**, appel à réagir, « Merci de votre écoute » : présents sur Avancé 02, 09,
  11, 14, 15 et Intermédiaire 01, 13. À chercher dans la transcription de **chaque** vidéo habillée.

### Outils génériques créés ou corrigés
- **`outils/montage/composer.py`** : en rendu parallèle, la recherche du début d'un segment par rang d'image
  (`CAP_PROP_POS_FRAMES`) tombait **jusqu'à 7 s trop tôt** sur une capture à horodatage variable (images perdues sous charge :
  212 images perdues à 140 s) ; corrigé par une recherche horodatée (`CAP_PROP_POS_MSEC` sur l'horodatage réel, puis relecture
  du rang), audit A3b (CSV). **Toujours tester un passage avec `composer.py --debut/--fin` et le comparer à la source.**
- **`outils/montage/figer_ralentir.py`** sortait toujours le son en **mono** (lecture `-ac 1`), donc ≈ 3 dB plus bas en LUFS
  pour une entrée stéréo ; corrigé à l'intégration : même nombre de canaux et même niveau que l'entrée (découpe de la voix sur
  le mélange mono, canaux recopiés tels quels, réplique ajoutée posée sur chaque canal). Ajouts de l'audit : `"fond": "t0"`,
  `"sprite"`, `"masque"`, `"ref"`, `deplacer_voix`, avertissement « le curseur n'a pas quitté a ».
- **`outils/montage/habiller.py`** sort désormais en **stéréo** (`-ac 2` : le mono est dupliqué à −3 dB par canal, même sonie
  intégrée) ; les **46 vidéos déjà habillées**, mono, ont été passées en stéréo à l'intégration (image copiée, son seul
  réencodé AAC 192k, sonie inchangée à ±0,1 LU). Garde-fou : une vidéo qui commence par une miniature est refusée.
- **`outils/montage/remplacer_logo.py`** : conversions YUV ↔ RGB avec `-sws_flags accurate_rnd+full_chroma_int+bitexact` ; sans
  elles, **chaque passage assombrissait toute la vidéo de ≈ 2 niveaux sur 255**. Contrôler toute vidéo passée par `rgb24`
  (comparer la carte de fin à `carte_fin.png`). Options `images` et `cible` ajoutées (A6) ; `outils/montage/remonter.py` (L2) :
  passages de vidéos rendues, gels, `masques`, `bulle_url`, nouvelles répliques.
- **`outils/montage/retoucher.py`** : `fin_parole`. **`outils/i18n/glossaire.py`** : un libellé suivi d'un badge « NN% » est
  reconnu. **`sans_bulle_url.js`** : voir plus haut.
- **Coupes ffmpeg** : deux branches `trim` sur la même entrée saturent la mémoire dès 3 min : `select` / `aselect` en flux, ou
  entrées séparées (`-ss` / `-t`) dans un `concat`. Dans une boucle `while read`, `ffmpeg -nostdin` obligatoire.

### Pièges d'organisation entre sessions
- **Un livrable par session, un dossier par livraison, aucune écriture sur les fichiers communs** (`playlists.json`,
  `PLAYLISTS.md`, `README.md`, `docs/RETEX.md`) : chaque session note ses durées (`fiche.json > duree_s`) et ses prérequis
  pour l'intégration. L'audit change les durées (+3,7 s à +48,4 s) : les reporter **après** tous les audits.
- **Message tardif de règle commune** : la règle 7 (lisibilité) est arrivée à R6 après la livraison v6 ; appliquée sur le rendu,
  elle a coûté 6 passes de `figer_ralentir.py` au lieu d'une. La donner dans la consigne initiale.
- **Habiller une seule fois, depuis la version non habillée** : les audits A4-A6 ont corrigé des vidéos déjà habillées
  (miniature +2,5 s à décaler dans toutes les mesures) ; ne jamais ré-habiller sans repartir de l'original.
- **Instance et compteur partagés** : une instance Metabase dédiée par session (port distinct) ; une attente sur « terminé »
  dans un journal de rendu doit attendre la **fin du processus** (« segments terminés » précède l'assemblage).
- **QA indépendante sur la version finale, sans les constats de l'auteur** (R1 : la QA initiale n'avait porté que sur la v1) ; compter ≈ 10-19 min par passage. Les faux bloquants viennent souvent du contrôle : comparer le glossaire au
  storyboard **aux temps de la voix** (`storyboard_voix.json`), sinon chaque réplique tombe sur l'anglais d'une autre phrase.
- **Après plusieurs sessions, relire titres, pastilles, prérequis et renvois « À suivre »** : la renumérotation les rend faux.
