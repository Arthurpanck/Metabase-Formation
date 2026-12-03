# QA fusion — Avancé 11 « Transformations Metabase : créer, enchaîner, planifier, accélérer »

Branche `claude/qa-fusion-avance-11` (depuis `claude/serene-tesla-vimxdx`, cf60133). Fichier :
`videos_fr_entreprise/3-avance/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4`, remplacé en
place. Scripts, spec, transcriptions et rapports du relecteur indépendant : [`avance-11/`](avance-11/).
Gravité : **bloquant** / **moyen** / **mineur**. Instants « avant » = fichier livré par la fusion (184,97 s),
« après » = fichier corrigé (214,83 s).

**Verdict : corrigée.** Aucun bloquant dans la vidéo livrée par la fusion. Un bloquant a été **introduit par ma
première passe** (image composite, trouvé par la relecture indépendante), puis corrigé. Moyens trouvés et corrigés :
lisibilité des gestes (règle 7, sur toute la vidéo), quatre clics invisibles pendant une transition (« Requête SQL »,
« Sauvegarder », « Ventes par jour », « Créer un index »), deux listes ouvertes trop peu de temps (tag, heure), une coupe
franche. Reste un moyen atténué : le Studio de données vide ≈ 1,9 s. Aucune génération ElevenLabs (0 caractère), aucune
reprise Metabase.

## Mesures avant / après

| | Avant | Après |
|---|---|---|
| Durée | 184,97 s (3:05) | **214,83 s (3:35)** |
| Format | 1920×1080, 30 i/s, H.264 High yuv420p, AAC LC 48 kHz stéréo | identique |
| Sonie intégrée | −16,3 LUFS | −16,3 LUFS |
| Miniature 0-2,5 s | — | identique à l'avant (écart moyen 0,03 niveau) |
| Fin animée (3,2 dernières s) | = clip commun (écart 0,00) | = clip commun (écart 0,00) |
| Dernière parole → début du fondu vers le clip | 181,58 → 181,77 s : **0,19 s** | 211,08 → 211,63 s : **0,55 s** |
| Plus long blanc de voix (hors miniature et fin) | < 1,5 s | 2,6 s (dézoom après « Créer un index ») |
| Gestes signalés par `vitesse_curseur.py --fps 10` (TRAVERSÉE / RAPIDE) | 45 | 31 après la 1ʳᵉ passe (voir « Restes ») |

## Constats et corrections

