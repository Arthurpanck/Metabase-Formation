# Collections et droits Metabase : ranger et partager son travail (création originale, version doublée)

Point de vue d'un **utilisateur non administrateur** (Camille, service Ventes) : où ranger ses questions et tableaux de
bord, ce que permettent concrètement les accès **Voir** et **Gérer**, le piège **« Remplacer la question d'origine »**,
et comment partager en **déplaçant** dans le tableau de bord de l'équipe. Complète « Groupes et autorisations dans
Metabase » (`projets/groups-and-permissions/`, côté administrateur).

Metabase **v0.65.9.1** (FR), voix Clémence (`eleven_v4`), **32 répliques, 2 285 caractères (≈ 2 285 crédits)**, voix
2:52, vidéo habillée **2:58** : `videos_fr_entreprise/_refontes/droits-utilisateur-collections/` (vidéo, miniature,
`fiche.json` avec le détail de ce qui a été gardé, fusionné ou coupé). Historique : aperçu sous-titré sans voix de
4:30 (commit 6358add, 55 sous-titres), resserré pour la voix (RETEX §102).

Sources (doc FR du dépôt) : `doc_fr/permissions/collections.html`, `doc_fr/exploration-and-organization/collections.html`,
`doc_fr/dashboards/introduction.html`, `doc_fr/embedding/public-links.html`, `doc_fr/permissions/notifications.html`.

| Fichier | Rôle |
|---|---|
| `plan.py` | **source unique du texte** (id, plan M/L, réplique, créneau minimal des gestes) → `script_fr.json`, `storyboard.json`, `sous_titres_fr.json`, `temps.json`, `montage.duree`. Sans argument : tempo estimé ; `plan.py voix <clips>` : tempo de la voix (« voix d'abord ») |
| `pauses.py` | silences insérés dans 2 clips déjà payés (b6, e2) pour laisser le temps aux gestes (0 crédit) |
| `mots.py` | Whisper medium → `mots.json` (mots horodatés) ; recale le mot qui suit un silence inséré |
| `motion.py` | 2 séquences de motion design (A : règle, accès, où ranger ; I : à retenir) calées sur `temps.json` ; écrit `plans_originaux`, les **zooms** et le badge (calés sur les mots) dans `config.json` ; `--apercu`, `--cartes` |
| `preparer_donnees.py` | groupes Ventes / Finance, collections « Rapports de direction » (Ventes : Voir), « Équipe Ventes » (Gérer), « Finance » (Aucun accès), tableaux de bord, modèle ; `--reset` avant chaque prise |
| `scenes.js` | 4 scènes dans la session de Camille (`config.utilisateur.admin = false`) : `vue`, `modifier`, `partager`, `liens` ; `W()` cale chaque geste sur son mot, règle 7 (trajet ≥ 0,6 s, arrêt 0,4 s) |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 (+0,2 s) de la prise livrée |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1488x24`, Metabase `mirror.gcr.io/metabase/metabase:v0.65.9.1`) :
```bash
S=droits-utilisateur; P=projets/droits-utilisateur-collections; D=travail/$S
python3 $P/plan.py                                                     # tempo estimé (avant la voix)
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
node outils/enregistrement/moteur.js $P --debug --explore --dbg $D/ecran
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran $D/ecran      # 0 bloquant
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $D/clips_gen --seul 12   # test, puis sans --seul
python3 $P/pauses.py $D/clips_gen $D/clips && python3 $P/plan.py voix $D/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json $D/clips $D/voix_fr.wav
python3 $P/mots.py $D/voix_fr.wav $P/mots.json $D/transcription_voix.txt
python3 $P/motion.py --cartes && python3 $P/motion.py
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $D/raw.mkv
python3 -c "print(float(open('$D/raw.mkv.t0').read())+0.2)" > $D/raw.t0plus
python3 outils/montage/rendu_parallele.py --projet $P --raw $D/raw.mkv --t0 $D/raw.t0plus --audio $D/voix_fr.wav --sortie $D/video.mp4
python3 outils/montage/habiller.py $D/video.mp4 --titre $'Ranger et partager\nson travail' --playlist Débutant \
  --mode remplacer --coupe 172.1 --vignette 69.5 --sortie $D/hab/habillee.mp4 --png $D/hab/mini.png
python3 outils/montage/ajouter_fin.py $D/hab/habillee.mp4 $D/hab/finale.mp4 --depuis-carte
```

Écarts connus : voir `fiche.json` (« Part » non traduit, « To » / « Subject » remplacés à l'affichage, Metabot masqué,
salutation aléatoire, données d'exemple en anglais, deux silences insérés dans la voix).
