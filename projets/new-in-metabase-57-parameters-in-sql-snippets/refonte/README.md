# Refonte « Extraits SQL Metabase : écrire une fois, réutiliser partout » (Avancé, rang final 08)

Remplace l'Avancé 09 livrée « Extraits SQL Metabase avec paramètres : des filtres réutilisables » (0:54, projet parent
`projets/new-in-metabase-57-parameters-in-sql-snippets/`, non modifié). Rapport et écarts : `RAPPORT.md` ; fiche
d'intégration : `fiche.json` ; vidéo habillée, sans habillage et miniature dans ce dossier.

Plan : motion design (36 s) → démo réelle Metabase 0.65.9.4 (77 s : créer un extrait depuis une sélection, aperçu,
2ᵉ requête, modifier l'extrait 100 → 120, les deux questions suivent) → reprise de la démo des paramètres de la vidéo
livrée (41 s, voix d'origine) → carte de renvois (12 s).

| Fichier | Rôle |
|---|---|
| `ecrire_script.py` | source unique du texte → `storyboard.json` (contrôle glossaire) et `script_fr.json` (23 répliques nouvelles ; `texte_oral` pour les nombres) ; `pause` = silence laissé après chaque réplique |
| `nettoyer_clips.py` | clips propres (claquement de fin des fichiers ElevenLabs retiré, même sonie), repris de `projets/what-is-a-metric/refonte/` |
| `voix_temps.py` | la voix donne le tempo : `temps.json` (début de chaque réplique en temps **local** de sa partie), voix par partie, `mots.json` / `mots_parties.json` (Whisper, mots horodatés) |
| `preparer_donnees.py` | format français des nombres ; supprime les questions SQL, archive les extraits ; crée « Grosses commandes par catégorie » (condition écrite à la main) |
| `scenes.js` | démo, gestes calés sur les mots de la voix (`T(id, d)`, `W(id, /mot/, d)`), IA masquée (Metabot, « Explorer les résultats », « Exploration IA », invite de génération) |
| `config.json` | viewport 1333×750 à dpr 1,8 (même échelle que la démo reprise), six zooms (dont un panoramique), `sans_bulle_url`, pas de fondu de fin |
| `anim/anim.html`, `anim/rendre.js` | motion design (parties `motion` et `renvoi`), image = `rendre(t)` calée sur la voix |
| `monter.py` | assemblage `outils/montage/remonter.py` : reprise masquée (Metabot, « Démarré depuis »), deux voix d’origine avancées, dernière réplique remplacée, passage muet accéléré ×1,3 ; puis gain fixe vers −16 LUFS |

Refaire (Xvfb `:99 -screen 0 2400x1600x24` : la zone capturée descend à 157 + 1350 px) :
```bash
P=projets/new-in-metabase-57-parameters-in-sql-snippets/refonte; W=travail/extraits
python3 $P/ecrire_script.py
python3 outils/i18n/glossaire.py verifier $P/script_fr.json $P/storyboard.json --ecran $W/ecran --glossaire i18n/metabase-v0.65.9.4/fr.json
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py $P/script_fr.json $W/clips      # une réplique par appel
python3 $P/nettoyer_clips.py $W/clips $W/propres && python3 $P/voix_temps.py --mots
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw3.mkv
python3 -c "print(round(float(open('$W/raw3.mkv.t0').read())+0.45,4))" > $W/raw3.t0lat      # latence de capture
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw3.mkv --t0 $W/raw3.t0lat --audio $W/voix_demo.wav --sortie $W/demo.mp4
node $P/anim/rendre.js --partie motion && node $P/anim/rendre.js --partie renvoi
cp "videos_fr_entreprise/3-avance/09 - Extraits SQL Metabase avec paramètres - des filtres réutilisables.mp4" $W/livree.mp4
python3 $P/monter.py                                                   # -> $W/video.mp4 (sans habillage)
python3 outils/montage/habiller.py $W/video.mp4 --titre $'Extraits SQL :\nécrire une fois' --playlist Avancé --mode contenu \
  --vignette 50.2 --sortie $W/habillee_carte.mp4 --png "$P/<titre> - miniature.png"
python3 outils/montage/ajouter_fin.py $W/habillee_carte.mp4 $W/habillee_fin.mp4 --depuis-carte
ffmpeg -i $W/habillee_fin.mp4 -c:v copy -af "alimiter=limit=0.8:level=disabled:attack=2:release=50" -c:a aac -b:a 192k "$P/<titre>.mp4"   # crête ≤ −1 dBFS après réencodage
```
