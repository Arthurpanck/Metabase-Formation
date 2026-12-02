# Audit A3b (F2) — n° 10 « Métriques Metabase : un calcul officiel, défini une fois pour tous »

Fichier : `videos_fr_entreprise/_refontes/what-is-a-metric-retouche/video.mp4`, remplacé.
Durée : **66,00 s (F2, commit 772f835) → 77,63 s (passe A3, commit 6821610) → 80,07 s (livrée)** (1:06 → 1:20).
Format : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,3 LUFS**.
Sans miniature ni carte de fin. Instants « F2 », « A3 » et « livrée » = instants dans chacun de ces fichiers.

**Verdict : corrigé.** La passe A3 (non vérifiée) avait bien remplacé le faux logo et rendu les gestes plus lents, et la
vidéo était entière ; mais **4 de ses trajets recomposés laissaient des fantômes** (rectangle bleu de survol, soulignement
de champ, curseur mal découpé qui glisse avec la main). Ils sont refaits proprement, et **4 gestes encore trop rapides**
(0,2-0,5 s) sont recomposés. La coupe F2 est respectée et la phrase Pro / Enterprise reste absente.

## Méthode
- **Intégrité** : alignement image par image (DTW sur vignettes, [`audit/align.py`](audit/align.py)) de chaque version
  sur la version F2 : progression monotone, **aucun retour en arrière** (rien de dupliqué), **aucune image de F2 perdue**
  hors des intervalles remplacés par un trajet recomposé (14 images en tout, chacune un saut du curseur). Transcription
  Whisper `medium` complète de F2 et de la livrée : **mêmes 33 répliques, même texte** (seule la ponctuation de Whisper change).
- **Vidéo regardée en entier** : planches à 2 images/s, puis recadrages à 15-30 i/s de chaque passage retouché (A3 et A3b).
- **Passe A3 reconstituée** (sa spec est perdue) à partir de l'alignement : [`audit/passe1_A3_reconstituee.json`](audit/passe1_A3_reconstituee.json).
- **Règle 7** : curseur suivi à 10 puis 30 i/s (`outils/analyse/vitesse_curseur.py`), clics du scénario
  (`maj_debutant/audit-a/mesure/gestes.js`) reportés sur la livrée par l'alignement.
- **Corrections** :
  1. [`audit/passe2_rapiecage.json`](audit/passe2_rapiecage.json) : les 4 trajets fautifs de A3 refaits sur les images
     de F2, au même nombre d'images (son inchangé), avec [`audit/rapiecer.py`](audit/rapiecer.py) ;
  2. [`audit/passe3_trajets.json`](audit/passe3_trajets.json) : 4 trajets recomposés + 2 arrêts avant un clic
     (`outils/montage/figer_ralentir.py`, voix découpée aux silences et reposée, jamais ralentie).
  Les trajets refaits utilisent la nouvelle option générique `"sprite": "curseur"` de `figer_ralentir.py` (voir plus bas).

## Passages relevés et décision

| Passage (livrée) | Geste | Avant (A3) | Décision | Après |
|---|---|---|---|---|
| 23,2-24,5 | vers « + » (Nouvelle métrique) | trajet recomposé A3 : un **rectangle bleu** (survol de « Métriques » dans la barre latérale) glisse avec la main | trajet refait, curseur seul, fond nettoyé | 1 330 px en 1,1 s, un seul curseur |
| 40,8-41,6 | vers le champ « Nom » de la fenêtre d'enregistrement | 490 px en 0,27 s (pointe 6 200 px/s) | trajet recomposé 0,75 s | glissé continu ; le voile de la fenêtre reste propre |
| 44,9-46,0 | de « Nos analyses » vers « Sauvegarder » | 500 px en 0,6 s, dont 140 px en une image ; clic 0,1 s après l'arrivée | trajet recomposé 0,8 s + arrêt 0,3 s | survol du bouton visible avant le clic |
| 64,3-65,4 | vers « Choisissez une colonne pour regrouper » | trajet recomposé A3 : un **soulignement bleu** (champ de filtre) glisse avec la main | trajet refait | un seul curseur |
| 68,2-69,3 | vers « Visualiser » | 578 px en 0,23 s (pointe 4 350 px/s), clic aussitôt | trajet recomposé 0,8 s + arrêt 0,3 s | clic pendant « Le même calcul… » |
| 73,8-74,6 | du menu vers « Métriques » (barre latérale) | 503 px en 0,5 s (pointe 2 170 px/s) | trajet recomposé 0,85 s | survol des éléments dans l'ordre, clic pendant « Retrouvez-la dans la liste des Métriques » |
| 75,7-76,5 | de « Métriques » vers « Chiffre d'affaires » (liste) | trajet recomposé A3 : le **rectangle bleu** de « Métriques » emporté avec la main | trajet refait | un seul curseur |
| 78,5-79,4 | de « Chiffre d'affaires » vers « Camille Martin » | trajet recomposé A3 : le **rectangle bleu** de la ligne emporté avec la main | trajet refait | un seul curseur |

