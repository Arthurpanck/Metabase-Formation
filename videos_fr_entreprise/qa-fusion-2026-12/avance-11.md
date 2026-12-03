# QA fusion — Avancé 11 « Transformations Metabase : créer, enchaîner, planifier, accélérer »

Branche `claude/qa-fusion-avance-11` (depuis `claude/serene-tesla-vimxdx`, cf60133). Fichier :
`videos_fr_entreprise/3-avance/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4`, remplacé en
place. Scripts et spec : [`avance-11/`](avance-11/). Gravité : **bloquant** / **moyen** / **mineur**. Instants
« avant » = fichier livré par la fusion (184,97 s) ; « après » = fichier corrigé (213,85 s).

**Verdict : corrigée.** Aucun bloquant. Moyens trouvés et corrigés : lisibilité des gestes (règle 7, toute la vidéo),
clic sur « Ventes par jour » invisible (1:27), deux listes ouvertes trop peu de temps (1:45, 1:55). Aucune génération
ElevenLabs (0 caractère), aucune reprise Metabase.

## Mesures avant / après

| | Avant | Après |
|---|---|---|
| Durée | 184,97 s (3:05) | **213,85 s (3:34)** |
| Format | 1920×1080, 30 i/s, H.264 High yuv420p, AAC LC 48 kHz stéréo | identique |
| Sonie intégrée | −16,3 LUFS | −16,3 LUFS |
| Miniature 0-2,5 s | — | identique à l'avant (écart moyen 0,03 niveau) |
| Fin animée (3,2 dernières s) | = clip commun (écart 0,00) | = clip commun (écart ≤ 0,13 niveau, réencodage) |
| Dernière parole → début du fondu vers le clip | 181,58 → 181,77 s : **0,19 s** | 210,08 → 210,63 s : **0,55 s** |
| Plus long blanc de voix (hors miniature et fin) | < 1,5 s | 2,3 s |
| Gestes signalés par `vitesse_curseur.py --fps 10` (TRAVERSÉE / RAPIDE) | 45 | 31 (voir « Restes ») |

## Constats