| Instant (avant → après) | Gravité | Constat | Correction |
|---|---|---|---|
| toute la vidéo | **moyen** | Règle 7 : la session d'origine avait resserré toute la chronologie sur la voix (215 → 181 s). Le curseur traverse l'écran à 2 000-5 000 px/s de pointe (45 trajets signalés), et 39 clics ont un arrêt < 0,4 s ou suivent le précédent à moins de 0,8 s | `proposer_ralentis.py --recomposer` (clics de `scenes.js` + 2,5 s, transitions de zoom de `config.json` exclues), puis proposition **triée à la main** (`spec_lisibilite.py`). Appliqué : 38 gels (0,3 s), 24 ralentis nets (facteur ≥ 1,6, plafonné à 1,8 quand le curseur s'éloigne après un clic sans en faire d'autre), 18 trajets recomposés avec `"sprite": "curseur"`. Les trajets qui ne mènent à aucun clic sont limités à 0,6 s. Écartés : les ralentis < 1,6 (imperceptibles), deux « trajets » qui n'étaient que des sauts du curseur à une coupe de page (83,6 et 120,6 s), un gel de 0,8 s qui figeait le curseur en route (133,1 s). +29,9 s au total |
| 0:27,87-0:27,95 → 0:30,2-0:31,2 | **moyen** (QA indép.) | « Requête SQL » : le curseur quitte « Nouveau », se pose sur l'option et clique en 3 images. Mon premier gel figeait le curseur en route | trajet de 0,6 s jusqu'à « Requête SQL », puis gel de 0,4 s sur l'option survolée |
| 0:54,23-0:54,5 → 1:03,3-1:04,4 | **moyen** (QA indép.) | « Sauvegarder » (dialogue) : trajet et clic pendant le flou du dézoom | trajet de 1,0 s sur l'image nette d'avant le dézoom, freinage sur le bouton, puis dézoom |
| 1:26,7-1:27,1 → 1:40,6-1:41,3 | **moyen** | Le curseur reste sur « Commandes nettoyées » pendant toute la phrase. Le passage à « Ventes par jour » et le clic tombent dans les 2 images floues du zoom : on croit que « Commandes nettoyées » ouvre « Ventes par jour » | trajet de 0,75 s sur l'image nette, et la voix « Ventes par jour » tombe à l'arrivée du curseur. Le gommage du curseur de départ (inpaint) laissait une tache grise sur « …s nettoyées » : retouche image par image (`tache_100.py`, texte repris d'une image nette de la même liste à 83,8 s, recoloré au fond survolé) |
| 1:23,6 → 1:37,3 | **moyen** (QA indép.) | Coupe franche du graphique « Nombre par Category » à la liste des transformations (coupe du scénario, sans navigation) | fondu enchaîné de 9 images (0,3 s), sans curseur pendant le fondu (2ᵉ passe de QA : deux curseurs se superposaient) |
| 1:44,9-1:45,4 → 1:59,7-2:00,5 | **moyen** | Tag « quotidien » : la liste reste ouverte 0,9 s, le curseur file sur « quotidien » et clique 0,15 s après | ralenti ×1,67 du trajet, gel de 0,3 s sur « quotidien » avant le clic |
| 1:54,9-1:55,6 → 2:13,1-2:14,8 | **moyen** | Heure du « Job quotidien » : la liste des heures reste ouverte 0,65 s ; « 6:00 » est atteint en 0,1 s et cliqué aussitôt | gel de 0,3 s liste ouverte, ralenti ×1,77, gel de 0,3 s sur « 6:00 » |
| 2:13,3-2:13,7 → 2:34,9-2:36,6 | **moyen** (QA indép.) | « Créer un index » : passage sur « Croissant » puis clic sur le bouton en 2 images, dialogue qui se ferme aussitôt. Mon premier gel figeait le curseur en route | trajet de 0,9 s jusqu'au bouton, puis survol visible ; gel retiré |
| 2:24,1-2:24,4 → 2:48,7-2:49,5 | **bloquant introduit puis corrigé** | 1ʳᵉ passe : le trajet recomposé « Réussi » → onglet « Paramètres », sur le fond par défaut (image t1), collait un rectangle de la page Index sur la page Paramètres pendant 0,75 s (l'onglet change pendant le trajet) | trajet remplacé par un ralenti ×2,14 de l'original ; 2ᵉ passe de QA : propre |
| 0:21,0-0:22,4 → 0:21,7-0:23,6 | **moyen, atténué** (QA indép.) | Studio de données : zone principale vide (contenu de la page « Guide » masqué par le scénario), seule la barre latérale s'affiche. 1,3 s dans l'original, 2,6 s après la 1ʳᵉ passe | trajet vers « Transformation des données » ramené de 1,35 à 0,8 s : ≈ 1,9 s. Il n'y a pas d'autre écran à montrer sans nouvelle prise |
| fin | mineur | La parole finissait 0,19 s avant le fondu vers l'animation commune. La dernière syllabe (« …mentale ») est entière, avec une décroissance naturelle jusqu'à −68 dB : rien de coupé | carte « En résumé » tenue 0,35 s de plus : 0,55 s, comme les autres vidéos ; clip de fin intact |
| 0:00-0:19 et 2:52-3:02 (avant) | — | Logo : carte de titre et petit logo de « En résumé » au **vrai motif** `..o../xooox/xxoxx/xoxox/xooox/..o..`, fondus d'entrée et de sortie compris (bandes à 30 i/s). `logos.py` à 2 i/s ne lit que la carte de titre : le petit logo (pas de 16 px sur fond clair) a été vérifié à l'image. Les 2 premières images du fondu du petit logo ne montrent que des blocs de compression à ≈ 3 % de contraste, invisibles | rien à corriger |

### Écarts signalés par la session d'origine (jugés)

| Écart | Gravité | Décision |
|---|---|---|
| Longueur des pauses (blancs de 0,6-0,75 s entre répliques) | mineur | conforme : rythme normal. Après la passe de lisibilité, les blancs atteignent 1,2-2,6 s là où un geste a été ralenti ou figé (l'image mène, la voix attend le geste). Aucun blanc > 5 s |
| Deux onglets « Exécutions » (jobs et historique : traduction officielle de Metabase) | mineur | laissé : c'est l'interface réelle ; la voix dit « Dans Exécutions » et le clic montre lequel |
| Tag « quotidien » posé hors champ sur « Commandes nettoyées » | mineur | laissé : la voix le dit (« Commandes nettoyées le porte aussi », dit pendant que l'écran montre « Ventes par jour ») et la page du job le montre ensuite (ordre d'exécution) |
| Nom de table encodé (« commandes_nettoy%C3%A9es ») masqué jusqu'à la saisie | mineur | laissé : le champ se remplit pendant la frappe du nom, paraît vide 0,5 s, puis le nom est tapé ; rien d'encodé n'est visible |

### Restes (mineurs, non corrigés)
- 0:40,0 (avant) : « Aucune table trouvée dans cette base de données. » s'affiche 0,5 s avant que la liste
  « Orders / Products » se charge (chargement réel).
- Infobulles laissées par le survol : menu de l'en-tête « Category » (1:12 avant), barre du graphique après
  « Terminé » (1:19 avant), statut « Réussi » (2:23 avant).
- Le curseur se déplace en 1-2 images après « Terminé » (1:19 avant) et aux deux changements de page sans clic
  (1:23,6 et 2:00,6 avant). Ce sont des gestes sans information : il s'éloigne, ou c'est une coupe du scénario.
- Pendant l'ajout du tag (1:43-1:45 avant), le statut passe de « Planifié… » à « n'a jamais été exécutée » puis à
  « Dernière exécution réussie » : comportement réel de Metabase.
- Zooms rapides de la composition d'origine (0,2-0,5 s) à l'entrée de l'éditeur SQL et autour de « Sauvegarder ».
- La liste « Colonnes » de l'index est coupée par le bord bas du cadre zoomé (« Total » à moitié caché, 2:09 avant).
- Le trajet vers « Requête SQL » laisse un résidu de 2-3 px sous « Nouveau » pendant 0,5 s, invisible à l'œil.
- Voix : « B-Tree » prononcé « bi-tri » (Whisper `medium` écrit « B3 », en français comme en anglais) ; « lookback »
  prononcé « look back » ; la voix dit « la date de commande » quand l'écran affiche « Created At » (déjà noté).
- Libellés de Metabase en anglais ou mal traduits (« Created At », « Nombre par Category », dates
  « décembre 2, 2026, 6:05 PM », « 6:00 AM GMT ») : interface réelle.
- Le passage vers « En résumé » est un voile qui descend du haut en 0,3 s (`"revelation": "haut_bas"`, bord 12 px) et
  laisse un écran presque blanc 0,3 s : c'est voulu.
- La miniature est fixe 2,1 s puis fond en 0,4 s vers la carte de titre (habillage commun, non modifié).

## Contrôles faits sans constat
- **Vue en entier** : planches à 2 i/s sur toute la durée (19 planches), puis bandes à 10-30 i/s en pleine
  résolution sur chaque passage douteux (listes, clics, zooms, fondus, logos, fin). Chacun des 18 trajets recomposés a
  été relu sur une ligne de vignettes en pleine résolution (`vignettes.py`), et 6 ont été refaits après cette relecture.
- **Voix** : Whisper `medium` (fr) complet avant et après ([`transcription_avant.txt`](avance-11/transcription_avant.txt),
  [`transcription_apres.txt`](avance-11/transcription_apres.txt)), relu phrase par phrase contre l'image. Le texte est le
  même après correction. Sur la vidéo entière, Whisper a sauté le début du résumé ; la phrase finale, retranscrite seule,
  est complète. Aucun « Merci », aucune version, ni YouTube, ni URL, ni offre Cloud, ni Pro / Enterprise. Voix et gestes
  sont synchronisés : `figer_ralentir.py` déplace la voix dans les blancs, sans jamais la ralentir.
- **Terminologie** : `glossaire.py verifier script_fr.json storyboard.json` renvoie 2 « bloquants » qui sont des faux
  positifs : « Give it a name » et « Go to… » sont des phrases de la voix anglaise, pas des libellés (la voix dit
  « Un nom » devant le champ « Nom »). Aucune réplique nouvelle. `--ecran` non lancé : il n'y a pas de captures
  `--debug --explore` (non versionnées) et aucune reprise. Les libellés cités ont été vérifiés sur les planches :
  « Studio de données », « Transformation des données », « Nouveau », « Requête SQL », type « Table », « Sauvegarder »,
  « Exécuter », « Exécuter maintenant », « Paramètres », « Cible de la transformation », « Résumer », « Tout exécuter »,
  « Exécutions », « Job quotidien », « 6:00 », « B-Tree », « En attente », « Réussi », « Index », « Traiter uniquement
  les nouvelles données », « Fenêtre de lookback », « Clé de fusion ».
- **Exactitude** : chaque action dite est faite à l'écran. Exécution, table ouverte depuis « Paramètres », question
  résumée par catégorie, exécution en amont (« Commandes nettoyées » puis « Ventes par jour »), tag, job à 6:00 avec
  l'ordre des dépendances, index « En attente » puis « Réussi », incrémental avec champ, lookback de 3 jours, clé de
  fusion ID. Aucune fonction inventée, aucune fonction payante.
- **Image** : ni double image, ni flash, ni bulle d'URL, aucun élément d'administration. Pas de curseur fantôme hors
  trajets : vérifié image par image au dialogue « Créer un index » (2:06-2:07 avant).

## QA indépendante
Sous-agent Opus, effort `high`, qui ne voyait que la vidéo et la liste des contrôles (rapports :
[`qa_independante_passe1.md`](avance-11/qa_independante_passe1.md), [`qa_independante_passe2.md`](avance-11/qa_independante_passe2.md) ;
les preuves citées sont restées dans `travail/`, non versionné).
- **Passe 1**, sur ma version 1 (213,50 s) : 1 bloquant, 5 moyens, 12 mineurs.
  - Le bloquant (image composite, 2:47,7) venait de ma passe : corrigé.
  - Moyens : « Requête SQL », « Sauvegarder » et « Créer un index » cliqués pendant une transition, et la coupe franche
    vers la liste, tous corrigés ; Studio vide 2,6 s, atténué à 1,9 s.
  - Mineurs : repris dans « Restes ». « incrémental » sans accent n'était qu'un écart de Whisper : accent présent dans la
    passe 2 et dans ma transcription.
- **Passe 2**, sur la version corrigée : tous les passages repris sont propres. Restaient deux points : le Studio vide
  1,9 s (moyen atténué, laissé) et deux curseurs pendant le nouveau fondu (mineur), corrigé ensuite (aucun curseur
  pendant le fondu, vérifié à 30 i/s).

## Crédits ElevenLabs
0 caractère (aucune génération).

## Outils
Aucun outil de `outils/` modifié. Scripts propres à cette QA, dans [`avance-11/`](avance-11/) :
- `spec_lisibilite.py` : tri de la proposition de `proposer_ralentis.py --recomposer`, trajets et gels ajoutés à la
  main → `spec1.json` (spec `figer_ralentir.py`, instants de la vidéo livrée par la fusion) ;
- `tache_100.py` : efface la tache de gommage du trajet de 1:40 et fait le fondu sans curseur de 1:37 (aller-retour RVB
  avec `accurate_rnd`) ;
- `vignettes.py` : une ligne de vignettes en pleine résolution par trajet recomposé, d'après le journal de
  `figer_ralentir.py`.

Chaîne :
1. `spec_lisibilite.py prop_r.json livree.mp4 v1.mp4 spec1.json projets/transformations-avance/scenes.js`
2. `figer_ralentir.py spec1.json`, qui donne `v1`
3. `tache_100.py livree.mp4 v1.mp4 v4.mp4 100.59 101.34 97.4`, qui donne `v4`, le fichier livré

## Pour le chef d'orchestre
- Durée à reporter : **214,83 s (3:35)** au lieu de 184,97 s (+29,9 s).
- `projets/transformations-avance/` n'a pas été modifié. Un nouveau rendu du projet repartirait de la version rapide :
  `avance-11/spec1.json` serait à rejouer dessus, avec les mêmes instants si la vidéo habillée est identique.

## Pour le RETEX
1. Une chronologie « resserrée sur la voix » (chaque réplique commence 0,45 s après la fin de la précédente) donne une
   vidéo agréable à écouter mais trop rapide à l'œil : ici, 45 trajets et 39 clics hors règle 7. Il faut resserrer les
   blancs **après** la passe de lisibilité, pas avant.
2. Trajets recomposés de `figer_ralentir.py` :
   - Le fond `"t0"` laisse ouvert pendant tout le glissement ce qui l'était au départ (infobulle, menu d'en-tête).
   - Le fond par défaut (image t1, morceau de t0 sous b) donne une **image composite** dès que la page change pendant le
     trajet (changement d'onglet) : c'était le bloquant de la passe 1.
   - Le gommage du curseur de départ par **inpaint** (« le fond a changé autour ») abîme le texte dessous
     (« Commande_ _ettoyées », « Réu_ »).

   Il faut relire chaque trajet sur des vignettes en pleine résolution, ne jamais recomposer un trajet qui traverse un
   changement de page, et, quand t1 est floue (début de zoom), recoller le texte depuis une image nette du même écran.
3. Un clic dont le trajet tombe dans les 2-3 images floues d'une transition (zoom, fondu de page) est invisible.
   `vitesse_curseur.py` ne le voit pas, puisqu'il ne trouve pas le curseur dans le flou : seule une lecture à 30 i/s le
   montre. Ici, 4 cas : « Requête SQL », « Sauvegarder », « Ventes par jour », « Créer un index ». Correction : un trajet
   sur l'image nette d'avant la transition, jusqu'au bouton. Pour le point d'arrivée `b`, il faut reporter le décalage de
   pointe que l'outil relève en `a` (ici −8, +16 px), sinon le curseur finit à côté.
4. Un gel proposé « avant le clic » peut tomber sur le curseur en route quand le clic suit un saut. Il faut vérifier
   chaque gel à 30 i/s.
5. Un script de retouche qui passe par `bgr24` doit employer `-sws_flags accurate_rnd+full_chroma_int+bitexact` à
   l'aller **et** au retour, sinon toute la vidéo perd un niveau (mesuré ici : écart constant de 1,0 sur le clip de fin).
6. `proposer_ralentis.py` propose aussi des trajets pour les sauts du curseur aux **coupes** du scénario (changement de
   page sans clic). Il faut les écarter : il n'y a pas de geste à montrer. Mieux vaut un court fondu enchaîné, sans
   curseur pendant le fondu.
7. La relecture indépendante, qui ne voit que la vidéo, a trouvé un bloquant que j'avais introduit et 4 clics
   invisibles que mes propres passes n'avaient pas relevés : la faire **après** les corrections, puis une seconde fois
   sur les passages repris.
