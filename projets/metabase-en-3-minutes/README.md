# « Metabase en 3 minutes » : vidéo d'ouverture de la playlist Débutant

Fusion de « Metabase en 2 minutes » (`metabase-en-2-min`) et de « Démo Metabase en 5 minutes »
(`metabase-demo-see-metabase-in-action-in-5-mins`) : le fil narratif de la démo (une boutique en ligne, une question, une
carte, un tableau de bord, le partage), resserré, avec les meilleurs moments de la visite express (changer de
visualisation en un clic, zoom sur une période, clic sur une barre jusqu'aux enregistrements). Création : pas de vidéo
d'origine unique, **la voix française fait foi** (les gestes sont calés sur ses mots). Metabase 0.65.8 (fr, édition
libre), 1920×1080, fond bleu de la série, voix Clémence (`eleven_v4`).

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | `--reset` avant chaque prise : nombres au format français, « Exemples », collection VIDE « Boutique Acme », site-url neutre (lien public), partage public, abonnements archivés ; tout le reste est créé pendant la prise |
| `scenes.js` | accueil → Bases de données → Sample Database → Orders → Total → « Somme au fil du temps » → Visualisation : Barres, Aire, Courbe → Sauvegarder (« Valeur des commandes », Boutique Acme, « Nouveau tableau de bord » « Nos stats ») → Sauvegarder le tableau de bord → Nouveau (« Requête SQL » survolée) → Question : Orders + People, Total > 100, Nombre de lignes par State → carte → Texas 393 → enregistrée dans « Nos stats » → deux cartes agrandies, filtre « Sélecteur de date » (connexion automatique) → sélection d'une période sur la courbe (zoom) → retour → Texas → « Ventiler par… » → Product → Category → barre Gizmo → « Voir ces enregistrements » → retour → filtre « 12 derniers mois » → partage : « Exporter en PDF » (survolé), « Créer un lien public », « Abonnements » → e-mail tous les jours |
| `script_fr.json`, `storyboard.json` | 35 répliques depuis la QA (v5) : les 28 d'origine (4 scindées à leur pause), + 3 nouvelles (n° 9, 15, 23) qui couvrent des suites de clics muettes ; t = instants de la voix assemblée, libellés cités « » vérifiés à l'écran (0 bloquant). `storyboard.json` reste celui de S1 (28 phrases, instants périmés) |
| `planifier.py` | calcule les instants : chaque geste accroché à un mot de la voix, repoussé pour garder ≥ 1,1 s entre deux clics ; chaque réplique commence quand son écran est prêt. `--clips` (mots de chaque clip) → `t` du script + `temps.json` ; `--voix` (mots de la voix assemblée) → `temps.json` final |
| `temps.json` | instants des gestes lus par `scenes.js` |
| `zooms.py` | (QA) recalcule `config.json > montage.zooms` et `montage.duree` depuis `temps.json` (`--ecrire`) |
| `sous_titres.py` | (QA) régénère `sous_titres_fr.json` depuis le script et les mots de la voix |
| `cartes.py`, `cartes/` | carte de titre (vrai logo Metabase, « Metabase en 3 minutes », quatre étapes qui apparaissent sur la voix) ; pas de carte de fin (ajoutée par l'intégration) |
| `config.json` | viewport 1520×786 à dpr 1,5789 (fenêtre 1611 px de large sur fond `#4F9CE2`), zooms, cartes |
| `anchors_reference.json`, `raw_reference.t0` | ancres et décalage de capture de la prise livrée |

Prise 5 (QA, `maj_debutant/qa-ouverture.md`) : plus de clic « Terminé » après le choix de la courbe, jointure en deux
gestes (« Sample Database » du sélecteur = `sdb3`), 13ᵉ zoom (connexion du filtre de date). Voix : clips découpés dans la
vidéo livrée (aucune régénération) + 3 nouvelles répliques. Planification :
```bash
python3 planifier.py --clips mots_clips.json --durees clips_lead.json --ecarts ecarts_v5.json --marge 0 --ecrire
python3 planifier.py --voix mots_voix_clips.json --replanifier --ecarts ecarts_v5.json --marge 0 --ecrire   # recentrage
python3 planifier.py --voix mots_voix_clips.json --ecarts ecarts_v5.json --marge 0 --ecrire && python3 zooms.py --ecrire
```
(`ecarts_v5.json` (dans le projet) : durées réelles de la prise 4 entre deux clics quand elles valent ≤ 2 s, sinon minimum nominal + 0,3 s.)

Refaire une prise (Xvfb `:99 -screen 0 2400x1488x24`) :
```bash
python3 projets/metabase-en-3-minutes/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/metabase-en-3-minutes)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/metabase-en-3-minutes --record travail/metabase-en-3-minutes/raw.mkv
```
