# QA indépendante : « Métadonnées d'un modèle Metabase : noms, descriptions et types »

Vidéo jugée : `travail/metadonnees/hab/v4_habillee.mp4` (135,30 s, 1920×1080, 30 i/s), comparée à `travail/metadonnees/v4.mp4`
(131,67 s), miniature `hab/v4_miniature.png`, fiche `fiche.json`. Metabase 0.65.9.3 vérifié en lecture (API, `fr.json`).

**Repère** : décalage **mesuré = 2,50 s** (corrélation des deux pistes son ; `habiller.py` : miniature 2,5 s, xfade à 2,1 s
sur une 1re image figée, `adelay=2500`), et non ≈ 2,9 s. Ci-dessous, **H** = habillée, **NH** = non habillée (repère des
fichiers du projet), H = NH + 2,5.

Méthode : planches 2 i/s de toute la vidéo habillée ; images 10 i/s de toute la démonstration (NH 46 → 110,5) et zooms
pleine résolution à chaque geste et transition ; `vitesse_curseur.py` (10 i/s, NH 47 → 109,3) ; faster-whisper `medium`
sur la vidéo habillée, comparé aux `texte_oral` ; `ebur128`, `silencedetect` (−45 dB, 1,5 s), recherche de claquements ;
docs `doc_fr/…` ; libellés contrôlés dans `/app/locales/fr.json` ; types inférés contrôlés par `POST /api/dataset`
(lecture seule) et `GET /api/card/54`.

## Verdict global : **À CORRIGER**

Aucun bloquant (rien de faux ni de cassé, son conforme, Whisper retrouve tout). Mais une incohérence visible entre ce que
dit la voix et ce que montre l'écran (crm_url déjà typée URL), un écran de chargement qui réaffiche les anciens noms juste
après « J'enregistre », un cadrage de zoom qui cache le tableau pendant toute l'édition, des va-et-vient de zoom très flous,
deux trajets de curseur éclair et un geste (« Filtre ») caché dans un zoom et en avance de plus d'1 s sur le mot.

## Constats

