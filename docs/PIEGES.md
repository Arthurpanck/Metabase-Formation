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

## Ajouts v4 (« How to summarize data », Metabase 0.65.6)
| Symptôme | Cause | Solution |
|---|---|---|
| Après un choix dans le menu de la pastille d'agrégation (« Nombre de lignes », « Total »…), le menu **reste ouvert** et masque le panneau « Regrouper par » | comportement 0.65.6 (le menu ne se ferme pas tout seul quand le clic est natif et rapide) | si le menu (`getByRole('dialog')` visible) est encore là 0,5 s après : `Escape`, invisible à l'image |
| Le clic suivant sur la pastille **n'ouvre pas** le menu | la pastille reste `aria-expanded="true"` : le 1er clic ne fait que la « refermer » | avant le clic minuté : si `aria-expanded` vaut `true` sans menu visible, `dispatchEvent('click')` (n'anime pas le curseur) |
| `getByRole('dialog')` sans filtre vise un menu déjà fermé | les fenêtres Mantine restent dans le DOM | `.filter({ visible: true }).last()` |
| La page « Bases de données » (et la table ouverte depuis elle) affiche la **barre de navigation de gauche**, absente de l'original | Parcourir ouvre la navigation | raccourci clavier `[` juste après l'arrivée sur la page, avant `anchor()` |
| `zoneGraphique()` par `main svg` vise une icône | le premier `svg` de la page est une icône de bouton | prendre les **marqueurs** de la courbe : `path` carrés de 4 à 16 px dans le `svg` de plus de 400 px de large, triés par x (voir `points()` dans `projets/how-to-summarize-data/scenes.js`) |
| Infobulle ECharts absente après un survol de point | un seul `mouse.move` ne la déclenche pas toujours | 4-5 petits mouvements de ±1 px après l'arrivée |
| Colonne hors champ (table Accounts plus large en 0.65) | nouvelles colonnes de la base d'exemple | défilement horizontal (`mouse.wheel(80, 0)`) pendant une phrase sans action, avant le survol |
| Titre attendu introuvable (`/Created At : Année/`) | le titre Metabase est « Created At: Année » (pas d'espace avant « : ») | regex tolérante `/Created At ?: Année/` ; une attente `.catch()` de 20 s fausse passe inaperçue en `--debug` : surveiller les durées de scène |
| Face cam plein cadre au début et texte incrusté (questions bleues) dans l'original | pas d'écran Metabase à rejouer | **cartes** de montage (`montage.cartes` de `composer.py`) : carte de titre, PNG transparents, carte de fin |
