# Métadonnées d'un modèle Metabase (création originale, décembre 2026)

Nouvelle vidéo de la playlist Intermédiaire (rang proposé 8, juste après « Modèles Metabase », voir `fiche.json`).
Metabase **0.65.9.3** (fr, édition libre), plein cadre 1600×900 CSS (dpr 1,5), voix Clémence (`eleven_v4`, API REST).
Livraison et rapport : `RAPPORT.md`, `fiche.json`, vidéo habillée et non habillée, miniature (dans ce dossier).

Plan : motion design (une donnée sur la donnée ; la colonne brute `cust_seg_cd` et sa fiche de métadonnées ; quatre
raisons de les renseigner) → démonstration sur le modèle SQL « Comptes clients » (« … » > « Modifier les métadonnées » :
colonne associée, nom, description, type, texte du lien, vues détaillées ; effets) → carte « Qui peut les modifier ? »
(test réel des droits : `verif_droits/`) → « À retenir ».

| Fichier | Rôle |
|---|---|
| `ecrire_storyboard.py` → `storyboard.json` | 20 phrases à id STABLE (o/p : ouverture animée, d : démonstration, r/k : fin animée), intention anglaise (pivot du glossaire), brouillon FR, `geste` = temps minimal des gestes |
| `script_fr.json` | répliques (rédacteur voyant, Opus `high`), `texte_oral` pour les noms techniques |
| `voix_temps.py` | `plan` : la voix donne le tempo (`temps.json`, t du script, `storyboard_voix.json`, durée) ; `mots` : Whisper medium mot à mot (`mots.json`) |
| `preparer_donnees.py` | `--reset` : collection « Ventes », modèle SQL « Comptes clients » recréé SANS métadonnées (acct_id, cust_seg_cd, rev_tot, crm_lnk) ; format français ; auteur affiché = compte filmé |
| `scenes.js` | `T(id, d)` / `W(id, /mot/)` ; gestes enchaînés au plus tôt après le précédent (frappe, choix du type) ; caractères de contrôle de la traduction retirés (« dans\u0003… ») ; `zones.json` |
| `anim/anim.html`, `anim/rendu.js`, `anim/timeline.json` | motion design SVG image par image (Lato, #509EE3, panneaux blancs ombrés), calé sur les mots de la voix |
| `silences.py` | silences de 1,4-1,6 s insérés aux virgules des clips d4, d5, d6 (originaux dans `clips/orig/`) : place pour des trajets lisibles, aucun crédit |
| `construire.py` | `anim/timeline.json` (mots-clés), `montage.plans_originaux` (ouverture et fin animées), `montage.zooms` ; `--rendre` rend les deux segments |
| `qa/` | rapports des deux passes de QA indépendante, preuves, Whisper et vitesse du curseur de la version livrée, planche d'habillage |
| `verif_droits/` | test des droits d'un compte non administrateur (API + interface), résultats et captures |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1500x24`) :
```bash
P=projets/metadonnees-modele; W=travail/metadonnees
python3 $P/ecrire_storyboard.py
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips --voice i21CEl4V2LyRfaESBSjO --modele eleven_v4
python3 $P/silences.py $W/clips && python3 $P/voix_temps.py plan $W/clips
python3 outils/doublage/assembler_voix.py $P/script_fr.json $W/clips $W/voix_fr.wav --duree <durée + 1,5>
python3 $P/voix_temps.py mots $W/voix_fr.wav
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 $P/construire.py --rendre
python3 -c "print(round(float(open('$W/raw.mkv.t0').read())+0.45,4))" > $W/raw.t0lat     # latence de capture
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --t0 $W/raw.t0lat --audio $W/voix_fr.wav --sans-flou --sortie $W/v.mp4
python3 outils/montage/habiller.py $W/v.mp4 --titre $'Métadonnées\nd\'un modèle' --playlist Intermédiaire --mode contenu --sortie <vidéo> --png <miniature>
```

Contrôle terminologique : `glossaire.py verifier script_fr.json <storyboard aux temps de la voix> --ecran travail/metadonnees/ecran` (les `t` de `storyboard.json` sont ceux du brouillon : utiliser ceux de `storyboard_voix.json`, PIÈGES v71), sur le code retour.