| # | Gravité | Instant H / NH | Constat mesuré | Preuve | Correction suggérée |
|---|---|---|---|---|---|
| 1 | **À CORRIGER** | H 83,7 → 87,3 / NH 81,2 → 84,8 (d6) | Dès le clic sur l'en-tête `crm_url`, le panneau affiche déjà « Type de colonne : URL » et « Afficher comme : Lien » (avec « Texte du lien » / « URL du lien »). La voix dit ensuite « type URL » (84,36 NH) et la liste est rouverte pour re-choisir URL, valeur déjà sélectionnée depuis 2,7 s. Le spectateur voit que le geste ne change rien. Cela contredit aussi la carte p3 (« Ce que Metabase voit : crm_url → texte », « ? ») et la phrase « sans connaître leur sens » : Metabase a deviné l'URL tout seul (l'`/api/dataset` brut ne donne pas de type, mais l'éditeur du modèle l'a pré-rempli). | `01_crm_url_deja_URL.jpg` | Soit en faire un point d'enseignement (« Metabase a déjà deviné URL d'après les valeurs ; j'ajoute le texte du lien ») et adapter la carte p3, soit renommer la colonne / changer ses valeurs pour qu'elle arrive sans type et vérifier à l'écran avant la prise. |
| 2 | **À CORRIGER** | H 92,7 → 93,0 / NH 90,2 → 90,5 (d7) | Juste après « J'enregistre », 4 images de l'écran de chargement « On fait de la science… » au-dessus du tableau **avec les anciens noms** (acct_id, cust_seg_cd, rev_tot, crm_url, valeurs non formatées) ; le curseur se retrouve sur « + Nouveau », en état survolé (bleu foncé) jusqu'à 90,7. Ce retour fugace aux noms bruts brouille l'effet « avant/après ». Déjà à NH 54,2 → 54,3 (H 56,7 → 56,8) : 1 image blanche + 1 image « On fait de la science… » à l'ouverture de l'éditeur. | `02_chargement_apres_enregistrement.jpg` | Ancrer la reprise après l'affichage du résultat (attendre la disparition du spinner) et garder le dernier état de l'éditeur figé pendant le chargement ; écarter le curseur du bouton « Nouveau » avant la fin du chargement. |
| 3 | **À CORRIGER** | H 54,7 → 91,6 / NH 52,2 → 89,1 (d2 à d6) | Zooms ×1,4 (et ×1,25) ancrés en haut à droite (point fixe x = 1600) : pendant toute l'édition, la moitié gauche de l'image est vide, avec seulement des bouts d'URL coupés (« e.fr/comptes/1 ») ; **les en-têtes du tableau et la colonne sélectionnée sont hors champ**. On ne voit pas `acct_id` devenir « ID », ni `cust_seg_cd` devenir « Segment client » dans le tableau ; la colonne en cours n'est visible que pendant les 0,6 s de plan large entre deux zooms. La barre « Requête / Colonnes / Paramètres » est rognée en haut. | `03_zoom_tableau_hors_champ.jpg` | Un seul cadrage stable pendant l'édition (×1,2 environ) qui contienne la ligne d'en-têtes et le panneau, ou un point fixe plus à gauche ; à défaut, rapprocher le tableau du panneau (fenêtre moins large). |
| 4 | **À CORRIGER** | H 54,2-54,4, 67,5-67,9, 68,6-68,8, 77,0-77,3, 78,1-78,5, 83,0-83,3, 84,1-84,6, 97,6-97,8, 100,6-100,9, 106,3-106,5, 107,3-107,4 / NH = H − 2,5 | Va-et-vient de zoom à chaque changement de colonne : dézoom 0,45 s, plan large 0,65 s, rezoom 0,5 s, avec un **flou de mouvement très fort** (texte illisible en traînées, voir 65,0 et 66,2 NH). Six cycles en 60 s : effet de pompage, et les clics sur les en-têtes (65,7, 75,25, 81,2 NH) tombent dans ou juste après le flou. Même schéma à NH 103,8 → 105,3 (dézoom, 0,5 s, rezoom). | `04_zoom_va_et_vient_flou.jpg` | Supprimer les cycles inutiles (voir #3), sinon transitions ≥ 0,7 s avec un flou réduit, et un plan large d'au moins 1,2 s autour de chaque clic d'en-tête. |
| 5 | **À CORRIGER** | H 107,2 → 108,6 / NH 104,7 → 106,1 (d10) | Le clic sur « Filtre » a lieu **pendant le rezoom flou** (≈ 104,85 NH, curseur sur le bouton à 104,8, liste ouverte dès 105,0) : sans arrêt visible avant le clic. La voix dit « via filtre » à 105,82 / **106,12** : le geste a **1,1 à 1,3 s d'avance** (calé sur « question » via `W('d10', /question|filtre/)`). Juste avant, NH 103,7-103,8 : 2 images zoomées de la page du modèle sans tableau (vue détaillée fermée, tableau pas encore affiché). | `05_filtre_clique_pendant_zoom.jpg`, `09_page_vide_103_7.jpg` | Caler le clic sur le mot « filtre » (`W('d10', /^filtre/)`), le faire une fois le zoom stabilisé, avec 0,4 s d'arrêt ; supprimer le dézoom/rezoom 103,8 → 105,3 (garder un cadrage qui couvre la barre d'outils). |
| 6 | **À CORRIGER** | H 54,1 → 54,7 / NH 51,6 → 52,2 (d2) | Trajet éclair vers « … » : depuis l'en-tête `rev_tot` jusqu'au bouton « … », ≈ 1 550 px en 0,6 s, dont ≈ 850 px entre 52,1 et 52,2 NH (≈ 8 500 px/s) ; arrêt de 0,2 s seulement avant le clic (menu ouvert à 52,4). Le trajet se fait pendant le zoom, donc en partie dans le flou. | `06_traversee_vers_menu.jpg` | Allonger le déplacement (≥ 0,9 s) et le terminer avant le zoom, ou zoomer après l'arrivée ; ≥ 0,4 s d'arrêt avant le clic. |
| 7 | **À CORRIGER** | H 100,9 → 103,8 / NH 98,4 → 101,3 (d9) | Après le clic sur l'ID, le curseur reste **hors champ 2,3 s** (à gauche du cadre zoomé), puis surgit du bord et traverse ≈ 1 050 px en 0,4-0,5 s (`vitesse_curseur` : TRAVERSÉE RAPIDE, pointe 4 186 px/s) pour survoler « Ouvrir la fiche ». | `08_curseur_surgit_vue_detaillee.jpg` | Ramener le curseur dans le cadre dès l'ouverture de la vue détaillée (par ex. vers le libellé « Fiche CRM »), puis survoler le lien lentement (≥ 1 s). |
| 8 | **À CORRIGER** | H 40,3 → 43,1 / NH 37,86 → 40,58 (p3) | « Metabase **filtre ses colonnes** sans connaître leur sens » : à l'oreille, phrase ambiguë (on peut comprendre que Metabase écarte ses colonnes) et logique bancale avec « c'est vital » (si Metabase filtre déjà, pourquoi vital ?). La doc dit « Metabase ne comprend pas ce que sont ces résultats » ; le RAPPORT note lui-même qu'un modèle SQL brut se filtre déjà. Le storyboard voulait « Metabase y voit du texte et des nombres, mais pas leur sens », ce que montre la carte. | — | « Pour un modèle SQL, c'est indispensable : Metabase y voit du texte et des nombres, pas leur sens. » (en cohérence avec la carte « Indispensable pour un modèle SQL »). |
| 9 | MINEUR | H 54,8 et 55,7 → 56,1 / NH 52,3 et 53,2 → 53,6 (d2) | Infobulle native « Déplacer, mettre à la corbeille, et plus… » (≈ 0,6 s en tout) par-dessus « + Nouveau » pendant que le menu est ouvert. | `07_infobulle_bouton_menu.jpg` | Écarter le curseur du bouton dès l'ouverture du menu (survoler directement « Modifier les métadonnées »), ou masquer l'infobulle. |
| 10 | MINEUR | H 55,0 → 56,6 / NH 52,5 → 54,1 (d2) | Dans le menu : « Modifier les métadonnées » suivi d'un **« 8 % » rouge** (indicateur de complétude des métadonnées) et une entrée « Revenir à la question enregistrée » (le modèle est dans un état modifié). Ni l'un ni l'autre n'est expliqué ; le « 8 % » pourrait même être un bon accroche. | `07_infobulle_bouton_menu.jpg` | Dire un mot du pourcentage (« Metabase indique même à quel point elles sont remplies ») ou recharger le modèle propre avant la prise pour retirer « Revenir à la question enregistrée ». |
| 11 | MINEUR | H 72,9 → 73,2 / NH 70,4 → 70,7 (d4) | Le Tab qui valide la description met le focus (contour bleu) sur « Colonne de la base de données associée » 0,3 s : on croit à un clic sur ce champ. | — | Valider la saisie par un clic ailleurs (ou Échap) plutôt que Tab. |
| 12 | MINEUR | H 52,1 → 53,2 / NH 49,6 → 50,7 (d1) | Premier trajet du curseur : 1 485 px en 1,1 s (moyenne 1 350 px/s, pointe 4 863 px/s, marqué RAPIDE) depuis la position de repos jusqu'aux en-têtes. | `vitesse_curseur.py` | Partir d'une position de repos plus proche des en-têtes ou allonger à 1,6 s. |
| 13 | MINEUR | H 92,2 / NH 89,7 → 90,0 (d7) ; H 100,4 / NH 97,9 → 98,15 (d9) | Arrêts avant clic de 0,3 s (« Enregistrer les modifications ») et 0,2-0,3 s (ID 1, clic au tout début du zoom) : sous le seuil de 0,4 s de l'outil. | — | Ajouter 0,2 s d'arrêt ; pour d9, cliquer avant le zoom ou après sa fin. |
| 14 | MINEUR | H 82,1 → 89,6 / NH 79,6 → 87,1 (d6) | La voix dit « texte **de** lien » alors que le champ s'appelle « Texte **du** lien » (non cité entre « », mais c'est le libellé montré). | — | « texte du lien : Ouvrir la fiche ». |
| 15 | MINEUR | H 49,6 → 54,1 et H 93,0 → 97,6 / NH 47,1 → 51,6 et 90,5 → 95,1 | Texte d'interface peu soigné de Metabase en bas à droite : « Affichage des 2 000 lignes premiers » (traduction fautive de Metabase, pas du projet) ; en plan large, les 2/3 droits de l'écran sont vides (tableau de 4 colonnes). | — | Acceptable ; éventuellement un cadrage ×1,2 à gauche en d1/d8 qui sort la barre d'état du champ. |
| 16 | MINEUR | H 121,6 → 125,0 / NH 119,16 → 122,5 (r1) | « Les métadonnées des tables restent aux administrateurs » : vrai dans l'édition libre ; en Pro/Enterprise, la permission « Gérer les métadonnées de table » et le groupe « Analystes de données » existent (data.html, managing.html). Pas faux pour la série (édition libre), mais absolu. | — | Facultatif : « …restent aux administrateurs dans l'édition libre ». |
| 17 | MINEUR | — (fiche) | La description renvoie à « Métriques … (Intermédiaire, n° 09) » alors que `videos_fr_entreprise/playlists.json` la numérote encore 08 : cohérent seulement si la renumérotation annoncée (08 → 09) est faite à la publication. | — | Renuméroter en même temps que la mise en ligne. |

## Synchronisation voix ↔ gestes (démonstration, repère NH ; H = NH + 2,5)

| Réplique | Mot (mots.json) | Geste / effet visible | Écart |
|---|---|---|---|
| d1 | « Voici » 47,46 ; « techniques » 51,02 | démo affichée dès 47,4 (fondu 47,15-47,65) ; survol de l'en-tête `cust_seg_cd`, encart « Aucune description · Aucun type spécial » 50,5 → 51,5 | 0 / −0,5 s ✓ |
| d2 | « Menu » 52,32 ; « Modifier » 54,20 | menu ouvert 52,4 ; clic ≈ 54,1, éditeur 54,4 | +0,1 / +0,2 s ✓ (trajet : #6) |
| d3 | « associe » 59,30 ; « Accounts » 60,00 ; « ID » 60,98 ; « nom » 63,06 ; « entité » 64,48 | liste ouverte 59,5 ; « Accounts » ≈ 59,9 ; ID choisi 61,0 (nom → « ID », type → « Clé d'entité ») ; survol du nom 62,5 ; survol du type 64,5 | ≤ 0,5 s ✓ |
| d4 | « colonne » 65,82 ; « devient » 66,56 ; « décris » 68,58 ; « catégorie » 70,56 | clic en-tête 65,7 ; frappe 66,7 ; description 68,4 ; liste 70,9, « Catégorie » choisie 71,3 | ≤ 0,7 s ✓ |
| d5 | « total » 75,32 ; « devient » 75,66 ; « devise » 77,94 | clic en-tête ≈ 75,25 ; frappe ≈ 76,0 ; « Devise » choisie ≈ 78,3 (« US Dollar $ ») | ≤ 0,4 s ✓ |
| d6 | « CRM » 81,30 ; « devient » 81,88 ; « URL » 84,40 ; « Texte » 85,64 ; « détaillée » 88,24 | clic en-tête 81,2 ; frappe 82,4 ; liste 84,0 → URL 84,8 (déjà URL : #1) ; frappe 85,5 ; radio 88,4 | ≤ 0,5 s ✓ (mais #1) |
| d7 | « enregistre » 90,10 | clic 90,05 | 0 ✓ (puis #2) |
| d8 | « langue » 94,24 ; « survol » 95,44 ; « description » 96,44 | en-têtes renommés dès 90,6 ; infobulle 95,5 | +0,1 s ✓ |
| d9 | « clic » 98,22 ; « fiche CRM » 101,54 | clic ≈ 98,15, vue détaillée 98,4 ; survol « Ouvrir la fiche » 101,3 | ≤ 0,3 s ✓ (curseur : #7) |
| d10 | « filtre » 106,12 ; « nom » 107,52 ; « description » 107,90 | clic « Filtre » ≈ 104,85 (dans le flou), liste 105,0 ; survol « Segment client » 107,0 ; description 107,6-107,9 | **−1,1 à −1,3 s ✗** (#5) ; ≤ 0,5 s ✓ |

Motion design (même repère) : o1-p4, r1 et k1 calés à ≤ 0,8 s sur leurs mots (dernier cas : carte « Métadonnées des
tables » 120,0 pour « Les métadonnées » 119,16).

## Vérifié et trouvé correct

- **Exactitude** (doc + interface 0.65.9.3) : définition et contenu d'une métadonnée de colonne (nom d'affichage,
  description, type, mise en forme, « Cette colonne doit apparaître dans… ») ; « Colonne de la base de données associée » →
  Metabase reprend le nom (« ID ») et le type (« Clé d'entité »), vu à l'écran ; Devise → « Chiffre d'affaires ($) »,
  2 décimales ; clic sur la clé d'entité → vue détaillée ; « Vues détaillées uniquement » → « Fiche CRM » absente du
  tableau, présente dans la vue détaillée ; texte du lien « Ouvrir la fiche » ; description au survol de l'en-tête et
  dans la liste « Filtre » (nouvelle question à partir du modèle) ; droits (« Gérer » + « Créer des requêtes » au niveau
  « Constructeur de requêtes et natif » pour un modèle SQL, administrateur non requis ; « Métadonnées des tables » réservées
  aux administrateurs dans l'édition libre), cohérents avec `verif_droits/` et collections.html / data.html. Description
  « BAS = Basic, BUS = Business, PRE = Premium » conforme à la requête (`UPPER(SUBSTR(PLAN,1,3))`). État final du modèle 54
  (API) : ID type/PK, Segment client type/Category + description, Chiffre d'affaires type/Currency, Fiche CRM type/URL,
  details-only, link_text « Ouvrir la fiche ».
- **Libellés** cités entre « » identiques à `fr.json` et à l'écran : « Modifier les métadonnées », « Clé d’entité »,
  « Catégorie », « Devise », « URL », « Vues détaillées uniquement », « Filtre », « Gérer », « Créer des requêtes »,
  « Constructeur de requêtes et natif », « Métadonnées des tables », « Colonne de la base de données associée »,
  « Nom d’affichage », « Type de colonne », « Afficher comme », « Texte du lien ». Seul anglais visible : noms de la Sample
  Database (Accounts, People…, champs ID, Email…) et « US Dollar », inévitables.
- Aucune mention de version, aucune fonction payante présentée ; ton léger et exact (hors #8).
- **Style** des cartes : fond clair, Lato, bleu #509EE3, panneaux blancs ombrés, textes lisibles en 1080p (plus petits :
  sous-titres des cartes « Qui peut les modifier ? », ≈ 22 px, lisibles). Miniature conforme (titre, playlist, aperçu).
- **Transitions** : fondu miniature → vidéo (H 2,1 → 2,5), fondus motion design ↔ démo (NH 47,15 → 47,65 et 108,7 → 109,2)
  propres, sans flash blanc ni image noire ; carte de fin commune en fondu (H 134,07).
- **Son** : sonie intégrée −16,4 LUFS, LRA 3,7 LU, crête vraie −4,4 dBFS ; plus long silence 3,75 s (H 73,79 → 77,55,
  NH 71,3 → 75,0) < 4 s ; aucun début de réplique coupé (attaque mesurée entre −0,04 et +0,04 s du `t` de chaque réplique) ;
  pas de claquement détecté hors consonnes ; voix qui démarre 0,54 s après la fin du fondu d'ouverture.
- **Whisper** (medium, vidéo habillée) retrouve tout le texte : 274 mots de part et d'autre, seules différences = homophones
  (« ces »/« ses », « compte client »/« comptes clients », « nommer »/« nommez », « vue détaillée »/« vues détaillées »,
  « au dollar »/« aux dollars », « Qust » pour « cust ») ; « Accounts », « ID », « URL », « SQL », « CRM » reconnus.
- **Fin** : dernière parole finie à H 133,57, fin de vidéo 135,30 → 1,73 s ≤ 2 s.
- **Fiche** : titre de 62 caractères (≤ 70, compté en Python), mot-clé « Métadonnées » en tête, « Metabase » présent ;
  description fidèle au contenu (plan, types montrés, droits, liens doc, hashtags).
