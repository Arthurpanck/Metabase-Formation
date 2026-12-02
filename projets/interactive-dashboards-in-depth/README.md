# Tableaux de bord interactifs (création originale, refonte R2 de décembre 2026)

Remplace, dans la playlist Intermédiaire de `videos_fr_entreprise/`, les vidéos n° 22 « Comportement au clic » et n° 23
« Tableaux de bord interactifs » (projets `click-behavior-improves-…` et `metabase-0-37-dashboard-interactivity`, non
modifiés). Livrable : `videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/` (vidéo sans miniature ni carte de
fin, `fiche.json`, `RETEX.md`). Metabase **0.65.8** (fr, édition libre), plein cadre 1600×900 CSS (dpr 1,5), voix Clémence
(`eleven_v4`, API REST).

Plan : diapositive titre + plan (Claire, responsable commerciale), puis six fonctions, chacune ouverte par une
**diapositive explicative** (à quoi ça sert, quand l'utiliser, où ça se règle, bon à savoir) suivie de sa démonstration
réelle : 1. explorer un graphique (« Ventiler par… », « Voir ces enregistrements », « Voir ce mois par semaine ») ;
2. filtrage croisé (comportement au clic → « Mettre à jour un filtre de tableau de bord ») ; 3. filtres liés (« Ville »
lié à « État », Texas, Abilene) ; 4. destination personnalisée (tableau « Meilleurs produits » → « Fiche produit », onglet
« Ventes », valeurs « Produit » et « État » transmises) ; 5. carte de lien (retour vers « Pilotage commercial ») ;
6. « Appliquer automatiquement les filtres » désactivé → bouton « Appliquer ». Récapitulatif « besoin → fonction ».

| Fichier | Rôle |
|---|---|
| `storyboard.json` | 73 phrases à **id stable** (1-63 puis 64-73 insérées : zoom par semaine, Abilene, « Bon à savoir ») dans l'ordre chronologique ; `t`/`fin` = créneau du storyboard (référence d'origine), `texte_en` = intention (pivot glossaire), `image` = gestes |
| `preparer_donnees.py` | collection « Équipe commerciale », 13 questions (12 mois précédents), tableaux de bord « Pilotage commercial » et « Fiche produit » (onglets Ventes / Avis) ; nombres au format français, `site-url` réel, noms de colonnes traduits. `--reset` = AUCUNE interactivité réglée (la vidéo la règle) ; `--etat N` pose les réglages des parties précédentes pour déboguer une scène isolée |
| `scenes.js` | 7 scènes ; `T(id, d)` = début de la phrase + d (mis à l'échelle du créneau réel), `W(id, motif, d)` = instant du mot de la voix (mots.json) qui décrit le geste |
| `voix_temps.py` | `plan <clips>` : la **voix donne le tempo** (début de chaque réplique = fin de la précédente + respiration, sans descendre sous 85 % du créneau d'une phrase de démo) → `temps.json`, t de `script_fr.json`, sous-titres recalés, `montage.duree` ; `mots <voix_fr.wav>` : Whisper medium mot à mot → `mots.json` |
| `cartes.py`, `cartes_fr.json`, `cartes/` | diapositives (fond clair et paysage repris de kpi-cards, Lato, bleu Metabase) ; `--montage` écrit `montage.cartes` (52 calques) et `montage.zooms` (8) dans `config.json` d'après `temps.json` |
| `script_fr.json`, `sous_titres_fr.json`, `sous_titres_storyboard.json` | 73 répliques (0 bloquant), sous-titres au temps de la voix (source au temps du storyboard) |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1488x24`, clips dans `travail/r2/clips/id/<id>.mp3`) :
```bash
P=projets/interactive-dashboards-in-depth
python3 $P/voix_temps.py plan travail/r2/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json travail/r2/clips travail/r2/voix_fr.wav --duree <duree+1.3>
python3 $P/voix_temps.py mots travail/r2/voix_fr.wav
python3 $P/cartes.py --montage
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/r2/raw.mkv
python3 -c "print(float(open('travail/r2/raw.mkv.t0').read())+0.2)" > travail/r2/raw.t0plus
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/r2/raw.mkv --t0 travail/r2/raw.t0plus --audio travail/r2/voix_fr.wav --sortie <video.mp4>
```
