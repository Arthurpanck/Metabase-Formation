# Projet : « From XLOOKUP to database joins » (021, 3 min 46)

Livré : `videos_fr/De RECHERCHEX aux jointures - FR (doublage Clémence).mp4` (226,0 s, 1080p, 30 i/s, doublage sans sous-titres, -16,3 LUFS).

L'original est un **montage** : face cam plein cadre (0-21 s et 188-213,5 s) avec incrustations « VLOOKUP / XLOOKUP / JOIN »,
tableurs animés (Orders / Products / Order Totals, liaisons tracées, 21,5-94 s), schéma de jointure (95-118 s), puis
Metabase : jointure dans l'éditeur de requêtes (119-143,9 s) et question SQL surlignée (143,9-188 s), carte de fin.
La version française ne retouche aucune image : tout est **rejoué** (Metabase 0.65.6.1 en français, animation HTML).

| Original | Version française |
|---|---|
| face cam + incrustations (0-21 s) | écran d'introduction HTML : icônes de tableur, « RECHERCHEV », « RECHERCHEX », icône base de données, « JOINTURE », « ≈ », aux mêmes instants |
| tableurs animés (Excel/Sheets) | `anim/anim.html` : feuilles « Commandes », « Produits », « Totaux des commandes » en français, mêmes animations (surlignages, cercle, cadres, balayage, liaisons, valeurs) et mêmes instants, nombres au format français |
| schéma Orders + Products → Totals, puis pages de table « test / Orders », « test / Products » | même schéma en français ; les deux pages de table sont des **captures réelles** de Metabase FR prises pendant la mise en place de chaque prise (`captureTable` de `scenes.js`) |
| base « test » (Orders, Products) | base PostgreSQL locale `joinpg` (port 5434) ajoutée sous le nom « test » : tables `commandes` (id_commande, id_produit, quantité) et `produits` (id_produit, nom, prix), noms affichés traduits, clés primaires, **aucune clé étrangère** (condition de jointure choisie à la main, comme l'original) |
| jointure + colonne personnalisée dans l'éditeur | rejouées dans l'éditeur 0.65 FR : « Joindre des données » → « test » → « Produits », « ID produit » = « ID produit », « Colonne personnalisée » `[Produits - ID produit → Prix] * [Quantité]` (autocomplétion réelle), « Total », « Terminé », « Visualiser » |
| question SQL « Orders + Products JOIN SQL » | question enregistrée « Commandes + Produits, jointure SQL », **SQL en français** (`Commandes.id_commande`, …, `LEFT JOIN Produits ON Commandes.id_produit = Produits.id_produit`) ; surlignages orange posés dans la page (`surligner()`) aux instants de l'original |
| face cam de conclusion (188-213,5 s) | retour de l'écran d'introduction complet (récapitulatif) |
| carte de fin « Thanks for watching! / Subscribe » | même carte, textes retraduits (`carte_fin.py` → `fin_fr.png`), puis noir comme l'original |

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | conteneur PostgreSQL, base « test », tables, noms affichés, question SQL ; `ALTER DATABASE … enable_hashjoin/mergejoin = off` pour que le `LEFT JOIN` sans `ORDER BY` rende les lignes dans l'ordre des commandes (comme l'original) ; `--reset` supprime ce qu'une prise a créé |
| `anim/anim.html`, `anim/textes_fr.json` | animation plein écran (introduction, tableurs, schéma, récapitulatif), pilotée par `window.etape()` ; textes validés par le traducteur voyant |
| `scenes.js` | 4 scènes minutées : `anim` (0-118,6), `editeur` (118,6-143,9), `sql` (143,9-188,25), `fin` (188,25-226) |
| `config.json` | fenêtre plein cadre (1920 px, pas de coins arrondis), 2 zooms à point fixe mesurés par SIFT, carte de fin |
| `carte_fin.py`, `carte_fin.json`, `fin_fr.png`, `noir.png` | carte de fin française |
| `storyboard.json`, `transcription_en.json` | analyse de l'original (38 phrases, 20 actions à 4 i/s, chronologie des animations, SQL exact, zooms) |
| `script_fr.json`, `sous_titres_fr.json` | 36 répliques (traducteur voyant), 0 bloquant au vérificateur ; sous-titres prêts, non rendus |
| `anchors_reference.json` + `raw_reference.t0` | calage de la prise livrée (prise 4) |

Ordre d'une prise :
```bash
python3 projets/from-xlookup-to-database-joins/preparer_donnees.py          # une fois
python3 projets/from-xlookup-to-database-joins/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/from-xlookup-to-database-joins)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/from-xlookup-to-database-joins --record travail/from-xlookup-to-database-joins/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/from-xlookup-to-database-joins --raw travail/from-xlookup-to-database-joins/raw.mkv --audio travail/from-xlookup-to-database-joins/voix/voix_fr.wav --sortie "videos_fr/De RECHERCHEX aux jointures - FR (doublage Clémence).mp4"
```

## Écarts connus (original → Metabase 0.65.6.1 FR)
1. Pas de face cam ; bulle face cam des tableurs et du schéma non reproduite.
2. Fenêtre de jointure 0.65 : liste « test / Nos analyses / Parcourir tout » au lieu des « Recents » : clic sur « test » (122,3 s, étape en plus, faite vite) puis « Produits » (122,8 s).
3. Résultat de l'éditeur : toutes les colonnes (ID commande, ID produit, Quantité, Total, puis les colonnes jointes) ; l'original n'en montrait que cinq.
4. Message « Colonne inconnue : pr » sous l'expression pendant la frappe (0.65) ; l'original ne soulignait qu'en rouge.
5. Question SQL ouverte sur son titre (« Commandes + Produits, jointure SQL ») et non sur le bandeau « Started from … » ; en-têtes du résultat SQL en minuscules (noms PostgreSQL bruts : `id_commande`, `total`…).
6. Coupe franche à 118,6 s au lieu du fondu enchaîné de 0,75 s ; pas de curseur sur le passage SQL.
7. « 165,5 » (et non « 165,50 ») dans les totaux, comme Metabase et l'original.

## Section « types de jointure » (décembre 2026)
La vidéo de la playlist Intermédiaire (n° 05, `videos_fr_entreprise/2-intermediaire/`) a reçu une section de 129 s sur
les types de jointure (motion design + démonstration réelle du sélecteur de type dans l'éditeur), insérée à 3:12, et une
réplique de transition à 2:59 : 3:30 → 5:38. Tout est dans le sous-dossier [`types-jointures/`](types-jointures/)
(données : commande 11 ajoutée **uniquement** pour la section ; ce projet-ci reste à 10 commandes). Rapport :
`videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT.md`.

## Section « ne garder que les colonnes utiles » (14 décembre 2026)
Section de 37,4 s : sélecteurs de colonnes de la jointure (« Tout sélectionner », puis « Nom » et « Prix ») et du bloc
« Données » (« ID produit » décoché), résultat à 5 colonnes au lieu de 7. Faite d'abord pour l'ancienne vidéo
(5:38 → 6:15, branche `claude/inter05-retirer-colonnes`), puis **reportée dans la refonte** (`refonte/`, 4:58 → 5:35), à
la fin de la démo des 4 types, avant « Allons plus loin ». Sous-dossier [`colonnes/`](colonnes/) ; rapports :
`videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT_colonnes.md` et `RAPPORT_colonnes_refonte.md`.
