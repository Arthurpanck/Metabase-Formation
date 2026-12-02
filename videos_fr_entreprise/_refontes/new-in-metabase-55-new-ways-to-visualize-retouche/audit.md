# Audit A3b (F2) — n° 21 « Combiner des graphiques dans un tableau de bord Metabase »

Fichier : `videos_fr_entreprise/_refontes/new-in-metabase-55-new-ways-to-visualize-retouche/video.mp4`, remplacé.
Durée : **120,00 s (F2, commit 772f835) → 130,20 s (passe A3, commit 6821610) → 131,32 s (livrée)** (2:00 → 2:11).
Format : 1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,3 LUFS**.
Sans miniature ni carte de fin. Instants « F2 », « A3 » et « livrée » = instants dans chacun de ces fichiers.

**Verdict : corrigé.** Le faux logo est bien remplacé partout par le vrai motif, la vidéo est entière et la coupe F2
est respectée (« …explorez-la. », sans « et donnez-nous votre avis »). Mais **3 trajets recomposés de la passe A3
traînaient un fantôme** (icônes de la barre d'outils d'une carte, ou le camembert « survolé » qui pâlit pendant le
glissé) : ils sont refaits, et **3 gestes encore trop rapides** (0,5 s) sont recomposés.

## Méthode
- **Intégrité** : alignement image par image (DTW sur vignettes, `../what-is-a-metric-retouche/audit/align.py`) de
  la livrée sur la version F2 : progression monotone, **aucun retour en arrière** (rien de dupliqué), **aucune image
  de F2 perdue** hors des intervalles remplacés par un trajet recomposé (19 images, chacune un saut du curseur).
  Transcription Whisper `medium` complète de F2 et de la livrée : **même texte, même ordre** (ponctuation et homophones
  de Whisper mis à part) ; l'audio de « Prenons ces chiffres » (Whisper avait entendu « Prodons » sur la version A3)
  est identique à celui de F2 (corrélation 0,997).
- **Vidéo regardée en entier** : planches à 2 images/s (8 planches), recadrages à 15-30 i/s de chaque trajet recomposé
  (A3 et A3b) ; logo à pleine résolution.
- **Passe A3 reconstituée** (spec perdue) : [`audit/passe1_A3_reconstituee.json`](audit/passe1_A3_reconstituee.json).
- **Règle 7** : curseur suivi à 10 puis 30 i/s (`outils/analyse/vitesse_curseur.py`) ; clics de `scenes.js` reportés
  sur la livrée par l'alignement.
