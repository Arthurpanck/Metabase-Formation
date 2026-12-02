# Enregistrer une question dans un tableau de bord (refonte 2026-12, playlist Débutant n° 16)

Livrée : `videos_fr_entreprise/1-debutant/16 - Enregistrer une question dans un tableau de bord Metabase.mp4`
(≈ 89,5 s, 1920×1080, Metabase **0.65.8** FR, voix Clémence `eleven_v4`, sans sous-titres). Rapport :
`videos_fr_entreprise/maj_debutant/enregistrer.md`.

La première version (2025, `docs/RETEX.md` §39) suivait le fil de l'original anglais « New in Metabase 53: Save questions
in dashboards » (036). Retour de l'utilisateur : on ne comprenait pas où la vidéo allait ni à quoi servait la fonction.
**Script réécrit** et **prise refaite, calée sur la nouvelle voix** :

1. **Problème** (0-11 s) : collection « Exemples » qui déborde de questions (défilement).
2. **Solution** (11,6 s) : enregistrer la question directement dans son tableau de bord.
3. **Démonstration** (16,6-46 s) : question « nombre de commandes par mois » → « Sauvegarder » → nom « Commandes par
   mois » tapé → « Où souhaitez-vous enregistrer ceci ? » → « Ventes » → « Suivi des ventes » → « Sélectionner ce tableau
   de bord » → « Sauvegarder » → le tableau de bord s'ouvre en édition, carte placée → « Sauvegarder ».
4. **Preuve** (46-52 s) : la collection « Ventes » n'a toujours que deux éléments.
5. **Rangement automatique** (52-82 s) : « Exemples » → menu à trois points → « Déplacer les questions dans leurs tableaux
   de bord » → « Prévisualiser les modifications » (22 questions → « Aperçu e-commerce ») → « Déplacer ces questions ».
6. **Conclusion** d'une phrase (82,8 s).

| Fichier | Rôle |
|---|---|
| `script_fr.json` (16 répliques), `sous_titres_fr.json` | texte dit ; `t` = instant de la nouvelle vidéo |
| `storyboard.json` | phrases (intention anglaise avec libellés officiels, pour `glossaire.py`) aux instants de la voix |
| `scenes.js` | table `T` : chaque geste posé sur son mot (Whisper `medium` des clips) ; `clic()` = trajet 0,7 s + arrêt 0,4 s avant le clic ; une seule coupe (vers la question non enregistrée) ; titre « Déplacer ces ${ 0 } questions… » corrigé dans la page |
| `preparer_donnees.py` | contenu d'exemple traduit (« Exemples », 39 questions, « Aperçu e-commerce ») ; collections « Marketing », « Produit », « Ventes » ; « Suivi des ventes » avec la carte « Chiffre d'affaires » ; administrateur renommé Camille Martin ; `--reset` remet les questions d'exemple dans « Exemples » et supprime les questions de la prise précédente |
| `config.json` | géométrie de `kpi-cards` (viewport 1520×786 à dpr 1,5789, fenêtre 1611 px à y = 123), fond clair, `sans_bulle_url` |
| `transcription_en.json` | transcription de l'original anglais (référence historique, plus utilisée pour le minutage) |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 de la prise livrée |

Refaire la vidéo :
```bash
python3 projets/new-in-metabase-53-save-questions-in-dashboards/preparer_donnees.py      # une fois (instance neuve) -> ids.json
python3 projets/new-in-metabase-53-save-questions-in-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/new-in-metabase-53-save-questions-in-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/new-in-metabase-53-save-questions-in-dashboards --record travail/enregistrer/raw.mkv
python3 -c "print(float(open('travail/enregistrer/raw.mkv.t0').read())+0.2)" > travail/enregistrer/raw.t0plus
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/new-in-metabase-53-save-questions-in-dashboards/script_fr.json travail/enregistrer/clips
python3 outils/doublage/assembler_voix.py projets/new-in-metabase-53-save-questions-in-dashboards/script_fr.json travail/enregistrer/clips travail/enregistrer/voix_fr.wav --duree 90
python3 outils/montage/rendu_parallele.py --projet projets/new-in-metabase-53-save-questions-in-dashboards --raw travail/enregistrer/raw.mkv --t0 travail/enregistrer/raw.t0plus --audio travail/enregistrer/voix_fr.wav --sortie travail/enregistrer/v.mp4
```
