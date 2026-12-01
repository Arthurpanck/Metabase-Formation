# ouverture — vidéos 01 + 02 fusionnées : « Metabase en 3 minutes »
Fichier livré : videos_fr_entreprise/1-debutant/01 - Metabase en 3 minutes - des données au tableau de bord partagé.mp4
(01 : 119,9 s en 1920×1080 + 02 : 281,0 s en **1710×1080** → **193,9 s (3 min 14), 1920×1080**, 30 i/s, H.264 yuv420p
crf 17, AAC 48 kHz, −16,1 LUFS). Fichiers 01 et 02 précédents supprimés (`git rm`).

Projet : `projets/metabase-en-3-minutes/` (nouveau ; les projets `metabase-en-2-min` et
`metabase-demo-see-metabase-in-action-in-5-mins` ne sont pas modifiés). Metabase **0.65.8** (fr, édition libre), compte
neuf + `preparer_donnees.py --reset` avant chaque prise, Xvfb 2400×1488. Voix Clémence (`eleven_v4`, API REST).

## Ce qui a été fait
- **Une seule histoire, resserrée** (fil narratif de la 02) : la boutique en ligne de la base d'exemple → une question en
  un clic (Orders → Total → « Somme au fil du temps ») → enregistrée directement dans un **nouveau tableau de bord**
  « Nos stats » (collection « Boutique Acme ») → deuxième question dans l'éditeur graphique (Orders + People, Total > 100,
  Nombre de lignes par State) → **carte** (Texas 393) → ajoutée au tableau de bord → cartes agrandies, **filtre de date**
  relié aux deux graphiques (connexion automatique) → interactivité → **partage**.
- **Meilleurs moments de la 01 repris** : changer de visualisation en un clic (Barres, Aire, Courbe), redimensionner les
  cartes, **zoom sur une période** (sélection à la souris sur la courbe), **clic sur le Texas → « Ventiler par… »
  catégorie → clic sur la barre Gizmo → « Voir ces enregistrements »** (de la carte jusqu'aux commandes), filtre
  « 12 derniers mois », partage (« Exporter en PDF » survolé, « Créer un lien public », abonnement e-mail quotidien).
- **Retiré** (ralentissait un débutant) : assistant d'installation et configuration du compte, onglets, détour SQL (réduit
  à une demi-phrase sur « Requête SQL » survolée dans le menu « Nouveau »), « Intégrer », abonnement Slack.
