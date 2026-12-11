# RETEX de session : refonte de l'Intermédiaire 08 « Métriques » (11 décembre 2026, Metabase 0.65.9.3)

À reporter dans `docs/RETEX.md` (nouvelle section) et `docs/PIEGES.md` (« Ajouts v73 ») par le chef d'orchestre.

## Méthode nouvelle : caler la voix sur les gestes sans crédit

Création longue où « la voix donne le tempo » (méthode de `interactive-dashboards-in-depth`), mais avec des gestes
nombreux et lisibles (arrêt avant chaque clic, trajet proportionnel à la distance). Une réplique courte qui annonce
quatre gestes (« Nommez-la « Taux de commandes remisées », et sauvegardez. ») ne peut pas tenir dans sa propre durée :
la première QA a mesuré 10 gestes à 2,5-4,4 s de leur mot (bloquant). Solution, entièrement outillée et sans crédit :

1. **Scénario élastique** (`scenes.js`) : chaque geste part au plus tôt après la dernière ancre (`DERN`) ; l'instant voulu
   et l'instant réel de chaque geste sont écrits dans `retards(.debug).json`. Plus aucun « DÉPART COMPRIMÉ ».
2. **Pauses** (`ajuster_temps.py`) : par réplique, débordement des gestes sur la suivante → pause allongée ; temps mort
   (ni voix ni geste) > 1,6 s → pause raccourcie à ≈ 1,3 s après le dernier geste. Itérer jusqu'à « stable »
   (`cycle.sh` = plan de voix → assemblage → Whisper → `--reset` → `--debug`, ≈ 3 min).
3. **Silences dans la réplique** (`calculer_coupures.py` → `coupures.json`, appliqué par `voix_temps.py plan`) : pour un
   geste encore en retard de plus de 0,8 s sur son mot, silence inséré **à la dernière ponctuation avant le mot
   déclencheur** (creux d'énergie le plus proche). Couper juste avant le mot donnait « Sauvegardez la [1,4 s] question »
   ou « deux [0,4 s] métriques » : à proscrire. Ordre qui marche : pauses d'abord (les retards en cascade ne se règlent
   pas par des coupes), puis coupes, puis pauses encore.
4. Contrôle : Whisper de chaque clip coupé (texte inchangé, coupure entre deux groupes de mots).

## Pièges nouveaux (PIÈGES v73)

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

## Calage voix → geste : boucles qui ne convergent pas (après la QA 3)

Symptôme : 7,8 s de silence au milieu d'une réplique (« Par catégorie de produit ? ‖ … ‖ Changez simplement le
regroupement »), 4 à 6 s ailleurs ; `coupures.json` contenait 8 silences au MÊME endroit de la réplique 26, 5 dans la 38,
et `pauses_en_plus.json` une pause de 6,7 s après la 19.

Cause : le geste en retard était le dernier d'une **chaîne ancrée sur un mot de la même réplique** (ou sur le début de la
réplique, `T(n, …)`). Un silence inséré avant ce mot (ou une pause allongée avant la réplique) décale aussi le début de
la chaîne : l'écart interne de la chaîne (clic + frappe + trajet + arrêt) reste le même, la boucle rajoute un silence à
chaque tour. Whisper perd en plus la ponctuation (« produit ? » → « produit »), d'où des coupes après une virgule.

Règles (appliquées dans `synchroniser.py`, à reporter dans l'outil générique) :
1. Couper seulement après une ponctuation forte (. : ; ! ? …), lue dans le **texte** de la réplique, pas dans Whisper.
2. Jamais deux silences au même endroit : si le premier n'a pas suffi, signaler « NON CONVERGENT » ; au plus 1,5 s de
   silences par réplique ; pause allongée avant une réplique plafonnée à 3 s.
3. Un geste précédé d'un autre geste annoncé dans la même réplique : ne rien couper, signaler.
4. La vraie correction est dans `scenes.js` : faire partir la chaîne **plus tôt** (pendant la phrase précédente ou la
   pause) et n'ancrer sur le mot que le DERNIER geste (le résultat visible). Exemples : recherche « Catég » tapée pendant
   « par catégorie de produit ? », clic seul sur « regroupement » ; « Nouveau » sur « à la disposition de tous » ;
   fenêtre « Sauvegarder » ouverte avant « Nommez-la ».
5. Quand une boucle de calage s'arrête sur un tour réussi, garder l'état **mesuré** (annuler les retouches que le script
   vient d'écrire) : `boucle_sync.sh`.
6. Ne pas lancer la suppression des temps morts (`ajuster_temps.py`) APRÈS la synchro : elle a raccourci la pause avant
   la 31 et ramené un écart de 3 s.

Autre : la passe de lisibilité (`figer_ralentir.py`) a ajouté 31 à 36 s (gels et ralentis) ; un gel posé à l'intérieur
d'un segment de voix avance les mots suivants de ce segment par rapport à l'image (jusqu'à ≈ 0,8 s).

## Prise réelle ≠ passage --debug : deux causes de désynchronisation invisibles au calage (QA 4)

Le calage (`retards.debug.json`) donnait ≤ 1,43 s ; la QA 4 a mesuré 4 à 5,5 s dans la ventilation. Les instants du script
de la prise (`retards.json`) étaient pourtant IDENTIQUES à ceux du passage de calage. Deux causes, en aval du script :

1. **Latence de capture** (PIÈGES v55/v56/v73 déjà) : le curseur est dessiné au montage aux instants des ancres
   (`-draw_mouse 0`), mais l'image de la page arrive ≈ 0,45 s après l'horloge du moteur sous charge (réaction médiane
   mesurée après chaque clic : 0,65 s dans la prise, dont ≈ 0,2 s de réaction normale de l'application). L'ancre
   suivante, déjà « en retard », fige l'image d'avant : un chargement apparaît jusqu'à 2,8 s après le clic.
   Correction sans nouvelle prise : rendu avec `--t0` = `raw.mkv.t0` + 0,45 (fichier) ; réaction médiane 0,15 s.
   Mesure : 1ʳᵉ image qui change après chaque clic de `retards.json`, sur la capture brute puis sur le rendu.
2. **Passe de lisibilité** : `figer_ralentir.py` cale chaque morceau de voix sur le début du morceau ; un gel ou un
   ralenti entre le début du morceau qui annonce un geste et l'effet visible de ce geste repousse l'image derrière la
   voix (+ 1 à 3 s par geste, 35 s ajoutées au total). `lisibilite_sync.py` ne garde que les propositions hors de ces
   fenêtres et prédit l'écart final avec la carte des instants de `figer_ralentir` (21 sur 66 gardées ; écart final
   ≤ 1,43 s ; + 9 s au lieu de + 35 s).
À faire dans l'outil générique : appliquer ces deux corrections par défaut (latence mesurée automatiquement ; fenêtres
mot → geste protégées dans `proposer_ralentis.py`).

## Coûts

ElevenLabs : 39 répliques générées, une par appel, **2 675 caractères** (38 + 1 ajoutée après la QA : « Retenez le chiffre
d'affaires de Widget : on y reviendra. ») ; 8 répliques reprises de la voix d'origine (`videos_fr/`, non retouchée,
découpées aux mots par Whisper medium) ; aucune régénération. Le compteur du compte, partagé avec d'autres sessions et mis
à jour en différé, ne permet pas d'isoler la consommation de la session (voir RAPPORT.md).
