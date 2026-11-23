# Les cartes d'indicateurs : nombre, tendance, jauge et progression (création originale, pas de vidéo anglaise)

Livrée : `videos_fr/Les cartes d'indicateurs - nombre, tendance, jauge et progression - FR (doublage Clémence).mp4`
(75 s, 1920×1080, Metabase 0.65.6.3 FR, édition libre, thème clair sur fond bleu de la série, voix Clémence, sans
sous-titres). Détail : `docs/RETEX.md` (section « Création originale « Les cartes d'indicateurs » »).

Aucune vidéo officielle Metabase ne traite le sujet : scénario écrit d'après la doc (`doc_fr/questions/visualizations/`
`numbers`, `trend`, `gauge`, `progress-bar`, `table`) et le guide Learn *BI dashboard best practices* ;
**`storyboard.json` tient lieu de vidéo d'origine** (instants cibles), puis les actions ont été recalées sur les mots de la voix.

| Fichier | Rôle |
|---|---|
| `storyboard.json` | 14 phrases {t, fin, texte_en (intention en anglais : pivot pour `glossaire.py` et `contexte_ecran.py`), texte (brouillon FR), image (actions minutées)} et 4 plans (titre, schéma, démo, fin) |
| `preparer_donnees.py` | nombres au format français, `site-url` réel, « Examples » → « Exemples » ; tableau de bord « Pilotage des ventes » (collection « Nos analyses ») dont la ligne du haut contient **quatre questions enregistrées dans le tableau de bord, encore brutes** : « Chiffre d'affaires » (Somme de Total), « Chiffre d'affaires par mois » (12 mois précédents, courbe), « Note moyenne des produits » (Moyenne de Rating), « Commandes du mois dernier » (Nombre de lignes) ; dessous « Ventes par catégorie » (tableau, mise en forme conditionnelle « plage de couleurs » sur la somme) et « Commandes par mois » (barres). Chaque appel (`--reset` compris) supprime le tableau de bord et ses questions et recrée tout |
| `scenes.js` | Nombre : roue → « Nombre de décimales » 0 → « Ajouter un suffixe » € → Sauvegarder ×2 ; coupe → Tendance : Visualisation → Tendance → roue → « Ajouter une comparaison » → « Valeur personnalisée… » 25000 « Objectif » → « Affichage » → « Nombre compact » → Sauvegarder ×2 ; coupe → Jauge : plages 0-2,5 / 2,5-4 / 4-5 → Sauvegarder ×2 ; coupe → Progression : « Objectif » 400 → Sauvegarder ×2 ; fil d'Ariane → tableau de bord (les quatre cartes en haut), survol du tableau coloré |
| `cartes.py`, `cartes_fr.json`, `cartes/` | carte titre ; schéma animé « Un chiffre, une carte » (maquette du tableau de bord, les quatre cartes apparaissent avec les **vraies valeurs filmées** et les couleurs de Metabase, nom + usage sous chacune) ; carte de fin (disque au logo, vignette = capture réelle du tableau de bord FR, pastille « Voir aussi : Créer un tableau de bord »). Fonds repris de 077 (bords corrigés) |
| `config.json` | géométrie de 077 (viewport 1520×786 CSS, dpr 1,5789, fond `#4F9CE2`), 5 zooms à point fixe (réglages du Nombre, comparaisons + Affichage de la Tendance, plages de la Jauge, ligne des cartes, tableau coloré), cartes, `"sans_bulle_url": true` |
| `script_fr.json` (14 répliques), `sous_titres_fr.json` | texte écrit en voyant l'écran FR (0 bloquant) ; `texte_oral` pour les nombres (« vingt-cinq mille », « vingt virgule six k »…) et « € » lu « euro » |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 (+0,2 s de latence de capture) de la prise livrée |

Refaire une prise (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/kpi-cards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/kpi-cards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/kpi-cards --record travail/kpi-cards/raw.mkv
python3 projets/kpi-cards/cartes.py travail/kpi-cards/raw.mkv
python3 -c "print(float(open('travail/kpi-cards/raw.mkv.t0').read())+0.2)" > travail/kpi-cards/raw.t0plus
python3 outils/montage/rendu_parallele.py --projet projets/kpi-cards --raw travail/kpi-cards/raw.mkv --t0 travail/kpi-cards/raw.t0plus --audio travail/kpi-cards/voix_fr.wav --sortie "videos_fr/Les cartes d'indicateurs - nombre, tendance, jauge et progression - FR (doublage Clémence).mp4"
```

Écarts et choix (Metabase 0.65.6.3) :
- « Nombre compact » n'existe pas dans les réglages de la carte « Nombre » (Mise en forme / Couleurs conditionnelles) ; il est
  dans l'onglet « Affichage » de la « Tendance » : le compactage est montré là (20 555,39 → 20,6k). Le Nombre montre
  décimales + suffixe « € » (montants de la base d'exemple sans unité).
- Pour une question à une seule valeur, le sélecteur de visualisation propose d'emblée « Nombre », « Jauge », « Progression ».
- Modifier une question enregistrée affiche « Démarré depuis … » et un titre automatique (« Somme de Total… ») jusqu'à
  « Sauvegarder » → « Enregistrer les modifications » (comportement réel, laissé tel quel).
- Plages de la jauge par défaut 0 / 1,74 / 3,47 / 6,94 (calculées sur la valeur) : les cinq bornes sont retapées ; la plage
  du milieu est jaune (#E8B921), d'où « jaune » à la voix.
- Progression : objectif par défaut 0 (« Objectif dépassé ») avant la saisie de 400.
- Mise en forme conditionnelle : allégée comme le permettait la consigne (durée) : le tableau déjà coloré est montré et zoomé
  sur le tableau de bord, sans ouvrir ses réglages (« Mise en forme conditionnelle » n'apparaît donc pas à l'écran et n'est pas citée).
- Coupes franches entre les quatre questions (pas de retour au tableau de bord entre deux cartes) ; création du tableau de
  bord renvoyée à « Créer un tableau de bord » (012). Dates de la base d'exemple décalées (oct. 2026 = « mois dernier »).
- « +7.4% MdM », « -17.78% » : séparateur décimal anglais dans les pourcentages de la Tendance (0.65.6.3).
