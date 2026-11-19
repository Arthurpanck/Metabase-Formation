# Plus de contexte dans les infobulles (027)

Original : *New in Metabase 51: Add more context in your tooltips* (`videos_en/027_…`, 3 min 14, 1920×1080, Metabase 0.51, plein écran macOS avec face cam ronde).
Version FR : `videos_fr/Plus de contexte dans les infobulles - FR (doublage Clémence).mp4`, Metabase **0.65.6.1** (fr), doublage Clémence, sans sous-titres.

## Fichiers
| Fichier | Rôle |
|---|---|
| `storyboard.json` | 31 phrases, 40 actions relevées à 4 i/s, contenus des infobulles de l'original (sous-agent Analyse) |
| `scenes.js` | 2 scènes : `barres` (question 1, réglage de l'infobulle) et `entonnoir` (question 2, coupe franche à 88,75 s vers l'éditeur) |
| `preparer_donnees.py` | Postgres frère `pg-entonnoir` (port 5434) avec l'entonnoir e-commerce recréé, base Metabase « Entrepôt de données analytiques » ; écrit dans `ids.json` les URL des deux questions ad hoc ; `--reset` supprime les questions sauvegardées |
| `script_fr.json` | 29 répliques (traducteur voyant), 0 bloquant au vérificateur |
| `config.json` | viewport 1600×900 à dpr 1,5, plein cadre 1920×1080 sans fenêtre ni fond, durée 194 s, pas de fondu final |

## Les deux questions (jamais enregistrées, ouvertes par URL)
1. **« 5 métriques par Account → Country »** : Sample Database / Invoices, `Chiffre d'affaires total` (somme de Payment, format $),
   `Commandes` (nombre), moyenne / min / max de Payment, par Account → Country, tri décroissant, 20 lignes. Chiffres identiques
   à l'original (US 769 903,90 $, 1 620 commandes…). Barres, valeurs affichées, mise en forme « Compact », couleur bleue de l'original.
   `graph.tooltip_columns` prérempli (moyenne, min, max, commandes) : en 0.65 la liste est vide par défaut, alors que l'original
   part avec les quatre autres métriques dans l'infobulle.
2. **« 6 métriques par Table Utilisateurs - user_id → Date: Semaine »** : `Table Page d'accueil` jointe à `Table Utilisateurs`,
   `Confirmation de paiement`, `Paiement`, `Recherche` (`share`, en %, 1 décimale), `Visiteurs` (nombre), `Utilisateurs ordinateur`,
   `Utilisateurs mobile` (`count-where` sur l'appareil), par semaine. L'original utilise l'entonnoir e-commerce public (90 400 visiteurs,
   janvier-avril 2015) importé en CSV : il est **recréé** semaine par semaine à partir des étiquettes lues sur l'original (visiteurs,
   ordinateur / mobile, % recherche, % paiement, % confirmation) ; chute de « Recherche » de 60 % à 39 % au 1er mars comme l'original.
   Un seul axe Y (`graph.y_axis.auto_split: false`, comme l'original), couleurs des séries de l'original, dates « D MMMM YYYY ».

## Adaptations à la 0.65
- Titre automatique « métriques 5 par… » (traduction officielle « métrique ${0} ») corrigé en « 5 métriques par… » dans la page
  (`corrigerTraduction`, sur le modèle de la vidéo 013).
- « Additional tooltip metrics » s'appelle « Colonnes d'infobulle supplémentaires » ; dans la question 2, la section n'apparaît
  qu'une fois des séries retirées de l'axe Y (elle ne propose que les colonnes non affichées) : c'est l'ordre de l'original.
- Coupe à 88,75 s directement vers l'éditeur de la question 2 (l'original montre 2 s de la question 2 avec un panneau ouvert,
  reste d'une prise précédente, avant l'éditeur).
- Après le premier retrait d'une série, les lignes de l'axe Y gagnent un « chevrondown icon » : sélecteur tolérant.
- Les 6 premières `cell-data` du tableau sont les en-têtes : un survol « ligne 0 » visait l'en-tête et ouvrait sa fiche (prise 1).
