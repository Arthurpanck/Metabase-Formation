# Création originale « Événements et chronologies » (`events-and-timelines`), refonte R3 de décembre 2026

Remplace `videos_fr_entreprise/2-intermediaire/24 - Événements sur un tableau de bord Metabase - expliquer les pics.mp4`
(projet `new-in-v65-events-on-dashboards`, jugé incompréhensible : 56 s de tableau de bord immobile, rien sur ce qu'est un
événement ni sur la façon d'en créer). Livrable : `videos_fr_entreprise/_refontes/events-and-timelines/`.
Metabase **0.65.8** (fr, édition libre), voix Clémence (`eleven_v4`, API REST), sans miniature ni carte de fin.

Sources : `doc_fr/exploration-and-organization/events-and-timelines.html` (événements, chronologies, collections, tableaux
de bord, droits « Voir » / « Gérer », archivage) ; tout ce qui est montré a été sondé dans la 0.65.8 (`travail/…/sondes/`).

Plan (≈ 4 min 12) : le problème (bond de +56 % du chiffre d'affaires en janvier 2027, « que s'est-il passé ? ») → plan →
schéma (un événement = date, nom, description, icône ; affiché sur les graphiques temporels ; rangé dans une chronologie,
elle-même dans une collection ; qui voit, qui gère) → **1** créer depuis un graphique (icône calendrier, « Créer un
événement », « Nouvelle grille tarifaire », marqueur, la question devient modifiée, « Sauvegarder » / « Remplacer la
question d’origine ») → **2** depuis la collection « Ventes » (créer « Promotion de printemps », modifier « Panne du site
de paiement », archiver « Webinaire clients », « Afficher les événements archivés ») → **3** sur le tableau de bord
(marqueurs, menu « … » > « Événements », case à tiret, menu « … » d'une carte, choix de session) → idées d'utilisation
(lancement, promotion, incident, changement de prix) → récapitulatif. Chronologie « Événements commerciaux » et événement
« Nouvelle grille tarifaire » : même vocabulaire que « Le mode Recherche de l'IA ».

| Fichier | Rôle |
|---|---|
| `preparer_donnees.py` | collection « Ventes » : questions « Chiffre d'affaires par mois » (courbe), « Panier moyen par mois », « Commandes par mois » (juil. 2026 – déc. 2027), tableau de bord « Suivi des ventes » pleine largeur ; chronologie « Événements commerciaux » avec 3 événements (`config.donnees`) ; `--reset` : chronologies de « Ventes » supprimées et recréées (les questions perdent ainsi leurs événements enregistrés), questions remises à zéro, comptes des prises supprimés |
| `storyboard.json` | 39 phrases (segment, brouillon FR, intention EN pour `glossaire.py`), plans ; t/fin réécrits par `caler.py` |
| `scenes.js` | 4 scènes ; chaque action est posée sur un **mot** de la voix : `T(i, 'mot', dt)` = début de la réplique + instant du mot dans le clip (`mots/NN.json`) |
| `script_fr.json`, `sous_titres_fr.json` | texte écrit en voyant l'écran FR (0 bloquant) ; sous-titres recalés sur les clips (non rendus) |
| `caler.py` | la voix donne le tempo : coupe les silences, horodate les mots (Whisper `medium`), pose les répliques à la suite (pauses par réplique) |
| `faire_config.py` | `montage.cartes` (chaque calque sur le mot qui le nomme) et `montage.zooms` (point fixe) |
| `cartes.py`, `cartes_fr.json`, `cartes/` | bulle « Que s'est-il passé en janvier ? », plan, 5 cartes de section, schémas événement / chronologie, idées, récapitulatif (fond clair de la série, Lato) |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 de la prise livrée |

Refaire la vidéo (Xvfb `:99 -screen 0 2400x1600x24`) :
```bash
python3 projets/events-and-timelines/preparer_donnees.py            # une fois (instance configurée en FR)
ELEVENLABS_API_KEY=x python3 outils/doublage/generer_voix_api.py projets/events-and-timelines/script_fr.json travail/events-and-timelines/clips --modele eleven_v4
python3 projets/events-and-timelines/caler.py travail/events-and-timelines/clips && python3 projets/events-and-timelines/faire_config.py
python3 projets/events-and-timelines/cartes.py
python3 outils/doublage/assembler_voix.py projets/events-and-timelines/script_fr.json travail/events-and-timelines/clips travail/events-and-timelines/voix_fr.wav --duree 253.5
python3 projets/events-and-timelines/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/events-and-timelines)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/events-and-timelines --record travail/events-and-timelines/raw.mkv
python3 outils/montage/rendu_parallele.py --projet projets/events-and-timelines --raw travail/events-and-timelines/raw.mkv --audio travail/events-and-timelines/voix_fr.wav --sortie videos_fr_entreprise/_refontes/events-and-timelines/video.mp4
```
