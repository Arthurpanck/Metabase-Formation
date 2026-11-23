# New in Metabase 55: Boolean filters on dashboards (033) → « Filtres booléens sur les tableaux de bord »

Livrée : `videos_fr/Filtres booléens sur les tableaux de bord - FR (doublage Clémence).mp4` (52,5 s = original, Metabase 0.65.6.3 FR, voix Clémence, sans sous-titres). Détail : `docs/RETEX.md` §67.

| Fichier | Rôle |
|---|---|
| `storyboard.json`, `transcription_en.json` | analyse de l'original (19 phrases, 22 actions relevées à 4 i/s, 2 zooms ×1,95 mesurés par SIFT, motion design, état initial) |
| `preparer_donnees.py` | « Tableau de bord secret » (Secret dashboard) dans « Nos analyses » : 4 cartes sur la table Accounts de la base d'exemple, mêmes chiffres que l'original (2 495 comptes ; 2 031 faux / 464 vrai ; Invite 436, Google 420, Facebook 390) : « Abonnements actifs » (anneau, légende « faux / vrai » et couleurs de l'original : SQLite rend les booléens 0/1), « Source » (barres), « Comptes par mois » (courbe), « Comptes par pays » (carte) ; `--reset` = aucun filtre |
| `scenes.js` | une scène : crayon → entonnoir « Ajouter un filtre ou un paramètre » → « Booléen » → « Sélectionner… » de « Abonnements actifs » → « Active Subscription » → « Connexion automatique » → libellé « Abonnement actif » → « Sauvegarder » → widget : « Faux » → « Ajouter un filtre » (2,031) → « Effacer » → « Vrai » (464) |
| `config.json` | viewport 1380×792 (fenêtre 1475×847 à (222, 116) de l'original), fond `#4F9CE2`, 2 zooms en point fixe, cartes animées, fondu d'entrée de la fenêtre 10,0-10,5 s |
| `cartes.py`, `cartes_fr.json`, `cartes/` | habillage recréé : carte titre animée à la place de la face cam (titre, schéma « filtre texte “true” barré → filtre Booléen Vrai/Faux ») ; volet bleu de l'original (14 images) ; carte de fin de l'original (vignettes = tableau de bord FR filtré Faux / Vrai, disque au logo de points), « Subscribe » remplacé par « Merci de votre attention ! » manuscrit |
| `script_fr.json` (14 répliques), `sous_titres_fr.json` | texte FR écrit en voyant l'écran (0 bloquant au vérificateur) |
| `anchors_reference.json`, `raw_reference.t0` | ancres de la prise utilisée |

Refaire une prise :
```bash
python3 projets/new-in-metabase-55-boolean-filters-on-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-55-boolean-filters-on-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-55-boolean-filters-on-dashboards --record travail/new-in-metabase-55-boolean-filters-on-dashboards/raw.mkv
python3 projets/new-in-metabase-55-boolean-filters-on-dashboards/cartes.py travail/new-in-metabase-55-boolean-filters-on-dashboards/ecran   # captures du test --debug --explore pour les vignettes
```
Compte neuf obligatoire (valeur de filtre mémorisée par utilisateur). Si `ids.json` change, mettre à jour `start` de `config.json` (`/dashboard/<id>`).