- **Intro nette** : carte de titre animée (fond et paysage de la série, vrai logo Metabase — motif du commit 9a39e0d),
  « Metabase en 3 minutes / Des données brutes au tableau de bord partagé », puis les quatre étapes (Une question → Un
  graphique → Un tableau de bord → Le partage) qui apparaissent sur les mots de la voix ; la voix commence à 0,4 s.
  **Fin** : conclusion dite sur le tableau de bord entier (panneau d'abonnement refermé), arrêt 1,0 s après le dernier mot,
  sans fondu ni carte de fin.
- **Rythme lisible (règle 7)** : chaque clic par `clic()` (trajet ≥ 0,6 s, en général 0,7-1,0 s, arrêt 0,35 s sur la cible) ;
  gestes accrochés aux mots de la voix puis espacés par `planifier.py` selon les **durées réelles mesurées sur une prise**
  (≈ 1,4 s par clic) : retard maximal de la prise livrée 0,8 s (au lieu de 8,5 s sur la prise 2, qui aurait été accélérée
  au montage). 12 zooms (×1,25 à ×1,8) sur les menus, fenêtres d'enregistrement, éditeur graphique, Texas, menus
  d'exploration, filtre de date, partage et abonnement, sans bande de fond visible.
- **28 répliques, toutes nouvelles** (27 générations, 1 coupée en deux à une pause) — texte exact :
  1. « Bienvenue dans Metabase ! En trois minutes : une question, un graphique, un tableau de bord… et on le partage. »
  2. « Notre fil rouge : une boutique en ligne. Ses commandes sont dans la base d'exemple. »
  3. « Ouvrons la table des commandes : Orders. »
  4. « Une ligne par commande. Un clic sur la colonne Total, puis « Somme au fil du temps »… »
  5. « … et voilà déjà un graphique : la valeur des commandes ne cesse de grimper ! »
  6. « Un autre graphique ? Un clic suffit : des barres, une aire… ou de nouveau la courbe. »
  7. « Enregistrons-la, avec un nom parlant… »
  8. « … dans la collection « Boutique Acme », et dans un nouveau tableau de bord : « Nos stats ». »
  9. « Voici notre tableau de bord, avec son premier graphique. Je le sauvegarde. »
  10. « Deuxième question : d'où viennent nos grosses commandes ? « Nouveau » : « Requête SQL », si vous aimez coder… ou « Question », sans une ligne de code. »
  11. « Je pars des commandes, Orders, et je joins les clients : People. »
  12. « Un filtre : je ne garde que les commandes dont le Total dépasse 100… » (lu « cent »)
  13. « … puis je compte le « Nombre de lignes », par État : State. »
  14. « « Visualiser »… et Metabase choisit tout seul une carte ! »
  15. « Le Texas arrive en tête, avec 393 grosses commandes. » (nombre lu en toutes lettres)
  16. « J'enregistre cette carte, elle aussi, dans « Nos stats ». »
  17. « Nos deux graphiques sont côte à côte. Je les agrandis à mon goût… »
  18. « … j'ajoute un filtre de date, relié aux deux graphiques… »
  19. « … et je sauvegarde. » (fin de la génération 18, coupée à la pause de 0,24 s)
  20. « Et tout est interactif ! Sélectionnez une période sur la courbe… »
  21. « … et Metabase zoome dessus. Puis retour au tableau de bord. »
  22. « Un clic sur le Texas : « Ventiler par… », catégorie de produit. »
  23. « Au Texas, les Gizmos se vendent le mieux. Un clic sur la barre : « Voir ces enregistrements »… »
  24. « … et voici les commandes, une à une. De la carte jusqu'au détail, sans écrire une requête ! »
  25. « Le filtre de date, maintenant : « 12 derniers mois »… et tout le tableau de bord se met à jour. » (lu « douze »)
  26. « Reste à partager : « Exporter en PDF », « Créer un lien public »… »
  27. « … ou un abonnement : le tableau de bord arrive par e-mail, tous les jours. »
  28. « Voilà : des données brutes au tableau de bord partagé, en quelques clics. À vous de jouer ! »
- ElevenLabs : 28 générations (25 + 3 après ajout du filtre de date ; aucune relancée pour « réessayer »), ≈ 2 100 caractères envoyés ;
  compteur du compte partagé 90 957 → 92 304 / 131 000.

## Contrôles
- Terminologie : `glossaire.py verifier` (glossaire 0.65.8 extrait de l'image filmée + 777 libellés capturés à l'écran
  par `--debug --explore`) : **0 bloquant** sur `script_fr.json` et `sous_titres_fr.json`, avant toute génération.
- `--debug` TERMINÉ à chaque version du scénario (6 passages), prise livrée TERMINÉ (prise 4), retard max 0,81 s.
- Images vérifiées : planches toutes les 2 s du rendu sans zoom (v1), images d'entrée et de sortie de chacun des 12 zooms
  (v2 puis v3, bandes de fond corrigées), début (carte de titre dès 0 s), passage carte → accueil (7,6 s), fin (tableau de
  bord entier, « 12 mois précédents »), relevé à 4 i/s du changement de visualisation.
- Transcription Whisper `medium` de la **vidéo finale** : les 28 répliques reconnues, dans l'ordre et à leur place
  (0,4 → 192,8 s) ; seules différences, des homophones (« base d'exemples », « Nos stats » / « nos stats », « Venti les
  parts » pour « Ventiler par… », « Voir ses enregistrements ») : rien régénéré. Aucun mot des anciennes 01/02.
- Volume : −16,1 LUFS intégré (loudnorm sur la piste finale), 1920×1080, 30 i/s, yuv420p, AAC 48 kHz, 193,9 s.

## Écarts connus
- Durée 3 min 14 (cible ≈ 3 min, 3 min 30 au plus) : la marge vient des gestes ralentis (≈ 1,4 s par clic) ; quelques
  silences de 3 à 7 s pendant des suites de clics commentées juste avant (création du tableau de bord : Créer,
  Sélectionner, Sauvegarder ; filtre de l'éditeur ; connexion du filtre de date).
- Libellés non traduits par Metabase 0.65.8 : « To » / « Subject » du panneau d'abonnement, infobulle « Part » du bouton
  de partage, pastilles « … is TX » / « … is Gizmo », dates de la sélection à la souris au format anglais
  (« févr. 1, 2027, 12:00 AM – … »). Noms de tables et colonnes en anglais (base d'exemple), comme dans 01 et 02.
- Avec « 12 derniers mois », la carte devient pâle (1 à 5+ grosses commandes par État) : données réelles de la base
  d'exemple à la date de la prise.
- Le titre automatique « Somme de Total par Created At: Mois » reste affiché avant l'enregistrement (interface Metabase).

## Pour RETEX
- Création calée sur la voix : `planifier.py` (projet) accroche chaque geste à un mot (Whisper sur la voix assemblée),
  impose des écarts minimaux et fait partir chaque réplique quand son écran est prêt ; `--ecarts` relit les durées
  réelles d'une prise (anchors.json) et `--replanifier` redécale répliques et mots sans retranscrire.
- Mesurer une première prise avant d'écrire les instants : un clic « lisible » coûte ≈ 1,4 s réelles (trajet 0,7 + arrêt
  0,35 + rendu) ; planifié à 1,1 s, le retard s'accumule (8,5 s) et le montage accélère tout.
- Couper une génération à une pause (ici « … et je sauvegarde. ») évite une nouvelle génération pour placer un mot sur
  son geste.
- Zoom à point fixe : vérifier `p + (bord − p) × f` au-delà du cadre pour chaque bord de la fenêtre, sinon bande de fond.

## Proposition de titre / description YouTube
Titre : **Metabase en 3 minutes : des données au tableau de bord partagé**

```text
La visite guidée de Metabase en 3 minutes : de la donnée brute au tableau de bord partagé, sans écrire de SQL.

Dans cette vidéo :
• Ouvrir une table et obtenir un graphique en un clic, puis changer de visualisation
• Enregistrer une question directement dans un nouveau tableau de bord
• Joindre deux tables, filtrer et compter les commandes par État : une carte, automatiquement
• Agrandir les cartes et ajouter un filtre de date relié aux deux graphiques
• Explorer en cliquant : zoom sur une période, « Ventiler par… », jusqu'aux enregistrements
• Partager : export PDF, lien public, abonnement par e-mail

À voir avant : rien, c'est le point de départ du parcours.
Vidéo suivante conseillée : la n° 02 de la playlist Débutant.

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/getting-started/start

#Metabase #BusinessIntelligence #TableauDeBord #DataViz
```
