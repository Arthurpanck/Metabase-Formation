# Section « types de jointure » (ajout de décembre 2026 à la vidéo Intermédiaire n° 05)

Section ajoutée à `videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base
de données.mp4`, à la demande de l'utilisateur : « une section en motion design sur les types de jointure, illustrée
concrètement dans Metabase ». Rapport complet : `videos_fr_entreprise/_refontes/types-de-jointures/RAPPORT.md`.

Il n'y a **pas de vidéo d'origine** : la voix fait le tempo. Chaque réplique est générée, mesurée, puis le motion
design et les gestes de la démo sont calés sur ses mots (`evenements.json`). La section (129,2 s) est rendue à part, puis
insérée dans la vidéo livrée (qui garde ses retouches F2 / A3 et son habillage). Une réplique de la vidéo livrée est
remplacée sur l'écran SQL (transition).

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | appelle `../preparer_donnees.py` (base « test », 10 commandes, 10 produits) puis ajoute la **commande 11** (produit 11, absent de « Produits », quantité 4). Elle n'existe que pour cette section : une prise du parent la retire (tables recréées). Gauche 11 lignes, interne 10, droite 13, complète 14 |
| `script_fr.json` | `transition` (remplace « Il existe d'autres jointures… » à 179 s) + 20 répliques p01-p20 (`partie` motion / metabase, `apres` = silence après la réplique) ; écrit par le sous-agent Scénario puis le traducteur voyant ; `t` écrit par `temps.py plan` |
| `storyboard.json` | storyboard minimal de création pour `glossaire.py verifier … --ecran` (0 bloquant) |
| `mots.json` | mots horodatés de chaque clip rogné (Whisper small) |
| `evenements.json` | `E` (motion design) et `D` (gestes de la démo) : `[réplique, mot (regex) \| null \| "fin", décalage]` |
| `temps.py` | `mots` (Whisper), `plan` (début des répliques, E, D -> `temps.json`), `voix` (piste de la section à -16 LUFS) |
| `anim/types.html`, `anim/rendre.js`, `anim/textes_fr.json` | motion design, fonction pure du temps `rendre(t)`, capturée image par image (1600×900 CSS ×1,2) ; polices Lato de `outils/montage/polices` |
| `scenes.js` | démo Metabase (scène `demo`) : jointure gauche (11 lignes), « Changer le type de jointure », « Jointure interne » (10), « Jointure externe droite » (13). `cliquer()` : trajet à vitesse bornée (700 px/s en sortie, zoom compris) et **arrêt de 0,5 s ancré** (`anchor(t + 0,5)` à l'instant du clic : le recalage ne peut pas le comprimer) |
| `montage.py` | écrit `config.json > montage` : durée, 4 zooms, `plans_originaux` (motion design posé sur la prise) |

Refaire la section puis la vidéo :
```bash
SP=projets/from-xlookup-to-database-joins/types-jointures
python3 $SP/preparer_donnees.py                         # une fois (Metabase 0.65.6.1 FR configuré)
# voix (déjà générées : travail/tj/clips/NN.mp3 ; transition : travail/tj/clips_transition/01.mp3)
python3 $SP/temps.py mots travail/tj/clips && python3 $SP/temps.py plan travail/tj/clips && python3 $SP/montage.py
python3 $SP/temps.py voix travail/tj/clips travail/tj/voix_section.wav
node $SP/anim/rendre.js --video travail/tj/motion1.mp4 --debut 0 --fin 74.1
node $SP/anim/rendre.js --video travail/tj/motion2.mp4 --debut <E.rx - 0,2> --fin <duree>
python3 $SP/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$SP)
DISPLAY=:99 node outils/enregistrement/moteur.js $SP --record travail/tj/raw.mkv
python3 outils/montage/rendu_parallele.py --projet $SP --raw travail/tj/raw.mkv --audio travail/tj/voix_section.wav --sortie travail/tj/section.mp4
```
Insertion dans la vidéo livrée (instants du fichier livré de 210,5 s) : image 0-183,6 (l'écran SQL est fixe de 178,5 à
184,5 s), 184,4-193,2, section, 194,533-fin ; son 0-178,6, transition (+0,75 s, mono +2,4 dB puis stéréo), 184,4-193,2,
section (-3,1 dB : mono dupliqué en stéréo = +3 dB), 194,40-fin (rogné par `-shortest`). Détail : RAPPORT.md (Montage).

`anchors_reference.json` + `raw_reference.t0` : calage de la prise livrée (prise 4 ; `moteur.js` réécrit `anchors.json`
à chaque prise).