- **Corrections** : [`audit/passe2_rapiecage.json`](audit/passe2_rapiecage.json) (3 trajets A3 refaits sur les images
  de F2, même nombre d'images, son inchangé, `../what-is-a-metric-retouche/audit/rapiecer.py`), puis
  [`audit/passe3_trajets.json`](audit/passe3_trajets.json) (3 trajets recomposés, `outils/montage/figer_ralentir.py`,
  voix découpée aux silences et reposée, jamais ralentie). Option `"sprite": "curseur"` (voir l'audit de la n° 10).

## Passages relevés et décision

| Passage (livrée) | Geste | Avant (A3) | Décision | Après |
|---|---|---|---|---|
| 26,8-27,5 | de « Dupliquer » (1ʳᵉ carte) vers la copie | trajet recomposé A3 : les **icônes « copier » et « × »** de la barre d'outils glissent avec la main | trajet refait (fond de départ, infobulle « Dupliquer » tenue jusqu'à l'arrivée) | un seul curseur |
| 35,4-36,3 | de « Dupliquer » (2ᵉ carte) vers la nouvelle carte | idem : icônes de la barre d'outils emportées | trajet refait, départ pris après le passage main → flèche | un seul curseur |
| 37,8-38,6 | du graphique vers « Category » (panneau de gauche) | 460 px en 0,5 s (pointe 2 600 px/s) | trajet recomposé 0,8 s | glissé continu |
| 41,4-42,2 | du bouton camembert vers la part « Widget » | trajet recomposé A3 sur l'image de départ : le camembert **pâlit** (survol) pendant tout le glissé, puis revient | trajet refait sur l'image d'arrivée (camembert normal) | plus de clignotement |
| 118,0-119,0 | de l'entonnoir vers « Sauvegarder » | 850 px en 0,5 s | trajet recomposé 1,0 s | survol du bouton visible avant le clic |
| 126,2-127,1 | vers « Sauvegarder » du tableau de bord | 500 px en 0,5 s | trajet recomposé 0,85 s | clic après l'arrivée, avant « Cette interface en offre bien plus » |

Gardé de la passe A3 (vérifié à 15 i/s, sans fantôme ; instants A3) : les trajets recomposés vers « Sauvegarder »
(22,8-23,5), à travers le graphique (28,7 ; 32,9-33,2), vers « Sauvegarder » de l'éditeur (85,0-85,4), dans
l'entonnoir (113,1-113,5) et vers la carte « Leads » (119,8-120,2) ; les ralentis ×1,3 à ×2,3 et les arrêts de 0,1-0,7 s avant les
clics. Laissés tels quels : bonds isolés d'une image dans des ralentis par images répétées (trajets de plus de 0,6 s),
et les sauts du curseur au changement d'écran (après un clic, pas un geste à suivre).

**Voix calée sur les gestes** (clics de `scenes.js` reportés sur la livrée) : « Je retire catégorie et je passe en
courbe » 27,5-32,9 / clics 28,7-33,9 ; « Je retire la date, puis camembert » 37,8-41,8 / clics 40,5, 41,0, 42,9 ;
« Je modifie l'un des graphiques et j'ajoute nombre d'utilisateurs » 71,2-75,3 / clics 73,6-77,9 ; « Combiner met les
utilisateurs en barre » 77,7-80,1 / clic « Combiné » 79,8 ; « Je change les couleurs » 80,7-82,8 / clics 83,4-86,1 ;
« J'en modifie un et j'ajoute les trois autres » 108,9-111,5 / clics 107,5-113,8.

## Logo
Version F2 : faux motif à damier (`logos.py` : `..B../pBBBp/BBBpB/pBBBp/BBBBB`) sur la carte de titre (0-7,5 s), les
cartes « Possibilité 2 » et « Possibilité 3 » et la carte « En résumé ». Livrée : **`..p../BpppB/BBpBB/BpBpB/BpppB/..p..`
= vrai motif** (x = bleu plein, o = pâle) aux quatre endroits (0-7,5 ; 48,5-54,0 ; 91,5-98,5 ; 127,5-131,0 s), vérifié à
pleine résolution sur 8 images dont le fondu d'entrée et de sortie de la carte de titre (les quelques lectures
`BB.BB` du détecteur pendant les fondus sont un point trop pâle pour lui, pas un autre motif). Aucune autre grille de points.

## Contrôles
- **Demande (« couper dès 2:00 »)** : fin 0,52 s après « Cette interface en offre bien plus. Explorez-la ! » (fin de
  parole 130,80 s), sur la carte « En résumé », sans fondu ni carte « Merci » ; « et donnez-nous votre avis » n'est
  pas dit (Whisper).
- **Mentions interdites** : aucune version (la réplique d'ouverture est « Éditez et combinez les graphiques d'un tableau
  de bord. », sans « Metabase 55 »), aucun « nouveau », YouTube, URL, offre Cloud, administration, « Merci d'avoir regardé ».
- **Silences** : plus long blanc 3,1 s (124,5-127,6 s, enregistrement du tableau de bord puis carte « En résumé ») ; aucun > 6 s.
- **Tics** (`clics.py`) : 0. **ElevenLabs** : aucune nouvelle réplique.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; pistes image 131,30 s, son 131,32 s ; −16,3 LUFS.
- **Début** : carte de titre ; la voix part à 0,05 s (attaque propre, déjà ainsi chez F2) : la miniature d'ouverture
  ajoutée à l'habillage la précédera.

## Écarts restants
- Pas de carte « Possibilité 1 » : la première partie suit directement la carte de titre (« D'abord : une requête,
  plusieurs affichages »).
- L'intonation remonte légèrement sur « explorez-la » (la phrase continuait à l'origine) ; Whisper entend une phrase finie.
- Trajet de 26,8 s : l'infobulle « Dupliquer » reste affichée pendant le glissé (0,7 s) et disparaît à l'arrivée.
- Durée +11,32 s par rapport à F2, à reporter à l'intégration (`fiche.json`).

## ElevenLabs
0 caractère.
