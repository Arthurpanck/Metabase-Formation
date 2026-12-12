# Section « Regroupement temporel » (Avancé 07 allégée) : prise neuve

Création sans original, Metabase **v0.65.9.4** en français, voix Clémence (`eleven_v4`). Insérée dans
« Relier un filtre de tableau de bord à une question SQL » après « Voilà deux façons de filtrer les questions SQL. »
(voir `../RAPPORT.md`).

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | copie PostgreSQL de la base d'exemple (conteneur `samplepg`, port 5435, code repris de `new-in-metabase-56-time-grouping-parameters-in-sql`) : avec SQLite, la variable « Regroupement temporel » renvoie du texte ; question SQL « Commandes par période » (`{{periode}}`, type « Regroupement temporel » → Orders → Created At, défaut « Mois », courbe) ; tableau de bord « Suivi des commandes » (pleine largeur) qui la contient, sans filtre. `--reset` recrée la question et vide le tableau de bord (même identifiant d'une prise à l'autre) |
| `scenes.js` | crayon → entonnoir → « Regroupement temporel » → « Connecter à » « Sélectionner... » → « Période » → « Valeur par défaut » → « Mois » → « Sauvegarder » → menu du filtre : « Trimestre », puis « Année » |
| `caler_T.py` → `timing.json`, `placement.json` | place les répliques s2-s8 dans la prise et cale chaque geste sur un mot (mots de `../mots_nouveaux.json`) |
| `config.json` | même cadre que la prise d'origine de la vidéo (viewport 1700×940 à dpr 1,4, fenêtre 1518 px à y = 119 sur `#EEF4FC`) ; 5 zooms sur le menu des types, « Connecter à », le panneau « Valeur par défaut » et le menu du filtre |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise retenue |

Refaire la prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
P=projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee/regroupement
python3 $P/preparer_donnees.py            # une fois (puis mettre start = /dashboard/<dash> dans config.json)
python3 $P/caler_T.py
python3 $P/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/c3/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/c3/raw.mkv --sortie travail/c3/section.mp4
```

Pièges de cette prise :
- **Un filtre de tableau de bord relié mais vide envoie une valeur nulle** : la variable de regroupement temporel rend alors
  la colonne brute (`"orders"."created_at" AS periode`, une ligne par commande, courbe plate à 1), et la valeur par défaut
  « Mois » de la question n'est **pas** appliquée (vérifié par l'API : `parameters: []` → `DATE_TRUNC('month', …)`,
  `value: null` → colonne brute). D'où la « Valeur par défaut » « Mois » donnée au filtre dans la démo.
- L'infobulle « Aucune valeur par défaut » apparaît au survol du sélecteur du même nom (prise réelle seulement, pas en
  `--debug`) : `getByText(…).last()` visait l'infobulle et le clic n'ouvrait rien. Viser `.first()`.
- Après le clic sur « Mois », le curseur reste sur « Déplacer le filtre » (survol bleu) : l'écarter.
