# Pièges rencontrés et solutions

Rangés par étape. Chacun a coûté au moins un essai raté lors du premier projet.

## Environnement
| Symptôme | Cause | Solution |
|---|---|---|
| `docker pull` → **429 Too Many Requests** | limite de téléchargement anonyme de Docker Hub | utiliser `mirror.gcr.io/metabase/metabase:latest` (déjà fait dans `demarrer_metabase.sh`) |
| `Cannot connect to the Docker daemon` | pas de systemd dans le conteneur | `nohup dockerd &` (fait par le script) |
| Metabase / dockerd **arrêtés** après une pause de la session | le conteneur cloud tue les processus d'arrière-plan | relancer `demarrer_metabase.sh` + `configurer_metabase.py` + `preparer_donnees.py` (≈ 3 min) |
| Un rendu lancé en arrière-plan **s'arrête au milieu** (fichier mp4 illisible, « moov atom not found ») | même cause | relancer le rendu au premier plan ou via une tâche suivie ; vérifier la ligne `terminé` du journal |
| `faster-whisper` : `open() got an unexpected keyword argument 'metadata_errors'` | incompatibilité PyAV | passer un tableau numpy au lieu du chemin (fait dans `transcrire.py`) |
| OpenCV ne lit pas la vidéo d'origine | codec **AV1** | extraire les images avec ffmpeg (fait dans `comparer.py`) |
| `rm -rf dossier/*` refusé par le garde-fou de l'agent | glob après un `cd` | écrire dans un **nouveau** dossier par essai (`--dbg d12`…) au lieu de vider l'ancien |
| Un serveur d'évaluation JS via HTTP refusé (« undermining oversight ») | outil jugé trop opaque | utiliser des scripts autonomes, lisibles, lancés un par un |

## Metabase
| Symptôme | Cause | Solution |
|---|---|---|
| « Distribution » → *Impossible de regrouper… sans valeur min/max* | analyse (empreintes) non terminée sur une instance neuve | `sync_schema` puis attendre (fait par `configurer_metabase.py`) |
| L'accueil affiche « éléments populaires / récents » au lieu des suggestions d'exploration | Metabase 0.65 adapte l'accueil à l'activité | compte **neuf** à chaque prise (`nouvel_utilisateur.py`). Les « éléments populaires » restent, car ils viennent des autres comptes ; pour un accueil identique à l'original, utiliser une image Docker à la **même version** que la vidéo |
| L'enregistrement d'une question part directement dans le tableau de bord, ou non, selon les essais | emplacement par défaut = dernier élément consulté | **choisir explicitement** l'emplacement dans la fenêtre d'enregistrement |
| Le filtre ne se relie pas automatiquement à toutes les cartes | jointure explicite (`Products.Category`) ≠ clé étrangère implicite (`Product.Category`) | relier d'abord une carte en clé étrangère, cliquer **« Connexion automatique »** dans la notification, puis relier la carte à jointure à la main |
| Le chiffre clé affiche une baisse rouge bizarre (mois partiel futur) | les données d'exemple s'étendent jusqu'en 2029 | filtrer la question sur les « 12 mois précédents » |
| Des données sont visibles en 2026–2029 | Metabase décale la base d'exemple par rapport à la date du jour | normal ; à signaler dans la livraison |

## Sélecteurs Playwright (Metabase 0.65 en français)
| Symptôme | Cause | Solution |
|---|---|---|
| Clic sur le mauvais élément de la liste latérale | une **infobulle** reprend le texte complet → `getByText(...).last()` vise l'infobulle | limiter la recherche au conteneur de la liste (`div` qui contient « Nouvelle Question ») puis `.first()` |
| Le « + » du regroupement clique sur la jointure | le « + » n'est pas un `button` ; la recherche par position trouvait le mauvais | `getByTestId('breakout-step').getByLabel('add icon')` |
| L'en-tête de colonne n'ouvre pas le menu | la boîte `role=button` couvre toute la cellule | cliquer sur le **texte** : `getByTestId('header-cell').getByText('Total')` |
| Clic sur « Visualisation » qui ouvre « Éditeur » | `getByRole('button',{name:'Visualisation'})` est ambigu | `getByText('Visualisation',{exact:true}).last()` (le bouton en bas à gauche) |
| Cases à cocher du filtre non cochées | `getByText('Doohickey')` vise la légende du graphique | `getByRole('checkbox',{name:'Doohickey'})` |
| Les icônes de type de graphique ne réagissent pas au clic | le libellé est sous l'icône | `{ dy: -36 }` (cliquer au-dessus du libellé, avec force) |
| `Sélectionner…` introuvable | points de suspension en `...` ou en `…` selon l'endroit | expression régulière `/^Sélectionner(…|\.\.\.)$/` |
| La fréquence de l'abonnement est introuvable par son texte | c'est la **valeur** d'un champ, pas du texte | `getByText('Envoyé').locator('xpath=following::input[1]')` |
| Clic à côté de la cible pendant une animation (fenêtre qui s'ouvre) | position mesurée pendant l'animation | `box()` attend que la position soit stable, et le **clic final est natif** (`locator.click`) |
| Le zoom par glisser sur un graphique ne se déclenche pas toujours | ECharts a besoin d'un survol avant d'appuyer et d'un mouvement en plusieurs étapes | pause de 250 ms avant `mouse.down`, environ 50 étapes, et un **nouvel essai automatique** si l'URL n'a pas changé |
| L'autocomplétion SQL mange la touche Entrée | CodeMirror valide la suggestion | `Escape` avant chaque `Enter` (`typeLines`) |
| Le panneau « référence des données » s'ouvre avec l'éditeur SQL | comportement de la 0.65 | le fermer (`aria-label="Fermer"`) |
| Le graphique « attendu » valide avant d'être affiché | `locator('svg').first()` trouve une icône | attendre un texte du rendu (`getByText('Doohickey')`) |

## Enregistrement
| Symptôme | Cause | Solution |
|---|---|---|
| Pas de curseur dans la vidéo | les événements souris de Playwright sont synthétiques | `cursor.js` dessine un curseur DOM (flèche ou main selon le `cursor:pointer` du CSS) |
| `--kiosk` ignoré : barres d'onglets et d'adresse visibles | Playwright et le mode kiosque ne s'entendent pas | fenêtre plus haute (900 + 87 px CSS) et **capture décalée** de 130 px |
| Fenêtre « Traduire cette page ? » de Chrome | la page déclare `lang="en"` alors que le contenu est en français | `notranslate.js` (`lang=fr`, `translate="no"`, meta `notranslate`) + `--lang=fr-FR` |
| Retards de 2 à 10 s par rapport au tempo pendant la prise | CPU saturé (Chromium en rendu logiciel à ×1,5, Metabase, ffmpeg) | ne pas chercher à les éviter : **anchors + recalage au montage** |
| Les clics ratés en mode headed alors qu'ils passent en `--debug` | chargements plus lents → mesure faite avant la fin du rendu | attendre l'état final (`waitForFunction` sur le nombre de cartes, etc.) avant de mesurer |

## Montage
| Symptôme | Solution |
|---|---|
| La page suivante charge déjà pendant un zoom | ajouter un anchor à la **fin** du geste (`anchor(76.6)`) et pas seulement au début |
| Sous-titres et audio décalés en rendu partiel | corrigé dans `composer.py` (`setpts` + `-ss`) |
| Sous-titres trop petits par rapport à l'original | taille 56 avec contour 11 (boîte noire) en 1080p |

## Doublage ElevenLabs
| Symptôme | Cause | Solution |
|---|---|---|
| « Voice … has been disabled by the owner » | voix communautaire retirée | prendre une autre voix ; tester une réplique avant de tout lancer |
| « This voice is not available for free users » | les voix *professionnelles* sont payantes | offre payante, ou voix *premade* (Sarah, Matilda…) en v4 multilingue |
| « Free generations are busy » | concurrence limitée en gratuit | une génération à la fois (ou offre payante) |
| « Unusual activity… Free Tier access has been disabled » | le trafic du conteneur cloud ressemble à un VPN | **offre payante** (Starter ou Creator). Ne jamais chercher à contourner |
| Réponses JSON énormes du suivi des générations (≈ 25 000 tokens) | chaque génération renvoie toutes ses URL | interroger seulement la prise A de chaque réplique, ou **déléguer à un sous-agent** |
| URL de téléchargement qui expirent | URL signées valables quelques heures | télécharger tout de suite après génération |

## Ajouts v2
| Symptôme | Solution |
|---|---|
| Actions 0,7 à 1,5 s en avance sur l'original (repérage sur planches à 2 s) | relever les clics importants sur l'original **toutes les 0,25 s** (`ffmpeg -ss T -t 3 -vf fps=4 …`) |
| Zooms réglés à la main en avance | `detecter_zooms.py` (±0,2 s) + centre `"auto"` |
| Consonne d'attaque mangée (« Pas » entendu « T'as ») | coupe des silences plus douce (-50 dB, 80 ms) ; vérifier chaque réplique par transcription ; prendre la **prise B** (déjà payée) plutôt que régénérer |
| Sous-agent qui « complète » un storyboard en recopiant un scénario existant | lui demander explicitement de **mesurer** sur l'original |
| Fichiers de travail lus par un sous-agent pendant qu'un autre les modifie | un dossier de sortie par sous-agent (`travail/<slug>/…`), contrat de format écrit dans la consigne |