Gardé de la passe A3 (vérifié à 15 i/s, propre) : ralentis ×1,7 à ×2,4 (instants F2 20,1-20,6 ; 35,4-36,1 ; 47,0-47,6…),
arrêts de 0,3-0,5 s avant les clics (« Sample Database », « Orders », « Somme de », menus), trajets recomposés vers
« Sample Database » (26,7 et 56,1 s livrée). Laissés tels quels : les trajets recomposés de 0,8-1,1 s
(1 000-1 400 px, pointe ≈ 1 800 px/s, avec accélération et freinage) ; quelques bonds d'une image de 160-200 px dans
des ralentis par images répétées, dans des trajets de plus de 0,8 s.

**Voix calée sur les gestes** (clics du scénario reportés sur la livrée) : « Ouvrez Métrique » 20,6 s / clic 20,9 ;
« Choisissez vos données » 25,8 / Sample Database 27,0 ; « La table Orders » 28,0 / clic 28,7 ; « Somme de la colonne
Total » 32,0-34,4 / clics 32,8 et 34,1 ; « Sauvegardez-la… » 39,2 / clic 39,4 ; « Avec Explorer » 49,1 / clic 49,4 ;
« Dans Résumé, sous Métrique, la voilà ! » 60,3-63,9 / clics 60,4, 61,4, 62,8 ; « Ventilez-la par catégorie » 65,0-66,7 /
clics 64,9-66,9 ; « Retrouvez-la dans la liste des Métriques » 72,9-75,2 / clic 74,6.

## Logo
Faux logo à damier sur la carte de titre (0-4,5 s) dans la version F2 (`logos.py` : `..w../pwwwp/wwwpw/pwwwp/wwwww`).
Dans la livrée : `..p../wpppw/wwpww/wpwpw/wpppw/..p..` = **vrai motif** (x = blanc, o = pâle, sur fond bleu), vérifié
aussi à pleine résolution sur le fondu d'entrée (0,3 s), l'image pleine (2,5 s) et le fondu de sortie (4,6-5,0 s).
Aucune autre grille de points dans la vidéo.

## Contrôles
- **Demande (« couper dès 1:07 »)** : la vidéo finit 0,64 s après « …prête pour vos tableaux de bord. » (fin de parole
  79,43 s), sur la liste des métriques, sans fondu ni carte « Merci ». La phrase « En Pro et Enterprise, vous pouvez aussi
  la marquer comme vérifiée » n'est pas dite (Whisper), et la description ne la cite plus.
- **Mentions interdites** : aucune version, « nouveau », YouTube, URL, offre Cloud ; aucun élément d'administration ;
  aucun « Merci d'avoir regardé ».
- **Silences** : plus long blanc 4,3 s (55,8-60,1 s : clics Sample Database, Orders, « Résumé », annoncés juste avant
  par « Utilisez-la dans une question sur Orders ») ; aucun > 6 s.
- **Tics** (`clics.py`) : 0. **ElevenLabs** : aucune nouvelle réplique.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; pistes image 80,03 s, son 80,07 s ; −16,3 LUFS.
- **Début** : carte de titre, voix dès 0 s.

## Outil
`outils/montage/figer_ralentir.py`, option générique **`"sprite": "curseur"`** d'un trajet (sans effet sur les specs
existantes) : le curseur qui glisse ne garde que la forme du curseur (gabarit flèche / main de `vitesse_curseur.py`
recalé sur l'image t0), et le curseur de départ est gommé sur toute sa forme (par l'image t1, ou par inpaint si le fond
a changé autour, p. ex. un voile qui s'assombrit). Sans cela, tout ce qui change aussi près du point de départ entre t0
et t1 (fond bleu d'un élément survolé, soulignement, icônes d'une carte) glisse avec le curseur : c'est le défaut des
4 trajets A3 refaits ici.

## Écarts restants
- Prérequis à recalculer à l'intégration : « Modèles Metabase : une source de données propre et réutilisable » (n° 09)
  est refaite par R6 (nouveau titre).
- Durée +14,07 s par rapport à F2 (images figées, ralentis, trajets), à reporter à l'intégration (`fiche.json`).

## ElevenLabs
0 caractère.
