# « How to download data from Metabase dashboards » (014)

## Version actuelle du projet : PAYSAGE 1920×1080 (playlist « formation en entreprise », 2026)
Livré : `videos_fr_entreprise/1-debutant/21 - Exporter les données d'un tableau de bord Metabase vers Excel ou CSV.mp4`
(1920×1080, 47,0 s, voix Clémence, sans carte de fin : l'intégration de la playlist l'ajoute). Metabase **0.65.8** (fr).
- Prise refaite en paysage : viewport **1600×900 CSS**, DPR 1,5, Xvfb **2400×1488** ; fenêtre 1494 px sur le fond clair habituel.
- Tableau de bord **pleine largeur**, graphique mixte et tableau croisé **côte à côte** sous les titres (`preparer_donnees.py`,
  `DISPO`) : les deux cartes filmées tiennent à l'écran sans défilement. Cartes de chiffres dessous.
- Carte de titre `montage.intro` (0-6,6 s) : « Tableaux de bord / Exporter les données vers Excel ou CSV », graphique mixte en direct.
- Deux zooms ×2,1, un par fenêtre « Télécharger les données » (menu compris). Pas de fondu de fin (`fondu_fin` repoussé après la fin).
- Gestes ralentis (CONSIGNE maj_debutant, règle 7) : trajets ≥ 0,6 s, curseur posé ≥ 0,5 s avant chaque clic, un survol par
  format au mot prononcé ; survol de barre de l'original retiré ; « Télécharger » cliqué aussi pour le tableau croisé.
- Voix : **la même que la version verticale retouchée** (« Et c'est très pratique : »), reprise de la vidéo livrée et replacée
  sur les instants de l'original (+0,76 s après 28,2 s, la retouche avait resserré la pause) : aucune génération ElevenLabs.
- `carte_intro.py` / `intro_fr.png` : carte titre de l'ancienne version verticale (`videos_fr/`), plus utilisée par `config.json`
  (version verticale : voir l'historique git de ce dossier).

Rejouer : `Xvfb :99 -screen 0 2400x1488x24`, puis les commandes ci-dessous ; voix : piste de la vidéo livrée.

---

## Ancienne version : short vertical (videos_fr/)

Livré : `videos_fr/Télécharger les données d'un tableau de bord - FR (doublage Clémence).mp4` (1080×1920, 49,06 s, voix Clémence, sans sous-titres).
Metabase **0.65.6.1** (fr), glossaire `i18n/metabase-v0.65.6.1/`.

## Format (mesuré par l'Analyse, `storyboard.json`)
- Short vertical : fenêtre de navigateur **en portrait**, sans barre d'adresse, 982×1612 px dans le cadre (x 50, y 154, rapport 0,609)
  sur fond bleu `#4F9CE2` ; face cam plein cadre 0-10,15 s, puis bulle ronde et sous-titres mot à mot incrustés.
- Rejoué avec un viewport **1000×1642 CSS** (même rapport), DPR 1,5, Xvfb **2400×2700**.
- Deux zooms caméra avec panoramiques (la caméra suit la fenêtre de téléchargement), **point fixe = bord droit de la fenêtre**
  (`zoom_point_fixe`), courbe « sortie ». Facteur **2,3** au lieu de 2,777 : la fenêtre « Télécharger les données » de 0.65 fait
  360 px CSS (≈ 240 dans l'original) ; points fixes recalculés pour que l'ellipse puis le bouton tombent à la même hauteur d'écran.
- Face cam remplacée par une carte titre (`carte_intro.py` : titre FR + vraie fenêtre « Télécharger les données » du tableau croisé,
  image de la prise à 59,5 s de `raw.mkv` (titre avec apostrophe typographique « d’un »)) ; pas de bulle face cam ni de sous-titres incrustés ; logo de fin sur `#EEF4FA`.

## Données
`preparer_donnees.py` reprend le remaniement de la vidéo 013 (exemple 0.65 traduit en « Aperçu e-commerce », filtres
Fournisseur / Période / Catégorie / Emplacement, onglets Vue d'ensemble / Performance du portefeuille / Démographie) et
**remonte le tableau croisé « Commandes par source et par trimestre »** juste sous « Chiffre d'affaires et commandes dans le
temps » (rangée 14, rangées fixes : `--reset` idempotent), comme dans l'original où tout tient à l'écran sans défilement.

## Écarts de version / volontaires
- Menu de carte 0.65 : « Modifier la question / Événements / Télécharger les résultats » (« Edit question / Download results »).
- Fenêtre « Télécharger les données » : une **case** « Conserver les données formatées » au lieu des boutons Formatted / Unformatted ;
  « Garder les données pivotées » cochée par défaut, comme l'original.
- Après « Télécharger » : la fenêtre se ferme au clic (≈ 0,5 s plus tôt que l'original) et 0.65 affiche le toast « Terminé ! »
  en bas à droite (l'original n'affiche rien).
- Le fichier n'est pas réellement enregistré : `scenes.js` neutralise `a.click()` sur le lien blob (sinon bulle de téléchargement
  de Chrome, en anglais, en haut de la page).
- Disposition 0.65 de l'exemple (3 cartes de chiffres par rangée au lieu de 4, autres cartes que l'exemple cloud de 2024) ;
  données de la base d'exemple décalées (2025-2026), la voix ne cite aucun chiffre.
- Narratrice anonyme (l'orateur ne se présente plus).

## Rejouer
```bash
Xvfb :99 -screen 0 2400x1488x24 -nolisten tcp &   # 2400x2700 pour l'ancienne version verticale
python3 projets/how-to-download-data-from-metabase-dashboards/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-to-download-data-from-metabase-dashboards)
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-to-download-data-from-metabase-dashboards --record travail/<slug>/raw.mkv
```
`anchors_reference.json` / `raw_reference.t0` : anchors et t0 de la prise livrée.