## Terminologie
| Symptôme | Solution |
|---|---|
| Le sous-agent qui écrit le script FR n'a jamais vu l'interface : risque de traduire un libellé « à sa façon » (« Afficher l'éditeur », « Question SQL ») | glossaire officiel de la version filmée (`extraire_i18n.sh`) + `glossaire.py verifier --ecran` à 0 bloquant **avant** la génération de la voix |
| Le glossaire et l'écran divergent (« Browse databases » = « Parcourir les bases de données », mais le menu affiche « Bases de données ») | l'écran fait foi : citer « Bases de données » ; le vérificateur accepte un libellé cité visible à l'écran |
| Le glossaire traduit un verbe ordinaire comme un bouton (« Share » → bouton « Part ») | les mots isolés non visibles sont ignorés ; un verbe (« partagez-le ») n'est pas un libellé |
| Une phrase Whisper chevauche deux répliques (« …select new, SQL query ») | rattacher par **horodatage des mots**, pas des segments (fait dans `verifier`) |

## Ajouts v3 (vidéo longue « Metabase concepts »)
| Symptôme | Cause | Solution |
|---|---|---|
| Toute la vidéo en avance de 2-3 s après un chargement lourd | `x11grab` horodate à l'instant prévu des images prises en retard | capture `-use_wallclock_as_timestamps 1 -fps_mode passthrough` (moteur.js) ; composer.py lit les pts (fait) |
| Coupe en avance sur une page blanche, « Chargement… » pendant 3 s | ancre de pause ignorée par composer.py (temps réel immobile) | l'ancre fige désormais l'image (fait) ; mettre `anchor(t)` juste AVANT chaque `goto` d'une coupe, puis `anchor(t+0.1)` après le rendu |
| Après `--instantane`, toute création renvoie « Unique index or primary key violation » | Metabase tué par `docker stop` (10 s) avant l'écriture des compteurs H2 | `docker stop -t 180` (fait) ; tester une création de question après chaque instantané |
| Plusieurs sous-agents de scénario se gênent sur un seul Metabase | `--reset` et modifications concurrentes | une instance par sous-agent depuis l'instantané : `docker run -d --name mbN --network host -e MB_JETTY_PORT=300N -e JAVA_OPTS=-Xmx1400m metabase-fr-pret` |
| Fenêtre « Vous pouvez tester des questions enregistrées » sur la question | modale `qbnewb` d'un compte neuf | marquée vue par `nouvel_utilisateur.py` (fait) |
| Longue URL `…/question/notebook#eyJ…` en bas de la fenêtre pendant un survol | bulle d'état de Chrome sur un lien | raccourcir le `href` affiché de l'élément survolé dans le scénario (`evaluate`), la navigation passe par le routeur |
| `anchor(0.05)` ignoré | composer.py exigeait t > 0,05 | `anchor(0)` = début de la vidéo après mise en place (fait) |
| Les planches de `comparer.py` semblent décalées d'≈ 2 s | arrondi du filtre `fps` | pour juger un écart de tempo, extraire `-ss T` dans les deux vidéos |
| Clips ElevenLabs non téléchargeables (403 du proxy) | `elevenlabsusercontent.com` absent d'un environnement à liste blanche | l'ajouter à l'environnement (ENVIRONNEMENT.md §3) |

## Ajouts v4 (« How to explore data in Metabase », 002)
| Symptôme | Cause | Solution |
|---|---|---|
| Page « Modèles » : « Search Index not found » après création de modèles par API | index de recherche pas encore reconstruit | `POST /api/search/force-reindex` à la fin de `preparer_donnees.py` |
| La palette (Ctrl+K) affiche « Aucun élément récent » malgré `POST /api/activity/recents` | la palette ne montre que les **consultations** (`context=views`) ; l'API n'accepte que `context: selection` | visiter réellement les pages dans le navigateur pendant la mise en place (ou dans un 2ᵉ navigateur headless, même compte, pendant une prise) ; puis **attendre** que `/api/activity/recents?context=views` les renvoie (cache ≈ 20 s) |
| Accueil jamais filmé, palette vide figée de 0 à 15 s | la mise en place (visites + attente) consomme l'horloge du tempo : `at(14.84)` rend la main tout de suite, `anchor(0)` et l'action suivante tombent au même instant réel | `M.recaler(t)` (moteur.js) juste avant `anchor(t)` après toute mise en place ou attente longue |
| Saisie « order » en rafale (5 lettres en 34 ms) dans la vidéo | même cause : retard de 25 s après l'attente des récents, la frappe rythmée par `at()` ne s'étale plus | `M.recaler(149.7)` avant Ctrl+K ; anchor à l'affichage des résultats (`await at(T); anchor(T)` après l'attente) |
| `PUT /api/database/1` → 400 « La base de données d'exemple ne peut pas être modifiée » | base d'exemple en lecture seule | ne pas traduire sa description ; les tables et colonnes restent modifiables |
| `glossaire.py --ecran` bloque un libellé pourtant visible (« Uploader des données vers Exemples ») | les **infobulles** n'apparaissent pas dans l'arbre d'accessibilité capturé (le bouton s'appelle « Importer des données ») | reformuler sans « » (« l'icône nuage permet d'uploader des données ») plutôt que citer |
| Connecteur MCP ElevenLabs absent après un redémarrage du conteneur (erreur 400 à la reconnexion) | côté connecteur | `generer_voix_api.py` (API REST, clé de l'utilisateur hors dépôt) : **testé de bout en bout**, 1 prise par réplique, modèle `eleven_v4` disponible |
| Docker arrêté après un redémarrage du processus de la session | conteneurs gardés, démon tué | `nohup dockerd &` puis `docker start metabase` (données intactes, ≈ 1 min) |
| Sous-agents arrêtés par une limite d'API | — | les relancer par message (SendMessage) : ils reprennent leur travail sauvegardé |
| Planches `planches.sh` à 2 s décalées d'≈ +1 s | arrondi du filtre fps | instants toujours relevés à 4 i/s (`-ss T -vf fps=4`) |
## Ajouts v5 (« How to filter data », 004, Metabase 0.65.6)
| Symptôme | Cause | Solution |
|---|---|---|
| `detecter_zooms.py` ne trouve qu'un faux zoom couvrant toute la vidéo | face cam et fenêtre de l'original qui bougent | vérifier chaque zoom à l'œil ; remesurer par appariement SIFT entre images (sous-agent Analyse) |
| Clic sur une cellule en retard de ~1 s, tableau qui défile tout seul | la carte d'infos d'un en-tête survolé (« valeurs distinctes ») reste ouverte tant que le curseur est dessus et masque les cellules | après un survol d'en-tête, éloigner le curseur hors de la carte (une ligne plus bas, autre colonne), attendre `getByText('valeurs distinctes')` caché |
| `getByRole('dialog')` ne trouve pas le menu d'une cellule | le popover « Filtrer par cette valeur » n'est pas un dialog | `page.getByRole('button', {name:'=', exact:true})` |
| Opérateurs de filtre introuvables par `option` | ce sont des `menuitem` ; le bouton s'appelle « Opérateur de filtre » | `getByRole('button',{name:'Opérateur de filtre'})` puis `getByRole('menuitem',{name:'Supérieur à'})` |
| « Échap » ferme tout le popover de filtre | | choisir une option au lieu d'Échap ; `typeLines` envoie Échap : taper avec `keyboard.insertText` |
| Filtre relatif « 12 derniers mois » vide ou presque | données d'exemple 0.65.6 de 2020 à 2031 | calculer les comptes par API avant d'écrire le scénario et choisir une plage qui garde le récit |
| Bandes horizontales sur le fond uni (fin de vidéo) | dégradé de quelques niveaux de gris seulement | tramage fixe du fond dans `composer.py` (fait) |

## Ajouts v6 (« How to ask a question in the query builder », 003, Metabase 0.65.6)
| Symptôme | Cause | Solution |
|---|---|---|
| La fenêtre du filtre se ferme pendant la saisie d'une valeur | `typeLines` envoie Échap après chaque ligne (prévu pour CodeMirror) | dans un champ de formulaire, `page.keyboard.type('200', {delay})` |
| Le chargement de la page suivante est étiré jusqu'à l'action suivante (contenu ancien affiché pendant une transition) | `composer.py` ignore une ancre à moins de 0,05 s de la précédente | espacer les ancres de ≥ 0,06 s (ex. `anchor(53.4)` avant `goto`, `anchor(53.46)` après le rendu) |
| « On fait de la science… » visible après « Voir ces enregistrements » | la pastille de filtre apparaît avant les lignes | attendre `[data-testid="cell-data"]` avant l'ancre |
| Animation d'habillage (titres, schémas animés) sans interface Metabase | ce n'est pas de l'interface : rien à rejouer dans Metabase | la recréer en HTML (`projets/<slug>/intro/`), servie sur l'origine de Metabase par `page.route`, pilotée par `window.etape()` aux instants de l'original ; plein écran au montage par un zoom ×(1920 / `fenetre_largeur`) centré (800, 450) ; `composer.py` supprime alors les coins arrondis |
| « Éléments récents » vide pour un compte neuf | l'historique est par utilisateur | ouvrir les tables voulues avec le compte neuf avant la prise (`recents.js`, sans tempo) |
| SQL natif « no such column » sur la base d'exemple | la base d'exemple 0.65.6 est en SQLite | privilégier les requêtes MBQL (`/api/dataset` type `query`) dans les scripts |
| Fenêtre de montage trop large par rapport à l'original | `fenetre_largeur` reprise du projet de référence | la prendre dans `storyboard.json > fenetre_ref` (ici 1472 px) |
## Ajouts v7 (vidéo 005 « How to summarize data »)
| Symptôme | Cause | Solution |
|---|---|---|
| `installer.sh` reste sur « == Python » plusieurs minutes, `pip` à 0 % de CPU | `pip install -q` bloqué sans message | tuer le `pip`, relancer `pip install -r requirements.txt` sans `-q` (1 min) |
| Zoom collé au bord droit de l'écran, alors que l'original garde une marge | les centres de `detecter_zooms.py` sont des **points fixes**, pas des centres d'écran | `montage.zoom_point_fixe: true` et centre = `centres_fenetre` × viewport |
| Face cam plein cadre / carte de titre dans l'original | rien à rejouer dans Metabase | `montage.fondu_debut` + titres sur le fond (style par titre) |
| Question bleue incrustée illisible sur le contenu | titre trop petit, voile trop transparent | `sur_fenetre`, `boite`, ~100 px, 2 lignes, `boite_opacite` 0,93 |
| Clips MCP non téléchargeables (403 sur `elevenlabsusercontent.com`) | hôte absent de l'environnement | API REST (`generer_voix_api.py`, clé injectée par le proxy : `ELEVENLABS_API_KEY=x`), une prise par réplique |
| Données « décalées » par rapport à l'original (2027 au lieu de 2024) | la base d'exemple suit la date du jour (+3 ans ici) | la voix suit l'écran : donner les années réelles au traducteur (NOTES des scénarios) |
| En 0.65, la liste des fonctions / le sélecteur de colonne restent ouverts après un choix | comportement 0.65 | `Escape` juste après le clic, seulement si un `dialog` est visible |
| Infobulle d'un point ECharts qui se referme 0,2 s après l'arrivée | arrivée directe depuis un autre point | s'arrêter 16 px sous le point ~350 ms puis monter dessus ; vérifier l'infobulle et réapprocher |
| L'orchestrateur attend pour rien | boucle d'attente sur un fichier que les sous-agents n'écrivent pas | attendre les notifications de fin des sous-agents |

## Ajouts v8 (005, version retenue « Résumer des données »)
| Symptôme | Cause | Solution |
|---|---|---|
| **Deux sessions ont traduit la même vidéo en parallèle** (005), même dossier `projets/<slug>/` : conflit à la fusion | aucune réservation de la vidéo | avant de commencer, `git fetch` et vérifier `videos_fr/README.md` et `projets/` sur `main` ; en cas de doublon, comparatif **à l'aveugle** par un juge (Opus `high`), on garde la meilleure (RETEX §14) |
| Clics 0,5 à 1,3 s trop tôt alors que l'arrivée du curseur est juste | l'original **marque un temps** sur la cible avant de cliquer ; le storyboard ne donnait que l'arrivée | relever séparément l'arrivée et le clic (4 i/s) ; `hoverAt(arrivée)` puis `clickAt(clic, …, { dur: 0.1 })` |
| Le clic sur la pastille d'agrégation **n'ouvre pas** le menu | la pastille reste `aria-expanded="true"` après un choix : le 1er clic ne fait que la « refermer » | si `aria-expanded` vaut `true` sans menu visible : `dispatchEvent('click')` (n'anime pas le curseur), puis le clic minuté |
| `getByRole('dialog')` vise un menu déjà fermé | les fenêtres Mantine restent dans le DOM | `.filter({ visible: true }).last()` |
| La barre de navigation de gauche s'ouvre (page « Bases de données », table ouverte depuis elle) | Parcourir ouvre la navigation | raccourci clavier `[` juste après l'arrivée sur la page, avant `anchor()` |
| Positions sur une courbe (glissé, survol de points) | coordonnées fragiles | marqueurs ECharts : `path` carrés de 4 à 16 px dans le `svg` de plus de 400 px, triés par x (`points()` de `projets/how-to-summarize-data/scenes.js`) |
| Pays à survoler sur la carte | pas de sélecteur | balayer une grille en `--debug` et chercher le nom du pays dans le DOM (infobulle) |
| Attente `.catch()` de 20 s sur un titre (« Created At: Année ») | pas d'espace avant « : » dans le titre Metabase | regex tolérante `/Created At ?: Année/` ; surveiller la durée des scènes en `--debug` |
| Flèches, ellipse, questions de l'original par-dessus un écran qui bouge ou est zoomé | annotations de post-production | **cartes transparentes** (`montage.cartes` en forme courte `[debut, fin, "x.png", fondu]`, PNG RGBA) ; pendant un zoom, position = transformation de la caméra (centre explicite) |
| Une phrase dite trop tôt par rapport au clic qu'elle annonce | réplique longue sur plusieurs actions | **découper le clip déjà généré** aux silences (horodatage Whisper) et poser les morceaux comme répliques séparées : aucun crédit |

## Ajouts v9 (vidéo « montage » : « How to choose the best chart », 006)
| Symptôme | Cause | Solution |
|---|---|---|
| L'original n'a aucun clic : face cam, diapositives, graphiques isolés annotés à la main | vidéo de type montage, pas une démo | recréer chaque graphique en question SQL à **données littérales** (`SELECT … UNION ALL …`), l'afficher en **tableau de bord public** (`#titled=false`) par une coupe ; annotations → survols ; face cam et diapositives → un tableau de bord à onglets (voir `projets/choose-the-best-chart/README.md`) |
| Une image blanche ou un squelette de chargement avant chaque coupe | `composer.py` ignorait une ancre à moins de 0,05 s de la précédente : le chargement s'étalait sur 2-3 images | `montage.ecart_ancres_min: 0.02` dans `config.json` (défaut 0,05 inchangé) et `anchor(t-0.034)` avant le `goto`, `anchor(t)` après le rendu : la coupe tient dans une image |
| Chargement visible après un clic d'onglet de tableau de bord | les cartes de l'onglet se chargent après le clic | après le clic : attendre le rendu, puis `anchor(t+0.06)` |
| Un réglage de visualisation envoyé par l'API est remplacé (`pie.percent_visibility: "off"` devient `"inside"`) | Metabase 0.65 migre les réglages sans `"version": 2` | ajouter `"version": 2` aux `visualization_settings` |
| Au survol d'une part de camembert, c'est une autre part qui est mise en avant | `pie.rows` dans un ordre différent de celui du rendu (valeurs décroissantes) | donner les lignes et `pie.rows` **par valeur décroissante** |
| « Other (2) » en anglais dans un graphique en barres horizontales | carte trop petite : Metabase regroupe les dernières lignes | agrandir la carte (ou moins de catégories) |
| Libellé de valeur SVG introuvable juste après un clic d'onglet ou pendant un survol | rendu pas fini ; la mise en évidence d'une série retire les étiquettes des autres | chercher l'étiquette en boucle (15 s) ; relever les positions **avant** les survols |
| Les captures `--debug` montrent une infobulle sur la mauvaise part | en debug, le curseur saute en 2 pas et ECharts ne voit pas le dernier mouvement | juger les survols sur la prise réelle (`composer.py --debut/--fin`) |
## Ajouts v10 (vidéo 007 « Creating bar charts »)
| Symptôme | Cause | Solution |
|---|---|---|
| `--record` : rien n'est capturé, le moteur ne se termine jamais | viewport × dpr de hauteur impaire (890 × 1,5 = 1335) refusée par libx264 ; le moteur attendait la fin de ffmpeg | dimensions de capture arrondies au pair et échec franc si ffmpeg s'arrête tôt (moteur.js, fait) |
| Question ad hoc `/question#…` en courbe alors que `display: "bar"` | 0.65 recalcule l'affichage d'une question non enregistrée | ajouter `"displayIsLocked": true` dans le JSON encodé |
| Filtre « previous year » de l'original vide ou maigre | base d'exemple décalée (+3 ans) par rapport à la date du jour | calculer par API les comptes de chaque période ; « Cette année » (onglet « Actuel » → « Année ») redonnait ici exactement les chiffres de l'original |
| Libellé cité mal prononcé (« Axes » → « Access », « Product → Category » → « Product vers Category ») | synthèse vocale | `texte_oral` dans `script_fr.json` (lu à la place de `texte`) ; la flèche est retirée du texte lu (`generer_voix_api.py`, fait) |
| Clic sur un interrupteur de réglage sans effet (délai dépassé) | l'`input` est couvert par sa piste | cliquer la piste (élément visible) |
## Ajouts v11 (premier short vertical, 010 « donut chart »)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo d'origine verticale 1080×1920, fenêtre étroite et haute dans le cadre | navigateur filmé **en portrait** | mesurer la fenêtre (px du cadre) ; viewport au même rapport (ici 1000×1658 CSS), Xvfb plus haut (2400×2700) ; `montage.sortie: [1080, 1920]`, `fenetre_largeur`/`fenetre_haut` mesurés, `montage.fond` |
| `detecter_zooms.py` : 0 zoom sur un short | outil prévu pour du 16:9 | différences d'images à 10 i/s + SIFT (sous-agent Analyse) ; zooms des shorts : départ rapide → `montage.zoom_courbe: "sortie"` |
| Survol final figé sur son arrivée, infobulle jamais visible au montage | retard accumulé : `at(37.5)` rend la main tout de suite, deux ancres à 0,02 s d'écart → image figée | `M.recaler(0)` avant `anchor(0)` ; pour un survol tenu, imposer une durée **réelle** minimale avant l'ancre de fin |
| Survol d'une part d'anneau sans infobulle | point visé dans le trou de l'anneau | rayon = 0,75 × demi-côté du plus grand `svg` du graphique, centre = libellé « Total » |
| Logo de fin au mauvais motif, apparu d'un coup sur l'image | motif figé dans `composer.py`, logo dessiné dans l'image de fin | `fin_logo.motif` (relevé sur l'original), `fin_logo.logo_retard` / `logo_fondu` |
| `comparer.py` écrase les vidéos verticales | vignettes 480×270 fixes | proportions de l'original (fait) |
## Ajouts v12 (vidéo 008 « How to create better bar charts », thème sombre)
| Symptôme | Cause | Solution |
|---|---|---|
| Original en thème sombre, prise en thème clair | `color-scheme` est une préférence **par utilisateur** (défaut `auto` = clair sous Xvfb), perdue avec le compte neuf | `"theme": "dark"` dans `config.json` : `nouvel_utilisateur.py` la pose avec une session du compte neuf (fait) |
| Fond beige au montage, l'original est sur fond bleu uni | fond codé en dur dans `composer.py` | `montage.fond: "#4E9BE0"` (fait) |
| Caméra qui suit le curseur (zoom presque permanent, panoramiques) ; `detecter_zooms.py` → un faux zoom | zooms de l'original faits à la main au montage | remesure par SIFT (sous-agent Analyse) ; panoramique = 8ᵉ élément du zoom `{"pan": [[t1, t2, x, y]]}` (fait) ; vérifier chaque zoom sur une paire d'images |
| Élément cliqué hors champ pendant un zoom | point fixe mal estimé (sur l'original, c'est le **bord de la fenêtre** qui reste en place) | point fixe = bord de fenêtre visible immobile pendant le zoom ; contrôle sur `composer.py --debut/--fin` |
| Molette sur le graphique au lieu du panneau, infobulle parasite | coordonnée du storyboard relevée dans une image **zoomée** | viser un élément (`boundingBox()` du panneau), pas un point de l'original pendant un zoom |
| Carte de fin visible 1,35 s trop tôt | `fondu_entree` d'une carte s'applique avant `debut` | `debut` = fin du fondu voulu |
| `--record` : capture 2628 px plus large que l'écran virtuel | Xvfb 2400×1488 par défaut | `Xvfb :99 -screen 0 2700x1488x24` |
## Ajouts v13 (vidéo 011 « How to create better pie charts »)
| Symptôme | Cause | Solution |
|---|---|---|
| Thème sombre : autre moyen que `"theme"` (v12) | le réglage `color-scheme` du compte vaut `auto` par défaut | `"color_scheme": "dark"` dans `config.json` : le moteur émule `prefers-color-scheme` (Playwright `colorScheme`) et Metabase suit, sans toucher au compte ; les deux options peuvent coexister |
| L'original travaille sur un **CSV importé** (« Taco Shop Orders ») et non sur la base d'exemple | la base d'exemple n'accepte pas les imports | conteneur Postgres frère (`mirror.gcr.io/library/postgres:16-alpine`, réseau hôte, port 5433), `POST /api/database`, `PUT /api/setting/uploads-settings`, puis `POST /api/upload/csv` (multipart `file` + `collection_id`) : table + modèle dans la collection (voir `projets/how-to-create-better-pie-charts/preparer_donnees.py`) |
| La base d'import apparaît dans « Choisissez vos données de départ » (absente de l'original) | toute base visible y figure ; masquer la table ne la retire pas (cache) | écart mineur, accepté |
| `detecter_zooms.py` donne un zoom ×0,8 et prend la carte de fin pour un zoom | face cam, fenêtre très large, carte de fin claire | remesurer à l'œil et par SIFT (sous-agent Analyse) ; zooms qui **se déplacent** pendant le palier : panoramiques `{"pan": [[t0, t1, cx, cy]]}` (8ᵉ élément, composer.py) |
| 2ᵉ pastille de couleur visée = la 1ʳᵉ (même couleur après le 1ᵉʳ changement) | pastilles nommées par leur couleur (`#227FD2`) | choisir la pastille **à la hauteur du nom de la ligne** (`box()` du nom, bouton `/^#[0-9A-F]{6}$/` le plus proche en y) ; la palette s'ouvre en fin de page : `.last()` |
| « Fries » écrit « Fraïze » lu « fraise » | synthèse française | traduire le nom dans `texte_oral` (« frites carne asada ») ; écran inchangé |
| Le message d'accueil change à chaque compte (« Salutations », « Content de te voir », « Salut ») | texte aléatoire de Metabase | attendre un autre élément stable (`/^Un aperçu de/`) |
## Ajouts v14 (vidéo 012 « How to create a dashboard », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| `ffprobe` : « moov atom not found » sur la vidéo d'origine (133 octets) | clone sans Git LFS : pointeur seulement | `git lfs pull --include="videos_en/NNN_*"` |
| Axe « Nombre cumule9 » ; **export PDF du tableau de bord : cartes vides** | traduction officielle 0.65.6.1 « Nombre cumul\u0000e9 » (caractère nul dans le SVG) | `column_settings` → `column_title` **et** `graph.y_axis.title_text` « Nombre cumulé » sur la question |
| Fenêtre de choix de question (case de section, « Remplacer ») sans les « Éléments récents » de l'original | 0.65 l'ouvre sur la collection courante | garder l'ordre et les instants des choix ; la voix ne parle pas de « récents » |
| Pas d'« Options de visualisation » sur une carte graphique en édition | 0.65 | « Visualiser autrement » → « Paramètres » → couleur → « Sauvegarder » |
| Bulle de téléchargement de Chrome (en anglais) pendant la prise | vrai téléchargement (export PDF) | capter le PDF dans la page, `pdftoppm` → PNG, aperçu sobre injecté dans la page (`projets/how-to-create-a-dashboard/scenes_c.js`) |
| Le glisser d'un titre / d'une carte texte en édition ne déplace rien | le texte et l'aperçu Markdown captent le geste | saisir la carte par sa marge (bas pour un titre, droite pour un texte, loin de la poignée de redimensionnement) |
| Clic trop tôt repéré au QA, prise par ailleurs bonne | — | décaler la paire d'anchors du clic (`anchors.json` : début du déplacement et arrivée) et re-rendre : pas de nouvelle prise |
| Bouton de partage dont l'infobulle est « Part » | traduction Metabase fautive | ne pas la citer : « le bouton de partage » |
## Ajouts v15 (vidéo 013 « How to use dashboard filters », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Le tableau de bord d'exemple de l'original (cloud 2024 : onglet « Demographics », filtres Vendor / Date Range / Category / Location) n'existe pas en 0.65 | l'exemple installé a changé (« Website Analysis », « Date Grouping », Product Category requis avec défaut) | le **remanier par API** dans `preparer_donnees.py` : traduire, réordonner les filtres, retirer le défaut, ajouter un filtre `location` relié par la clé étrangère `User ID`, reconstituer l'onglet avec les cartes d'exemple voisines |
| Toutes les cartes de l'exemple vides avec la période « +3 ans » | les questions d'exemple ont des filtres **relatifs au jour** (trimestre en cours, 12 derniers trimestres) | pour l'exemple, période de l'année en cours jusqu'à aujourd'hui (même intention) ; le décalage +3 ans ne vaut que pour les questions sans filtre relatif |
| Date tapée « 01/06/2026 » lue comme le 6 janvier | format de saisie FR du sélecteur | taper au format affiché : « 1 juin 2026 » |
| Trimestres affichés « TT TT TT TT » et « Créé le: TT 2027 », « Aujourd''hui », « N''est pas » | fautes de la traduction Crowdin 0.65.6.1 (`[T]T`, apostrophes doublées) | `corrigerTraduction(page, base)` (`projets/how-to-use-dashboard-filters/scenes_c.js`) : `page.route` sur le **document HTML**, corrige les seules chaînes de `_metabaseUserLocalization` ; à installer avant le 1er chargement puis `reload()` ; à noter dans les écarts |
| Après la connexion d'une carte, rien ne se relie tout seul | 0.65 **propose** la connexion automatique (notification « Connecter automatiquement… ? ») | clic sur « Connexion automatique » ; une carte à jointure explicite se relie toujours à la main |
| Pas d'engrenage sur la pastille du filtre en mode édition | 0.65 | cliquer la pastille elle-même ; la voix ne dit pas « engrenage » |
| Deuxième édition du tableau de bord ouverte au défilement de la première | 0.65 restaure le défilement | `garderEnHaut()` : pendant 3 s, remettre `[data-testid="dashboard-parameters-and-cards"]` en haut à chaque image |
| « Modifié il y a quelques secondes par … » sous le titre après un PUT par API | ligne de révision affichée ≈ 4,8 s | l'attendre (opacité 0) avant l'ancre ; ne pas survoler le titre |
| Infobulles « Ajouter un titre ou du texte » / « Discuter avec Metabot » après un clic sur le crayon ou « Sauvegarder » | le bouton suivant apparaît sous le curseur | cliquer avec un décalage (`dx`) et écarter le curseur juste après |
| Filtres déjà remplis au départ d'une prise | 0.65 mémorise les dernières valeurs **par utilisateur** | compte neuf à chaque prise ; état d'amorce passé par l'URL (`?cat%C3%A9gorie=…`) |
| Panoramique de l'original pendant un zoom (la caméra suit le menu) | un seul centre par zoom dans `composer.py` | 8ᵉ élément du zoom : liste d'étapes `[[de, a, cx, cy, facteur], …]` (`"auto"` permis, le facteur peut changer), reprises des `phases` du storyboard (composer.py, fait) ; variante sans changement de facteur : `{"pan": …}` (v12) |
| Page blanche ≈ 7 images après « Sauvegarder » | ancre posée après la sortie du mode édition, avant le rendu | `anchor(t + 0.1)` juste après le clic, `anchor(t + 0.134)` après le rendu (`ecart_ancres_min: 0.02`) |
| Logo de fin trop tôt | l'original garde le fond uni ~5 s avant le logo | `fin_logo.debut` = instant d'apparition du logo, pas du fondu |
## Ajouts v16 (short vertical 014 « How to download data from Metabase dashboards », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Bulle de téléchargement de Chrome (en anglais) en haut de la page filmée après « Télécharger » | vrai téléchargement en mode fenêtré (invisible en `--debug` headless) | au début du scénario, `page.evaluate` qui neutralise `HTMLAnchorElement.prototype.click` pour les liens `download` / `blob:` ; l'export part, le toast « Terminé ! » de Metabase reste (`projets/how-to-download-data-from-metabase-dashboards/scenes.js`) |
| Légende « Revenue / Orders » et infobulle « Somme de Discount / Nombre » sur la carte d'exemple « Chiffre d'affaires et commandes dans le temps » | titres de séries en anglais dans le contenu d'exemple ; les colonnes supplémentaires de l'infobulle ignorent `column_settings` | `series_settings.<série>.title` **et** `display-name` sur l'agrégation dans `dataset_query` (`traduire_series()` du `preparer_donnees.py` de 014) |
| Fenêtre de téléchargement coupée dans le zoom de l'original | la fenêtre 0.65 (360 px CSS) est ~50 % plus large qu'en 0.51 | baisser le facteur (×2,3 au lieu de ×2,777) ; point fixe calculé pour garder la hauteur d'écran de l'élément actif : `py = (f·y − y_écran) / (f − 1)` |
| Infobulle d'une barre ECharts ~0,9 s trop tôt | le trajet du curseur traverse d'autres barres | arriver au-dessus des barres par le bord, puis entrer sur la barre en ≤ 0,5 s à l'instant de l'original |
| Disposition du tableau de bord d'exemple qui oblige à défiler (l'original montre tout) | ordre des cartes de la 0.65 | rangées **absolues** par `card_id` / texte dans `preparer_donnees.py` (des décalages relatifs s'additionneraient à chaque `--reset`) |
## Ajouts v17 (vidéo 018 « Conditional expressions with if », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| La formule montrée n'est jamais tapée dans l'original | colonne personnalisée déjà créée | question ad hoc par l'URL : `query.expressions = {"Nom": ["if", [[cond, "vrai"]], {"default": "faux"}]}` (MBQL `if` accepté en 0.65, réaffiché `if(` sur plusieurs lignes) ; aperçus des étapes ouverts par les boutons `play icon` pendant la mise en place |
| Le popover de la colonne personnalisée s'ouvre vers le bas et sort du cadre | placement automatique selon la place disponible | laisser la pastille près du bas de la fenêtre (ici y ≈ 765 CSS / 808) ; vérifier en `--debug` |
| Le curseur pointe la ligne du dessous / cache le mot désigné | les `.cm-line` font toute la largeur ; la flèche couvre ce qu'elle montre | mesurer l'extrait par `document.createRange` dans `.cm-content` (`posTexte`, `projets/conditional-expressions-with-if/scenes.js`) et se poser juste à droite, à mi-hauteur |
| Éditeur vide (« Saisissez votre expression… ») 3-4 images à l'ouverture du popover | CodeMirror se remplit après l'ouverture | attendre `.cm-content` contenant le texte puis `anchor(t)` ; masquer `.cm-placeholder` |
| `page.addStyleTag` → « violates the following Content Security Policy directive 'style-src' » | CSP de Metabase à nonce | modifier `element.style` par script (CSSOM permis), dans un `MutationObserver` |
| Ancres non croissantes (`[24.2, …]` puis `[24.15, …]`), survol sur la mauvaise ligne | défilement et survol lancés en parallèle : ancre de fin du défilement après le début du survol ; cible mesurée pendant le défilement | finir le défilement avant de viser ; contrôler `anchors.json` (temps visés croissants) après chaque prise |
| « case » lu « kaz » par Clémence | mot anglais lu à la française | `texte_oral` « kéïsse » (une régénération) ; vérifier la réplique seule par transcription `medium` |
| Réplique qui annonce trop tôt ce que le curseur va montrer | réplique longue sur plusieurs actions | découper le clip déjà généré à ses **creux d'énergie** (RMS sur ±10 ms autour des fins de mots Whisper), aucun crédit (v8) |
## Ajouts v18 (vidéo 017 « New in Metabase 54: Custom expression UI and new functions », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| `Control+A` sélectionne toute la page au lieu de l'expression | le focus a quitté CodeMirror (clic sur le bouton de mise en forme) | cliquer dans l'éditeur (`.cm-content`, `ox: 0.04`) juste avant |
| Clic « en fin de ligne » de l'éditeur d'expression : retour arrière qui mange `)` puis `]` | avec `cm-lineWrapping`, la ligne fait toute la largeur : le clic à droite place le curseur après la parenthèse fermante | viser la fin du dernier `span` de la ligne (+30 px), puis `End` + `ArrowLeft` |
| Bouton de mise en forme automatique introuvable par son nom | pas d'`aria-label` (infobulle « Auto-format », non traduite en 0.65.6.1) | `getByLabel('Navigateur de fonctions').locator('xpath=following-sibling::button[1]')` ; la voix dit « un bouton de formatage » |
| Le survol d'une ligne coupée du navigateur de fonctions fait défiler la liste : le curseur se retrouve sur une autre fonction | la liste ramène l'élément survolé dans le champ | petit défilement à la molette (`wheel(0, 45)`) avant les survols, puis encore un peu avant la dernière ligne |
| Panoramiques en **saut sec** au montage (zooms à étapes) | dans `composer.py`, deux étapes contiguës (`a` d'une étape = `de` de la suivante) ne laissent aucun intervalle à interpoler | une étape = un palier ; un glissement = l'**intervalle** entre deux étapes (`[[19.4, 25.5, …], [26.6, 26.6, …]]` pour glisser de 25,5 à 26,6) |
| Mots énumérés (« date, entier, texte ») dits avant les survols correspondants | réplique de 5 s posée au début de la phrase EN | découper le clip dans son silence (`silencedetect`, `ffmpeg -t` / `-ss`), poser la 2ᵉ partie comme réplique séparée et renuméroter les clips : aucun crédit |
| « instruction case » : prononciation incertaine (« kéïsse ») | nom de fonction anglais | reformuler sans le nom (« Je colle une condition ») : aucun test de prononciation ; sinon `texte_oral` « kéïsse » (v17) |
| `detecter_zooms.py` : 0 zoom, `fenetre_ref` [0,0,1920,948] faux | fenêtre centrée sur fond bleu uni, zooms ×1,8 lents | mesure par SIFT (sous-agent Analyse) ; viewport = 1600 × (hauteur / largeur de la fenêtre mesurée) |
## Ajouts v19 (vidéo 016 « Custom expressions », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Original plein cadre (navigateur seul, 1920×954), pas de fenêtre sur fond | capture d'écran sans montage | `montage.sortie: [1920, 954]`, `fenetre_largeur: 1920`, `fenetre_haut: 0` (plus de coins ni d'ombre), viewport au même rapport |
| Popover d'expression du résumé coupé en bas, champ du nom invisible | viewport trop bas (796 px CSS) | viewport plus grand à dpr plus faible (1920×954 à 1,25 = même capture de 2400 px) |
| Clic qui apparaît 0,45 s trop tôt alors que la prise est bonne | `dur` du déplacement suivant plus long que l'écart entre les deux actions : ancre `t − dur` antérieure au clic précédent, triée par `composer.py` | `ancreDepart` dans `moteur.js` (fait) : pas d'ancre de début si elle ne suit pas la dernière ; vérifier `anchors.json` monotone |
| `Share([Rating] > 4))`, « Terminé » inactif | une fonction acceptée par l'autocomplétion arrive avec ses deux parenthèses | ne pas retaper « ) » : `End` (invisible) ; « ( » tapée à la main, elle, s'écrase en tapant « ) » |
| Tabulation insérée au lieu de la suggestion | Tab envoyé avant l'ouverture de la liste (mode `--debug` instantané) ou sur une autre liste | attendre `getByRole('listbox')` → option `selected` contenant le nom attendu, puis Tab |
| Fondu au blanc à la fin alors que l'original reste sur l'image | `fondu_fin` par défaut = durée − 2,9 s | `montage.fondu_fin` au-delà de la durée |
| Cartes de description en anglais (« Discount amount. ») pendant un survol de l'aperçu | survol de l'en-tête de colonne | survoler la 1re ligne de données ; après un glisser d'en-tête, redescendre dans le tableau |
| Infobulle ECharts qui disparaît sur une barre immobile, infobulles parasites en chemin | arrivée en traversant d'autres barres, pas de mouvement final | arriver par le bas (sous l'axe x), puis micro-déplacement de 2-3 px |
## Ajouts v20 (vidéo 015 « How to create custom columns », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| « Fonction non prise en charge regexExtract » ; pas d'« Extraire domaine, sous-domaine… » dans le menu de Page URL ; API : `->honeysql called on something already compiled` pour `host` / `path` / `regex-match-first` | la base d'exemple **H2** de la 0.65 n'a pas la fonctionnalité expressions régulières | recopier les tables utiles (export `/api/dataset/csv`, `format_rows=false`) dans un **Postgres** frère, clés étrangères comprises, ajouté sous le nom « Sample Database » ; retirer la base H2 ; poser `semantic_type` URL / FK par API (`projets/how-to-create-custom-columns/preparer_donnees.py`) |
| Expression tapée « regexExtract([Page URL], "/.*", regular_expression) » | l'autocomplétion 0.65 insère un **modèle d'arguments** (`regexExtract(value, regular_expression)`) ; le 1er emplacement est remplacé par la frappe, pas les suivants | taper avec de vrais événements clavier (`keyboard.type`, l'éditeur ferme crochets et guillemets), puis **Tab + Retour arrière** pour passer à l'argument suivant (`argSuivant`), et vérifier le texte de `.cm-content` dans le scénario |
| `.cm-tooltip-autocomplete` introuvable | la liste de suggestions est un `listbox` Metabase | `getByRole('listbox')`, option surlignée `getByRole('option', { selected: true })` |
| Le champ « Donnez un nom à votre colonne… » ne reçoit pas le clic | l'aide de la fonction s'**agrandit au survol** et recouvre le champ | viser la partie gauche du champ (`ox: 0.15`) pour que le trajet du curseur évite l'aide |
| Zooms qui coupent la formule ou « Terminé » | l'éditeur d'expression 0.65 (et son aide) est bien plus large que celui de l'original | recentrer (cx) et baisser le facteur des zooms concernés ; contrôle par rendu partiel |
| Infobulle « Ajouter une colonne » au milieu du tableau pendant 7 s | le curseur reste sur le « + » de l'en-tête après le clic | survoler le menu ouvert juste après le clic |
| Une attente « fin du rendu » sort trop tôt | `grep -q terminé` trouve aussi « segments terminés » dans le journal de `rendu_parallele.py` | attendre la ligne `^terminé ` (ou vérifier `ffprobe` avant d'utiliser le fichier) |
## Ajouts v21 (vidéo 024 « Pivot tables », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Coupe sèche ratée : le menu reste visible 4 images alors que `anchor(t)` et `anchor(t + 0.02)` encadrent les clics | `ecart_ancres_min: 0.02` et écart d'**exactement** 0,02 : l'arrondi flottant le rend inférieur, l'ancre est ignorée | écart ≥ 0,03 (`anchor(19.64)` après `anchor(19.6)`) ; vérifier l'image au montage |
| La vidéo finit sur un écran vide alors que l'original garde la dernière image | `composer.py` fond la fenêtre par défaut (`fondu_fin` = durée − 2,9 → − 2,1 s) | `montage.fondu_fin` après la durée (`[131, 132]` pour 130,3 s) quand l'original n'a pas de fondu |
| Piste voix coupée vers 120 s (dernières répliques absentes) | `assembler_voix.py` : durée 119,9 s en dur | corrigé : lit `montage.duree` du `config.json` voisin du script |
| Après le choix « Tableau croisé dynamique », pas d'options du tableau (l'original les affiche) | 0.65 reste sur la liste des graphiques | clic sur la petite roue de l'icône sélectionnée : `getByRole('option', {name: /Tableau croisé dynamique/}).getByRole('button', {name: 'gear icon'})` → « Options Tableau croisé dynamique » |
| Clic sur le libellé « Tableau croisé dynamique » sans effet | le libellé n'est pas le bouton | `getByRole('button', {name: 'pivot_table icon'})` |
| `getByTestId('pivot-table-top-header')` introuvable | ce sont des `aria-label` de grilles | `getByRole('grid', {name: 'pivot-table-top-header'})` (et `pivot-table-body-grid`) ; `getByTestId('pivot-table')` existe |
| « Afficher les totaux » d'un champ introuvable dans le panneau | 0.65 : fenêtre ouverte par le « … » du champ (`grabber icon User → State` → `ellipsis icon`) | cliquer la **piste** de l'interrupteur ; fermer la fenêtre par un clic dans le panneau (le « … » ne la referme pas) |
| Glisser-déposer entre « Lignes » et « Colonnes » | dnd-kit | `mouse.down`, ~40 pas, `mouse.up` ; viser le bas du champ voisin pour se placer après, le haut pour se placer avant |
| Cellules de valeurs blanches pendant un défilement du tableau croisé (prise seulement) | grille virtualisée repeinte en retard sous charge ; le DOM est déjà prêt (`elementFromPoint` ne voit rien) | mesurer l'encre de la zone des valeurs dans `raw.mkv` (pts − t0) et figer la dernière image pleine : `projets/pivot-tables/geler_vides.py` |
| Le sélecteur de colonne de la métrique reste ouvert après « Somme de » → « Subtotal » (prise seulement) | 0.65 (v7) | Échap si un champ « Rechercher… » est visible, puis attendre la fermeture du popover avant l'ancre |
| Barre latérale ouverte sur l'accueil (absente de l'original) | 0.65 | clic dans la page puis touche `[` pendant la mise en place (lien `home icon Accueil` visible) |
| « tableaux croisés dynamiques » entendu « tables croisées » | synthèse | singulier « un tableau croisé dynamique » (une régénération) ; « totaux » transcrit « Toto » : correct |
## Ajouts v22 (vidéo 021 « From XLOOKUP to database joins », montage tableurs + Metabase, Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| `LEFT JOIN` sans `ORDER BY` : lignes dans le désordre (10, 1, 7…) alors que l'original suit l'ordre des commandes | PostgreSQL choisit une jointure par hachage | `ALTER DATABASE … SET enable_hashjoin = off` (et `enable_mergejoin`), puis **redémarrer le conteneur** : Metabase garde ses connexions ouvertes (`preparer_donnees.py` de 021) |
| Liaison animée (SVG) qui s'arrête une ligne trop haut | la marque glisse avec une transition CSS `top .35s` ; le tracé lisait `getBoundingClientRect()` de la marque au même instant (ancienne position) | calculer les extrémités depuis la **position cible** mémorisée (`m._pos`), jamais depuis l'élément en cours d'animation |
| Marques mal placées en test d'animation | `getBoundingClientRect()` d'un tableau encore décalé par sa transition d'entrée (`translateX`) | dans un test, laisser finir l'entrée avant de poser les marques (en prise, les étapes sont espacées) |
| Entrée sans effet dans l'autocomplétion de l'éditeur d'expression : retour à la ligne + crochet orphelin | CodeMirror ignore Entrée ~75 ms après l'ouverture de la liste (`interactionDelay`) | attendre l'option (`getByRole('option', {name: /Quantité/})`) puis 200 ms avant `Enter` |
| Panneau « test / 2 tables » (référence des données) resté ouvert en prise, fermé en `--debug` | il s'ouvre un peu après l'éditeur SQL ; sa croix n'a ni rôle ni nom | attendre `getByText('2 tables')`, cliquer `[role=complementary] .Icon-close`, attendre qu'il disparaisse |
| Une image blanche à une coupe malgré la paire d'ancres `t-0,04` / `t` | une image de la grille 30 i/s tombe **entre** les deux ancres | ancres calées sur la grille : `(k-1)/30 + 0,004` avant le `goto`, `k/30 - 0,002` après le rendu, `k = ceil(30 t)` (`grille()` de `scenes.js` de 021) |
| Zoom qui sort au changement de page alors que l'original garde le nouvel écran agrandi | un seul point fixe par zoom | zoom à **étapes contiguës** (saut sec au changement de page) : 2ᵉ étape avec un autre point fixe, sortie juste avant la coupe suivante (sortie `[t-0,03, t-0,01]` pour qu'aucune image de la page suivante ne soit zoomée) |
| Pages de table posées sur un schéma animé dans l'original (post-production) | pas d'interface à cliquer | capture réelle FR (`page.screenshot({clip})`) pendant la mise en place de chaque prise, servie à l'animation par `page.route` |
| Sous-agent Voix : le compteur de crédits ElevenLabs n'augmente que de 1 165 pour ≈ 2 690 caractères envoyés | compteur mis à jour en différé, ou facturation `eleven_v4` différente | noter les deux valeurs ; vérifier sur le tableau de bord ElevenLabs |
## Ajouts v23 (vidéo 022 « How to work with CSVs in Metabase », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Colonnes de prix importées en **texte** (alignées à gauche, « 202.00 ») | l'import CSV lit les nombres avec les séparateurs de l'instance (`custom-formatting` `number_separators: ", "`) | écrire le CSV au format de l'instance : `"157,32"` entre guillemets ; contrôler `base_type` par `/api/database/:id/metadata` après un import d'essai |
| Fenêtre « Ouvrir » injectée affichée en texte brut | CSP de Metabase : attributs `style=""` d'un `innerHTML` refusés | créer les éléments par script et poser `el.style.cssText` (CSSOM permis) |
| Sélecteur de fichiers système (macOS dans l'original) | écran système, rien à rejouer dans Metabase | `page.waitForEvent('filechooser')` avant le clic (aucune fenêtre native), fenêtre neutre dans la page, `chooser.setFiles()` au clic sur « Ouvrir » (`projets/how-to-work-with-csvs-in-metabase/scenes.js`) |
| « Sample Database » absente de « Base de données à utiliser pour les uploads » | base d'exemple 0.65 en SQLite, incompatible | base PostgreSQL frère ; la voix dit que la base d'exemple n'accepte pas les imports |
| Google Sheets introuvable (« Ajouter des données » : Base de données / CSV seulement) | fonction réservée à Metabase Cloud | montrer de vrais écrans (admin « Cloud », « Bases de données ») et faire décrire la fonction par la voix ; ne pas imiter l'interface Cloud |
| Autorisations : une seule colonne « Créer des requêtes » | édition open source (pas de « View data ») | partir de « Non » pour le groupe et le passer à « Constructeur de requêtes et natif » : la confirmation « Enregistrer les autorisations ? » apparaît pour de vrai |
| Bulle d'URL de Chrome au survol d'un lien de la barre latérale ; sans `href`, le lien ne navigue plus et `getByRole('link')` ne le trouve plus | la barre latérale navigue par le `href` | marquer l'élément (`data-cible`), retirer le `href` pendant l'approche, le remettre juste avant le clic (`cliquerLien`) |
| Après activation, `getByRole('button', {name: 'Importer des données'})` ne trouve plus l'icône d'import de la collection | l'icône devient le libellé d'un `input file` (img « upload icon ») | `.or(getByRole('img', {name: 'upload icon'}).nth(1))` (la 1ʳᵉ est la zone de dépôt) |
| Toast « Données ajoutées à exemple_commandes_2026… » (nom technique) qui couvre le pied du tableau | toast 0.65 plus haut que celui de l'original | le masquer (`visibility: hidden`) au changement de page |
| `--record` : fenêtre coupée en bas | viewport 920 px : 920 × 1,5 + 130 > 1 488 | `Xvfb :99 -screen 0 2400x1600x24` |
## Ajouts v24 (vidéo 025 « Visualizing data with maps », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Cartes à points / en grille sur **fond gris** (pas de tuiles) | `tile.openstreetmap.org` refusé par le réseau de l'environnement, et Chromium (Playwright) ne passe pas par `HTTPS_PROXY` | hôte `tile.openstreetmap.org` autorisé dans l'environnement + `"proxy_navigateur": true` dans `config.json` (moteur.js lance Chromium avec le proxy, Metabase reste en direct) |
| Tuiles toujours refusées (`ERR_TUNNEL_CONNECTION_FAILED` sur `a.tile…`, `b.tile…`, `c.tile…`) | Leaflet répartit les tuiles sur trois sous-domaines | moteur.js les sert depuis `tile.openstreetmap.org` (`ctx.route` + `route.fetch`) ; `map-tile-server-url` ne peut pas pointer vers une URL externe que Metabase ne résout pas lui-même (« doit être un chemin relatif… ») |
| Gestes sur une carte Leaflet (point, rectangle, case) à viser sans sélecteur | pas d'objet Leaflet exposé | projection depuis une tuile de fond (`z/x/y` de l'URL + `getBoundingClientRect`), Web Mercator : `projets/visualizing-data-with-maps/geo.js` ; le rectangle de l'original se retrace à ses coordonnées exactes (pastille « Latitude inside … ») |
| En prise, le point survolé n'est pas le bon (≈ 1° de décalage) alors que le test passe | Leaflet garde les tuiles de l'ancien niveau de zoom ; `geo.js` lisait une tuile de l'ancien niveau | prendre les tuiles du conteneur de **z-index maximal** (niveau courant) et `img.leaflet-tile-loaded` |
| Molette : 0 ou 2 niveaux de zoom selon la valeur | `wheel(0, -120)` = 2 niveaux, `-60` = 1 niveau (test comme prise à dpr 1,5) | `-60` par cran ; journaliser le niveau (z des tuiles) après chaque zoom |
| Vue de départ de la carte à points centrée sur le Canada : les zooms « + » de l'original montrent du vide | vue 0.65 ajustée à tous les points (Alaska compris) | glisser d'abord la carte vers la zone voulue (la voix de l'original dit « on peut se déplacer »), puis zoomer |
| États de la carte des régions (SVG) à survoler | chemins sans nom | relever une fois l'index du chemin de chaque État en survolant chaque chemin (infobulle « State: … »), point intérieur par `elementFromPoint` en spirale |
| Attente de 20 s (« Affichage de 97 lignes ») en prise : survols ensuite enchaînés sans pause | 98 lignes en prise (rectangle tracé en px arrondis à dpr 1,5) | attendre un motif générique (`/^Affichage de \d+ lignes$/`) ; surveiller les `RETARD` > 5 s dans le journal de prise |
| « Click and drag to draw rectangle. » / « Release mouse to finish drawing. » en anglais près du curseur | aide de Leaflet.draw non traduite par Metabase 0.65 | écart mineur, noté |
| La voix cite « Ajouter une dimension » alors que l'écran affiche « Ajouter un regroupement » | le « + » d'une ligne de « Regrouper par » a un aria-label différent de son infobulle ; le vérificateur accepte l'aria-label | citer l'**infobulle**, vue sur une capture `--explore` prise pendant le survol (une régénération ici) |
| Le « + » d'une ligne de « Regrouper par » est hors cadre, le curseur sort de l'image | au survol, la ligne (« Regroupement en classes automatique ») déborde du panneau à droite | `bouton.scrollIntoViewIfNeeded()` après le survol de la ligne, viser `ox: 0.3` |
## Ajouts v25 (vidéo 034 « New in Metabase 51: Add time grouping to your dashboards », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Ligne « Modifié il y a quelques secondes par … » sous le titre du tableau de bord en prise, malgré l'attente de son opacité 0 | elle réapparaît à chaque chargement après un `PUT` (`--reset`) | la masquer : `element.style.visibility = 'hidden'` dans un `MutationObserver` (`masquerRevision`, `projets/new-in-metabase-51-add-time-grouping-to-your-dashboards/scenes.js`) |
| Fenêtre collée au bas de l'image, sans marge ni coins arrondis | viewport calculé sur la hauteur visible jusqu'au bas du cadre | hauteur = largeur × h / w de `fenetre_ref` (ici 1502×845 → 1600×900) ; vérifier le bas de la fenêtre sur une image de l'original |
| Mesures inconnues d'un tableau de bord d'exemple ancien (« Number of orders » jusqu'à 3 600 par mois…) | cartes de l'original sans éditeur visible | comparer les séries de l'original aux agrégations possibles par API (`/api/dataset`, somme, nombre, cumul) sur la période décalée ; la base d'exemple 0.65 = original + 3 ans au jour près |
| Coupe entre deux états d'un même tableau de bord (avec / sans filtre) | montage de l'original | deux tableaux de bord identiques créés par `preparer_donnees.py`, `goto` entre `anchor(t-0,04)` et `anchor(t)` |
| « Connexion automatique » : cartes reliées 0,6 s après l'original | requêtes de connexion lentes en prise | attendre le message « … a été connecté automatiquement … » puis `anchor()` |
| Option du sélecteur de colonne introuvable par « Created At » | elle s'appelle « Created At: Mois » (avec l'unité) | `getByText(/^Created At: Mois$/)` |
| Infobulle « Sélectionner… » au survol du bouton « Connecter à » | libellé tronqué | écart mineur, noté |
## Ajouts v26 (vidéo 032 « New in Metabase 56: Filters on dashboard cards and in headings », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Filtre de carte affiché en icône « entonnoir 1 » au lieu de « Trimestres : Exclure 3 sélections » | carte trop étroite pour titre + libellé du filtre | viewport à l'échelle de l'original (mesurer une barre d'interface, ici 1380×896) et titres courts ; contrôle en `--debug` |
| Créer un filtre **sur une carte** ou **dans un en-tête** par l'API | — | paramètre dans `dashboard.parameters` + `parameter_mappings` habituels, et `inline_parameters: ["id"]` sur le dashcard (carte ou en-tête virtuel `display: "heading"`) ; exclusion de trimestres : `"default": "exclude-quarters-2-3-4"` |
| `getByText(...).first()` jamais visible (libellé de filtre, légende) | Metabase garde des copies cachées des textes (mesure de largeur) | `.filter({ visible: true }).first()` |
| Entonnoir « Ajouter un filtre » d'une carte en édition introuvable par son nom | `img "filter icon"`, infobulle hors de l'arbre d'accessibilité | survoler la carte (`data-testid="dashcard"` filtré par son titre), puis `getByRole('img', {name: 'filter icon'})` |
| « Catégorie : 2 sélections » déjà rempli au début de l'essai suivant | valeurs de filtre mémorisées par utilisateur | compte neuf **à chaque essai** `--debug`, pas seulement à chaque prise |
| Infobulle « Discuter avec Metabot (Ctrl+E) » après « Sauvegarder » | le bouton apparaît sous le curseur | `moveTo` dans la marge juste après le clic |
| Surtitre de la carte de titre invisible | couleur par défaut `#509EE3` ≈ fond bleu `#4F9CE2` | `montage.intro.style.couleur_surtitre` (`#FFFFFF`), `taille_surtitre` |
| « Merci d'avoir regardé » dans la transcription de la voix FR, à la fin | hallucination de Whisper sur un silence numérique | vérifier le niveau du signal (−91 dB) avant d'y voir une réplique |
## Ajouts v27 (vidéo 027 « New in Metabase 51: Add more context in your tooltips », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Titre automatique « métriques 5 par Account → Country » | traduction officielle 0.65 de `${ 0 } metric` : « métrique ${ 0 } » / « métriques ${ 0 } » | `corrigerTraduction` (v15) avec une table `msgid → msgstr` : `'${ 0 } metric': ['${ 0 } métrique', '${ 0 } métriques']` (`projets/new-in-metabase-51-add-more-context-in-your-tooltips/scenes.js`) |
| Infobulle d'un graphique à une seule série alors que l'original (0.51) y montre les autres métriques | 0.65 : « Colonnes d'infobulle supplémentaires » vide par défaut | `visualization_settings."graph.tooltip_columns"` = clés de colonnes `'["name","avg"]'`… dans l'ordre voulu des puces |
| `column_settings` (décimales, devise, format de date) sans effet | clé écrite `json.dumps(["name", n])` = `'["name", "n"]'` (espace) ; Metabase attend `'["name","n"]'` | `json.dumps([...], separators=(',', ':'))` |
| « Colonnes d'infobulle supplémentaires » absente de l'onglet « Affichage » d'une courbe | la section ne propose que les colonnes **non affichées** : avec toutes les séries sur l'axe Y, elle disparaît | retirer d'abord des séries (onglet « Données »), comme l'original |
| Croix d'une série de l'axe Y introuvable après un premier retrait | le bouton de la ligne devient `grabber icon #XXXXXX Nom chevrondown icon ellipsis icon close icon` | regex tolérante `( chevrondown icon)?` |
| Survol d'une « cellule » qui ouvre la fiche d'un **en-tête** du tableau | `getByTestId('cell-data')` compte aussi les en-têtes (6 premières pour 6 colonnes) | `nth((ligne + 1) * ncol + col)` |
| 1,7 s de page blanche puis « Chargement… » à une coupe pourtant encadrée par `grille(t)` | `grille()` (v22) pose deux ancres à 0,027 s d'écart ; avec `ecart_ancres_min: 0.03`, la 2ᵉ est ignorée | `montage.ecart_ancres_min: 0.02` avec `grille()` ; vérifier la coupe sur la vidéo rendue (6 i/s) |
| Infobulle parasite d'une barre voisine en allant vers la roue « Visualisation » | trajet en arc du curseur au travers des barres | sortir par le haut du graphique, puis descendre le long de l'axe Y |
| Infobulle d'une barre 0,7 s trop tôt | le curseur entre dans une barre haute pendant son trajet | arrivée = instant d'apparition de l'infobulle dans l'original, `dur` court (0,5 s) |
| Données d'un CSV public importé dans l'original (entonnoir e-commerce) | absent de la base d'exemple | Postgres frère, données **recréées semaine par semaine** d'après les étiquettes de l'original (visiteurs, appareils, %), métriques `share` / `count-where` ; fixer les semaines dont l'infobulle montre une variation (`preparer_donnees.py` de 027) |
## Ajouts v28 (vidéo 026 « Highlight one bar in a bar chart », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Zooms convertis à côté de leur cible | `fenetre_ref` du storyboard faux ([36, 0, 1848, 948] au lieu de 132-1787 × 57-1021 px) | mesurer soi-même la fenêtre au repos (pixels blancs sur une ligne et une colonne d'une image hors zoom) avant de convertir les centres en px CSS |
| Séries de l'« Axe Y » introuvables par `listitem` | en 0.65, chaque série est un `button` « grabber icon #XXXXXX <nom> ellipsis icon close icon » ; un « chevrondown icon » s'y ajoute après le retrait d'une série | regex `^grabber icon #[0-9A-F]{6} <nom>( chevrondown icon)? ellipsis icon close icon$` ; pastille = `button` `/^#[0-9A-F]{6}$/`, croix = `button` « close icon » de la série |
| Survol sur la mauvaise ligne d'un tableau étroit | `cellule()` gardait les cellules des colonnes voisines (distance < largeur de l'en-tête) : deux y par ligne, l'indice 2 tombait sur la 2ᵉ ligne | distance < demi-largeur, y arrondis puis dédoublonnés (`projets/highlight-one-bar-in-a-bar-chart/scenes.js`) |
| Formule tapée 4 à 6 s trop tôt (zoom ouvert sur une expression déjà finie) | instants de saisie « approx » du storyboard (« expression complète à 102,5 » au lieu de 108,4) | relever début et fin de chaque saisie à 4 i/s ; le QA les mesure image par image |
| Fenêtre « Expression personnalisée » hors du zoom de l'original | en 0.65 elle s'ouvre **sous** le « + » du Résumer (l'original l'ouvrait en haut) | recalculer le point fixe pour centrer la vue sur la fenêtre : `P = (f·c − S) / (f − 1)` (c = centre voulu, S = centre de l'écran), borné au viewport |
| « s''évaluer » dans l'aide de CountIf | apostrophe doublée de la traduction 0.65.6.1 | `corrigerTraduction()` (v15) au début du scénario, avant le premier `goto` |
| « Guizmos » lu « guizmousse » | le s final d'un mot anglais au pluriel est prononcé | `texte_oral` sans le s (« Guizmo ») : le pluriel français est muet |
| Whisper `medium` entend « orgasmo » pour « Hors Guizmo » | élision normale (h muet) mal transcrite | contrôler avec `small` et `large-v3` (« Orgizmo ») avant de régénérer : clip gardé |
## Ajouts v29 (vidéo 028 « New in Metabase 55: New ways to visualize », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Passages face cam plein cadre au milieu de la vidéo (4 passages, voix continue) | rien à rejouer dans Metabase | carte de titre `montage.intro` puis cartes de section PNG au même style (`projets/new-in-metabase-55-new-ways-to-visualize/cartes/cartes.py`), coupes franches ; changer de tableau de bord **derrière** les cartes (`goto` pendant la carte, ancre à la fin) |
| Clic dans le champ du nom de la série au lieu de sa pastille de couleur (prise seulement) | position mesurée par script pendant le glissement du panneau « Paramètres » | `M.box()` (attend une position stable) sur `getByRole('button', {name: /^#[0-9A-F]{6}$/i}).nth(k)` (k = rang de la série ; la palette `color-selector-popover` vient plus loin dans le DOM) |
| Suppression d'une carte et toast « Carte supprimée » visibles 1,25 s trop tard | une seule ancre avant le clic, la suivante 1,5 s plus loin : la latence réelle (≈ 0,3 s) est étirée ×5 | ancre **après l'effet** (`waitForFunction` sur le nombre de `dashcard`), puis `sleep` réel pour filmer le toast ; idem après un changement de type (spinner) et un choix de couleur (palette fermée) |
| Ligne « Nombre d'utilisateurs » hors du zoom dans « Ajouter des données » | liste **alphabétique** en 0.65 (récente dans l'original) | molette sur la liste pendant le zoom jusqu'à y ≈ 300 px CSS, puis survol |
| Infobulle « Visualiser autrement » à l'écran 14 s | curseur posé sur l'icône pendant un long repos | se poser juste sous la barre d'outils de la carte, rejoindre l'icône 0,3 s avant le clic |
| Barre d'outils d'une carte en édition : bouton de suppression introuvable par son nom | pas d'aria-label en 0.65 | viser les icônes : `carte.getByRole('img', {name: 'close icon'})` (et `lineandbar icon` = « Visualiser autrement », `copy icon` = « Dupliquer ») |
| Infobulle d'anneau qui couvre « Sauvegarder » : clic refusé | l'infobulle suit le curseur jusqu'au bouton | sortir de l'anneau par le haut avant d'aller au bouton |
## Ajouts v30 (vidéo 037 « New in v65: Events on dashboards », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Pas de bouton « Événements » dans l'en-tête du tableau de bord, ni dans « Plus d'infos » (Aperçu / Historique / Insights) | en 0.65.6.1, l'entrée est dans le menu « … » (`Déplacer, mettre à la corbeille, et plus…`) | `getByRole('menuitem', {name: 'Événements'})` → panneau `complementary` « Événements » (cases à cocher par timeline et par événement) |
| Créer les événements de l'original | — | `POST /api/timeline` (`name`, `collection_id`, `icon`) puis `POST /api/timeline-event` (`timeline_id`, `name`, `timestamp`, `time_matters: false`, `timezone`, `icon`) ; l'icône « gâteau » s'appelle `cake` ; la timeline de la collection du tableau de bord apparaît décochée au départ ; marqueurs = `button` nommés comme l'événement dans chaque carte (`getByRole('button', {name: 'Refonte marketing'})`) |
| Coupe de l'original rejouée par un saut de défilement : la page **défile en douceur** pendant 0,5 s au lieu de sauter | le conteneur de défilement du tableau de bord est en `scroll-behavior: smooth` | `s.style.scrollBehavior = 'auto'` avant `scrollTop = y` ; saut entre deux ancres (`anchor(t)`, `anchor(t + 0,03)`) ; défilements animés par `requestAnimationFrame` (`defiler()` de `projets/new-in-v65-events-on-dashboards/scenes.js`) |
| Position de défilement visée fausse juste après l'ouverture du panneau | le tableau de bord se recentre (animation) à l'ouverture d'un panneau latéral | attendre ~600 ms après l'apparition du panneau avant de mesurer |
| Infobulle d'une barre en allant de la case du panneau au marqueur sous l'axe | trajet en arc à travers les barres | passer par la marge droite du graphique puis sous l'axe des abscisses, et monter sur le marqueur en 0,15 s |
| « mes métriques » entendu « mes metrics » (Whisper `medium`, 0,88, réplique seule) | « métriques » lu à l'anglaise par la synthèse | « indicateurs » (une régénération de la seule réplique, l'ancien clip renommé `.bak` pour que l'assembleur l'ignore) |
## Ajouts v31 (vidéo 031 « How do charts mislead? », montage animé, Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Changement d'échelle animé de l'original (axe droit seul élargi) impossible à refaire | en 0.65, `graph.y_axis.min/max` s'applique aux **deux** axes d'un graphique à double axe | courbes « réglées » = `graph.y_axis.unpin_from_zero: true` (chaque axe s'ajuste à ses données) ; version honnête = axes à zéro (défaut) ou plage commune (`auto_range: false`, min/max) ; la voix décrit ce que l'écran montre |
| Point d'un graphique à double axe calculé hors de l'écran (y négatif) | pendant le survol d'une série, Metabase **masque les graduations de l'autre axe** : le calcul retombe sur l'axe restant | relever toutes les positions au repos, juste après la coupe, avant le premier survol |
| `txt('400 k€')` vise la graduation de l'axe, pas l'étiquette de la barre | même texte en graduation et en étiquette de valeur | ignorer les textes de la colonne de l'axe (`barre: true` dans `txt`, `projets/how-do-charts-mislead/scenes.js`) |
| « T1 », « T2 » pris pour des graduations (1, 2) | `parseFloat` sur un texte qui contient un chiffre | n'accepter que les textes qui **commencent** par un chiffre (`/^\s*[-−]?\d/`) |
| Image blanche avec « Propulsé par Metabase » à 10 coupes sur 34 | instants hors de la grille 30 i/s (x,x5 / x,x75) : une image tombe pendant le chargement compressé | ancres calées sur la grille dans `coupe()` : `(k-1)/30 + 0,004` puis `k/30 - 0,002`, `k = ceil(30 t)` (v22, à appliquer **partout**) ; masquer pied et en-tête par `addInitScript` |
| Mise en évidence perdue après une coupe vers la même page + titre | nouvelle page : ECharts ne sait pas que le curseur est déjà sur la barre | dans `coupe()`, après le rendu : `mouse.move(x+2, y+1)` à la position du curseur, puis 350 ms, puis l'ancre |
| Infobulle qui s'éteint dès l'arrivée du curseur | dernier mouvement trop court pour ECharts | micro-mouvement de 2 px (2 pas) après chaque survol |
| Carte « Avril » (camembert) sans secteurs pendant 0,7 s | secteurs dessinés après la légende | attendre ≥ 3 `svg path` dans la carte, puis 400 ms |
| Diapositive « carte en évidence » : les autres cartes doivent paraître estompées | pas de style de texte dans les cartes Markdown | cartes inactives en **citation** (`> `, texte gris + filet) sans fond (`dashcard.background: false`), carte active avec fond |
| Survol de la légende d'un graphique empilé | — | Metabase grise lui-même les autres séries : équivalent exact du grisage animé de l'original |
## Ajouts v32 (short vertical 035 « Click Behavior improves interactivity and usability of your dashboards », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Filtre « Fournisseur » absent de la barre de l'onglet (l'original montre ses 4 filtres) | Metabase masque un filtre relié à **aucune carte de l'onglet courant** | relier toutes les cartes de l'onglet à chaque filtre (`join-alias` « Products » si la carte a une jointure explicite, sinon `source-field` Product ID) |
| Comportement au clic encore réglé au début de l'essai suivant | stocké dans `visualization_settings.click_behavior` du dashcard | `--reset` : `vs.pop('click_behavior')` avant le `PUT` du tableau de bord |
| Infobulle ECharts figée sur une carte dès le départ | position initiale de la souris du moteur (0,56 × 0,66 du viewport) sur un graphique pendant son rendu : pas de `mouseout` ensuite | pendant la mise en place : repasser sur ce point puis sortir **pas à pas** (`mouse.move(…, {steps: 12})`) ; contrôler `[role=tooltip]` visible avant `anchor(0)` |
| Chemin SVG d'un État de la carte des régions | chemins sans nom | parcourir les ~12 plus grands chemins (`boundingBox`), survoler leur centre et lire l'infobulle « State: Texas » ; garder la position **relative à la carte** (même géométrie avant et après la sauvegarde) |
| Bulle d'URL de Chrome « localhost:3000/question#eyJ… » quand le curseur traverse un **titre de carte** | les titres de dashcard sont des liens | retirer leur `href` dans un `MutationObserver` (`sansBulleUrl`, `projets/click-behavior-…/scenes.js`) si on ne clique jamais ces titres |
| Carte titre (`montage.cartes`, forme dict) qui reste pleine 0,6 s de trop | le fondu (`fondu`) commence **à** `fin` | `fin` = début du fondu de l'original (7,22), pas sa fin |
| Fenêtre portrait plus haute que dans 014 (1758 CSS à dpr 1,5 + 87 px de barre = 2 767 px) | Xvfb 2400×2700 trop bas | `Xvfb :99 -screen 0 2400x2800x24` |
## Ajouts v33 (vidéo 036 « New in Metabase 53: Save questions in dashboards », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Retard de 70 s en fin de prise, pauses de l'original disparues après chaque coupe | original = montage de clips : chaque coupe ouvre une page (goto, attentes, nettoyage par API) hors tempo, et le retard s'additionne | `M.recaler(b)` juste après l'ancre de fin de chaque coupe (`coupe()` de `projets/new-in-metabase-53-save-questions-in-dashboards/scenes.js`) : retard max 4 s |
| Attente de 30 s à l'ouverture d'une collection (`.catch()` silencieux) | `getByText(/^1 - 25 sur \d+$/)` ne trouve rien (texte de pagination découpé) | attendre une ligne connue de la liste, avec un délai court ; surveiller la durée de chaque scène en `--debug` |
| Titre « Déplacer ces ${ 0 } questions dans leurs tableaux de bord ? » | pluriel de la traduction 0.65 jamais rempli (le nombre n'est pas substitué, même avec `{0}`) | `corrigerTraduction` (v15/v27) avec le nombre réel lu par l'API (`GET /api/collection/:id/dashboard-question-candidates`) avant la prise |
| Emplacement proposé dans « Enregistrer une nouvelle question » différent d'un essai à l'autre (Nos analyses, dernier tableau de bord, dernière collection) | 0.65 retient le dernier emplacement utilisé ou consulté | cliquer toujours le champ par son nom (`getByRole('button', {name: 'Où souhaitez-vous enregistrer ceci ?'})`) et choisir l'emplacement explicitement |
| Clic sur le champ d'emplacement sans effet (sélecteur jamais ouvert) | fenêtre encore en animation d'ouverture | 300 ms d'attente, puis second clic si le sélecteur n'apparaît pas en 3 s (`ouvrirSelecteur`) |
| Le sélecteur d'emplacement s'ouvre sur « Nos analyses » (l'original 0.53 sur « Recents ») et n'y montre que des tableaux de bord | 0.65 | clic rapide sur « Éléments récents » ; récents du compte neuf créés en visitant les pages pendant la mise en place |
| Annuler « Déplacer les questions dans leurs tableaux de bord » entre deux prises | les questions d'exemple deviennent des questions de tableau de bord | `PUT /api/card/:id {"dashboard_id": null, "collection_id": <Exemples>}` dans `--reset` (testé : 22 → 0 → 22 candidates) |
## Ajouts v34 (vidéo 040 « From Power BI to Metabase », Metabase 0.65.6.1)
| Symptôme | Cause | Solution |
|---|---|---|
| Passages d'un **autre logiciel** (Power BI Desktop, ≈ 30 % de la vidéo) montré en comparaison | rien à rejouer dans Metabase ; le recréer en HTML imiterait l'interface d'un tiers | reprendre les images de l'original : `montage.plans_originaux` (`composer.py`, `[{debut, fin, fondu_entree, fondu}]`) ; la fenêtre Metabase y est masquée, la prise continue et chaque partie du scénario y fait sa mise en place sans tempo |
| Titre anglais de l'original (« Connect and browse data ») qui transparaît 0,4 s par-dessus la carte FR, à la sortie vers Power BI | l'original fait lui-même un fondu carte → Power BI (35,8-36,25) : la carte FR, qui sortait à 35,8, laissait voir ce fondu | `fin` de la carte FR = fin du fondu de l'original, puis fondu court (0,3 s) ; vérifier chaque sortie de carte vers un plan original |
| Cartes de section manuscrites de l'original | police non fournie | fond de l'original pris sur une carte (titre effacé à la couleur unie), Caveat (OFL, `npm pack @fontsource/caveat` puis `fontTools` woff2 → ttf), titre « écrit » par `"revelation": "gauche_droite"` (`composer.py`) |
| Bulles d'URL de Chrome sur presque tous les liens survolés en `--record`, invisibles en `--debug` | barre d'état de Chrome en mode fenêtré | retirer le `href` de tous les liens, le remettre au clic et le retirer juste après (`SANS_BULLE`, `projets/from-power-bi-to-metabase/scenes_a.js`) |
| Liste d'autocomplétion « Quantity » restée ouverte après `insertText('[Subtotal] / [Quantity]')` (prise seulement) | l'éditeur d'expression ouvre la liste sur le dernier mot | espace final dans le texte collé, Échap de secours (Échap ferme la liste, pas l'éditeur) |
| `getByRole('button', {name: 'Résumer', exact: true})` introuvable dans l'en-tête d'une question | nom accessible « sum icon Résumer » | regex `/Résumer$/` |
| Indicateur filtré sur un pays sans compte actif : « null » / « 0 » au lieu de l'état vide (bateau) de l'original | une agrégation sans regroupement renvoie toujours une ligne | regroupement sur la colonne booléenne du filtre (`breakout: [ACTIVE]`, une seule ligne, chiffre inchangé) + `scalar.field` ; `PUT` des définitions à chaque `--reset` |
| Glisser du titre vers la rangée 0 : « Sièges actifs » et « Sièges inactifs » échangés | réarrangement progressif de la grille 0.65 pendant le glisser | trajet régulier jusqu'à une rangée libre, puis saut rapide jusqu'à la rangée 0 ; le champ du titre doit perdre le focus avant l'appui (`scenes_c.js`) |
| `ACCOUNTS.PLAN` déjà « Catégorie » dans la base d'exemple 0.65 (l'original part de « No semantic type ») | métadonnées de la base d'exemple | remise à « Aucun » par l'API dans la mise en place, avant chaque prise |
| « Share([Total] > 15) » dans la transcription `small.en` ; l'écran montre `> 50` | erreur de Whisper | contrôler les nombres dits sur l'image (l'Analyse les corrige dans `texte_en_corrige`) |
| Clic 0,6 s en retard repéré au QA, prise par ailleurs bonne | instant du storyboard faux (244,45 au lieu de 243,8) | décaler les ancres du geste dans `anchors.json` (départ, arrivée, clic, après) et corriger le scénario pour les prises suivantes (v14) |
| Les 3 sous-agents de scénario arrêtés ensemble par la **limite mensuelle de dépenses d'API**, puis conteneur redémarré (Docker arrêté) | — | `nohup dockerd &`, `docker start metabase mb1 mb2 mb3` (données intactes), puis reprise de chaque sous-agent par message : aucun travail perdu (≈ 9 h de pause) |

## Ajouts v35 (vidéo 043 « Field filters: smart filters for SQL questions », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| `date_trunc('week', created_at)` → « no such function: date_trunc » | base d'exemple 0.65.6.2 en **SQLite** (le SQL de l'original est PostgreSQL/H2) | recopier les 8 tables (CSV `/api/dataset/csv`, types tirés de `/api/database/:id/metadata`) dans un Postgres frère, clés primaires/étrangères et types sémantiques recopiés, nommé « Sample Database » ; retirer la base SQLite (`projets/field-filters-smart-filters-for-sql-questions/preparer_donnees.py`, générique) |
| Changement de filtre sur une question SQL enregistrée : rien ne se recalcule, voile + « Ctrl + enter » | 0.65 ne relance plus une question native après un changement de paramètre (0.50 oui) | `Control+Enter` invisible juste après « Ajouter un filtre », attendre la fin du voile, puis l'ancre (`relancer()`) |
| Clic sur « Sélectionner… » de « Champ à associer » sans effet | juste après le choix « Filtre de champ », le 1er clic est absorbé par la liste qui se ferme | clic minuté, puis second clic natif si la fenêtre `heading "Sample Database"` n'apparaît pas en 600 ms (`ouvrirChamp`) |
| `getByText('Texte')` introuvable dans « Type de variable » | la valeur est celle d'un `textbox` | `getByRole('textbox', {name: 'Type de variable'})` ; bloc d'une variable = `div` qui contient `heading` « nom » et « Type de variable » (`.last()`) |
| Panneau « Sample Database / 8 tables » ouvert avec l'éditeur SQL, croix sans rôle ni `.Icon-close` cliquable | 0.65.6.2 | refermer par le bouton « livre » de la barre d'outils (`getByRole('img', {name: 'reference icon'})`) |
| `WHERE` tapé après `products` arrive indenté de 2 espaces | indentation automatique de CodeMirror | Retour arrière tant que la ligne courante ne contient que des espaces (le texte de `.cm-line` sert de contrôle) |
| Widget de date « Cette année » : un clic rouvre le panneau « Actuel », pas les raccourcis | widget rempli | vider par sa croix (`.Icon-close`), puis rouvrir et choisir « 12 derniers mois » ; le widget affiche ensuite « 12 mois précédents » (viser le widget par son libellé « Date Filter ») |
| Notification « Enregistré · Ajouter ceci à un tableau de bord » jamais fermée en prise (fermée en `--debug`) | `isVisible({timeout})` n'attend pas | `waitFor({timeout}).then(() => true).catch(() => false)` |
| Infobulle « Exécuter la requête (Ctrl + entrée) » 15 s à l'écran | curseur laissé sur le bouton après le clic | écarter le curseur (éditeur ou résultat) ~1 s après chaque exécution |
| Lien du fil d'Ariane « Nos analyses » introuvable par `getByRole('link', {name})` | lien sans nom accessible | `locator('a').filter({ hasText: /^Nos analyses$/ })` |
| Champ du panneau des variables hors du zoom (sous le bas du panneau) | le panneau ne défile qu'au clic | défilement doux (rAF, 0,8 s) avant le zoom, entre deux ancres |
| Phrase de la voix 2 à 4 s avant la frappe (« WHERE category = 'Gizmo' », « ou tout retirer… ») | réplique longue sur plusieurs actions | clip déjà généré découpé à ses silences (`silencedetect -40 dB`), parties posées aux instants des actions, contrôle Whisper de chaque morceau : aucun crédit |
## Ajouts v36 (vidéo 042 « SQL parameters and filters », questions SQL natives, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| `date_trunc` inconnu, `cast(created_at as date)` donne un nombre (2024), démonstration de l'original impossible | base d'exemple 0.65 en **SQLite** (l'original : H2) | recopier les 8 tables dans un PostgreSQL frère nommé « Sample Database » (export `/api/dataset/csv`, types depuis `/api/database/:id/metadata`), retirer la base SQLite ; noms de colonnes affichés en minuscules (écart mineur) — `projets/sql-parameters-and-filters/preparer_donnees.py` |
| `GROUP BY` sans `ORDER BY` : lignes dans le désordre (l'original, en H2, sort trié) | agrégation par hachage de PostgreSQL | `ALTER DATABASE … SET enable_hashagg = off` puis redémarrer le conteneur (comme `enable_hashjoin`, v22) |
| Question SQL enregistrée ouverte repliée (« Cette question est écrite en SQL. OUVRIR L'ÉDITEUR ») ; `/question/:id/notebook` donne une page blanche | 0.65 | clic sur « Ouvrir l'éditeur » pendant la mise en place (entre les deux ancres de la coupe), puis fermer le panneau « référence des données » qui s'ouvre avec l'éditeur |
| Le bouton d'exécution introuvable une fois sur deux | il s'appelle « Obtenir une réponse » quand la requête a changé, « Actualiser » sinon | `getByRole('button', {name: /^(Obtenir une réponse\|Actualiser)$/}).filter({visible: true})` ; attendre la réponse `POST /api/dataset` plutôt qu'un texte |
| La fenêtre « Valeurs sélectionnables pour … » se ferme pendant la saisie de la liste | la frappe multi-ligne envoyait Échap avant chaque Entrée (prévu pour CodeMirror) | option `echap: false` dans la frappe hors éditeur SQL |
| Date par défaut « 03/11/2024 » lue « 11 mars 2024 » | le champ du sélecteur attend le format affiché « novembre 3, 2024 » | taper `novembre 3, 2024` puis Entrée et « Ajouter un filtre » |
| L'original efface `{{plan_param}}` puis annule (Ctrl+Z) : en 0.65 la variable revient **sans ses réglages** (libellé, liste personnalisée) | la balise de modèle est supprimée avec le texte | ne pas effacer : sélectionner la variable pour la montrer |
| Infobulle « Exécuter la requête (Ctrl + entrée) » affichée 30 s | curseur laissé sur le bouton après l'exécution | écarter le curseur de 90 px juste après le résultat (`lancer()`) |
| Un clic du storyboard (« interrupteur à 306,4 ») qui était en fait « Mettre à jour » : voix « je la rends obligatoire » sans geste | interprétation d'une image à 4 i/s | le QA mesure chaque clic clé sur les deux vidéos ; relire l'état de l'écran AVANT et APRÈS chaque clic du storyboard |
| « Laissez Metabot le corriger » sous chaque erreur SQL | fonction d'IA de la 0.65 absente de l'original | `visibility: hidden` dans un `MutationObserver` |
## Ajouts v37 (vidéo 044 « How to set up dashboard filters for SQL queries », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Panneau « référence des données » jamais refermé (prise réelle), alors que `fermerReference` « réussit » en `--debug` | le panneau est un `<aside>` : rôle **implicite**, `locator('[role=complementary]')` ne le trouve pas (la fonction sortait sans rien faire) ; sa croix n'est pas dans l'arbre d'accessibilité ; le bouton « En savoir plus sur vos données » ne le referme pas par `dispatchEvent` | `getByRole('complementary').filter({ hasText: /\d+ tables/ })`, puis clic **synthétique** (pointerdown…click) sur `.Icon-close` du panneau (`cliquerCroixRef`) ; en prise il s'ouvre parfois plusieurs secondes après l'éditeur : surveillance en tâche de fond (`surveillerReference`) — `projets/how-to-set-up-dashboard-filters-for-sql-queries/scenes.js` |
| Choisir « Filtre de champ » ouvre tout seul la liste des tables de « Champ à associer », parfois **vide** (« Aucune table trouvée dans cette base de données ») et elle ne se remplit plus, même rouverte (surtout en `--debug --explore`) | course entre l'ouverture du sélecteur et ses métadonnées (l'API répond pourtant 200 avec les 8 tables) | attendre l'option « Accounts » 2 s ; sinon Échap, rouvrir « Sélectionner... » ; au 2ᵉ échec **rechoisir le type** (« Texte » puis « Filtre de champ ») : le sélecteur est recréé et se remplit |
| Liste « Champ à associer » de la 2ᵉ variable ouverte sous le bas de l'écran | le panneau « Variables et paramètres » ne défile pas à la molette (`mouse.wheel` sans effet) | faire défiler le conteneur `overflow-y: auto` le plus proche par script, image par image (`defilerPanneau`), repli `scrollIntoView` |
| Changer l'« Opérateur de filtre » d'un filtre de date (« Mois et année », « Date unique ») vide la carte reliée (« Sélectionner... ») | 0.65 déconnecte les cartes quand l'opérateur change | reconnexion rapide (« Sélectionner... » → colonne/variable) juste après, avant « Sauvegarder » (`reconnecter`) |
| `cast(created_at as date) = {{created}}` ne renvoie rien | base d'exemple 0.65 en **SQLite** : `CAST(… AS date)` donne une valeur numérique (l'année) | `date(created_at)` (même intention : ne comparer que la date), la voix ne dit pas « cast » |
| `date_trunc('week', …)` refusé dans une question SQL d'exemple | SQLite | `date(orders.created_at, 'weekday 0', '-6 days')` |
| Titre de carte de tableau de bord : `click()` Playwright sans navigation (`href="#"`) | le titre navigue sur un vrai geste souris | survol, pause 300 ms, `mouse.down/up` (`clicSouris`, déjà vu en 001) |
| Passages face cam plein cadre avec titres incrustés (« Field filters » / « Basic SQL parameters ») | rien à rejouer dans Metabase | page HTML (`anim/anim.html`) servie sur l'origine de Metabase, cartes et puces qui apparaissent aux instants des incrustations, montrée plein cadre par un zoom ×(1080 / hauteur de fenêtre) centré ; retirer la route (`page.unroute`) en sortant |
## Ajouts v38 (vidéo 047 « New in Metabase 57: Parameters in SQL snippets », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Liste « Champ à associer » qui clignote (ouverte, refermée par le clic minuté, rouverte) | en 0.65, après le choix « Filtre de champ » / « Regroupement temporel », une liste s'ouvre **seule** mais **vide** (« Aucune table trouvée dans cette base de données »), et le reste | `fermerAuto()` : attendre le `dialog` « Sample Database » 700 ms, Échap, puis clic réel sur « Sélectionner… » (`projets/new-in-metabase-57-parameters-in-sql-snippets/scenes.js`) |
| La liste des tables s'ouvre **vers le haut** et cache « Type de variable : Regroupement temporel » pendant que la voix le cite | 2ᵉ variable en bas d'un panneau déjà au bout de son défilement : Mantine retourne le popover | ne l'ouvrir qu'après la réplique (24,75 au lieu de 22,5), le curseur attend sur « Sélectionner… » |
| Extrait de code inséré au premier clic au lieu de s'afficher | en 0.65, un clic sur le **nom** de l'extrait l'insère (`{{snippet: …}}`) et ouvre « Variables et paramètres » (comme 0.57) ; le contenu s'affiche par le **chevron** | chevron cliqué pendant la mise en place : `nom.locator('xpath=../..').locator('.Icon-chevrondown').click({force: true})` après un survol |
| « Nouvelle question · Démarré depuis Question test » de l'original | question enregistrée modifiée | ouvrir la question enregistrée, `Control+End` + `Enter` dans l'éditeur (ligne 2 vide, comme l'original) |
| Échelle d'un original **plein cadre** sans fenêtre | — | mesurer une ligne de l'interface (séparateur de l'en-tête : 173 px du cadre = 120 px CSS en 0.65) → viewport 1333×750 à dpr 1,8 (capture 2400×1350), `montage.sortie` 1920×1080, `fenetre_largeur` 1920, `fenetre_haut` 0, `fondu_fin` après la durée |
| Écran de fin YouTube (« Subscribe », emplacements vides) alors que la consigne interdit l'abonnement | — | motion design FR dans une **iframe** servie par `page.route` posée par-dessus Metabase (CSP `frame-src 'self'` permise, l'iframe a ses propres polices Lato/Caveat) : le balayage recouvre la vraie page sans coupe ; emplacements remplis (capture réelle de l'écran FR, icône de l'interface) (`scenes_fin.js`) |
| Deux prises en même temps sur le même écran virtuel (orchestrateur + sous-agent d'animation) | un seul Xvfb | un écran par agent (`:98`, `:99`), à dire dans la consigne du sous-agent |
| Base d'exemple SQLite suffisante pour un SQL simple | filtre de champ et regroupement temporel génèrent un SQL propre au moteur (`DATE(..., 'weekday 0')`) | tester la requête finale par `/api/dataset` avant de recopier la base dans PostgreSQL (v35/v36) : ici 40 lignes, comme l'original |
## Ajouts v39 (vidéo 045 « New in Metabase 56: Select multiple values in SQL variables », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Panneau « Variables et paramètres » visible dès le collage d'une requête qui contient `{{VAR}}` (l'original l'ouvre plus tard) | la 0.65 ouvre le panneau à chaque nouvelle balise | pendant le collage, `display: none` sur `[data-testid="sidebar-right"]` (MutationObserver), refermer par le bouton « Variables » (`getByRole('img', {name: 'variable icon'})`, `dispatchEvent('click')`), retirer le masque ; rouvrir de la même façon à l'instant de l'original, entre deux ancres (`projets/new-in-metabase-56-select-multiple-values-in-sql-variables/scenes.js`) |
| Le masque `[role=complementary]` ne cache rien | le panneau latéral est un `<aside>` : rôle **implicite**, pas d'attribut `role` | viser `data-testid="sidebar-right"` (Playwright `getByRole('complementary')` le trouve, un sélecteur CSS non) |
| Croix du panneau « Variables et paramètres » introuvable par `getByRole('button', {name: 'Fermer'})` | pas de nom accessible | bouton bascule `variable icon` de la barre d'outils |
| `getByRole('radio', {name: /^Plusieurs valeurs/})` introuvable | nom accessible du 1ᵉʳ radio : « Les gens peuvent choisir Plusieurs valeurs info icon Une seule valeur » | regex sans ancre `/Plusieurs valeurs/` (le 2ᵉ radio s'appelle « Une seule valeur ») |
| Infobulle de l'icône (i) de « Plusieurs valeurs » : `getByRole('tooltip')` ne trouve rien | pas de rôle | `getByText(/^La plupart du temps/)` ; elle couvre « Une seule valeur » : écarter le curseur avant de viser le radio |
| Champ de la fenêtre du widget multi-valeurs introuvable par `getByRole('textbox')` | `combobox` « Saisir du texte » dans un `dialog` nommé par le libellé du widget | `getByRole('dialog').filter({visible: true}).last().getByRole('combobox')` |
| Éditeur SQL vide : « … pour faire générer du SQL pour vous » | invite de l'IA de la 0.65 (`.cm-placeholder`) | `visibility: hidden` dans le MutationObserver des masques |
| Menu « Nouveau » : « Exploration IA » et « Document » en plus de Question / Requête SQL / Tableau de bord | 0.65 | `menuitem` correspondants en `display: none` |
| Viewport proposé 1600 px par l'Analyse, interface trop petite par rapport à l'original | viewport déduit du seul rapport largeur/hauteur de la fenêtre | mesurer l'**échelle** sur l'image (interligne de l'éditeur SQL, écart titre ↔ barre de l'éditeur) : ici 1:1, viewport = largeur de la fenêtre en px (1440) |
| SQL standard de l'original (`=`, `IN (…)`) : faut-il recopier la base en PostgreSQL (v35-v36) ? | non | tester d'abord la requête sur la base SQLite par `/api/dataset` : ici mêmes lignes et colonnes en majuscules, comme l'original |
| Défilement aller-retour du tableau (0,8 s, pendant un zoom) absent du storyboard | geste rapide entre deux relevés | le QA compare le contenu des tableaux ; `mouse.wheel` étalé entre deux ancres, positions de survol relevées **avant** le défilement |
## Ajouts v40 (vidéo 048 « New in Metabase 56: Joins with custom expressions », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Entrée dans l'éditeur d'expression d'une **condition de jointure** : une 2ᵉ ligne apparaît, rien n'est validé | Entrée = retour à la ligne dans CodeMirror | cliquer « Terminé » (nouvelle expression) ou « Mettre à jour » (expression existante) : `getByRole('button', {name: /^(Terminé\|Mettre à jour)$/}).filter({visible: true}).last()` |
| Échap après un collage dans l'éditeur d'expression : l'essai échoue, condition vide | Échap ferme **tout** le popover (pas seulement la liste de suggestions) | ne pas envoyer Échap ; un collage (`insertText`) qui finit par `)` n'ouvre pas de suggestions |
| Éditeur rouvert depuis la liste (« Expression personnalisée ») encore rempli avec l'ancienne expression (« 1 ») ; l'original repart d'un éditeur vide | 0.65 reprend l'expression de la puce | `Control+A` puis `Backspace` juste avant le collage, entre deux ancres |
| Jointure sans clé étrangère (Accounts ⟕ People) : listes de colonnes de gauche puis de droite | 0.65 les ouvre **d'office** après le choix de la table et après chaque validation, comme l'original | ne pas cliquer les puces « Choisir une colonne… » ; attendre le titre de table (`Accounts` / `People`) dans le popover visible |
| Puces de la condition introuvables par leur texte | nom accessible « Colonne de gauche » / « Colonne de droite » suivi du contenu (« Accounts Choisir une colonne… », « 1 », « People Name ») | `getByRole('button', {name: /^Colonne de gauche/})` ; ▶ d'aperçu de l'étape de jointure : `getByTestId('step-preview-button').nth(1)` |
| `t_clic` du storyboard 0,4 à 0,6 s trop tard pour des clics enchaînés (puce, retour) | instant déduit du changement d'écran suivant, pas de l'appui | le QA mesure l'ouverture de l'éditeur / de la liste dans l'original (10 i/s) : clic = image qui précède le changement |
| Réplique « 1 = 1 » 1,7 s après la puce | réplique précédente trop longue | avancer les deux clips déjà générés dans `script_fr.json` (le précédent commence dans le silence qui le précède) : aucun crédit |
## Ajouts v41 (vidéo 046 « New in Metabase 56: Time grouping parameters in SQL », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Variable « Regroupement temporel » : résultat en **texte** (`DATE("PRODUCTS"."CREATED_AT", 'start of month')`), pas de courbe temporelle | base d'exemple 0.65 en SQLite : la troncature renvoie une chaîne | copie PostgreSQL de la base d'exemple (`preparer_donnees.py` de 043, générique) : `date_trunc` → horodatage ; tester le type de la colonne par `/api/dataset` (`base_type`) avant d'écrire le scénario |
| « Sélectionnez une base de données » dans l'éditeur SQL au lieu de « Sample Database » | Metabase **recrée la base d'exemple SQLite à chaque démarrage** (instantané) : deux bases | `--reset` supprime toute base `is_sample` avant chaque prise |
| Requête collée d'un coup (Ctrl+V de l'original) | la frappe déclencherait l'indentation automatique et l'autocomplétion | `page.keyboard.insertText(SQL)` (texte inséré tel quel), puis contrôle du texte de `.cm-line` ; le document vide contient déjà un saut de ligne **après** le curseur : `Delete` (pas `Backspace`) |
| Choix « Regroupement temporel » : la liste « Sample Database » du champ à associer s'ouvre toute seule | comportement 0.65, comme l'original | ne pas cliquer « Sélectionner… » (le clic la refermerait) : viser directement `getByRole('dialog', {name: /^Sélectionner/}).getByRole('option', {name: 'Products'})` |
| Menu du widget de regroupement | `dialog "Date"` avec des `option` (Minute … Année, « Plus… ») ; le widget est `[data-testid="parameter-widget"]` | `getByRole('dialog', {name: 'Date'}).getByRole('option', {name, exact: true})` ; pas de recalcul après le choix (bouton d'exécution, comme l'original) |
| Sélecteur de graphique : l'original le referme en bas du panneau | bouton « Terminé » en 0.65 (« Done » dans l'original), même position | `getByRole('button', {name: 'Terminé'})` ; le type « Line » s'appelle « Courbe » (`button "line icon"`) |
| Infobulle « Date » au-dessus du widget avant le clic | curseur posé 0,4 s sur le widget | survol court (arrivée 0,15 s avant le clic) |
| « Chargement » puis panneau de référence vide à l'ouverture de l'éditeur SQL | ancre posée avant la liste des tables | attendre `getByText('accounts')` du panneau « Sample Database » avant l'ancre |
| « Exploration IA » dans le menu « Nouveau », aide « … Ctrl + Shift + i pour faire générer du SQL » dans l'éditeur vide | fonctions d'IA de la 0.65 absentes de l'original | `display: none` / `visibility: hidden` dans un `MutationObserver`, **à réinstaller après chaque `goto`** (l'observateur meurt avec la page) |
| Carte de fin claire apparue par-dessus le fond bleu de la fenêtre (teinte bleutée) | `fondu_fin` fond la fenêtre vers `montage.fond` ; l'original passe au noir puis au fond clair | cartes empilées : PNG noir (fondu 0,15 s), PNG du fond clair uni (0,3 s), puis la carte (0,8 s) |
| Instants `t_clic` du storyboard 0,25-0,35 s trop tard sur une série de clics (zoom qui ressort avant la sélection) | relevé du clic sur l'effet visible plutôt que sur l'appui | le QA mesure l'**effet visible** dans les deux vidéos ; corriger les `clickAt` concernés puis reprendre |
| `detecter_zooms.py` : 0 zoom, `fenetre_ref` faux | bulle face cam + fond bleu uni | SIFT (sous-agent Analyse) ; échelle de l'interface mesurée sur l'original (panneau de 358 px ≈ 354 px CSS) → viewport = largeur de la fenêtre (1446) |
## Ajouts v42 (vidéo 049 « New in Metabase 56: Reference already defined aggregations », éditeur de requête, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Éditeur d'expression de la « Colonne personnalisée » coupé en bas (champ du nom, « Annuler » / « Terminé » hors de la page) | le popover (≈ 330 px CSS) s'ouvre sous l'étape sans se retourner ; viewport 1130×789 trop bas | viewport plus haut au même rapport que la fenêtre de l'original (ici 1310×915 à dpr 1,6, Xvfb 2400×1700) ; mesurer `getBoundingClientRect()` du `dialog` dans un essai |
| Croix de fermeture de l'« Aperçu » d'une étape introuvable par son nom | `img "close icon"` sans bouton nommé, plusieurs croix sur la page (pastilles, étapes) | repérer la croix la plus proche en y du titre « Aperçu » et à sa droite, la marquer (`data-croix-apercu`) puis la viser (`croixApercu()`, `projets/new-in-metabase-56-reference-already-defined-aggregations/scenes.js`) |
| Croix « Remove » d'une étape du carnet | en 0.65 : `button "Supprimer l’étape"` (apostrophe typographique) | `getByRole('button', {name: /^Supprimer l.étape$/})`, `.last()` pour la dernière étape |
| 2ᵉ niveau de « Résumer » : « Summaries » et le bouton « Unbinned › » de l'original | 0.65 : section « Synthèses », bouton `aria-label="Compartiment temporel"` (texte « Sans regroupement en classes ») | `dlg().getByLabel('Compartiment temporel')` puis `getByRole('menuitem', {name: 'Année'})` |
| Après « Maximum de ... » du 2ᵉ niveau, infobulle « Trier » sous le curseur | le menu des fonctions s'ouvre **au-dessus** de l'étape, la liste « Synthèses » **en dessous** : le curseur reste sur les boutons de l'étape 1 | survoler le titre « Synthèses » juste après le clic |
| Bande de fond bleu de 100-250 px au bord gauche pendant un zoom à point fixe « auto » | curseur près du bord de la fenêtre : le point fixe garde le bord à sa place (fenêtre à 272 px du bord de l'image) | `montage.zoom_auto_marge: 60` (composer.py, générique) : un point « auto » est borné pour laisser au plus 60 px de fond visibles ; un point explicite doit vérifier `x ≥ (OX − m) / (K0·(f − 1))` |
| Aperçu final coupé (7 lignes) alors que l'original montre tout le tableau | `scrollIntoViewIfNeeded()` sur une cellule ne défile que du nécessaire | `getByText('Aperçu').evaluate(e => e.scrollIntoView({block: 'start', behavior: 'smooth'}))` |
| `/dev/null` devenu un fichier ordinaire (toutes les redirections écrivent dedans) | `mv fichier /dev/null` en root remplace le périphérique | ne jamais « jeter » un fichier par `mv` ; réparer : `rm -f /dev/null && mknod -m 666 /dev/null c 1 3` |
## Ajouts v43 (vidéo 050 « Year over year charts », Offset, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| « Nouveau » → « Question » : pas de fenêtre « Pick your starting data » avec onglet des récents | 0.65 : petit sélecteur (« Sample Database » / « Nos analyses » / « Parcourir tout ») sous « Choisissez vos données de départ » | un clic rapide de plus : `menuitem` « Sample Database » puis `menuitem` « Orders » (`projets/year-over-year-charts/scenes.js`) |
| `getByText(/^Choisissez (la\|une) métrique/)` introuvable | le libellé 0.65 est « Choisissez une fonction ou une métrique » | `getByText('Choisissez une fonction ou une métrique', {exact: true})` |
| Champ du nom d'une agrégation personnalisée introuvable par son placeholder (« Something nice and descriptive ») | 0.65 : `textbox "Donnez un nom à votre agrégation…"` | `getByRole('textbox', {name: /^Donnez un nom/})` |
| Clic sur le champ du nom refusé (délai dépassé) pendant l'édition d'une expression Offset | l'aide de la fonction (`Offset(expression, rowOffset)`) s'ouvre sous l'éditeur et couvre la droite du champ | viser la partie gauche du champ (`ox: 0.12`) |
| `page.url()` de l'éditeur d'une question ad hoc = `/question/notebook` sans le `#…` : un `goto` après une coupe rouvre une question vide | le hachage de la requête n'est pas toujours dans l'URL du carnet | reconstruire l'URL `/question/notebook#<base64 de {dataset_query, display}>` de la même requête, puis rouvrir l'aperçu (`dispatchEvent('click')` sur ▶) entre deux ancres |
| `getByRole('radio', {name: 'Basculer vers les données'})` jamais visible | radio masqué de la bascule tableau / graphique | viser `getByRole('img', {name: 'Basculer vers les données'})` |
| `[data-testid="query-visualization-root"] svg path` : attente de 20 s à chaque graphique (retard de 19 s en prise) | les chemins SVG ne sont pas « visibles » au sens de Playwright | `waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10)` |
| « Dates relatives… » introuvable ; « Aujourd''hui » dans le sélecteur de dates | 0.65 : « Plage de dates relative… », onglets « Précédent / Actuel / Suivant », puis boutons « Jour … Année » ; apostrophe doublée de la traduction | `getByRole('button', {name: /^Plage de dates relative/})` ; `corrigerTraduction()` (v15) au début du scénario |
| « Split y-axis when necessary » : l'original montre deux axes, la 0.65 n'en montre qu'un (même données, 2026 comme 2027) | règle de séparation automatique différente en 0.65 | garder le geste (« Séparer l'axe des ordonnées si nécessaire », `getByRole('switch')`, clic sur la piste) ; la voix le présente comme une précaution |
| Série renommée (« Cette année ») mais la liste « Axe Y » garde « Somme de Total » | 0.65 : le nom affiché ne change que dans la légende | chercher la ligne de série par `(Somme de Total\|Cette année)` ; champ du nom = `input` dont la valeur est « Somme de Total » (marqué par script) |
| Carte « Tendance » à deux comparaisons affichée « … +1 » | 0.65 n'empile les comparaisons que si la carte est assez haute | hauteur ≥ 6 rangées pour 9 colonnes de large (`noms.json > grille`) |
| Filtre « cette année » (2026) : janvier-mars sans « Il y a 1 an » | base d'exemple décalée : données à partir d'avril 2025 | écart accepté (même geste que l'original) ; tableau du tableau de bord trié du plus récent au plus ancien pour que les lignes visibles soient pleines |
| Bulle d'URL de Chrome au survol du titre d'une carte de tableau de bord | lien du titre | retirer les `href` des titres (`MutationObserver`), puis `goto` vers la question au clic |
| Ancres non monotones après `dragAt` | `dragAt` pose déjà `anchor(t + 1,05 + dur)` | l'ancre suivante doit être postérieure (ici `anchor(234.7)` et non 234,0) |
| Zoom « auto » d'un passage d'édition qui coupe le début de l'expression | point fixe = curseur à droite de l'expression | point fixe explicite relevé dans `anchors.json` (position du curseur sur le champ du nom) : toute la fenêtre d'expression reste dans le champ |
| Carte noire de fin (`montage.cartes`) invisible après l'écran de fin | `fin_logo` est composé par-dessus les cartes | `montage.fin_logo.noir: t` (composer.py, générique) : coupe au noir à t, par-dessus le logo |
## Ajouts v44 (vidéo 052 « New in Metabase 59: Boxplot charts », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Infobulle d'une boîte à moustaches 1,25 s avant l'original | ECharts l'affiche dès que le curseur touche la boîte **ou la moustache** (trait fin au-dessus de la boîte) ; l'approche verticale de l'original la traverse | approcher à côté de la boîte (−60 px CSS en x), entrer à l'instant d'apparition de l'infobulle de l'original, micro-mouvement de 2 px (`projets/new-in-metabase-59-boxplot-charts/scenes.js`) |
| Viser une boîte à moustaches sans sélecteur | pas de nom accessible | x = centre du libellé de catégorie de l'axe (`svg text`), y = graduation voisine de la médiane (`pointBoite`) |
| Axe « $0 … $180.00 » de l'original affiché « 0 … 180 » | Price n'est pas une devise dans la base d'exemple 0.65 | `PUT /api/field/:id {"semantic_type": "type/Currency"}` dans `preparer_donnees.py` |
| La fenêtre de l'original n'a pas la barre de navigation de Metabase (recadrage) | — | `[data-testid="app-bar"]` en `display: none` dans un `MutationObserver` (à réinstaller après chaque changement de page complet) |
| Bande de fond bleu de 60 px au bord gauche pendant un zoom « auto », absente de l'original | `zoom_auto_marge: 60` repris d'un autre projet : le point est borné pour **laisser** 60 px | point fixe explicite : bord gauche de la fenêtre zoomée juste hors champ, `P = (f·OX + 20) / (f − 1)` en px du cadre, converti en CSS |
| Transition de fin de l'original : voile clair qui **descend** sur la fenêtre | aucun effet de ce type dans `composer.py` | carte opaque avec `"revelation": "haut_bas"` (`"bord"` en px, easing ; composer.py, générique), puis calques en fondu (fond, emplacements, titre) |
| Viewport estimé d'après un bouton : interface FR un peu trop petite | libellés FR plus longs (« Filtre » vs « Filter » : largeurs différentes) | mesurer un élément de largeur fixe (volet de réglages : 400 px CSS en 0.65) |

## Ajouts v45 (vidéo 051 « Sankey charts | Metabase tutorial », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Survoler un lien ou un nœud d'un Sankey : aucun sélecteur | graphique ECharts en SVG, chemins sans nom | nœuds = `path` dont le `d` contient `l20 0l0 h`, liens = bandes `M x0 y0 C … x1 y1 L x1 y2` ; milieu de bande `((x0+x1)/2, (y0+y1)/2 + (y2−y1)/2)` converti par `getScreenCTM()` ; nœud ↔ libellé par le `svg text` voisin (`geo()` de `projets/sankey-charts/scenes.js`) |
| Fenêtre de format (« … » de « Valeur ») fermée d'un coup | **Échap** sur la liste « Style » ferme toute la fenêtre | fermer la liste par un clic dans une **zone vide** de la fenêtre (coin haut droit du `dialog`), pas sur le libellé « Style » (qui redonne le focus et rouvre la liste) |
| Infobulle « Discuter avec Metabot (Ctrl+E) » au début alors que le curseur est masqué | curseur garé (invisible) sur le bouton Metabot ; le survol réel reste actif | garer le curseur masqué sur une zone vide (là où il apparaîtra), puis un `mouse.move` de quelques px pour relâcher la surbrillance ECharts |
| Infobulle parasite d'un Sankey pendant un « repos » du curseur | point de repos relevé sur l'original : le Sankey FR commence plus haut | se reposer dans l'en-tête de la question, et faire longer le pied de fenêtre aux trajets vers la barre latérale (points de passage `hoverAt(t, null, {xy})`) |
| Prise en retard de 14 s sur un simple survol | `.or()` sur des `data-testid` inventés : `box()` attend 15 s avant le `catch` | ne survoler qu'un élément vu dans une capture `--explore` (ici « Courbe ») |
| « + » d'ajout de regroupement introuvable par `getByRole('button')` | c'est une `img "add icon"` | `getByRole('img', {name: 'add icon'}).filter({visible: true}).last()` |
| Interrupteur « Afficher les étiquettes des liens » : clic refusé (timeout) | `input` du `switch` masqué sous sa piste | viser le parent : `getByRole('switch').locator('xpath=..')` |
| Logo de fin de la série « Metabase tutorial » animé (points qui s'assemblent), rendu en simple fondu | `fin_logo` ne savait faire qu'un fondu | `fin_logo.animation: "assemblage"`, `anim_duree` (composer.py, générique) : points pâles minuscules et écartés ×1,5, resserrement lent puis rapide, points pleins qui foncent depuis les bords |
## Ajouts v46 (vidéo 055 « New in Metabase 59: Transforms », Data Studio, Metabase 0.65.6.2 édition libre)
| Symptôme | Cause | Solution |
|---|---|---|
| **Tout le rendu en avance de 3,5 s** (planches `comparer.py`, images extraites : l'écran FR précède l'original) | sous charge, x11grab capture sa 1ʳᵉ image plusieurs secondes après le lancement de ffmpeg ; les pts partent de cette image, le `.t0` « 2 s après le lancement » est trop grand | corrigé dans `moteur.js` : `-progress pipe:1`, `.t0` mesuré depuis la 1ʳᵉ image (journal « capture : 1ʳᵉ image … s ») ; prise ancienne : mesurer un changement d'écran connu dans `raw.mkv` (différences d'images) et passer `--t0` à `composer.py` |
| `/api/transform` → 403, « Aucune connexion à une base de données compatible » | transformations désactivées ; la base d'exemple H2 n'est pas compatible | `PUT /api/setting/transforms-enabled {"value": true}` + base Postgres frère (`preparer_donnees.py` de 055) |
| Interrupteur « Traiter uniquement les nouvelles données » grisé (« … nécessitent une variable de table ») ; « Sauvegarder » refusé (« paramètres requis manquants ») avec `{{table}}` | incrémental SQL natif = variables **de type table** ; collées non typées, elles bloquent l'enregistrement | coller le SQL simple, puis `PUT /api/transform/:id` avec `template-tags` `{type: "table", table-id}` pendant la coupe |
| Python, onglet « Dependencies », Metabot de l'éditeur absents | édition libre (`transforms-python` faux) ; Metabot exige un modèle d'IA connecté | geste réel le plus proche (menu « Nouveau », page Pro « Graphe de dépendances ») + illustration animée dans le style du motion design de l'original ; la voix dit « réservé à Metabase Pro » / « relié à un modèle d'IA » |
| Sélecteurs Data Studio introuvables | « Nouveau » = bouton « Créer une transformation » (liste) / lien « add icon Nouveau » (exécutions) ; onglets Définition / Exécuter / Paramètres = liens d'une `navigation` dans `main` (« Paramètres » existe aussi dans la barre latérale) ; menu des applications = bouton « Paramètres » de la `banner` | `getByRole('main').getByRole('navigation').getByRole('link', {name})` ; `getByRole('banner').getByRole('button', {name: 'Paramètres'})` |
| Étiquettes intégrées « daily » et « toutes les heures » mélangées | créées dans la langue du site au 1er démarrage, traduction partielle | `PUT /api/transform-tag/:id {"name": "quotidien"}`… |
| Exécution : « Ne sera pas réexécuté car il n'a pas de planification » sur une dépendance | la transformation amont n'a aucun tag | lui poser un tag (hors champ, pendant une coupe) |
| La notification « … mis à jour » couvre l'interrupteur, le 2ᵉ clic ne bascule rien | texte FR plus long, notification en bas à gauche | cliquer le **libellé** de l'interrupteur par coordonnées (`clickAt(t, null, {xy: await box(libellé, 0.8, 0.5)})`) |
| Adresse technique « metabotNNN@example.com » lisible dans le menu des applications zoomé | compte neuf par prise | la remplacer à l'affichage (`MutationObserver` sur les nœuds texte) |
| Création d'utilisateur → 500 « Unique index or primary key violation » après un redémarrage de la session | dockerd tué, H2 non refermée (v3) | Metabase neuf (`--neuf`, `configurer_metabase.py`, `preparer_donnees.py`) puis `--instantane` tout de suite |
## Ajouts v47 (vidéo 056 « How to use models in Metabase », modèles, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Pas d'entrée « Modèle » dans le menu « Nouveau » | 0.65 | page « Modèles » (barre latérale, section « Données ») → bouton « + » « Créer un nouveau modèle » → `/model/new` (« Utiliser l'éditeur de notebook » / « Utiliser une requête native ») |
| Montrer un modèle déjà construit **non enregistré** (saut de l'original) : la 0.65 lance la requête dès l'ouverture | `/model/query#<base64>` exécute l'aperçu | retenir la requête `/api/dataset` par `page.route` pendant la coupe, puis l'annuler : état non exécuté, « Sauvegarder » ouvre « Enregistrer le modèle » (`projets/how-to-use-models-in-metabase/scenes_b.js`) |
| Colonne booléenne d'un modèle jamais proposée au filtre « Texte ou catégorie », même typée « Catégorie » | 0.65 : ce filtre n'accepte que le texte (non adresse) ou les booléens dotés d'une liste de valeurs ; sur SQLite le booléen calculé est un entier 0/1 | démontrer les métadonnées avec une colonne texte de type « Pays » (« Accounts → Country » : absente, puis proposée une fois typée « Catégorie ») |
| Fenêtre « Vous pouvez filtrer et résumer n'importe quel modèle… » sur la page d'un modèle | modale `datasetnewb` d'un compte neuf | marquée vue par `nouvel_utilisateur.py` (fait) |
| Infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » au survol d'une pastille de données du carnet | 0.65 | `[role=tooltip]` correspondant en `visibility: hidden` dans le `MutationObserver` de nettoyage |
| Account ID affichés en e-mails dans Feedback / Invoices | remappage « Account ID → Accounts.Email » de la base d'exemple 0.65 | `DELETE /api/field/:id/dimension` à chaque `--reset` |
| Pas de « Paramètres d'administration » ni de « Quitter l'administration » | 0.65.6.2 : bouton « Paramètres » (icône de grille) → « Admin » ; retour par « Appli principale » | coupe vers la page voulue après « Appli principale » ; la voix ne dit ni « engrenage » ni « Quitter » |
| « This will create a table for each of your models… » en anglais dans « Persistance des modèles » | clé de traduction officielle avec `$${ 0 }` | `corrigerTraduction()` de `projets/how-to-use-models-in-metabase/commun.js` ajoute la clé corrigée |
| Plusieurs parties de scénario installent chacune `corrigerTraduction()` / un gestionnaire de dialogues | parties écrites séparément | drapeau sur `M` (`M.__corrige`) dans l'outil commun : une seule route |
| Les 4 sous-agents de scénario arrêtés ensemble par la limite mensuelle de dépenses d'API, puis le conteneur redémarre | — | `nohup dockerd &`, `docker start metabase mb1 … mb4`, Xvfb relancé, reprise de chaque sous-agent par message : travail conservé |

## Ajouts v48 (vidéo 054 « New in Metabase 59: Data studio », édition gratuite, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Studio de données : « Couche sémantique », « Graphe de dépendances », « Explorateur de schéma », Python absents ou « Passer à Pro » | fonctions Pro (`token-features` à false) | page Pro réelle + illustration animée du contenu de l'original (page HTML filmée, bandeau « Illustration… (Metabase Pro) ») ; la voix dit « avec Metabase Pro » |
| « Aucune connexion à une base de données compatible » dans « Transformation des données » | transformations : base inscriptible requise (pas la base d'exemple SQLite) | PostgreSQL frère (`dwpg`) + `PUT /api/setting/transforms-enabled {"value": true}` |
| `POST /api/transform` → « Une table portant ce nom existe déjà » | la cible ne doit pas exister | renommer la table le temps de créer la transformation ; supprimer la table de la transformation créée pendant la prise au `--reset` |
| Bouton du menu des applications introuvable (« Apps », grille) | `button "Paramètres"` en 0.65 FR | `getByRole('button', {name: 'Paramètres', exact: true})` ; menu : « Appli principale », « Studio de données » |
| « Nouveau » des transformations introuvable | `button "Créer une transformation"` | idem ; items `menuitem` « Constructeur de requêtes », « Requête SQL », « Copie d'une question enregistrée » |
| Onglet « Paramètres » d'une transformation : clic sur les paramètres du Studio | lien homonyme dans la barre latérale | viser `a[href*="/data-studio/transforms/"]` (ou `data-href` si les href sont retirés) |
| Item « Question » du menu « Nouveau » introuvable par `/^Question/` | nom accessible « insight icon Question » | `/icon Question$/` |
| Table créée pendant la prise en anglais dans le sélecteur (« Events Transformed ») | nom d'affichage par défaut | `PUT /api/table/:id {display_name}` dans la scène, juste après l'exécution (`page.request`) |
| Clic sur le nom d'un champ (« Données connectées » > Champs) : édition du nom au lieu du panneau du champ | le nom est un `textbox` | cliquer sur la carte, à droite du nom |
| Croix du panneau « Détails du champ » : clic sur « Fermer la barre latérale » | la croix est un lien, pas un bouton | position : x = largeur − 39, y = titre du panneau |
| Barre latérale du Studio repliée (icônes seules) après une coupe vers une page de table | repli automatique à l'ouverture directe | après chaque chargement : `button /^Ouvrir la barre latérale/` cliqué s'il existe |
| Bulle d'URL de Chrome sur les liens de la barre latérale du Studio | `href` | `MutationObserver` qui déplace `href` en `data-href` (navigation par le routeur, testée) ; un `<a>` sans `href` n'a plus le rôle « link » : viser par texte (`locator('a').filter({hasText})`) |
| « Abonnement actif is true », « ID is not 99999 » (segment, filtres) | traduction 0.65 incomplète | correction à l'affichage (nœuds de texte, `MutationObserver`) |
| Image figée d'une coupe déjà sur la page suivante (page blanche ou page animée sous un zoom d'interface) | l'image retenue à l'ancre peut être postérieure au `goto` | `anchor(a)` puis 250 ms avant le `goto` |
| Ancres non monotones à une coupe dont l'attente ouvre un menu avec `clickAt` | `clickAt` pose ses ancres avant l'ancre de fin de coupe | dans l'attente d'une coupe, `moveTo` + `click()` natif, sans ancre |
| Carte de fin filmée effacée 2,9 s avant la fin | `montage.fondu_fin` par défaut `[durée − 2,9, durée − 2,1]` | `fondu_fin` après la durée (ex. `[318, 319]`) |
| Page animée plein cadre ×1080/849 : bandes de fond et coins de fenêtre sur les côtés | rapport 1429/849 ≠ 16/9 | zoom ×1920/largeur (×1,3436) : 22 px CSS rognés en haut et en bas, contenu à garder hors de ces marges |
| Zooms simultanés à une coupe | `camera()` prend le premier zoom actif de la liste | zooms instantanés `[t, t, fin, fin, …]` aux coupes, triés par début |

## Ajouts v49 (vidéo 061 « How to connect your data source to Metabase », assistant d'installation, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo entièrement sur une fonction Pro (058 « Dependencies » : graphe et diagnostic des dépendances) | édition gratuite : page « Passer à Pro » ; `token-check.metabase.com` refusé par le proxy (pas d'essai Pro possible sans action de l'utilisateur) | demander à l'utilisateur (essai Pro, illustration animée comme 054, ou autre vidéo) ; ici : autre vidéo |
| Deux sessions lancées à quelques secondes d'écart avec « vidéo suivante » | même choix probable | `list_sessions` (sessions en cours, même titre) + `send_message` ; départage : la plus ancienne prend la première vidéo libre ; pousser tôt un commit de réservation |
| L'assistant d'installation ne se rejoue pas (« Salut, … » déjà coché, redirection) | l'utilisateur est créé dès la validation de l'étape 1 | une instance **vierge** par prise (`docker run` de l'image sur un autre port, 45 s, `preparer_donnees.py --reset` de 061) ; `config.json > sans_connexion: true` (moteur.js, générique) ; étapes 1-2 faites pendant la mise en place |
| Saisir un hôte de base de données plausible sans identifiant réel | — | alias dans le conteneur Metabase : `docker exec -u 0 <conteneur> sh -c 'echo "127.0.0.1 db.tacoshop.exemple" >> /etc/hosts'` (réseau hôte) ; rôle PostgreSQL dédié en lecture seule |
| Carte de colonne « Moyenne 8.53 » alors que la table vaut 8,57 | l'empreinte (`fingerprint`) est calculée sur les **10 000 premières lignes** de la table | caler les données sur `SELECT avg(x) FROM (SELECT x FROM t LIMIT 10000)` ; vérifier `GET /api/database/:id/metadata` |
| Totaux exacts de l'original (123 442,68…) avec des prix fixes | une somme tirée au hasard ne tombe pas juste | tirage jusqu'à un reste de ~300 €, puis rendu de monnaie (programmation dynamique) sur les prix ; totaux par plat multiples de leur prix |
| Carte d'infos d'un en-tête (« 6 valeurs distinctes ») absente au survol | `header-cell` fait toute la largeur : le centre de la cellule est à droite de la pastille, la carte ne s'ouvre qu'au survol du libellé | viser `getByTestId('header-cell')…getByText(nom, {exact: true})` |
| Infobulles noires « Hôte », « Port », « Item » au survol | Tooltip Mantine des champs et des en-têtes | `.mb-mantine-Tooltip-tooltip` en `display: none` (MutationObserver) ; les cartes d'infos et infobulles ECharts restent |
| Explorations de l'accueil affichées 6 s trop tôt | synchronisation quasi immédiate (petite base locale) ; l'original attend ~10 s | masquer le bloc (`visibility: hidden`, MutationObserver) jusqu'à l'instant de l'original, puis le révéler entre deux ancres ; attendre sa **présence** (`count()`), pas `isVisible()` (sinon boucle jusqu'au délai) |
| Collage affiché 0,6 s après son ancre, table 0,9 s avant la sienne | sous charge, l'écran est peint plus tard que le changement du DOM (et une attente de texte peut finir après la peinture) | deux `requestAnimationFrame` + 80 ms avant l'ancre ; puis **mesurer** dans le rendu (pixels d'une zone, image par image) et recaler la paire `[t, réel]` dans `anchors.json` : pas de nouvelle prise |
| Planche de vignettes qui « montre » un défaut déjà corrigé | lecture d'une vignette minuscule | confirmer par une image pleine résolution ou une mesure de pixels avant de corriger |
| Fondu par le noir trop faible (luminance 120 contre 5) | voile PNG à alpha 128 | PNG noir opaque, forme courte `[a, b, "noir.png", fondu]` (fondu à l'intérieur de [a, b]) |
## Ajouts v50 (vidéo 059 « New in Metabase 64: Transform indexes, lookback windows, and more », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo entièrement consacrée à une fonction Pro (057 « Library », 058 « Dependencies ») | jeton de l'édition libre : `library: false`, `dependencies: false` (`/api/session/properties > token-features`) ; « Couche sémantique » n'affiche que « Passer à Pro », `/data-studio/transforms/:id/dependencies` → « Nous sommes un peu perdus » | vérifier `token-features` **avant** de commencer ; si toute la vidéo est Pro, demander à l'utilisateur (sauter, illustrer, ou jeton) ; un passage Pro isolé → schéma animé (`cartes.py` de 059) |
| Index d'une transformation créé par l'API introuvable | pas de route `/api/transform/:id/index` | `GET /api/index?transform-id=N`, `POST /api/index/request {transform_id, structured: {kind: "btree", name, unique, columns: [{name, direction}]}}`, `DELETE /api/index/request/:id` ; l'index est créé (statut « En attente » → « Réussi ») ou supprimé **à l'exécution suivante** de la transformation |
| Remise à zéro de la transformation incrémentale | réglages stockés dans `source["source-incremental-strategy"]` (`checkpoint`, champ) et `target` (`type: "table-incremental"`, `target-incremental-strategy: append`) | `PUT /api/transform/:id` avec `source` sans la stratégie et `target.type = "table"` |
| La transformation de l'original est en tête de la liste, la FR en 2ᵉ position | la liste « Transformations » de la 0.65 suit l'**ordre de création** (ni le nom, ni la date de modification) | recréer la transformation qui doit venir en second (`DROP TABLE` de sa table cible d'abord, sinon 409 « Une table portant ce nom existe déjà ») |
| « customer » absent, « Colonnes » de « Créer un index » ne propose que des libellés | la liste affiche les **noms d'affichage** (Client, Pizzeria…) | viser `getByRole('option', {name: 'Client'})` ; le tableau des index montre ensuite le nom technique (`customer`) |
| Option « B-Tree » introuvable par son nom exact | nom accessible = nom + description (« B-Tree Par défaut. Idéal pour… ») | `getByRole('listbox', {name: /Type d.index/}).getByRole('option', {name: /^B-Tree/})` |
| « Fenêtre de lookback » et « Clé de fusion » introuvables par leur libellé | champs nommés « Quantité de lookback », « Unité de lookback », « Clé de fusion » ; la fenêtre de lookback n'apparaît qu'**après** le choix d'un champ temporel | `getByRole('textbox', {name: 'Quantité de lookback'})` etc. |
| Onglets et lignes introuvables par `getByRole('link')` après le retrait des `href` (bulles d'URL) | un `<a>` sans `href` perd le rôle `link` | viser par le texte dans le conteneur (`getByRole('main').getByRole('navigation').getByText('Index')`) ; la navigation au clic reste assurée par le routeur (`pushState` + `popstate`) |
| Retard de 15 s sur un survol « pour écarter le curseur » juste après un clic qui change de page | la cible (ligne cliquée) n'existe plus : `box()` attend 15 s | mesurer la position AVANT le clic, puis `hoverAt(t, null, {xy})` |
| Infobulles « Index », « Paramètres » et nom tronqué d'une ligne après chaque clic | curseur laissé sur l'élément | `hoverAt(t + 0.25, …, {dy: 55})` juste après le clic |
| Cartes du montage en avance de 0,55 à 0,9 s | dans `composer.py`, `debut` est la **fin** du fondu d'entrée (fondu sur [debut − fondu_entree, debut]) | `debut` = instant de l'original où la carte est pleine |
| Zoom sur une section en bas de page : champs coupés au bas du cadre | mise en page FR plus haute ; point « auto » = curseur | point fixe explicite au **bas de la fenêtre** (y = hauteur du viewport), comme le point de l'original au pied de la fenêtre |
| Fin de l'original au noir (150,05-150,2) absente | `fondu_fin` après la durée | carte `noir.png` (`debut` 150,2, `fondu_entree` 0,15) |

## Ajouts v51 (vidéo 074 « New in Metabase 55: Keyboard shortcuts everywhere », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| 4 à 5 s de retard pendant un défilement de liste à la molette (prise réelle) ; rien en `--debug` | `page.mouse.wheel` sous Xvfb en mode fenêtré : chaque cran peut attendre ~1 s | défiler par la page : `element.scrollTo({top, behavior: 'smooth'})` dans un `evaluate` (`defiler()` de `projets/new-in-metabase-55-keyboard-shortcuts-everywhere/scenes.js`) |
| Raccourci clavier : l'écran change 0,3 à 0,6 s après l'instant de l'original (onglets de tableau de bord, fenêtres) | ancre posée à l'appui de la touche ; Metabase rend l'onglet, ou ouvre la fenêtre en fondu, plus tard | `touches(t, ks, pret)` : ancre `t − 0,05` avant la dernière touche, attente du nouvel état (`tab` `selected`, graphiques dessinés, dialogue visible), deux `requestAnimationFrame`, puis ancre `t` = instant où l'original **affiche** le résultat |
| Encore +0,2 s sur l'apparition des fenêtres Mantine et sur le changement de liste des catégories, malgré l'ancre « écran peint » | latence entre le DOM peint et l'image capturée par x11grab (fondu d'apparition compris) | mesurer à 10 i/s sur un rendu (bandes original/FR), puis avancer ces ancres d'autant (`LAT = 0.2`) ; les onglets du tableau de bord, eux, tombaient juste |
| Détection automatique des changements d'écran (différence d'images) inutilisable pour la QA | les zooms et le flou de mouvement bougent toute l'image | bandes d'images à 10 i/s côte à côte (original au-dessus, FR en dessous), lues à l'œil |
| « BAM » d'une réplique 1,2 s après l'action | réplique « Créer un modèle ? C puis M… et hop ! » plus longue que le créneau | `silencedetect` sur `voix_fr.wav`, puis segments déplacés en raccourcissant les silences internes. Rendre le temps gagné **après** le clip, pour garder la durée totale et la réplique suivante. Aucun crédit |
| Plusieurs sessions « vidéo suivante » lancées en même temps proposent des répartitions contradictoires | chacune calcule la sienne | pousser tôt `projets/<slug>/RESERVATION` sur `main` ; la réservation poussée la plus ancienne l'emporte ; vérifier les vidéos Pro (`token-features`) avant de réserver |
## Ajouts v52 (vidéo 072 « New in Metabase 51: Multiple time breakouts », Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Bulle d'URL de Chrome au clic sur « Nouveau » → « Question », même avec `href` raccourci ou retiré pendant l'approche | la bulle reste affichée après la navigation si le `href` est remis avant le clic | les éléments du menu « Nouveau » naviguent par le routeur (onClick) : **retirer le `href` pour de bon** (`e.removeAttribute('href')`), le clic navigue quand même (testé) |
| « Mois de l'année », « Jour de la semaine », « Heure de la journée » introuvables dans le sous-menu temporel | 0.65 : liste courte (Minute → Année), le reste derrière un **bouton** « Plus… » (pas un `menuitem`) ; apostrophe typographique `’` | `getByRole('button', {name: /^Plus…/})` puis `getByRole('menuitem', {name: 'Mois de l’année'})` ; le sous-menu s'ouvre par le bouton « Compartiment temporel » (« par mois ») de la colonne, pas au survol (0.51) : cliquer ce bouton **à l'instant où l'original ouvre le sous-menu** (QA : +0,5 à 0,75 s sinon) |
| « concernées▯? », « colonne▯… », « couleur▯: » dans les options de mise en forme conditionnelle | traduction 0.65.6.2 : caractères nuls (`\u0000e9` = é, `\u0000` = espace insécable) et de contrôle (`\u0003`) | `corrigerTraduction` générique (`projets/new-in-metabase-51-multiple-time-breakouts/scenes.js`) : `\u0000XX` → caractère, lettre`\u0000`lettre → `’`, `\u0000` avant `?!:;` → espace fine, autres caractères de contrôle → espace insécable |
| Fenêtre en fondu 2,9 s avant la fin alors que l'original garde l'écran | `fondu_fin` absent : `composer.py` prend [DUR−2,9 ; DUR−2,1] par défaut | `"fondu_fin": [DUR+0,6, DUR+1,1]` quand l'original finit sur l'interface |
| Heures « 12:00 AM … 11:00 PM » dans un tableau croisé français | format d'heure par défaut | `PUT /api/setting/custom-formatting {"value": {"type/Temporal": {"time_style": "HH:mm"}}}` (dans `preparer_donnees.py`) |
| Couleur de la palette de mise en forme conditionnelle | pastilles nommées par leur code | `getByRole('button', {name: '#A989C5'})` (violet, 3ᵉ de la 1ʳᵉ rangée) ; la barre « Couleurs » est un `div role=button` : `getByText('Couleurs').locator('xpath=following::*[@role="button" or self::button][1]')` |
## Ajouts v53 (vidéo 071 « Metabase demo: See Metabase in action in 5 mins », instance vierge, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Fenêtre « Saved! Add this to a dashboard? » (Yes please! / Not now) absente | 0.65 : notification « Enregistré » avec un bouton « Ajouter ceci à un tableau de bord » | « Not now » = rien (curseur hors du contenu) ; « Yes please! » = clic sur le bouton de la notification → « Ajouter cette question à un tableau de bord » → « Nouveau tableau de bord » → nom → « Créer » → « Sélectionner » |
| « Which collection should this go in? » → « + New collection » introuvable | 0.65 : clic sur « Où souhaitez-vous enregistrer ceci ? » → fenêtre « Sélectionner une collection ou un tableau de bord » avec « Nouvelle collection » en bas, puis « Sélectionner cette collection » (étape en plus) | ancre après la fermeture de la fenêtre de choix (`anchor(T.selection + 0,15)`) et après la fermeture de « Enregistrer… » : sinon la roue de « Sauvegarder » s'étire de 1 s au montage (QA) |
| La 3e question (issue d'un clic sur la carte) ne propose pas de nom | question dérivée : « Remplacer la question d'origine » coché par défaut | clic sur « Enregistrer en tant que nouvelle question » avant le nom ; ne pas poser l'ancre d'ouverture après ce clic (ancres non monotones) |
| Après « Ventiler par… » → Category sur une carte, carte grise au lieu de barres | 0.65 garde l'affichage « carte » de la question d'origine | « Visualisation » → « Barres » (icône, `dy: -36`) → « Terminé », au moment où le curseur de l'original descend vers ce bouton |
| Texte d'axe ECharts introuvable par `locator('main svg text').filter({hasText})` (délai dépassé alors que le graphique est affiché) | `waitFor` visible sur un `text` SVG | `waitForFunction(() => [...document.querySelectorAll('main svg text')].some(e => e.textContent.trim() === 'Gizmo'))` |
| Filtre « Time » → « Relative Date » de l'original | 0.65 : « Sélecteur de date » ajoute directement un filtre « Date » ; le type est l'« Opérateur de filtre » du volet | `getByText('Opérateur de filtre').locator('xpath=following::input[1]')` puis `option /^Date relative/` |
| Connexion automatique du filtre faite en `--debug`, **pas** dans la prise réelle (2 prises sur 3) : la courbe n'est pas filtrée sur « Cette année » | notification asynchrone ; « Terminé » cliqué avant qu'elle agisse | attendre 4 s que la carte à relier n'ait plus de « Sélectionner… », sinon la relier à la main (repli journalisé) ; vérifier l'image après « Sauvegarder » |
| Bulle de téléchargement de Chrome (en anglais) après « Exporter l'onglet en PDF », malgré `HTMLAnchorElement.prototype.click` neutralisé | 0.65 déclenche le lien par `dispatchEvent(new MouseEvent('click'))` | neutraliser aussi `EventTarget.prototype.dispatchEvent` pour les liens `download` / `blob:` (et `window.open` d'un `blob:`) ; fermer la notification « Terminé ! » de Metabase quand l'original n'en montre pas |
| Infobulle d'un État après « Sauvegarder » (curseur resté à la place du bouton, au-dessus de la carte) | la fenêtre se ferme, la carte est dessous | `hoverAt` juste après l'enregistrement vers une zone vide sous la carte, puis approche du Texas **par le bas** (golfe : aucun État) |
| Centre du Texas faux dans la prise (juste après « Visualiser »), juste en `--debug` | carte encore en train de se mettre en place pendant la mesure | mesurer à l'instant prévu (`at(t)`), répéter jusqu'à deux mesures identiques ; Texas = plus grand chemin du centre-sud de la carte (pas de balayage au survol : il serait filmé) |
| Pointe du curseur visible dans le coin de la fenêtre avant son entrée | le curseur ne peut pas sortir du viewport | `#__fakecur` en `visibility: hidden` jusqu'à l'instant d'entrée de l'original |
| Encart « Vous voulez utiliser l'IA ? » sur « Tout est prêt ! » ; « Aujourd''hui » dans le sélecteur de date relative | 0.65.6.2 (IA ; apostrophe doublée de la traduction) | masqué (MutationObserver, comme 061) ; nœuds de texte corrigés `''` → `'` |
## Ajouts v54 (vidéo 075 « New in Metabase 57: Metabase documents », Metabase 0.65.6.2 édition libre)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo 060 « Schema viewer » entièrement Pro | `token-features > schema-viewer: false` ; « Explorateur de schéma » n'affiche que « Passer à Pro » ; idem 063 (`content_verification`), 064 (`cache_preemptive`), 066 (`metabot-v3`) | sauter (choix de l'utilisateur pour 057/058) ; vidéos libres restantes au 20/11 : 062, 071, 072, 074, 075, 077 |
| Import CSV : « 37.50 » importé en **texte** (`avg(character varying)` en erreur) | réglage `custom-formatting` français (`number_separators ", "`) déjà posé : l'import lit la virgule comme décimale | importer avec `".,"`, puis remettre `", "` (`preparer_donnees.py` de 075) ; en-têtes passés en casse de titre (« Montant D'achat ») : `PUT /api/field/:id {display_name}` + `result_metadata` et nom du modèle |
| Document créé par l'API affiché avec « Sauvegarder » dès l'ouverture | contenu ProseMirror non normalisé | `_id` sur paragraphes, titres, `blockquote`, `bulletList` ; `cardEmbed` avec tous ses attributs (`stored_result_id`, `sort`, `chart_href`, `child_target_id`, `host_data`) ; paragraphe vide sans `content` ; cartes du document dans `cards: {"-1": {...}}` (ids négatifs) |
| Réglages de graphique sans effet (carte du monde au lieu des États-Unis) | `graph.dimensions`, `map.dimension` attendent le **nom technique** de la colonne (`etat`), pas le nom affiché | lire `fields[].name` dans `query_metadata` |
| La remise à zéro supprimait le modèle importé | modèle rangé dans la collection des questions à nettoyer | exclure `type == "model"` et l'id du modèle |
| Liste « Graphique » du menu « / » vide pour le compte neuf | elle montre les éléments **consultés** (`views`), pas les `selections` de `POST /api/activity/recents` (et `model: "dataset"` → 500) | ouvrir le modèle et les questions dans le navigateur avant `anchor(0)` |
| Menu « / » coupé en bas de la fenêtre | il s'ouvre toujours vers le bas en 0.65 (vers le haut dans l'original) | placer la ligne « / » vers y = 300 et recaler le point fixe du zoom ; bas de fenêtre au bas du cadre si `oy + py + f·(VH − py) ≥ 1080` |
| Après Échap, le second « / » ne rouvre pas le menu (« // ») | 0.65 garde le « / » | Retour arrière après Échap |
| Entrée après « H1 » : titre effacé, ou ligne « / » et graphique **au-dessus** du titre (intermittent) | la sélection de ProseMirror suit le clic sur « H1 » avec retard ; flèche + Fin ou sélection posée dans le DOM ignorées | clic de souris en fin de titre, **350 ms**, Fin, Entrée ; vérifier que la ligne vide suit le titre (sinon `throw`) |
| Glisser une carte de document : curseur figé ~0,6 s puis saut, pas d'image de glissement | drag HTML5 natif : plus de `mousemove` ; Chromium sous Xvfb n'affiche pas l'image du drag ; la session démarre après quelques px | `cursor.js` suit `drag`/`dragover` (générique) ; amorce (appui + 2 petits déplacements) avant l'ancre ; copie translucide de la carte sur `dragstart`/`dragover` (`fantome()` de 075 : la cible est l'enveloppe `.node-cardEmbed`, **parente** de `[data-testid=document-card-embed]`) |
| Poignées de redimensionnement et de séparateur introuvables | pas de nom accessible | élément dont `getComputedStyle().cursor` vaut `row-resize` (sous la carte, 64×4) ou `col-resize` (entre deux cartes, 4×64) |
| Ancre « graphique créé » 1,2 s trop tôt | le squelette de chargement est aussi en `svg path` | attendre un libellé d'axe (`svg text`), puis 2 `requestAnimationFrame` |
| Infobulle d'une barre affichée 2 s trop tard alors que l'ancre est juste | prise en retard : arrivée et action suivante simultanées en temps réel, l'attente est comprimée à rien | après le survol : micro-mouvement, **350 ms réels**, puis une ancre (l'infobulle est peinte avant) |
| Commentaire posé sur le mauvais bloc | les icônes « Commentaires » (liens) sont par bloc ; un graphique n'en a pas | viser l'icône du **titre** (centre vertical le plus proche) |
| Utilisateurs des prises précédentes (« Camille Laurent » ×N) et exemples anglais dans la liste des mentions | comptes neufs par prise ; collection « Examples » | `DELETE /api/user/:id` des comptes `metabot…@example.com` au `--reset` ; collection « Examples » archivée |
## Ajouts v55 (vidéo 062 « How Metabase works with your database », tableau lumineux, Metabase 0.65.6.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Présentatrice qui dessine un schéma au feutre lumineux pendant 80 % de la vidéo | face cam : rien à rejouer dans Metabase | schéma animé HTML (`projets/how-metabase-works-with-your-database/anim/anim.html`) : traits SVG tremblés (Catmull-Rom), lueur `feGaussianBlur`, textes Caveat révélés par `clip-path`, chaque élément tracé à l'instant relevé (4 i/s) ; gestes → `montrer:` (surbrillance + halo), trajets → `flux:` (point lumineux sur la flèche) ; plein cadre au montage par un zoom ×(1080 / hauteur de fenêtre) autour du centre |
| Interface FR 6 % plus grande que l'original | `fenetre_ref` du storyboard mesurée avec l'**ombre** de la fenêtre (1610×933 au lieu de 1518×844) | mesurer le **blanc** de la fenêtre sur plusieurs plans non zoomés (pixels ≥ 250) ; viewport = taille mesurée, dpr = 2400 / largeur |
| Première image de chaque passage au cadrage du plan précédent (plein cadre du schéma sur Metabase, ou zoom absent) | borne de zoom posée **exactement** sur l'instant de coupe : `camera()` prend le 1er zoom actif, l'ancien couvre encore l'image de la coupe | caler les bornes sur la grille 30 i/s : `(ceil(30·t) − 1)/30 + 0,01` (`construire_montage.py` de 062) |
| Tout ce qui est peint arrive 0,27 s après son ancre (spinner étiré au montage) | latence de peinture / capture sous charge, uniforme | corriger au montage : `--t0` = `raw.mkv.t0` + 0,27 (mesuré sur un changement d'écran connu), pas d'attente ajoutée dans chaque ancre |
| Deux agents font chacun des essais `--debug` / `--record` sur le même projet | `moteur.js` ne lisait que `config.base` ; `anchors.json` et `fresh_user.txt` écrits dans le dossier du projet | `MB_BASE=http://localhost:300N` (moteur.js, générique) + `MB_USER` ; prises du sous-agent sur une **copie** du projet ; un écran Xvfb par agent |
| Ligne « Joindre des données » centrée dans un carnet ouvert par URL | `align-items: center` ajouté après le rendu | `align-items: flex-start` reposé toutes les 150 ms (`scenes_mb.js` de 062) |
| Question SQL ouverte par URL non exécutée, éditeur plus bas (256 px au lieu de 304) | 0.65 | tirer le bord bas de l'éditeur, puis exécuter, pendant la mise en place |
| Carnet ouvert par URL sans étape « Résumer » | requête sans agrégation | cliquer le bouton « Résumer » pendant la mise en place |
| Infobulle « Masquer le SQL » qui reste après le clic | focus | `blur()` juste après |
| `goto` vers la même page avec un autre `#` : rien ne change | pas de rechargement | `reload()` dans la mise en place de la coupe |
| Jours du calendrier introuvables / en double | `button "2 mars 2026"` ; jours hors du mois dupliqués et cachés | `.filter({ visible: true })` |
| Voix FR finie 2 à 4 s avant l'action qu'elle annonce | réplique longue, texte FR plus court que l'anglais | découper le clip payé au creux d'énergie entre deux mots (Whisper `word_timestamps` + RMS 10 ms) et poser la 2ᵉ partie à l'instant de l'action : aucun crédit |
## Ajouts v56 (vidéo 077 « New in Metabase 60: Visualization improvements », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| « Split series into panels » introuvable (ni à l'écran ni dans le glossaire) | 0.65 : même réglage `graph.split_panels`, renommé « Stack series » / « Empiler les séries » (onglet « Affichage ») | chercher la clé du réglage dans le bundle JS (`unzip metabase.jar 'frontend_client/app/dist/*'`, `grep graph.split_panels`) avant de conclure qu'une fonction a disparu |
| « Figer les colonnes / lignes » cochés mais rien n'est figé | 0.65.6.3 : champs « Nombre de colonnes / lignes à figer » **vides** par défaut (l'original affichait 4 et 2) | clic dans le champ et `keyboard.type('4')` juste après l'interrupteur (étape en plus, pendant le passage du curseur de l'original sur le champ) |
| Défilement vertical du tableau absent de la prise (présent en `--debug`) | mesure de la hauteur de ligne par `Math.round(top)` des cellules : à dpr 1,58 deux cellules d'une même ligne arrondissent différemment → 1 px | valeur bornée (20-60 px), repli 36 px ; en mode fenêtré, `scrollTo({…, behavior: 'instant'})` axe par axe (le conteneur défile en douceur : une affectation `scrollTop` relance une animation et le défilement suivant fige l'autre axe) |
| Interrupteur du tableau basculé ~0,9 s après le clic (prise réelle) | nouveau rendu de 2 000 lignes à chaque réglage | ancre après `getByRole('switch', {name, checked: true})` + `peint()` (2 rAF + 80 ms) |
| Contenu d'onglet du volet de réglages ancré trop tôt | les panneaux d'onglets inactifs restent dans le DOM : `waitFor` sur leur contenu rend la main tout de suite | attendre `getByRole('tab', {name, selected: true})` |
| États (popover, barres, aires) 0,3-0,5 s après l'original au montage malgré des ancres « peintes » | latence de capture ≈ 0,13-0,2 s, puis l'ancre suivante (déjà en retard) comprime l'intervalle | `--t0` = t0 + 0,2 (fichier ; `--t0` attend un **chemin**, pas un nombre), comme v55 |
| Popover d'une série (« … » du volet Données) | `dialog` avec `button "line icon" / "area icon" / "bar icon"` sous « Type d’affichage » ; « Échap » le ferme sans fermer le volet | `getByRole('listitem', {name: série}).getByRole('button', {name: 'ellipsis icon'})` |
| Planches `planches.sh` à 2 s décalées d'≈ +1 s | déjà noté (v4) : rappel, l'analyse mesure avec `-ss` exact | — |

## Ajouts v57 (vidéo 057 « New in Metabase 59: Library », fonction Pro illustrée avec de vrais composants, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Fonction Pro à montrer (Bibliothèque) et l'utilisateur choisit « illustrer » | jeton de l'édition libre | recomposer l'écran Pro dans la page filmée à partir de composants réels capturés ailleurs (« Extraits SQL » = arborescence de la Bibliothèque, sélecteur de données = fenêtre de publication), libellés officiels de fr.json, badge « Illustration · Metabase Pro » (`projets/new-in-metabase-59-library/illus.js`) |
| `<style>` ajouté sans effet, `sheet` à `null` ; clone HTML sans largeurs ni marges | **CSP** de Metabase : `style-src 'nonce-…'`, `style-src-attr 'self'` | `style.nonce` = nonce d'un `<script>`/`<style>` existant (`el.nonce`) ; attributs `style` réappliqués par le CSSOM (`el.style.cssText = el.getAttribute('style')`) |
| Clone mis en page de travers (colonnes écrasées, en-tête sur la 1ʳᵉ ligne) | classes `__m__-rNN` de Mantine numérotées par page : collision avec celles de la page filmée | renommer `__m__-` → `illm-` dans le HTML ET dans les `<style>` capturés |
| Classes CSS d'un modèle sans effet | feuilles de style chargées à la demande par page (`link[rel=stylesheet]` différents) | capturer les `href` des pages modèles et ajouter les `link` manquants dans la page filmée |
| Page d'arrivée invisible après une page illustrée (prise perdue) | React réutilise le conteneur masqué (`display: none`) pour la route suivante | avant de naviguer : rétablir `display` mais `visibility: hidden`, attendre la nouvelle page (`state: 'attached'`), puis rendre visible |
| Une image de la page Pro « Passer à Pro » entre deux écrans | masques retirés avant la navigation | naviguer d'abord, retirer les masques après l'affichage de la page d'arrivée |
| Attente de 15 s sur « Rechercher des tables » | c'est un `placeholder`, pas un texte | `getByPlaceholder(…)` ; puis attendre le contenu (dernière ligne de l'arbre) avant l'ancre, sinon squelettes visibles |
| Icône géante dans un clone | `width="1rem"` → `+"1rem"` = NaN | `parseFloat`, taille par défaut 16, posée aussi en `style.width/height` |
| Fenêtre clonée haute de 540 px malgré `height: auto` | `flex: 0 0 540px` dans un conteneur en colonne (la base flex devient la hauteur) | ne régler que `width` |
| Bandes bleues en haut / à droite pendant un palier de zoom (fenêtre flottante sur fond) | point fixe trop près du bord | zone sans bande : [f·x0/(f−1), (f·(x0+l)−W)/(f−1)] × [f·y0/(f−1), (f·(y0+h)−H)/(f−1)] (RETEX §63) |
| `rm` / `.remove()` dans une commande shell (heredoc Python ou JS) refusée par le contrôle de sécurité | le contrôle lit le code comme une suppression de fichiers | éditer le code avec l'outil d'édition, lancer les essais depuis un script versionné à part |

## Ajouts v58 (création originale « Partager un tableau de bord par lien public », sans vidéo d'origine, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Pas de vidéo d'origine : ni transcription, ni instants, ni planches | création | `storyboard.json` écrit à la main (phrases `t`/`fin`/`texte_en` d'intention avec libellés anglais officiels, actions) ; `glossaire.py` et `contexte_ecran.py` l'acceptent ; après la voix, recaler les clics sur l'horodatage par mot (Whisper `medium`) |
| Infobulle « Part » au survol du bouton de partage | traduction 0.65.6.3 de « Share » | `addInitScript` + `MutationObserver` : texte de `.mb-mantine-Tooltip-tooltip` « Part » → « Partager » (et ne jamais citer « Part ») |
| Montrer un lien public « sans être connecté » | une 2ᵉ fenêtre headed s'ouvre ailleurs et n'est pas capturée | même fenêtre : `cookies()` sauvegardés, `clearCookies()`, `goto` du lien ; `addCookies()` pour revenir ; badge de montage « Navigation privée » |
| Bulle d'URL au survol de « Appli principale » (menu du compte), du menu de gauche de l'administration, des radiographies de l'accueil, des liens de la liste des liens publics | liens `href` | `href` → `data-href` pour `a[href*="/admin"], a[href*="/public/"], a[href*="/auto/"], a[href="/"]` ; le routeur navigue quand même (repli `goto` prévu, jamais utilisé) ; viser par `locator('a').filter({hasText})` |
| `.echarts-for-react` introuvable sur un tableau de bord public | classe absente en vue publique | attendre un chiffre clé (`getByRole('heading', {name: '67,863'})`) puis 3 s |
| Filets noirs de 2 px sur les bords de la carte de fin | `fin_fond.png` / `fin_uni.png` de 077 : colonnes 0-1 et 1918-1919 quasi noires | repeindre ces colonnes avec la couleur du fond (`cartes.py` de `share-a-public-link`) |
| Adresse « metabot…@example.com » dans le menu du compte filmé | `nouvel_utilisateur.py` | `config.utilisateur.email_prefixe` (ex. `admin.demo`) |

## Ajouts v59 (création originale « L'éditeur SQL de Metabase », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Prise « TERMINÉ » mais seul `raw.mkv.t0` existe, pas de `raw.mkv` | zone de capture hors de l'écran : viewport 810 × dpr 1,6667 + barre 87 × 1,6667 = 1 495 px > Xvfb 1 488 ; ffmpeg s'arrête, la scène continue | `Xvfb :99 -screen 0 2400x1600x24` ; `moteur.js` échoue maintenant tout de suite (générique) |
| Autocomplétion SQL : Entrée insère « ORDER » au lieu de la table | la liste de « ord » commence par ORDER (mot-clé), puis ORDERS (Table), ORDINALITY | `getByRole('option', {name: /^ORDERS\s*Table/})`, flèche bas jusqu'à `aria-selected="true"`, puis Entrée |
| « Barres » : graphique gris « Cliquez sur ⚙ en bas à gauche… » | colonne numérique sans type sémantique (QUANTITY) : pas de dimension automatique ; une clé étrangère (PRODUCT_ID) est prise, mais en axe linéaire | roue des options de « Barres » (la plus haute `.Icon-gear` visible du volet), « Axe X » = `textbox "Sélectionnez un champ"` → `option "QUANTITY"`, puis la croix de QUANTITY dans l'axe Y (`button /QUANTITY ellipsis icon close icon/` → `close icon`) |
| Bouton « Auto-format » sans effet, infobulle en anglais | 0.65.6.3, requête SQLite | ne pas le montrer |
| Panneau de référence : « orders » introuvable | tables affichées en majuscules (ORDERS) dans la base d'exemple SQLite | `getByText('ORDERS', {exact: true})` dans le `complementary` « 8 tables » |
| Bouton « Enregistrer » introuvable sur une nouvelle question SQL | il s'appelle « Sauvegarder » ; la fenêtre « Enregistrer une nouvelle question » | `getByRole('button', {name: 'Sauvegarder', exact: true})` |
| Bandes de fond bleu pendant un zoom à point fixe | la zone sans bandes rétrécit quand le facteur baisse (×1,6 : x CSS ≥ 240, y ≥ 143 ; ×1,8 : x ≥ 180, y ≥ 107 pour une fenêtre 1600×900 à (160, 95)) | recalculer la zone (RETEX §63) pour CHAQUE facteur |
| Bulles d'URL de Chrome juste après la carte de titre | curseur garé sur une carte de l'accueil (lien), trajet sur les radiographies | garer le curseur sur une zone vide sans lien (sous « Personnaliser ») |

## Ajouts v60 (création originale « Les métriques dans Metabase », sans vidéo d'origine, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| La page « Métriques » montre encore la métrique de la prise précédente (doublon, description « Une métrique ») | un `DELETE /api/card/:id` ne retire pas l'entrée de l'index de recherche, que la page « Métriques » lit | après les suppressions du `--reset` : `POST /api/search/re-init`, puis attendre que `GET /api/search?models=metric` ne la liste plus (`preparer_donnees.py` de `what-is-a-metric`) |
| `GET /api/search?archived=true…` → 500 | 0.65.6.3 | `GET /api/card?f=archived` |
| Bulle d'URL de Chrome (« localhost:3000/metric/19 ») au survol de tout lien : barre latérale, « Explorer », « Question » du menu « + Nouveau », lignes des listes ; ≈ 9 s au total | Chromium n'a pas d'option pour la masquer | **générique** : `"sans_bulle_url": true` dans `config.json` → `outils/enregistrement/sans_bulle_url.js` retire le `href` pendant le survol (gardé dans `data-href-masque`, `role="link"` ajouté : `getByRole('link')` reste valide), le remet au clic (phase de capture) puis le retire à nouveau ; aucun sélecteur à changer |
| Survol d'une barre en quittant « Visualiser » : infobulle et barres atténuées | trajet du curseur au-dessus du graphique | laisser le curseur sous l'axe jusqu'au geste suivant |
| La section « Métriques » du sélecteur d'agrégation s'ouvre sous le curseur, qui surligne « Nombre de commandes » | la liste se déplie sous le point cliqué | `hoverAt` immédiat (0,15 s) sur l'élément visé avant le clic |
| « Métriques » lu à peu près « Métric » dans « Retrouvez-la dans Métriques… » (Whisper `medium`) ; « métrique » au milieu d'une phrase est correct | nom seul, cité comme un libellé | `texte_oral` « la liste des métriques » (une régénération) |
| Le signe « ≠ » et « Σ » s'affichent en carré dans les cartes | absents de Lato | dessiner « ≠ » au trait ; éviter « Σ » |
| Zoom à point fixe sur une fenêtre flottante : bande de fond en haut | point trop haut | pour un facteur f et une fenêtre posée à y₀ px du cadre, garder P_y ≥ f·y₀/(f−1) (≈ 430 px pour f = 1,4, y₀ = 123) |
## Ajouts v61 (vidéo 039 « Dashboard subscriptions get PDF attachments », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| L'original montre l'e-mail reçu dans Gmail et le PDF joint | rien à rejouer dans Metabase ; Gmail est une marque tierce | `smtp_capture.py` (aiosmtpd qui **enregistre** les `.eml`, port 1025, à la place du SMTP factice) + messagerie web **neutre** servie par `page.route` sur l'origine de Metabase, qui affiche le **vrai** e-mail (images `cid:` → fichiers) et le **vrai** PDF (pages PNG) : `projets/whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments/messagerie/` |
| L'e-mail de « Envoyer l'e-mail maintenant » n'arrive que ≈ 30 s après le clic | le PDF est rendu côté serveur | e-mail produit par le passage `--debug` (même nom d'utilisateur que les prises : `config.utilisateur`), puis `construire.py` ; la prise montre ces données |
| **Deux curseurs** dans la page qui contient un `<iframe srcdoc>` | `cursor.js` est un script d'init : il se crée aussi dans chaque cadre | `#__fakecur{display:none!important}` dans le document du cadre |
| E-mail et PDF d'abonnement avec descriptions de questions, colonnes, nombres et dates en anglais | le serveur rend le contenu tel quel | traduire `description` des questions et `display_name` des champs (`PUT /api/field/:id`) ; `custom-formatting` avec `type/Number` **et** `type/Temporal` (`date_style` « D MMMM, YYYY », `time_style` « HH:mm ») ; restent en anglais : gabarit (« Sent by », « vs. previous quarter », « Goal ») |
| Un 2ᵉ destinataire (« Metabot Demo ») ajouté au clic qui ferme la liste | le texte de recherche « Demo » reste dans le champ et l'option en surbrillance est ajoutée à la perte du focus (prise seulement, pas en `--debug`) | taper un préfixe qui ne correspond qu'au destinataire voulu (« DemoB ») ; contrôler le champ sur une image de `raw.mkv` |
| Image presque blanche juste après une coupe vers une autre page, pendant un zoom | le zoom de la page précédente se relâche avec son point fixe sur une zone vide de la nouvelle page | finir le zoom à la coupe et en poser un autre, entrée instantanée, point fixe sur l'élément utile de la nouvelle page |
| Original filmé en navigateur plein écran (barres macOS, onglets, adresse, face cam) | — | page seule plein cadre : viewport 1600×900 dpr 1,5, `fenetre_largeur` 1920, `fenetre_haut` 0 ; zooms à point fixe en px CSS |
| « Set filter values for when this gets sent » absent | choix des valeurs de filtre d'un abonnement = Pro (`dashboard_subscription_filters`) | l'édition libre affiche « Valeurs de filtre » en lecture seule : le montrer tel quel, la voix n'en parle pas |
## Ajouts v62 (vidéo 033 « New in Metabase 55: Boolean filters on dashboards », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Légende « 0 / 1 » et couleurs bleu/vert sur l'anneau d'une colonne booléenne (« false / true » rouge/turquoise dans l'original) | la base d'exemple SQLite stocke les booléens en entiers | `pie.rows` dans `visualization_settings` : clés `"0"`/`"1"`, `name` « faux »/« vrai », `color` `#EF8C8C`/`#98D9D9` (`preparer_donnees.py` de 033) ; le filtre Booléen, lui, affiche bien « Vrai / Faux » et filtre correctement |
| Infobulle « Discuter avec Metabot (Ctrl+E) » juste après « Sauvegarder » d'un tableau de bord | le bouton Metabot apparaît sous le curseur en sortie d'édition | écarter le curseur dans la marge dès le clic (`hoverAt(t + 0,15, null, {xy}, {dur: 0.15})`), **arrivée avant l'ancre de fin d'enregistrement** sinon ancres non croissantes |
| Infobulle « faux 2,031 100 % » au centre de l'anneau après « Ajouter un filtre » | le bouton du popover est au-dessus de l'anneau : la carte se redessine sous le curseur | quitter l'anneau juste après le clic (`hoverAt` 0,3 s vers un point de repos à gauche de la carte, hors du graphique), **avant** d'attendre le rechargement |
| Panneau, popover, notification ≈ 0,3 à 0,5 s après l'original malgré des ancres « peintes » | latence de capture ≈ 0,12 s étirée par l'ancre suivante (déjà vu v55/v56) | rendu avec `--t0` = contenu de `raw.mkv.t0` + 0,12 (fichier) : pas de nouvelle prise |
| Ancre ajoutée dans le scénario plus tôt que l'ancre précédente (prise déjà faite) | `hoverAt(24.1)` puis `anchor(24.0)` | retirer l'entrée fautive d'une copie d'`anchors.json` et rendre avec `--anchors` ; corriger le scénario pour la prise suivante |
| Habillage de l'original (volet qui s'ouvre, éléments qui grandissent) sans outil d'animation dans `composer.py` | — | suite de calques PNG courts dans `montage.cartes` (un par 1/15 s, `fondu` 0) : volet bleu en 14 images, vignettes et disque en 8 ; texte manuscrit en `revelation: "gauche_droite"` (`cartes.py` de 033) |

