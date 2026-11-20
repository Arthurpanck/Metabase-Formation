# 040 — « From Power BI to Metabase » en français

Vidéo d'origine : `videos_en/040_Intermediaire_From_Power_BI_to_Metabase.mp4` (7:26). Livrée :
`videos_fr/De Power BI à Metabase - FR (doublage Clémence).mp4` (doublée, sans sous-titres).

## Nature de l'original et choix
L'original alterne **cinq passages Power BI Desktop** (montrés par un invité, Greg Deckler, bulle face cam) et **cinq passages
Metabase** (présentateur), séparés par des cartes de section manuscrites ; face cam plein cadre au début et à la fin.
- **Metabase** : rejoué dans Metabase 0.65.6.1 en français (`scenes.js` = fusion de `scenes_a.js`, `scenes_b.js`,
  `scenes_c.js`, écrits par trois sous-agents ; détails et écarts de version dans `NOTES_A.md`, `NOTES_B.md`, `NOTES_C.md`).
- **Power BI** : ce n'est pas Metabase et cela ne se rejoue pas ; les images de l'original sont **reprises telles quelles**
  (`montage.plans_originaux` de `config.json`, nouveau dans `composer.py`), interface Power BI en anglais, bulle de l'invité comprise,
  avec la voix française par-dessus.
- **Face cam et cartes** : cartes FR (`cartes/cartes.py`) sur le fond à nuages de l'original (image de la carte « Dashboard »
  à 348 s, titre anglais effacé), titre en police manuscrite Caveat (OFL) « écrit » de gauche à droite
  (`"revelation": "gauche_droite"`, nouveau dans `composer.py`). Pas de carte « Subscribe » : carte « Merci d'avoir regardé ! ».
- **Voix** : une seule voix (Clémence) ; l'échange présentateur / invité est reformulé en narration ; l'aide-mémoire et le
  lien « en description » de la conclusion sont supprimés (consigne de l'utilisateur).

## Données (`preparer_donnees.py`)
Collection « Collection de l'entreprise » (Nos analyses) avec les 7 questions de l'original (Sièges actifs 25 745,
Abonnements actifs 464, Sièges inactifs 14 718, Abonnements inactifs 2 031, Nombre d'événements, Abonnements actifs par mois,
Somme des paiements par pays : mêmes chiffres que l'original, y compris filtrés sur RU) ; tableau de bord
« Mon super tableau de bord » (Nos analyses, 2 cartes au départ) qui reçoit la question construite en M2.
`--reset` avant chaque prise : supprime ce que la prise a créé, remet les définitions des questions et le tableau de bord.

## Refaire
```bash
python3 projets/from-power-bi-to-metabase/preparer_donnees.py            # une fois (ids.json)
python3 projets/from-power-bi-to-metabase/cartes/cartes.py               # cartes FR
python3 projets/from-power-bi-to-metabase/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/from-power-bi-to-metabase)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/from-power-bi-to-metabase --record travail/from-power-bi-to-metabase/raw.mkv
```
Puis voix (`generer_voix_api.py`, `assembler_voix.py`) et `rendu_parallele.py` (≈ 10 min 30 sur 4 cœurs).