| Instant (avant → après) | Gravité | Constat | Correction |
|---|---|---|---|
| toute la vidéo | **moyen** | Règle 7 : la session d'origine avait resserré toute la chronologie sur la voix (215 → 181 s) ; le curseur traverse l'écran à 2 000-5 000 px/s de pointe (45 trajets signalés), 39 clics sans arrêt visible (< 0,4 s) ou à moins de 0,8 s du précédent | `proposer_ralentis.py --recomposer` (clics de `scenes.js` + 2,5 s, transitions de zoom de `config.json` exclues), proposition **triée à la main** (`spec_lisibilite.py`) : 39 gels (0,3 s ; 0,5 s sur « Créer un index »), 23 ralentis nets (facteur ≥ 1,6 ; plafonnés à 1,8 quand le curseur s'éloigne après un clic sans en faire un autre), 16 trajets recomposés avec `"sprite": "curseur"` (ceux qui ne mènent à aucun clic limités à 0,6 s). Écartés : ralentis < 1,6 (imperceptibles), deux « trajets » qui n'étaient que des sauts du curseur à une coupe de page (83,6 et 120,6 s), un gel de 0,8 s qui figeait le curseur en route (133,1 s). +28,6 s au total |
| 1:26,7-1:27,1 → 1:39,8-1:40,6 | **moyen** | Le curseur reste sur « Commandes nettoyées » pendant toute la phrase, puis le zoom vers « Ventes par jour » commence ; le passage à « Ventes par jour » et le clic se font dans les 2 images floues de la transition : on croit que cliquer sur « Commandes nettoyées » ouvre « Ventes par jour » | trajet recomposé de 0,75 s sur l'image nette d'avant le flou (« Commandes nettoyées » → « Ventes par jour »), puis la page s'ouvre ; la voix « Ventes par jour » tombe à l'arrivée du curseur. Le gommage du curseur de départ (inpaint) laissait une tache grise sur « …s nettoyées » : retouchée image par image (`tache_100.py`, texte repris d'une image nette de la même liste, 83,8 s, recoloré au fond survolé) |
| 1:44,9-1:45,4 → 1:59,6-2:00,4 | **moyen** | Tag « quotidien » : liste ouverte 0,9 s, curseur qui file sur « quotidien » et clique 0,15 s après | ralenti ×1,67 du trajet, gel 0,3 s sur « quotidien » avant le clic |
| 1:54,9-1:55,6 → 2:12,7-2:14,4 | **moyen** | Heure du « Job quotidien » : liste des heures ouverte 0,65 s, « 6:00 » atteint en 0,1 s et cliqué aussitôt | gel 0,3 s liste ouverte, ralenti ×1,77, gel 0,3 s sur « 6:00 » |
| fin | mineur | Parole finie 0,19 s avant le fondu vers l'animation commune (dernière syllabe « …mentale » entière, décroissance naturelle jusqu'à −68 dB, rien de coupé) | carte « En résumé » tenue 0,35 s de plus (gel avant le fondu) : 0,55 s, comme les autres vidéos ; clip de fin intact |
| 0:00-0:19 et 2:52-3:02 (avant) | — | Logo : carte de titre et petit logo de « En résumé » au **vrai motif** `..o../xooox/xxoxx/xoxox/xooox/..o..`, fondus d'entrée et de sortie compris (bandes à 30 i/s) ; `logos.py` à 2 i/s : seule la carte de titre est lue (le petit logo, pas de 16 px sur fond clair, ne l'est pas : vérifié à l'image) ; les 2 premières images du fondu du petit logo (172,87-172,90 s) ne montrent que des blocs de compression à ≈ 3 % de contraste, invisibles | rien à corriger |

### Écarts signalés par la session d'origine (jugés)

| Écart | Gravité | Décision |
|---|---|---|
| Longueur des pauses (blancs de 0,6-0,75 s entre répliques) | mineur | conforme : rythme normal. Après la passe de lisibilité, les blancs atteignent 1,2-2,3 s là où un geste a été ralenti ou figé (l'image mène, la voix attend le geste) ; aucun blanc > 5 s |
| Deux onglets « Exécutions » (jobs, historique : traduction officielle de Metabase) | mineur | laissé : interface réelle ; la voix dit « Dans Exécutions » et le clic montre lequel (1:48 → 2:04) |
| Tag « quotidien » posé hors champ sur « Commandes nettoyées » | mineur | laissé : la voix le dit (« Commandes nettoyées le porte aussi ») et la page du job le montre ensuite (ordre d'exécution) |
| Nom de table encodé (« commandes_nettoy%C3%A9es ») masqué jusqu'à la saisie | mineur | laissé : le champ paraît vide 0,5 s (0:52 avant), puis le nom tapé s'affiche ; rien d'encodé n'est visible |

### Restes (mineurs, non corrigés)
- 0:21,0-0:22,3 (avant) → 0:21,4-0:23,6 : zone principale du Studio vide (contenu de la page « Guide » masqué par le
  scénario, phrase anglaise et « vos agents »), barre latérale visible, sous « Studio de données ». Pas de page plus
  propre à montrer sans reprise.
- 0:40,0 (avant) : « Aucune table trouvée dans cette base de données. » 0,5 s avant que la liste « Orders / Products »
  se charge (chargement réel).
- Infobulles laissées par le survol : menu de l'en-tête « Category » (1:12 avant), barre du graphique après « Terminé »
  (1:19 avant → 1:32), statut « Réussi » (2:23 avant).
- Après « Terminé » (1:19 avant → 1:32,2) et aux deux changements de page sans clic (1:23,6 → 1:36,6 ; 2:00,6 → 2:19,4),
  le curseur se déplace en 1-2 images : gestes sans information (le curseur s'éloigne / coupe du scénario), laissés.
- « Exécuter ceci… en amont » : le statut affiche « Planifié… » puis « n'a jamais été exécutée » puis « Dernière
  exécution réussie » pendant l'ajout du tag (1:43-1:45 avant) : comportement réel de Metabase.
- Voix : « B-Tree » prononcé « bi-tri » (Whisper `medium` écrit « B3 » en français comme en anglais) ; « lookback »
  prononcé « look back » ; la voix dit « la date de commande » quand l'écran affiche « Created At » (déjà noté).
- Libellés anglais ou mal traduits de Metabase (en-têtes « Created At », « Nombre par Category », dates
  « décembre 2, 2026, 6:05 PM », « 6:00 AM GMT ») : interface réelle.
- Passage vers « En résumé » : voile qui descend du haut en 0,3 s (`"revelation": "haut_bas"`, bord 12 px), voulu.

## Contrôles faits sans constat
- **Vue en entier** : planches à 2 i/s sur toute la durée (19 planches), bandes à 10-30 i/s pleine résolution sur
  chaque passage douteux (listes, clics, zooms, fondus, logos, fin) ; 16 trajets recomposés relus sur une ligne de
  vignettes pleine résolution chacun (`vignettes.py`), 5 refaits après relecture (voir « Pour le RETEX »).
- **Voix** : Whisper `medium` (fr) complet avant et après, relu phrase par phrase contre l'image ; même texte après
  correction ; aucun « Merci », aucune version, YouTube, URL, offre Cloud, Pro / Enterprise.
- **Terminologie** : `glossaire.py verifier script_fr.json storyboard.json` : 2 « bloquants » qui sont des faux positifs
  (« Give it a name », « Go to… » : phrases de la voix anglaise, pas des libellés ; la voix dit « Un nom » devant le champ
  « Nom ») ; aucune réplique nouvelle. `--ecran` non lancé : pas de captures `--debug --explore` (non versionnées) et
  aucune reprise. Les libellés cités ont été vérifiés sur les planches : « Studio de données », « Transformation des
  données », « Nouveau », « Requête SQL », type « Table », « Sauvegarder », « Exécuter », « Exécuter maintenant »,
  « Paramètres », « Cible de la transformation », « Résumer », « Tout exécuter », « Exécutions », « Job quotidien »,
  « 6:00 », « B-Tree », « En attente », « Réussi », « Index », « Traiter uniquement les nouvelles données »,
  « Fenêtre de lookback », « Clé de fusion ».
- **Exactitude** : chaque action dite est faite à l'écran (exécution, table ouverte depuis « Paramètres », question
  résumée par catégorie, exécution en amont « Commandes nettoyées » puis « Ventes par jour », tag, job à 6:00 avec
  l'ordre des dépendances, index « En attente » puis « Réussi », incrémental avec champ, lookback 3 jours, clé de
  fusion ID) ; aucune fonction inventée, aucune fonction payante.
- **Image** : pas de double image, de flash ni de bulle d'URL ; aucun élément d'administration ; pas de curseur
  fantôme hors trajets (vérifié image par image au dialogue « Créer un index », 2:06-2:07 avant).

## QA indépendante
_(section complétée après la relecture du sous-agent)_

## Crédits ElevenLabs
0 caractère (aucune génération).

## Outils
Aucun outil de `outils/` modifié. Scripts propres à cette QA, dans [`avance-11/`](avance-11/) :
- `spec_lisibilite.py` : tri de la proposition `proposer_ralentis.py --recomposer` → spec `figer_ralentir.py` ;
- `tache_100.py` : effacement de la tache de gommage du trajet de 1:40 (aller-retour RVB avec `accurate_rnd`) ;
- `vignettes.py` : une ligne de vignettes pleine résolution par trajet recomposé, d'après le journal de `figer_ralentir.py` ;
- `spec1.json` : spec appliquée (instants de la vidéo livrée par la fusion).

Chaîne : `figer_ralentir.py spec1.json` (livrée → v1) puis `tache_100.py livree v1 v3` (v3 = fichier livré).

## Pour le chef d'orchestre
- Durée à reporter : **213,85 s (3:34)** au lieu de 184,97 s (+28,9 s).
- `projets/transformations-avance/` non modifié : un nouveau rendu du projet repartirait de la version rapide ; la
  spec `avance-11/spec1.json` est à rejouer sur ce rendu (mêmes instants si la vidéo habillée est identique).

## Pour le RETEX
1. Une chronologie « resserrée sur la voix » (instants des répliques = fin de la précédente + 0,45 s) donne une
   vidéo agréable à écouter mais trop rapide à l'œil : 45 trajets et 39 clics hors règle 7. Resserrer les blancs **après**
   la passe de lisibilité, pas avant.
2. `figer_ralentir.py`, trajets recomposés : le fond `"t0"` garde ouvert ce qui était ouvert au départ (infobulle,
   menu d'en-tête, liste) pendant tout le glissement ; et quand l'outil gomme le curseur de départ par **inpaint**
   (« le fond a changé autour »), il abîme le texte dessous (« Commande_ _ettoyées », « Réu_ »). Toujours relire chaque
   trajet sur vignettes ; préférer le fond par défaut (image t1) quand t1 est nette, et, quand t1 est floue (début de
   zoom), recoller le texte depuis une image nette du même écran.
3. Un clic dont le trajet tombe dans les 2-3 images floues d'une transition de zoom est invisible : `vitesse_curseur.py`
   ne le voit pas (curseur non trouvé dans le flou), seule la lecture à 30 i/s le montre.
4. Un script de retouche qui passe par `bgr24` doit employer `-sws_flags accurate_rnd+full_chroma_int+bitexact` à
   l'aller **et** au retour, sinon toute la vidéo perd un niveau (mesuré ici : écart constant de 1,0 sur le clip de fin).
5. `proposer_ralentis.py` propose aussi des trajets pour les sauts du curseur aux **coupes** du scénario (changement de
   page sans clic) : à écarter, il n'y a pas de geste à montrer.
