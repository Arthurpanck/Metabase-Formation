# QA des trajets A4 (`"masque": "curseur"`) — playlist Intermédiaire

Suite de la QA globale Avancé ([`avance.md`](avance.md)), à la demande du chef d'orchestre : les trajets de curseur
recomposés par l'audit A4 avec `"masque": "curseur"` emportent-ils, eux aussi, des morceaux d'écran ? Six vidéos
Intermédiaire, 44 trajets (specs `audits/2-intermediaire/<ancien n°>/lisibilite.json`). Scripts et localisations :
[`trajets_intermediaire/`](trajets_intermediaire/). Aucune génération ElevenLabs.

Branche : le travail part de `origin/claude/clever-brahmagupta-epk2hx` (7b18b92) comme demandé, mais il est poussé sur
**`claude/qa-globale-avance`** (avance rapide depuis 5cb895d, déjà fusionnée) et non sur `claude/qa-trajets-intermediaire` :
la consigne de cette session n'autorise à pousser que sur cette branche.

## Récapitulatif

| Actuel (ancien) | Vidéo | Trajets | Verdict | Corrigé ici | Reste |
|---|---|---|---|---|---|
| 09 (12) | Plusieurs regroupements par date | 4 | conforme | — | — |
| 11 (14) | Mettre en valeur une seule barre | 7 | conforme | — | — |
| 12 (15) | D'une année sur l'autre | 7 | conforme | — | — |
| 13 (17) | Figer lignes et colonnes | 5 | **corrigé** | n° 0 (0:13) : **main figée sur « Gizmo »** pendant qu'un bout de main glissait vers la roue dentée → refait ; fin : fondu 0,05 → 0,55 s après « À vous d'essayer ! » | — |
| 14 (13) | Cartes géographiques | 13 | conforme | — | — |
| 15 (18) | Sankey | 8 | **corrigé** | n° 2 (1:27) et n° 6 (2:05) : **bout de main tronqué** qui traverse l'écran (n° 6 : main d'origine figée au départ, moitié gommée) → refaits | — |

Gravité : **moyen** (fantôme de curseur visible 0,8-1 s, trois fois). Les 41 autres trajets sont propres : une flèche ou
une main entière, seule. Le masque `"curseur"` d'A4 ne découpe que le contour noir le plus proche de la pointe : quand ce
contour est coupé (main sur une barre colorée, survol d'une ligne surlignée), il n'emporte qu'**un morceau** du curseur
et laisse le reste à sa place. C'est un défaut différent du sprite sans masque (A5 / A6), qui, lui, emportait l'écran
autour du curseur.

Rectification de mon rapport Avancé : pour la 17 (Power BI, A4), « 17 trajets refaits » est exact, mais ce n'est pas
« 17 sur 18 emportaient un fragment ». Les lignes de vignettes montraient surtout des fonds qui changent (le survol, la
page derrière). Seuls quelques trajets portaient un vrai fragment, comme le « autom » du n° 16, que j'ai laissé.
Refaire les autres avec le sprite était sans risque : mêmes images, même son.

Durées : 13 et 15 inchangées (68,00 et 237,10 s) ; rien à reporter.

## Méthode
1. **Localisation** (`trajets_int.py localiser`) : instant prévu = `Carte(...).M(t0)` de `figer_ralentir.py` sur la spec
   A4. Les décalages depuis A4 sont ensuite cherchés image par image dans la vidéo actuelle, à ±1,5 s puis ±6 s. Le
   trajet est retrouvé quand le curseur (gabarits de `vitesse_curseur.py`) est en a sur sa première image et en b sur
   sa dernière. Résultat : δ = −0,2 à +0,3 s partout (recalage du rendu, départ tenu 12 % du trajet), sauf 11 n° 3-6,
   à −3,5 à −3,8 s (les 3,6 s d'image figée retirées par la QA Intermédiaire). 42 trajets sur 44 sont trouvés
   automatiquement. Les deux autres (13 n° 0, 15 n° 2) sont justement les trajets défectueux, puisque le curseur n'y
   arrive pas entier en b : ils ont été retrouvés à la main.
2. **Contrôle** (`trajets_int.py vignettes`) : pour chaque trajet, une ligne de 8 vignettes de 120 px en pleine
   résolution, centrées sur ce qui bouge. Puis des bandes à 10-30 i/s sur les trajets douteux (11 n° 3 : bon ;
   13 n° 0, 15 n° 2 et 6 : défectueux).
3. **Correction** (`13_trajet0.json`, `15_trajet2.json`, `15_trajet6.json`) : `figer_ralentir.py` sur la vidéo
   actuelle, sur les mêmes images, avec `"sprite": "curseur"` et le `"fond"` d'A4. `"ref"` pointe sur la première
   image où la main d'origine a quitté a, pour qu'elle ne reste pas en fantôme. Le son d'origine est recopié tel quel
   (`avance/remettre_son.py`). Contrôle : décalage du son 0 échantillon ; hors des trajets, image identique à la
   version d'avant (écart ≤ 0,07 niveau) ; bandes après correction : la main traverse entière, plus rien en a.
4. **Fin** (`avance/carte_debut.py`) sur les 6 vidéos : seule la 13 avait la carte sur le dernier mot (+0,05 s). Elle
   est refaite par `avance/refaire_fin.py` : écran tenu jusqu'à la parole + 0,55 s, puis carte officielle. Résultat :
   fondu +0,55 s, carte pleine 0,93 s, fin 1,78 s après la parole. La 12 reste à +0,32 s (mineur, laissé) ; les autres
   sont entre +0,47 et +0,61 s.

## Contrôles d'intégration
`python3 videos_fr_entreprise/integration/controles.py`, relancé après les corrections : **0 écart sur les 62 vidéos**,
contrôle « parole finie avant le fondu » compris. Valeurs pour les vidéos concernées : 13 : 68,00 s, −16,4 LUFS, fin
1,78 s après la parole, carte pleine 0,9 s ; 15 : 237,10 s, −16,1 LUFS, fin 1,70 s. `integration/controles.md` et `.json`
ne sont pas committés : le chef d'orchestre les régénère.