## Ajouts v63 (vidéo 082 « Metabase 0.37 dashboard interactivity », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Clic sur un lien « destination personnalisée → tableau de bord » : page d'erreur Chrome | `configurer_metabase.py` règle un `site-url` factice (joli lien public) ; la 0.65 construit le lien absolu sur ce domaine | `PUT /api/setting/site-url` = URL de l'instance dans `preparer_donnees.py` (sauf vidéo de partage public) |
| Retour vers le tableau de bord 1 : les filtres de la visite précédente (Widget, CA) sont restaurés, l'original revient sans filtre | la 0.65 mémorise les dernières valeurs de filtre **par utilisateur** | lien Markdown avec tous les paramètres vides (`/dashboard/3?categorie=&etat=…`) |
| Destination « URL » externe : nouvel onglet (fenêtre parasite à l'enregistrement), site injoignable depuis le conteneur | Metabase crée un `<a target=_blank>` et appelle `HTMLAnchorElement.click()` (pas `window.open`) | surcharger `HTMLAnchorElement.prototype.click` dans la page juste avant le clic : page locale (`page.route`) dans une **iframe plein écran** `pointer-events:none` ; le « retour » retire l'iframe, la position de défilement est conservée ; masquer `#__fakecur` dans l'iframe (cursor.js y est injecté aussi) |
| « Ignorer vos modifications ? » à la sortie du mode édition alors que l'original sort directement | le choix du panneau « Comportement au clic » a été effacé (croix), même si on annule le panneau | `MutationObserver` qui masque la fenêtre et clique « Ignorer les modifications » dès son apparition |
| Défilement de la page absent : c'est le tableau sous le curseur qui défile | `mouse.wheel` va à l'élément survolé | faire défiler le **conteneur** du tableau de bord en JS (`scrollTop` animé, premier ancêtre défilant d'une `dashcard`) |
| Étiquette d'axe ECharts introuvable par `^Widget$` | le texte SVG vaut « ␠Widget␠ » | regex `^\s*Widget\s*$` ; attendre l'étiquette (`waitFor`) : après « Annuler » l'édition, le graphique est redessiné (prise 1 perdue) |
| Mode édition / panneau 0,5-0,75 s en retard sur l'original | ancre posée dès que le DOM change, la peinture suit sous charge | `ancrePeinte(t)` : deux `requestAnimationFrame` avant `anchor(t)` ; puis `--t0` + 0,2 s (latence de capture) |

## Ajouts v64 (vidéo 079 « New in Metabase 59: AI SQL Generation in OSS », IA réelle, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo source Apify : 11,2 s d'image pour 98 s de son (`planches.sh` ne donne que 11 images, 0 zoom) | téléchargement Apify défectueux (le sha256 = oid LFS : Git n'y est pour rien) | `ffprobe -select_streams v:0 -count_packets` ; relancer l'acteur pour la seule vidéo (entrée de l'exécution précédente dans son `INPUT`) |
| Clé d'API transmise dans une notification automatique : écriture dans un fichier refusée par le classificateur | la consigne ne vient pas d'un message tapé par l'utilisateur | ne pas contourner : `AskUserQuestion`, puis clé passée une fois à `PUT /api/setting/llm-anthropic-api-key` sur l'entrée standard, sans sortie ; `git grep -nE "sk-an[t]-"` avant commit |
| Metabase n'atteint pas `api.anthropic.com` (« certificate verify failed ») bien que l'hôte soit dans `NO_PROXY` | passerelle de sortie à autorité propre | importer « sandbox-egress-gateway-production Egress Gateway CA » (`/root/.ccr/ca-bundle.crt`) dans `cacerts` du conteneur et redémarrer, ou monter le magasin de l'hôte (`demarrer_metabase.sh`, session 081) |
| « Modèle par défaut » vide alors que `llm-metabot-provider` = `anthropic/claude-haiku-5-5` | le catalogue `/api/llm/models` de la 0.65.6.3 ne liste pas ce modèle | compléter la réponse dans le navigateur (`page.route`) par l'entrée réelle ; fixer aussi `llm-mini-model` |
| Le texte de l'invite part dans l'éditeur SQL | Échap (pour fermer la liste « @ ») ferme la boîte Ctrl + Shift + I | retour arrière seulement ; vérifier que `metabot-inline-sql-generate` est visible avant l'envoi |
| Entrée dans la boîte d'invite : saut de ligne, rien n'est envoyé ; Entrée ne choisit pas la mention | comportement de la 0.65 | cliquer l'option de la liste « @ », puis le bouton `data-testid="metabot-inline-sql-generate"` ; diff : `accept-proposed-changes-button` |
| Chaque passage `--debug` complet consomme une génération d'IA | réponse réelle | `SANS_IA=1` (le scénario s'arrête avant l'envoi) pour tous les réglages du début ; la latence (10-60 s) est absorbée par les ancres |
| Page « Général » / éditeur à moitié affichés juste après le clic (QA) | ancre posée à l'apparition de la barre, pas au rendu | attendre un texte du contenu (« Général », « 8 tables ») + `networkidle` avant l'ancre |

## Ajouts v65 (vidéo 081 « Metabot - Meet your new AI data assistant », Metabot réel, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo source Apify 081 : image figée à 83 s sur 197,8 s (même défaut que 079) | téléchargement Apify défectueux | `ffprobe -select_streams v -show_entries packet=pts_time` (dernier pts vidéo ≈ durée ?) **avant** l'analyse ; relancer `streamers/youtube-video-downloader` (`run-sync-get-dataset-items` coupe par le proxy : l'exécution continue, la suivre par `/actor-runs/<id>`) |
| Après `git pull --rebase`, la vidéo source redevient un pointeur LFS de 133 octets | réécriture de l'arbre de travail sans filtre LFS | `git lfs pull --include=<fichier>` puis vérifier la taille |
| Metabot : « Quelque chose s'est mal passé » ; journal `SunCertPathBuilderException` | la JVM de Metabase ne connaît pas l'autorité de la passerelle de sortie | **générique** : `demarrer_metabase.sh` monte le truststore désigné par `JAVA_TOOL_OPTIONS` de l'hôte (`/etc/ssl/certs/java/cacerts`) et passe `-Djavax.net.ssl.trustStore` dans `JAVA_OPTS` ; instantané puis redémarrage pour garder la configuration |
| `request_credential` refusé pour `api.anthropic.com` | aucun secret réseau possible pour les hôtes d'Anthropic | clé confirmée par l'utilisateur dans la conversation, rangée **hors dépôt** (fichier `chmod 600` sourcé), passée à Metabase par `preparer_donnees.py` via `ANTHROPIC_KEY` ; `llm-mini-model` aussi sur Haiku (sinon titres de conversation sur un autre modèle) |
| `page.addStyleTag` : « violates the following Content Security Policy directive » | CSP de Metabase | feuille construite : `new CSSStyleSheet()` + `document.adoptedStyleSheets` |
| Page figée (capture impossible) à l'ouverture du chat Metabot | `MutationObserver` qui réécrit `data-placeholder` du champ TipTap/ProseMirror : boucle avec l'observateur de ProseMirror | traduire le texte indicatif par CSS (`[data-placeholder="…"]::before { content: "…" }`), jamais en réécrivant l'attribut |
| Palette Ctrl+K sans entrée Metabot (« Ask Metabot or search » de l'original) | 0.65 | bouton `Discuter avec Metabot (Ctrl+E)` à côté de la recherche (survol de la recherche, puis du bouton) |
| « Laissez Metabot le corriger » : aucune réponse dans le chat | 0.65 : la correction arrive **dans l'éditeur SQL** (différences rouge/vert) avec `button "check icon"` / `"close icon"` | attendre le ✓ ; accepter par ✓ ; détecter le début d'une réponse par un paragraphe de plus **ou** un ✓ visible (la proposition précède le texte du chat) |
| Metabot répond « je n'ai pas de documentation » à « Comment créer des variables SQL ? » | édition libre, fournisseur propre : 14 outils, aucun outil de documentation | lui demander d'**agir** (« Remplace « Basic » par une variable SQL nommée plan. ») ; la voix ne parle pas de documentation intégrée |
| Proposition de Metabot visible pendant que la voix commente encore la requête d'origine | Haiku répond en 3-10 s ; un `hoverAt(103,25)` attendait l'horloge et l'ancre de la réponse tombait après | déplacer le curseur **tout de suite** après l'envoi (`moveTo` sans `at`), puis ancre à l'apparition (début) et à la fin de la réponse : l'attente est étirée au montage |
| Fin d'une réponse de Metabot | — | un `button "thumbs_up icon"` de plus ; pendant la génération : `button "stop icon"`, `status "Chargement"` |
| « Afficher le SQL » introuvable par `getByRole('button')` | c'est un `switch` | `getByRole('switch', { name: 'Afficher le SQL' })` ; retour par `lineandbar icon Visualisation` |
| « 0▯9ms » sous l'éditeur SQL, « C''est ici que vos résultats apparaîtront » | traduction 0.65.6.3 : `'0ms'` → `"0\u00199ms"`, apostrophes doublées | `corrigerTraduction` (072) étendu : `^0\u00199ms$` → `0 ms`, `''` → `'`, `\u0019` entre lettres → `’` |
| « Ask about your data. Type @ to mention items. », « Data source used » en anglais | chaînes non traduites de la 0.65.6.3 | CSS `::before` pour le texte indicatif (version courte d'une ligne de la traduction officielle voisine) ; nœud texte exact remplacé (`childList` **et** `characterData`) |
| Sample Database sous SQLite : l'erreur est « no such column: Basic » (casse d'origine) | base d'exemple 0.65 | sélecteur `/no such column/`, pas `/BASIC/` |
| Une transcription Whisper de la voix ajoute « Merci d'avoir regardé cette vidéo » sur la carte de fin muette | hallucination sur le silence | `volumedetect` sur le passage (−91 dB) avant de régénérer quoi que ce soit |

## Ajouts v66 (création originale « Les cartes d'indicateurs », Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| « Nombre compact » introuvable dans les réglages d'une carte « Nombre » | 0.65.6.3 : réglages du Nombre = « Mise en forme » (Style, séparateur, décimales, multiplier, préfixe, suffixe) + « Couleurs conditionnelles » | interrupteur `switch "Nombre compact"` de l'onglet « Affichage » de la **Tendance** ; un Nombre se compacte seul sur un tableau de bord quand la carte est trop étroite |
| Champs de réglages du Nombre introuvables par `getByText('Normal')` / placeholder | ce sont des `textbox` nommées | `getByRole('textbox', {name: 'Style' | 'Nombre de décimales' | 'Ajouter un suffixe'})` ; la valeur s'applique au `Tab` |
| « Terminé » de la comparaison « Valeur personnalisée » ferme tout le volet | deux boutons « Terminé » (volet et popover) | `getByRole('button', {name: 'Terminé'}).last()` ; champs `textbox "Valeur"` / `"Libellé"` (exact) |
| Plages de jauge à 0 / 1,74 / 3,47 / 6,94 | plages par défaut calculées sur la valeur | retaper les 5 bornes : `getByRole('row').filter({has: textbox "Max"})`, puis `textbox "Min"` / `"Max"` de chaque ligne ; point décimal (« 2.5 ») ; plage du milieu **jaune** (#E8B921) |
| Progression « Objectif dépassé » dès le choix | objectif par défaut 0 | saisir l'objectif (`textbox "Objectif"`) juste après la roue |
| Aiguille de la jauge figée sur 0 pendant 1,5 s, puis qui saute | prise en retard : l'ancre suivante comprime l'animation (≈ 1,4 s) en quelques images | `await sleep(1400); anchor(t + 1.45)` après l'ancre du choix « Jauge » : l'animation passe en temps réel |
| Image « Chargement… » / page blanche à chaque coupe par `page.goto` | le chargement est filmé entre la dernière ancre et la suivante | `anchor(t - 0.02)` **juste avant** le `goto`, `anchor(t)` après le rendu : chargement comprimé à 0,02 s ; même chose après un clic qui ouvre un tableau de bord (squelettes) |
| Grand nombre d'une carte « Nombre » en bleu sous le curseur | survolé, il devient un lien d'exploration | survol 70 px sous le nombre (`dy: 70`) ; après « Sauvegarder », écarter le curseur vers une zone vide |
| « Modifié … par Metabot Demo » sous les titres | contenus créés par l'administrateur de `configurer_metabase.py` | `PUT /api/user/:id` du compte de la session (`/user/current`) au nom du compte filmé (`preparer_donnees.py` de `kpi-cards`) |
| Modifier une question enregistrée : « Démarré depuis … » et titre automatique (« Somme de Total », « Nombre ») | comportement 0.65 tant que la question n'est pas sauvegardée | laisser ; « Sauvegarder » → « Enregistrer les modifications » (coché par défaut) → `dialog "Enregistrer la question"` → « Sauvegarder » |
| Bande de fond au zoom ×1,35 avec y = 290 (sans bande à ×1,4) | zone sans bande dépendante du facteur (v59) | ×1,35 : y CSS entre 335 et 451, x ≥ 416 ; deux zooms rapprochés → un seul zoom avec `{"pan": [[t0, t1, x, y]]}` |

## Ajouts v67 (création originale « Groupes et autorisations dans Metabase », Metabase 0.65.6.3 édition libre)
| Symptôme | Cause | Solution |
|---|---|---|
| Grille Autorisations > Données : « All Users », « Administrators » en anglais (alors que « Groupes » et la grille « Collections » affichent « Tous les utilisateurs », « Administrateurs ») | 0.65.6.3 : nom brut des groupes spéciaux dans cette grille | nœuds texte exacts remplacés par les libellés officiels (`TreeWalker` + `MutationObserver`, `scenes.js` de `groups-and-permissions`) ; sélecteurs de ligne par l'`aria-label` (`row /^(All Users\|Tous les utilisateurs) permissions/`), qui reste en anglais |
| Encart « Obtenir des permissions avancées / Essayer gratuitement » en tête des deux grilles d'autorisations ; onglet « IA » et icône de boutique dans la barre d'administration | publicités des offres payantes, fonction d'IA | encart : `display: none` sur l'ancêtre du `h3` qui contient le lien `upgrade` ; onglet `a[href="/admin/metabot"]` et `a[aria-label="store icon"]` en `visibility: hidden` (pas de décalage des onglets) |
| « Groupes » de « Créer un utilisateur » : la liste à cases reste ouverte et couvre « Créer » | liste à choix multiples Mantine | clic sur le titre de la fenêtre pour la fermer (pas Échap : il fermerait la fenêtre) |
| Infobulle noire « Prénom » sous le curseur dans la fenêtre d'invitation | attribut `title` natif des champs | retirer `title` des `input`/`textarea` à l'affichage |
| Interrupteur « Aussi modifier les sous-collections » : clic sans effet (`Timeout`) | `input` masqué sous le dessin de l'interrupteur | clic forcé (`dx: 1` → `force`) ; l'interrupteur se règle **avant** de choisir le niveau, dans la même liste |
| Flash blanc (2 images) puis fenêtre « … a été ajouté » translucide 1,5 s après « Créer » (QA) | la liste « Personnes » se recharge derrière la fenêtre (« Chargement… », voile absent) et la fenêtre arrive en fondu ; ancre posée trop tôt, intervalle étiré au montage | attendre que « Chargement… » disparaisse + 450 ms avant l'ancre |
| Réinviter la même personne à chaque prise : « adresse déjà utilisée » | Metabase désactive les comptes sans les supprimer | `--reset` : renommer l'adresse de l'ancien compte (`ancienne.<id>.<ts>@archive.example.com`), puis `DELETE /api/user/:id` ; groupe « Ventes » supprimé (`DELETE /api/permissions/group/:id`) ; graphes remis par `PUT /api/permissions/graph` et `PUT /api/collection/graph` (avec `revision`) |
| Se connecter « en tant que » la personne invitée | l'invitation part par e-mail (lien de création de mot de passe) | `PUT /api/user/:id/password` avec la session admin, puis `clearCookies()` + `context.request.post('/api/session')` : les cookies de Camille remplacent ceux de l'admin dans la même fenêtre (badge de montage) |
| Réplique dont l'ordre des mots ne suit pas l'ordre des clics (« Ventes : Voir sur Rapports de direction » alors que l'écran choisit d'abord la collection) : écarts de 1,5 à 2,4 s (QA) | ordre imposé par l'interface (collection → groupe → niveau ; interrupteur avant le niveau) | réécrire la réplique dans l'ordre de l'écran et régénérer seulement celle-ci (correction de texte, pas un « nouvel essai ») |
| Dernière réplique accélérée (×1,12) et dernier mot rogné | `assembler_voix.py` borne la dernière réplique par `montage.duree` | régler `montage.duree` avant d'assembler (réassemblage sans crédit) |

## Ajouts v68 (création originale « Créer une alerte sur une question », Metabase 0.65.6.3 édition libre)
| Symptôme | Cause | Solution |
|---|---|---|
| Fenêtre « Nouvelle alerte » : « À propos de quoi voulez-vous être alerté␏? » (carré) | traduction 0.65.6.3 : `\u000f` avant le « ? » | `corrigerTraduction` (072/081) : `[\u0000\u000f]([?!:;»])` → espace fine insécable ; le contrôle `--explore` doit être refait après |
| Icône ⚠ en haut à droite du graphique de la question | `report-timezone` (Europe/Paris) différent du fuseau de la base d'exemple | laisser `report-timezone` vide (`preparer_donnees.py`) ; l'aide affiche alors « 8:00 AM GMT » |
| Champ des destinataires : « Léa » reste tapé après le choix de l'option ; `fill('')` laisse la liste ouverte avec un autre compte en surbrillance | Mantine (cf. v61) | `fill('')` puis `evaluate(e => e.blur())` : champ vide, rien n'est ajouté, liste fermée |
| Boutons « Envoyer maintenant » / « Terminé » hors de l'écran (viewport 900 px) | la fenêtre défile | défilement doux du premier ancêtre défilant du bouton (`defilerFenetre`), zoom relâché avant |
| « Sample Database / Orders · Modifié il y a … » sous le titre de la question au retour sur la page | ligne affichée à l'ouverture puis effacée par un fondu d'**opacité** : `waitFor({state:'hidden'})` attend en vain | pause fixe hors tempo (6,5 s) dans la mise en place, avant l'ancre de la coupe |
| Infobulle « Se désabonner » jamais visible ; gestes écrasés juste après une coupe | la mise en place de la coupe (navigation, attente) a consommé l'horloge du tempo : `at()` rend la main tout de suite, 0,75 s de vidéo pour 0,08 s réelle | `recaler(t)` avant `anchor(t)` dans la fonction `coupe()` (comme `recaler(0)` au début) |
| Page du compte : barre latérale coupée par le zoom | contenu décalé à droite | fermer la barre (« Afficher/masquer la barre latérale ») dans la coupe : la carte est centrée |
| Pied de l'e-mail « Envoyé depuis http://localhost:3000 » | `site-url` = instance (v63) | aucune navigation par lien absolu dans cette démo : `site-url` neutre (`https://metabase.exemple.fr`) avant d'envoyer l'e-mail |
| Gabarit de l'e-mail d'alerte en anglais (« Sent by », « Run daily at 8 AM UTC », « This question has reached its goal of 100. ») | chaînes serveur absentes de la traduction 0.65.6.3 (seul « Made with » → « Créé avec ») | remplacées dans la messagerie de démonstration (`messagerie/construire.py` de `create-an-alert`) ; à signaler dans les écarts |
## Ajouts v69 (vidéo 066 « New in v65: AI Research mode », Recherche réelle, Metabase 0.65.6.3)
| Symptôme | Cause | Solution |
|---|---|---|
| La Recherche ne propose que les colonnes de la table de la métrique (pas « Produit → Catégorie ») | une métrique créée par l'API n'a que ses dimensions « table-defaults » (les métriques d'exemple ont aussi les « implicitly-joinable ») | `GET /api/metric/<id>/dimension?with-addable=true`, puis `POST …/dimension/add` (`id`, `display_name`, `mapping_target`) et `…/dimension/remove` : 4 dimensions utiles par métrique (moins de graphiques, recherche plus courte) |
| La métrique d'exemple « Revenue » donne des graphiques vides hors du trimestre en cours | filtre `time-interval` dans sa définition | créer ses propres métriques sans filtre de date ; mettre les exemples à la corbeille |
| Le plan retient tantôt 3, tantôt 4 métriques (la voix en annonce 3) | choix de l'IA | ne laisser que les métriques voulues (les autres à la corbeille) et les nommer dans la consigne (« … un panier moyen plus élevé ? ») |
| Panneau « Plan de recherche » vide alors que l'agent a fini (journal : `add_research_groups`) ; un rechargement efface tout | le navigateur filmé perd la fin du flux `POST /api/metabot/agent-streaming` (3 prises sur 5 en `--record`, jamais en `--debug`) ; le plan n'est enregistré qu'au « Démarrer la recherche » | détecter « réponse finie sans bouton « Développer » » et **relancer toute la prise** (boucle reset → compte neuf → `--record` jusqu'à `TERMINÉ`) |
| Titre de la page « Exploration IA » introuvable une fois sur deux | titre d'accueil tiré au hasard (« Qu'aimeriez-vous apprendre ? », « Que voulez-vous explorer ? »…) | attendre le lien « Recherche » (`getByRole('link', { name: /Recherche/ })`) |
| Fin de la réponse de l'IA introuvable par « A réfléchi » | libellés variables : « S'en est brièvement occupé », « A brièvement réfléchi », « A travaillé pendant N secondes » | `/brièvement|A travaillé|A réfléchi/` **ou** boutons de retour sous le message ; l'apparition des cartes = bouton « Développer » |
| Chips de dimensions : un clic décoche une dimension déjà retenue | ce sont des boutons à bascule | `getByRole('button', { pressed: false })` pour ne cocher que les dimensions libres |
| Document « Summary » et toast « Ajouté à Summary » en anglais | nom du document créé par le serveur | `PUT /api/document/<id> { name: "Résumé" }` dès que l'URL `/question/research/<id>` existe (id dans `GET /api/exploration/<id>` → `document.id`) ; le toast devient « Ajouté au résumé » par nœud texte |
| Infobulle d'un autre mois (« décembre 2025 ») sur le graphique suivant | point visé calculé sur la courbe précédente encore affichée (axe Y plus étroit → x décalés) | attendre le titre « … par Date de commande » voulu ET deux lectures identiques des points ; vérifier que l'infobulle contient « janvier 2027 » |
| Toasts « Ajouté au résumé » empilés | un toast par ajout | masquer les `[aria-label="undo-list"] [role=status]` avant chaque nouvel ajout |
| Texte collé absent de l'image figée pendant le zoom qui suit | ancre posée 0,2 s après le collage : la capture x11grab a ~0,2 s de retard | `sleep(600)` entre le collage et l'ancre suivante |
| Debug sans IA de la fin du scénario | chaque passage complet coûte un plan et une recherche | `RECHERCHE=<id>` : rejouer les scènes de résultats sur une Recherche existante (déplier « Analyse initiale » d'abord) |

## Ajouts v70 (refonte de la playlist Avancé, fin commune, Metabase 0.65.8)

| Symptôme | Cause | Solution |
|---|---|---|
| Ancienne carte de fin visible une fraction de seconde dans le fondu vers le logo commun | la carte commence juste après la dernière parole | `ajouter_fin.py --coupe <début de la carte>` (scène détectée par `select='gt(scene,0.08)'`) |
| Carte de fin sous la dernière phrase (dont une carte « Abonnez-vous » oubliée) | la carte démarre avant la fin de la voix | `ajouter_fin.py --image <début de la carte> --coupe <fin de voix + 0,5>` : la phrase finit sur le fond uni du clip de fin |
| Pas de silence de fin détecté (`fin_parole` = durée) | bruit ou musique au-dessus de −40 dB | `silencedetect` à −30 dB pour trouver la fin de voix, puis `--coupe` |
| Sessions parallèles qui se marchent dessus | fichiers partagés (RETEX, PLAYLISTS) modifiés par plusieurs branches | livrer dans `_livraisons/` + `RETEX_session.md` du projet ; seul le chef d'orchestre touche aux fichiers communs |

Pièges propres à chaque refonte : sections « Problèmes nouveaux / Pièges » de RETEX §82-85.

### Fusion de deux refontes parallèles (3 décembre 2026, RETEX §86)

| Symptôme | Cause | Solution |
|---|---|---|
| Deux branches maîtres avec des playlists différentes, chacune « terminée » | deux sessions chef d'orchestre lancées sur les mêmes vidéos sans se connaître, l'une partie d'un vieux `main` | avant de conclure, lister les branches poussées depuis son départ et les sessions sœurs ; fusionner par `-s ours` + import explicite, jamais par `git merge` de binaires renommés (faux appariements) |
| Carte « Merci » à moitié fondue tenue avant le logo animé | début du fondu mal repéré quand le contenu bouge juste avant | `ajouter_fin.py --depuis-carte` : remonter tant que l'écart à la carte croît |
| Petit logo (pas ≤ 16 px) corrigé qui bave | zones de mesure de `remplacer_logo.py` plus grandes que l'écart entre points | mode `cible` (effacer puis redessiner) sur fond uni |

## Ajouts v71 (section « types de jointure » insérée dans l'Intermédiaire 05, Metabase 0.65.6.1, RETEX §88)

| Symptôme | Cause | Solution |
|---|---|---|
| Vidéo entière à -14,8 LUFS après insertion d'une voix à -16 | voix mono dupliquée sur deux canaux (`pan=stereo\|c0=c0\|c1=c0`) : +3 dB à la mesure stéréo | gain -3,01 dB à l'insertion ; mesurer le résultat (global ET par passage) |
| Arrêt avant le clic ≈ 0,2 s au rendu alors que la scène attend 0,4 s | `clickAt` ne pose pas d'ancre à l'instant du clic : l'attente est comprimée avec le chargement qui suit | `anchor(t + pause)` juste avant `click()` (`cliquer()` de `types-jointures/scenes.js`) |
| Long trajet à 1 600-2 000 px/s malgré `dur` 0,9 s | durée fixe quelle que soit la distance (et le zoom) | durée = distance à l'écran / 700 px/s ; le départ (`t - dur`) doit suivre l'ancre précédente, sinon décaler le geste |
| Infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » pendant un trajet | le curseur traverse le bouton d'une table | point de passage au-dessus du bloc (`detour()`) |
| Plan d'animation déjà vu en tête du second segment de motion design | état final du segment précédent encore actif à l'instant de départ | faire sortir chaque état avant la fin de son segment (événement de fin explicite) |
| 3 « bloquants » de `glossaire.py verifier` sur une création | `t` du storyboard = estimations, script recalé sur la voix réelle | recopier les `t` du script dans le storyboard après le minutage |

## Ajouts v72 (création « Importer un fichier Excel ou CSV : préparer ses données », Débutant 06, Metabase 0.65.9.1, RETEX §91)

| Symptôme | Cause | Solution |
|---|---|---|
| Fenêtre de Chrome coupée en bas de la capture | Xvfb 2400×1488 trop court pour 810 px × 1,6667 + 145 px de barre de Chrome | `Xvfb :99 -screen 0 2400x1500x24` |
| Fiche de colonne (« Aucune description… 240 valeurs distinctes ») restée 4 s sur les dates | survol d'un en-tête puis d'une cellule située SOUS la fiche ouverte : le curseur garde la fiche ouverte | après un en-tête, survoler une cellule hors de la fiche (8e ligne) ; contrôler chaque survol d'en-tête à 1 i/s |
| `getByRole('button', {name: /^Résumer/})` introuvable | nom accessible « sum icon Résumer » | `/Résumer$/` |
| En-tête « Montant TTC » affiché « Montant Ttc », « N° commande » affiché « N° Commande » | l'import réécrit la casse des noms de colonnes | nommer les colonnes sans sigle (« Montant (€) ») ; sélecteurs `/…/i` |
| Somme : la liste des colonnes reste ouverte après le choix | 0.65.9 | `Escape`, puis attendre `aggregation-column-picker` caché |
| Regroupement par date proposé « par semaine » | granularité par défaut selon l'étendue des dates | cliquer « par … » puis `menuitem 'Mois'` (le choix ajoute le regroupement) |
| Ajout refusé : la fenêtre « Détails de l'erreur d'import » s'ouvre seule, le lien de la barre d'état n'est plus cliquable | 0.65.9 | attendre le `dialog` /Détails de l.erreur/ ; ne cliquer le lien que s'il n'est pas ouvert |
| Bandeau « Ce/Cette model est dans la corbeille » | traduction défectueuse de la 0.65.9 | masqué (`MASQUES` du projet) ; la voix ne le lit pas |
| Sélecteur de fichiers natif impossible à filmer | Chrome sous Xvfb : la boîte « Ouvrir » n'est pas une fenêtre de la page | `waitForEvent('filechooser')` + boîte « Ouvrir » neutre dessinée dans la page, puis `setFiles` |
| « € » perdu par `xdotool type` dans LibreOffice | délai trop court entre touches pour un caractère hors clavier | `xdotool type --delay 110` (au moins) pour un texte qui contient « € » |
| `lancer.sh` (LibreOffice sous Xvfb) ne rend jamais la main | les processus lancés en arrière-plan gardent le tube ouvert | `nohup bash lancer.sh > log 2>&1` (jamais `| tail`) |
| CSV tel qu'exporté par Excel / LibreOffice inutilisable (« 1 234,56 € », dates jj/mm/aaaa, N/A) | le CSV garde les valeurs **telles qu'affichées** | préparer les formats de cellule avant d'enregistrer ; règles testées : `projets/importer-csv-preparer-ses-donnees/TESTS_FORMATS.md` |
| Repère d'action en avance de 2 s sur le mot voulu | `W(i, 'motif')` prend la 1re occurrence ; le mot revient plus tôt dans la réplique (« Reste à enregistrer… Enregistrer sous ») | vérifier l'unicité du motif dans la réplique, sinon `W(i, motif, k)` |
| « au plus » entendu « ou plus » (sens inversé) | synthèse : /o/ et /u/ proches, Whisper transcrit « ou » | écrire « maximum » ; contrôler les chiffres et limites dans la transcription Whisper de chaque clip |
| Image finale bleue figée par `habiller.py` | `composer.py` fond vers le fond bleu (`fondu_fin`) avant la fin de la voix | figer la dernière image de contenu avant le fondu (ffmpeg `tpad`) ou régler `montage.fondu_fin` après la voix |
## Ajouts v73 (Débutant « Visualiser autrement », Metabase 0.65.9.2)
| Symptôme | Cause | Solution |
|---|---|---|
| Infobulles de graphique dès que le curseur traverse un graphique | survol ECharts ; un `<style>` injecté est bloqué par la CSP de Metabase | style en ligne `pointer-events: none !important` sur `[_echarts_instance_]` et `[aria-label="Légende"]`, via `MutationObserver` (RETEX §94) |
| 2 dernières secondes vides (fond uni) d'une vidéo qui finit sur le contenu | `montage.fondu_fin` par défaut = durée − 2,9 s | `"fondu_fin": [99, 100]` |
| `habiller.py --mode contenu` fige une image antérieure au dernier geste | le curseur ne compte pas comme mouvement | `--mode remplacer --coupe <fin>` puis `ajouter_fin.py --depuis-carte` |

## Ajouts v74 (création « La carte arborescente dans Metabase », prototype sous-titré, Metabase 0.65.9.2, RETEX §95)
| Symptôme | Cause | Solution |
|---|---|---|
| Clic sur le libellé « Carte arborescente » du sélecteur sans effet | le libellé n'est pas le bouton | `getByRole('button', {name: 'treemap icon'})` (idem `pie icon`) |
| Aucune infobulle sur la carte arborescente en `--debug`, de grandes infobulles noires en prise | infobulles absentes en headless ; en fenêtré, elles n'apparaissent que sur les **petits rectangles sans libellé** et listent **tout le groupe** | juger les survols sur la prise (ou un Playwright `headless: false` sous Xvfb) ; conduire le curseur **par-dessous la carte** ou par les bandeaux des parents ; survoler un grand rectangle libellé ne montre rien |
| Clic sur le bandeau « Premium » qui tombe sur une infobulle | le trajet en arc du curseur traverse de petits rectangles : l'infobulle du groupe recouvre la cible | passer d'abord sous la carte (y ≈ 836 px CSS) puis monter sur le bandeau |
| Infobulle géante sur la part « Autre » d'un camembert | elle liste tous les éléments regroupés | survoler la légende « Autre » |
| Clic sur un rectangle : zoom au lieu du menu d'exploration | vue d'ensemble : un clic zoome sur le **parent** ; le menu (« Voir ces enregistrements »…) ne s'ouvre qu'**à l'intérieur** d'un zoom ; retour : `getByRole('button', {name: '<parent>'})` (« ← Premium ») | le montrer tel quel |
| Changer l'ordre des regroupements sans repasser par l'éditeur | — | réglages, onglet « Données » : `getByRole('textbox', {name: 'Sélectionnez un champ'}).first()` puis `getByRole('option', {name: 'Account → Country'})` : les deux niveaux s'inversent |
| `glossaire.py --ecran` bloque « Autre », « Catégories parentes », « Feuilles » pourtant visibles | texte SVG du graphique et pastilles de section absents de l'arbre d'accessibilité | reformuler sans « » |
| Pourcentages « 63.6684% » alors que les montants sont au format français | la carte arborescente 0.65.9.2 ne suit pas `custom-formatting` pour ses % (issue #86840) | écart à noter ; ne pas le masquer |
| Prototype coupé avant la dernière réplique | phrase ajoutée, `montage.duree` resté à l'ancienne valeur | `outils_projet/montage.py` réécrit `duree` et `fondu_fin` depuis `storyboard.json` |
| Sous-titre « … menu habituel » puis « : » seul sur la 2ᵉ ligne ; libellé cité coupé « « \NVisualisation » » (bloquant au vérificateur) | `textwrap` coupe à toute espace | espaces insécables entre « et » et devant « : ; ? ! » avant la coupe, rendues normales ensuite (`ecrire_script.py` du projet) |
| Infobulles de groupe traversées en fin de vidéo malgré des cibles sur les bandeaux | `moveTo` trace un arc : vers la **gauche**, il plonge vers le bas (dans les petits rectangles) | enchaîner les survols vers la droite, ou passer par le panneau ; contrôle : pixels sombres (max RGB < 75) > 1,5 % à 2 i/s |
| `W(n, /etats-unis/)` introuvable avec la voix | Whisper découpe « États -Unis », « d 'exemple » et garde la ponctuation | joindre les mots en retirant la ponctuation et en recollant « - » / « ' » (`W()` de `projets/carte-arborescente/scenes.js`) ; motifs à racine courte (`/resum/` pour « Résumé ») |
| `habiller.py --titre "Carte\narborescente"` : `TypeError` dans `couper_titre` | `\n` littéral passé par bash | laisser la coupure automatique (`--titre "Carte arborescente"`) |


## Ajouts v75 (création « Répartition et total sur un même graphique, sans SQL », Metabase 0.65.9.2, RETEX §96)

| Symptôme | Cause | Solution |
|---|---|---|
| Visualiseur : la question ajoutée (« Clients par mois ») devient une 5ᵉ tranche des barres empilées | la carte d'origine est empilée ; « Combiné » met en courbe la dernière **catégorie**, pas la série ajoutée | « Paramètres » → bas de l'onglet « Affichage » → flèche de la série → `button "line icon"`, « Style de ligne » = 2ᵉ bouton après le libellé, `button "Droite"` |
| Carte combinée affichée « <question>: Doohickey ⌄ » sur le tableau de bord | aucun titre enregistré par le visualiseur | retaper le titre : `textbox "Ajouter un titre"` du visualiseur, puis Entrée |
| Séries du visualiseur nommées « <question>: <valeur> » | nommage par défaut | champ `input[value="<ancien nom>"]` : clic, `Control+A`, frappe, Tab ; le sélecteur par valeur ne marche plus après la frappe (viser à nouveau par le nouveau nom) |
| Questions supprimées toujours proposées dans « Ajouter plus de données » (doublons « Clients par mois ») | l'index de recherche garde les cartes supprimées | `POST /api/search/re-init` puis attendre que `GET /api/search?q=…` ne les liste plus (`recherche/creer_objets.py --supprimer`) |
| Point d'une courbe sur l'axe de droite introuvable pendant la prise (trouvé en `--debug`) | le curseur survolait déjà une série : l'autre axe perd ses graduations | relever les positions **au repos**, avant le premier survol de la carte (rappel de v31) |
| Éditeur : « Empiler » coché d'office sur une question à SumIf | la question modifiée hérite de `stackable.stack_type` de l'originale | le dire dans la voix ; régler la série « Clients » (courbe, « Droite ») dans « Données » → « … » |
| Pastilles de regroupement / d'agrégation : croix introuvable par `following::` | chaque pastille est un `button "<nom> close icon"` | `getByRole('button', {name: /Catégorie close icon$/}).getByRole('img', {name: 'close icon'})` |
| `glossaire.py verifier` : bloquant sur le 2ᵉ bloc d'une réplique sous-titrée (création) | intention anglaise rattachée au seul 1er bloc | corrigé : blocs regroupés par phrase du storyboard |
| Sous-titre incrusté qui masque le champ du nom d'une expression, « Terminé » ou le bouton « Droite » d'un popover | action en bas de l'écran ; un zoom n'y change rien (il bute sur le bas de la page) | 4ᵉ élément `"haut"` d'un sous-titre (`sous_titres.py`, générique) : ce bloc s'affiche en haut |
| Zoom sur un graphique : haut de l'infobulle coupé (une catégorie manquante alors que la voix les annonce toutes) | l'infobulle s'ouvre au-dessus de la carte | pas de zoom pendant la lecture d'une infobulle, ou centre plus haut et facteur ≤ 1,15 |
| `posTexte` (recherche d'un texte par script) vise un élément invisible : copie non tronquée d'une légende, titre de la carte DERRIÈRE la fenêtre du visualiseur | le DOM garde ces éléments ; « premier trouvé » ≠ « affiché » | ne retenir qu'un élément visible (`checkVisibility`) et réellement au premier plan (`elementFromPoint` sur son point) |
| Gestes d'une réplique dense (couleur, courbe, pointillés, droite en 5 s) en retard de 1 à 2 s | règle de lisibilité : trajet ≥ 0,6 s + arrêt 0,4 s par clic, plus un défilement entre chaque | un seul défilement pour tout le bloc ; option `court` (trajet ≥ 0,35 s, arrêt 0,25 s) pour les boutons voisins d'un même panneau |
| `W(n, /mode edition/)` jamais trouvé dans `mots.json` | Whisper donne des mots isolés | chercher le motif sur la suite des mots de la réplique mis bout à bout (`W()` de `combiner-series-sans-sql/scenes.js`) ; motifs tolérants à l'orthographe de Whisper (`/pointill/`, `/do\W*hick/`) |


| Clic parti 1,5-2 s avant le mot qui suit une pause insérée dans la voix | Whisper rattache le silence au mot SUIVANT (début du mot = début du silence) | recaler les mots qui commencent dans un silence connu (`projets/droits-utilisateur-collections/mots.py`) ; pas de règle « mot trop long » (elle décale les fins de phrase) |
| Fenêtre « Déplacer » ouverte sur la collection perso : « Équipe Ventes » invisible | depuis la page d'une question perso, le sélecteur s'ouvre sur la collection personnelle | cliquer « Collections » d'abord : prévoir ≈ 2,5 s de gestes entre « déplace » et la destination (silence inséré ou créneau) |
| Échap puis long trajet vers la barre latérale : clic 1 s en retard | le menu « … » est ouvert | cliquer directement le lien de la barre latérale : le menu se ferme et la collection s'ouvre (0.65.9.1) |
| Vidéo doublée 8 s plus courte que prévu | Clémence (`eleven_v4`) lit ≈ 16 car./s sur des répliques courtes | estimer à 16 car./s ; aérer les enchaînements (0 crédit) plutôt qu'allonger le texte |

## Ajouts v76 (Débutant 19 allongée, 4 types de filtres démontrés, Metabase 0.65.9.3, RETEX §104)
| Symptôme | Cause | Solution |
|---|---|---|
| Passages prérendus par `remonter.py` plus sombres de ≈ 2 niveaux que la vidéo d'origine | conversion YUV ↔ BGR par swscale sans arrondi exact (le filtre `scale=…:flags=lanczos` fait aussi la conversion de format) | `accurate_rnd+full_chroma_int` (corrigé dans `remonter.py`) ; contrôler l'écart moyen en YUV entre source et sortie |
| Trajets du curseur ×1,3 à ×2,5 trop rapides dans une prise calée sur la voix | écarts entre clics mesurés en `--debug` (trajets instantanés) ; l'enregistrement prend du retard et le recalage comprime | écart ≥ trajet + 0,4 s + 0,3 s par clic dans le calage ; sinon `proposer_ralentis.py --recomposer` + `figer_ralentir.py`, voix replacées par `Carte.M` |
| 6 premières images d'une prise : curseur ailleurs et survol d'une carte | position du curseur avant le 1er `moveTo` | entrer dans la prise à 0,2 s (`debut: 0.2`, `geler_avant: 0.2`) |
| Squelettes 1 à 4 images après « Sauvegarder », « Ajouter un filtre », « Effacer » | rendu des cartes après l'ancre de fin de chargement | remplacer par la 1re image stable (`types/sans_squelettes.py`) ; une seule carte qui recharge passe sous le seuil : `--plages` |
| Répliques nouvelles 1,5 LU sous la voix existante, global pourtant à −16,4 LUFS | calage `remonter.py` sur le RMS des fenêtres fortes, pas sur la sonie | mesurer la sonie par réplique (ebur128) et ajuster `gain` dans `voix` |
| « Booléen » en tête de réplique entendu « D'où les uns » | plosive initiale molle (`eleven_v4`, Clémence) | « Avec « Booléen », … » ; contrôler le 1er mot de chaque clip avant le montage |
| Filtre Booléen : toutes les cartes affichent « Aucun champ valide » | aucune colonne booléenne dans Orders / People / Products | carte sur Accounts (« Active Subscription ») ; la seule reliable, à montrer comme telle |

## Ajouts v77 (refonte « Jointures Metabase : relier plusieurs tables et choisir le bon type », Intermédiaire 05, Metabase 0.65.6.1, RETEX §105)
| Symptôme | Cause | Solution |
|---|---|---|
| Trajets 2 à 3 fois trop rapides au rendu alors que le moteur a bien mis `dur` entre les ancres de départ et d'arrivée | (1) la page encore occupée par le clic précédent ne repeint pas le curseur (élément du DOM) : mouvement absent puis rattrapé ; (2) retard d'affichage constant de la capture (≈ 0,27 s) : la fin du trajet tombe après l'ancre d'arrivée, dans l'intervalle déjà « en retard » que le recalage comprime | attendre que la page soit calme avant le trajet (2 `requestAnimationFrame` + 300 ms, temps réel seulement : la sortie n'est pas allongée) ; mesurer le retard sur la capture brute (1re image où la zone du curseur bouge après chaque ancre de départ, médiane) et rendre avec `--t0` = `raw.mkv.t0` + ce retard. Un décalage trop fort (0,45-0,5 s) fait tomber le début du trajet dans l'attente comprimée : saut au départ |
| `vitesse_curseur.py` signale « RAPIDE » des trajets pourtant de 0,9 à 1,3 s | courbe cubique du moteur : pointe = 3 × la vitesse moyenne | `config.json > "ease_curseur": "sinus"` (moteur.js, générique : pointe = 1,57 × la moyenne) ; durée = distance à l'écran (zoom compris) / 700 px/s, calculée dans le plan avec les positions relevées en `--debug` |
| Fiche de colonne (nom, type) qui masque les valeurs au survol d'un en-tête ; infobulle en anglais (« The total billed amount… ») | survol de l'en-tête ; descriptions anglaises de la base d'exemple | survoler une cellule (centre de l'en-tête + 36 px × rang) ; `description: None` sur les champs |
| Colonne « ID produit » de Commandes affichée avec le titre du produit | remappage `external` de la base d'exemple | `DELETE /api/field/<id>/dimension` |
| Jointure ajoutée dans l'éditeur : colonnes « Produits - ID produit → Titre » même sans clé étrangère | alias de jointure nommé d'après la colonne de condition (0.65.6.1) | le laisser (la voix dit « les colonnes de Produits ») ; sans clé étrangère, la condition est choisie à la main : la clé est montrée |
| Survol final d'un graphique en barres : 4 infobulles qui clignotent | le trajet du bouton « Visualiser » à la barre traverse les autres barres ; les trajets du moteur sont des arcs (sommet décalé de 8 % de la longueur) | descendre sous l'axe (y ≈ 845 px CSS), deux demi-trajets horizontaux (l'arc reste sous les barres), puis monter sur la barre visée |
| Fondus de 0,4 s dans `remonter.py` : tout ce qui suit glisse de 0,4 s par fondu | un segment commence `fondu` s avant la fin du précédent | poser les voix en temps LOCAL du segment (elles suivent) ; le motion design calé en temps final reste juste si chaque bloc est un segment |

## Ajouts v78 (refonte « Métriques Metabase : créer, réutiliser et ventiler un calcul officiel », Intermédiaire 08, Metabase 0.65.9.3, RETEX §116)
| Symptôme | Cause | Solution |
|---|---|---|
| Après « Terminé » de la barre « Résumer », le survol d'une barre affiche l'infobulle d'une AUTRE barre (≈ 215 px à gauche) | ECharts garde des coordonnées de pointeur périmées quand le conteneur s'élargit (fermeture de la barre latérale) ; `resize` n'y change rien | survoler pendant que la barre latérale est encore ouverte ; ailleurs, graphiques inertes (`pointer-events: none` en ligne sur `[_echarts_instance_]`, `MutationObserver`), réactivés juste avant un survol voulu |
| Infobulles parasites quand le curseur traverse un graphique (après un enregistrement, en rouvrant une question) | survol involontaire | même fonction `inerte(true)` ; arriver sur la barre visée par le bas (sous l'axe) puis monter |
| Page de la métrique : « À propos » garde l'ancien montant après une modification de la « Définition » | résultat en cache côté navigateur | `reload()` dans un intervalle d'ancres de 0,02 s ; la barre latérale réapparaît au rechargement : la refermer dans le même intervalle |
| Clic sur la pastille « Somme de Total » d'une formule : la liste des colonnes s'ouvre directement ; un clic sur « Somme de … » vise alors l'en-tête « ‹ Somme de … » (retour) | 0.65.9.3 | cliquer directement la colonne (`getByRole('option', {name: /^Sous-total/})`) |
| Expression personnalisée validée par `Escape` : la formule garde le nom « Nombre » | le champ « Donnez un nom à votre agrégation… » reste à « Nombre » | taper le nom dans ce champ, puis « Mettre à jour » |
| « Nouvelle métrique » absente du menu « + Nouveau » | 0.65.9.3 | barre latérale « Métriques » > lien « Créer une nouvelle métrique » (ou Ctrl+K) |
| En-tête de « À propos » avec dimension par défaut : « 30,759.47 », « ↓ 32.67% » (format anglais, mois partiel) | 0.65.9.3 | ne pas définir de dimension par défaut dans la vidéo (montant unique, au format français) |
| `Share([Remise] > 0)` | — | s'affiche directement en pourcentage (10,21 %) partout : page, explorateur, question à deux axes |
| Montants du motion design sans séparateur (« 1510622 ») | `toLocaleString('fr-FR')` produit U+202F, que la regex de remplacement (espaces ordinaires) ne voyait pas | `.replace(/[  ]/g, ' ')` |
| Analyse des retards rattachée à la mauvaise réplique (débordement de 63 s) | réplique trouvée par `max(id)` au lieu de la dernière réplique commencée ; faux dès qu'un id est inséré hors ordre (réplique 47 entre 29 et 30) | `[k for t, k in sorted(ids) if t <= instant][-1]` |
| En prise réelle seulement, `locator('svg text').filter({hasText: /^Widget$/}).filter({visible:true}).waitFor()` expire (20 s) alors que l'étiquette est à l'écran | non élucidé (charge de la capture ?) ; jamais en `--debug` | lire la position dans le DOM (`page.evaluate` sur `svg text`, `getBoundingClientRect`), avec repli sur une position relative mesurée dans le conteneur `[_echarts_instance_]` |
| `proposer_ralentis.py` ne trouve aucun clic | il lit des instants littéraux `clickAt(12.3, …)` dans scenes.js ; ici tout est `W()` / `T()` | fichier de clics généré depuis `retards.json` de la prise (`await clickAt(t, x);` par ligne) |

## Ajouts v79 (création « Métadonnées d'un modèle Metabase : noms, descriptions et types », Intermédiaire 07, Metabase 0.65.9.3, RETEX §117)
| Symptôme | Cause | Solution |
|---|---|---|
| Clic sur un en-tête de colonne de l'éditeur de métadonnées sans effet (la colonne précédente reste choisie) | clic au centre du bouton d'en-tête (glisser-déposer des colonnes) | cliquer le TEXTE de l'en-tête (`columnheader` → `getByText(nom, {exact})`) et attendre que « Nom d’affichage » vaille le nom |
| Le nom d'affichage tapé revient à l'ancien quand on tape ensuite la description | valeur validée au `blur` ; la description saisie juste après repart d'un état sans le nom | `Tab` + 0,4-0,7 s après chaque nom ; ne jamais `Escape` après un choix dans la liste des types (annule aussi des saisies) |
| « Cette colonne doit apparaître dans␃… » (carré) | traduction 0.65.9.3 : `\u0003` | `TreeWalker` qui retire les caractères de contrôle (MutationObserver, `scenes.js`) ; `glossaire.py` voit le libellé propre |
| Liste « Type de colonne » ouverte sous le curseur : « Clé d’entité » surlignée | la liste se déplie sous le point cliqué | survol immédiat (0,15 s) de l'option visée, puis clic |
| Champ « Texte du lien » introuvable comme `textbox` | c'est un `combobox "Texte du lien"` | `getByRole('combobox', { name: 'Texte du lien' })` |
| Image figée de 2 s montrant déjà l'état APRÈS « Échap » (fiche fermée) | prise en retard : l'ancre posée juste avant la touche tombe au même instant réel que l'ancre précédente ; le rendu `--t0 + 0,45` (latence) prend l'image 0,45 s plus tard | attente réelle ≥ 0,8 s avant l'ancre d'une action qui change l'écran sans `clickAt` (touche, navigation) |
| Frappe très en retard en prise réelle (jusqu'à 20 s cumulées) | `keyboard.type` lettre à lettre sous la charge de la capture | ancres au début ET à la fin de chaque frappe (`taper()`) : le montage remet la frappe à sa vitesse prévue |
| `habiller.py --mode contenu` fige une image où manque le dernier élément animé | il fige à la « dernière action » détectée (variation > 0,4 niveau de gris) ; un petit fondu juste après passe inaperçu | faire apparaître les derniers éléments du motion design avec leur carte (gros changement), au moins 1 s avant la fin de la parole |
| 3 « bloquants » de `glossaire.py --ecran` sur une carte animée qui cite « Gérer », « Créer des requêtes », « Métadonnées des tables » | pages d'administration jamais capturées par la prise | capturer ces pages en `--explore` (aria.yml) dans le dossier `ecran/` (sous-dossier `admin/`) ; pas de contournement |
| Mots-repères introuvables (« ID. », « technique. ») | Whisper colle la ponctuation au mot | normaliser en retirant tout sauf lettres, chiffres, `_` et `'` avant le test du motif |

## Ajouts v80 (intégration du 12 décembre 2026, RETEX §118)
| Symptôme | Cause | Solution |
|---|---|---|
| `controles.py` : « fin animée » écart 11,8 et « fin » 1,7 s après la parole sur une vidéo livrée « habillée » | `habiller.py` pose la carte fixe « Merci d'avoir regardé ! » ; la fin animée commune n'est posée que par `ajouter_fin.py --depuis-carte` | enchaîner `habiller.py` puis `ajouter_fin.py --depuis-carte` ; regarder la dernière image (logo animé, sans texte) et passer `controles.py` avant de livrer |
| Renvois « RETEX §97 » ambigus après des sessions parallèles (cinq § 97) | chaque session numérote depuis la même base | à l'intégration, renuméroter dans l'ordre du document et rattacher chaque renvoi à sa section **par le contenu** ; mieux : `RETEX_session.md` dans le projet, numéroté à l'intégration |


## Ajouts v81 (section « colonnes utiles » dans l'Intermédiaire 05 : faite pour l'ancienne vidéo puis reportée dans la refonte, Metabase 0.65.6.1, RETEX §120)
Les six premières lignes viennent de la branche `claude/inter05-retirer-colonnes` (« v73 » là-bas, numéro déjà pris ici).

| Symptôme | Cause | Solution |
|---|---|---|
| Trajet signalé « RAPIDE » (1 050 px/s) alors que la scène vise 700 px/s | `vitesse_curseur.py` ne mesure que la partie rapide ; easing cubique : pointe = 3× la moyenne | viser 500 px/s (`VMAX = 500 / 1.2` en px CSS) ; mesurer chaque prise |
| Arrêt avant clic mesuré 0,34 s pour 0,5 s ancrés | la décélération finale compte comme mouvement | ancrer 0,6 s avant l'appui |
| Fiche « Aucune description… » ouverte pendant un balayage | survol d'un en-tête de colonne du résultat | survoler les cellules de la 1re ligne |
| Section insérée : saut d'image au raccord | état de départ reconstruit approximativement | même question, même calcul de position du curseur que la section précédente, zoom déjà actif à t = 0 (`[-1, -0.5, …]`) ; contrôler le PSNR avec la dernière image livrée (≥ 45 dB) |
| « Nom et Prix » transcrit « non épris » ; « Données » → « donner » | homophones (Whisper) | pas de régénération ; motifs de mots tolérants dans `evenements.json` |
| Glossaire d'une autre version utilisé par défaut | `i18n/actuel` suit la dernière extraction | `--glossaire i18n/metabase-v<version filmée>/fr.json` |
| Section faite pour une vidéo remplacée entre-temps | travail parti de `main`, en retard sur l'intégration | lire le `montage.json` de la nouvelle vidéo : si elle reprend le même passage (source, début, fin), retrouver l'image par PSNR et réinsérer la section **déjà rendue** (`git show <branche>:<vidéo>`), sans prise ni voix |
| Insertion juste avant un fondu enchaîné : l'ancien écran réapparaît pendant le fondu | le `xfade` mélange l'ancien dernier plan et le plan suivant | si l'ancien plan est immobile : X' = X + w·(S − D) image par image (S = nouvelle dernière image) ; w mesuré sur les **contours** (dérivée horizontale), pas sur les niveaux bruts (fond animé → w sous-estimé → fantôme) ; ici w = 1 − i/12 |
| `configurer_metabase.py` : HTTP 400 sur `PUT /email` ; `transcrire.py` : `No module named 'faster_whisper'` | conteneur neuf sans `requirements.txt` (aiosmtpd, faster-whisper) | `pip install -r requirements.txt` ; l'erreur SMTP arrive après le reste de la configuration (« analyse ok ») |
| `zones.json` d'un sous-projet modifié après un simple `--debug` | `scenes.js` l'écrit à chaque passage | `git checkout -- …/zones.json` si la prise de référence ne change pas |
