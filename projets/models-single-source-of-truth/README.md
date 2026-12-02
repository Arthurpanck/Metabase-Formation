# Les modèles Metabase (création originale, refonte R6 de décembre 2026)

Remplace, dans la playlist Intermédiaire de `videos_fr_entreprise/`, la vidéo n° 09 « Modèles Metabase : une source de
données propre et réutilisable » (projet `how-to-use-models-in-metabase`, non modifié). Livrable :
`videos_fr_entreprise/_refontes/models-single-source-of-truth/` (vidéo sans miniature ni carte de fin, `fiche.json`,
`RETEX.md`). Metabase **0.65.8** (fr, édition libre), plein cadre 1600×900 CSS (dpr 1,5), voix Clémence (`eleven_v4`, API REST).

Plan : ouverture en motion design (un cas simple : la satisfaction client selon le profil ; trois tables brutes de trois
outils ; croiser, préparer ; trois questions qui refont le même travail ; un modèle, source unique de vérité, dont partent
les trois questions), plan annoncé, puis six parties ouvertes chacune par une carte de section :
1. créer le modèle « Résultats de l'enquête » dans le notebook (Invoices résumé par compte, jointures Feedback (interne)
   et Accounts, colonnes « Compte à forte valeur » et « Client satisfait ») ;
2. trois questions à partir du modèle ;
3. « Transformer en modèle » une question déjà construite (« Ventes détaillées ») ;
4. les métadonnées (motion design puis démonstration : nom, description, type « Devise », clé étrangère et fiche du
   compte au clic, description au survol, recherche ; Metabot cité) ;
5. un modèle toujours à jour : recalculé à chaque question (« Afficher le SQL » le prouve), persistance seulement citée ;
6. pour aller plus loin : transformations (Studio de données) et métriques ; récapitulatif.
Aucune page d'administration n'est filmée.

| Fichier | Rôle |
|---|---|
| `storyboard.json` | 74 phrases à id STABLE (`image` : `anim:` / `diapo:` = motion design, `demo:` = Metabase filmé) ; t/fin = brouillon |
| `script_fr.json` | répliques (rédacteur voyant, 0 bloquant au vérificateur) |
| `storyboard_voix.json` | copie du storyboard aux temps de la voix (écrite par `voix_temps.py plan`) : pour `glossaire.py verifier script_fr.json storyboard_voix.json --ecran …` (0 bloquant) |
| `temps.json`, `mots.json` | début réel de chaque réplique (`voix_temps.py plan`) et mots de la voix (Whisper medium) : pilotent la prise ET le motion design |
| `preparer_donnees.py`, `noms.json` | `--reset` : rien de ce que la vidéo crée n'existe ; question « Ventes détaillées » ; contenu d'exemple anglais archivé ; nombres et dates au format français ; remappage Account ID → e-mail retiré ; `--etat 2` / `--etat 4` pour déboguer une partie isolée |
| `scenes.js` | 7 scènes ; `T(id, d)` / `W(id, /mot/, d)` |
| `anim/anim.html`, `anim/rendre.js`, `anim/donnees.json`, `anim/fond.png` | motion design : chaque image = `rendre(t)` (fonction pure du temps, calée sur temps.json/mots.json), capturée image par image par Playwright puis encodée (segments `travail/r6/anim/seg_<k>.mp4`) ; données réelles de la base d'exemple ; fond de la série (repris de R2/kpi-cards) |
| `montage.py`, `zones.json` | écrit `montage.plans_originaux` (segments de motion design) et `montage.zooms` dans `config.json` ; zooms centrés sur les cadres réels relevés pendant la prise (`zones.json`, écrit par `scenes.js`), zooms consécutifs enchaînés sans chevauchement |
| `essai.sh` | `--reset` + compte neuf + `moteur.js --debug` d'une liste de scènes |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
P=projets/models-single-source-of-truth
python3 $P/voix_temps.py plan travail/r6/clips          # clips/id/<id>.mp3 déjà générés
python3 outils/doublage/assembler_voix.py $P/script_fr.json travail/r6/clips travail/r6/voix_fr.wav --duree <duree>
python3 $P/voix_temps.py mots travail/r6/voix_fr.wav
node $P/anim/rendre.js --segments --jobs 3 && python3 $P/montage.py
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record travail/r6/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $P --raw travail/r6/raw.mkv --audio travail/r6/voix_fr.wav --sortie travail/r6/v6.mp4
# règle 7 (lisibilité) : gels avant les clics, ralentis et trajets recomposés, voix décalée sans être ralentie
python3 outils/montage/figer_ralentir.py $P/lisibilite.json        # v6 -> v9
for k in 2 3 4 5 6; do python3 outils/montage/figer_ralentir.py $P/lisibilite_p$k.json; done   # v9 -> v14 = video.mp4 livrée
```
`lisibilite.json` vient de `outils/analyse/vitesse_curseur.py` + `proposer_ralentis.py` (instants de clic relevés par
`moteur.js --debug --explore`) ; trois trajets recomposés y ont été retirés (fantômes quand l'écran change pendant le trajet).
Passes 2 à 6 (`lisibilite_p2..p6.json`) : nouvelle mesure de chaque sortie (`vitesse_curseur.py --fps 10`, puis `--fps 30`
pour recaler les sauts à l'image près), gels pour les clics à moins de 0,8 s, ralentis pour les trajets de plusieurs
images, et trajets recomposés en `"fond": "t0"` pour les sauts d'une image. Détail et écarts restants :
`videos_fr_entreprise/_refontes/models-single-source-of-truth/audit.md`.
