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
| `proposer_ralentis.py` ne trouve aucun clic | il lit des instants littéraux `clickAt(12.3, …)` dans scenes.js ; ici tout est `W()` / `T()` | fichier de clics généré depuis `retards.json` de la prise (`await clickAt(t, x);` par ligne) |

## Coûts

ElevenLabs : 39 répliques générées, une par appel, **2 675 caractères** (38 + 1 ajoutée après la QA : « Retenez le chiffre
d'affaires de Widget : on y reviendra. ») ; 8 répliques reprises de la voix d'origine (`videos_fr/`, non retouchée,
découpées aux mots par Whisper medium) ; aucune régénération. Le compteur du compte, partagé avec d'autres sessions et mis
à jour en différé, ne permet pas d'isoler la consommation de la session (voir RAPPORT.md).
