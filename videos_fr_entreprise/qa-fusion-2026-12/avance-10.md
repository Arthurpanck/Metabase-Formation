# QA fusion — Avancé 10 « Metabot et SQL dans Metabase : générer, corriger, expliquer »

Branche `claude/qa-fusion-avance-10` (depuis `claude/serene-tesla-vimxdx`, cf60133). Fichier remplacé en place :
`videos_fr_entreprise/3-avance/10 - Metabot et SQL dans Metabase - générer, corriger, expliquer.mp4`.
Scripts, specs et journaux : [`avance-10/`](avance-10/).

## Verdict

**Corrigée.** Aucun bloquant. Moyens corrigés : gestes trop rapides (règle 7 : 43 ralentis, 20 gels dont 2 de lecture, 3 sauts recomposés en deux passes),
deux différences rouge / vert zoomées trop peu de temps, quatre répliques en avance sur leur geste après les ralentis, et deux points relevés par la relecture indépendante (liste « Type de variable », arrêt avant « Accepter »).
Durée **182,90 → 214,50 s (3:03 → 3:35)**. ElevenLabs : **0 caractère** (aucune génération). Aucune reprise Metabase.

| | Avant | Après |
|---|---|---|
| Durée | 182,90 s (5 487 images) | 214,50 s (6 435 images) |
| Format | 1920×1080, 30 i/s, H.264 High yuv420p, AAC 48 kHz stéréo | identique |
| Sonie intégrée | −16,1 LUFS | −16,2 LUFS |
| Miniature (2,5 s) | — | identique (écart moyen ≤ 0,03 niveau sur 75 images) |
| Fin animée | 96 dernières images = `fin_logo_metabase.mp4` (0,0 après le fondu de 0,4 s) | identique (0,0) |
| Dernière parole → fondu vers le clip | 179,40 → 179,70 (0,30 s) | 210,9 → 211,3 (0,4 s) |

## Méthode

- Planches à 2 i/s sur toute la durée (23 planches de 16 images), bandes à 10-30 i/s pleine résolution sur chaque passage
  douteux (logo, zooms, trajets, gels, synchronisation).
- Whisper `medium` (fr) complet avant et après, relu phrase par phrase contre l'image. **Attention** : les horodatages
  de mots de Whisper dérivent ici jusqu'à 0,7-2 s (« J'envoie » donné à 54,74 s, réellement 56,70 s à l'enveloppe) ;
  toutes les bornes de voix utilisées pour corriger viennent de l'enveloppe du son (journal de `figer_ralentir.py`).
- Règle 7 : `vitesse_curseur.py --fps 10` (avant, après passe 1, après passe 2), clics de `scenes.js` décalés de +2,5 s
  (miniature), transitions de zoom de `config.json` exclues, `proposer_ralentis.py` (passe 2 avec `--recomposer` et
  décalages recalculés par morceaux, `decalage_v1_scene.txt`).
- Logo : `maj_debutant/qa-globale/logos.py` à 2 i/s + lecture à l'image de la carte « En résumé » à 15-30 i/s,
  fondus compris.
- Glossaire : `glossaire.py verifier script_fr.json storyboard.json --glossaire i18n/metabase-v0.65.8/fr.json` →
  0 bloquant ; libellés cités vérifiés à l'image (« Nouveau », « Requête SQL », « Commandes », « Laissez Metabot le
  corriger », « Accepter les modifications proposées », « Exécuter la requête (Ctrl + entrée) »).
- Relecture finale par un sous-agent QA indépendant (Opus, effort `high`, voit seulement la vidéo et les contrôles) :
  voir plus bas.

## Constats (instants de la vidéo d'avant, sauf mention)

| Instant | Gravité | Constat | Correction |
|---|---|---|---|
| 30-161 s | **moyen** | Règle 7 : 26 trajets trop rapides (jusqu'à 1 122 px en 0,2 s, pointe 8 581 px/s : 66,1 s vers « Accepter », 79,5 s vers la boîte, 91,9 s, 95,3 s, 98,8 s, 120,3 s, 156,1 s…), 11 clics sans arrêt de 0,4 s | passe 1 : 26 ralentis à images répétées (+14,3 s) et 11 gels (+3,2 s) proposés par `proposer_ralentis.py` (`spec_v1.json`) |
| 79,5 / 120,3 / 123,8 s | **moyen** | après passe 1, trois trajets restent des **sauts** (800-1 100 px en 2-4 images : un ralenti répète les images mais garde le saut) | passe 2 (`spec_v2.json`) : 3 trajets recomposés avec `"sprite": "curseur"` et `"fond": "t0"`, contrôlés image par image (flèche seule, aucun fragment d'écran emporté) ; + 17 ralentis et 7 gels résiduels (+7,5 s), dont l'accepter de la correction (156,1 s, ×1,4) |
| 122,6-124,1 s | **moyen** | différence rouge / vert de la variable `{{annee}}` zoomée 1,5 s seulement | gel de lecture +1,2 s sur le plateau du zoom (la ligne reste ensuite lisible sans zoom 13 s) |
| 154,4-156,5 s | **moyen** | différence de la correction (jointure ajoutée, 10 lignes) zoomée 2,1 s | gel de lecture +1,5 s |
| après passes (sortie) 87,5 / 102,9 / 114,1 / 151,7 s | **moyen** (introduit par les ralentis) | un gel ou ralenti placé juste après le premier mot d'une réplique allonge l'image mais pas la voix : « je demande d'ajouter le panier moyen » finissait 2,3 s avant la frappe (blanc de 6,3 s ensuite), « J'accepte » 2,1 s avant le clic, « J'y saisis 2027 » 1,7 s avant la saisie, « Ouvrez le chat… » 1,2 s avant le clic | 10 morceaux de voix reposés sur leur geste (`deplacements_voix.txt`, `deplacer_voix_multi.py`, image copiée bit à bit) ; mesure `synchro.py` |
| sortie, dernière image | mineur (introduit) | `figer_ralentir.py` arrondit la durée à l'image inférieure : la dernière image du clip de fin disparaissait | `fin_exacte.py` : vidéo corrigée jusqu'au clip + les 96 dernières images d'origine |
| 161,0-180,0 s | — | carte « En résumé » : logo au motif officiel `..o../xooox/xxoxx/xoxox/xooox/..o..` de 161,63 à 179,93 s, fondus d'entrée (161,6-161,9) et de sortie (179,8-180,1) sans double image ni bavure ; 161,57-161,60 : grille à 4/255 de contraste (début du fondu), blocs de compression sans motif | aucune |
| 0-2,5 s / 180,1-182,9 s | — | miniature (petit logo correct) et clip de fin (vrai motif) | aucune |
| sortie 150,0-150,9 s | **moyen** (relecture indépendante) | liste « Type de variable » ouverte 0,9 s, ouverture et choix de « Nombre » à moins d'une seconde, sans voix | passe 3 (`spec_v3.json`) : gel +1,0 s liste ouverte, dans un silence |
| sortie 186,6-187,0 s | **moyen** (relecture indépendante) | après le dézoom, la main n'est arrêtée que 0,3 s sur « Accepter » (correction) | passe 3 : gel +0,4 s avant le clic, dans un silence |
| 33,5-34,3 s | mineur | le panneau « Sample Database » (référence des données) s'ouvre seul puis est refermé, sans commentaire de la voix | laissé (geste lent, 0,8 s) |
| zooms | mineur | flou de mouvement pendant les transitions de 0,5 s (`composer.py`, commun à toutes les vidéos) | laissé |
| 75-77, 66 s (avant) | mineur | après correction, « même raccourci » finit 1,25 s avant le clic dans la requête, « Je relis » 1,6 s avant « J'accepte » | laissés : la voix précède le geste dans le bon ordre, pause naturelle |
| 35,0 s | mineur | infobulle « En savoir plus sur vos données » visible 0,5 s en fondu après le clic | laissé (comportement de Metabase) |

### Voix, exactitude, mentions
- Transcription complète, aucun mot coupé ni perdu après correction ; aucun « Merci », aucune version, YouTube, URL,
  offre Cloud, Pro / Enterprise. « Relisez avant d'accepter » est transcrit « reliser » (homophone).
- Raccourcis dits = affichés : « Ctrl + Shift + i » (texte de l'éditeur vide), « Ctrl+E » (infobulle « Discuter avec
  Metabot (Ctrl+E) »), « Ctrl + entrée » (infobulle d'exécution) ; carte « Deux façons de lui parler » et récapitulatif
  identiques.
- Ce qui est dit est ce que l'écran montre : jointure trouvée seule (`INNER JOIN "PRODUCTS"`), panier moyen en vert,
  explication en 5 étapes, variable `{{annee}}` avec champ « Annee » et type « Nombre », 2027 → nouveaux chiffres,
  erreur `no such column: CATEGORY` → « Laissez Metabot le corriger » → jointure ajoutée → résultat.
- Blancs : le plus long après correction 4,4 s (attente de la réponse de l'IA, « ••• » à l'écran).

### Lisibilité du contenu (après)
| Contenu | Temps lisible (zoomé) |
|---|---|
| SQL proposé (génération) | ≈ 6,5 s |
| Différence « panier moyen » | ≈ 7 s |
| Explication dans le chat | ≈ 8 s |
| Différence de la variable | ≈ 2,9 s zoomé, puis la ligne reste à l'écran 13 s |
| Message d'erreur | ≈ 5 s |
| Différence de la correction | ≈ 4 s zoomé |

### Règle 7, mesure après correction (`vitesse_curseur.py --fps 10` sur v2)
Plus aucun saut ; restent 20 signalements, tous des morceaux de 0,2-0,5 s de trajets déjà ralentis (le relevé à 10 i/s
découpe un ralenti à images répétées en à-coups) ou de trajets recomposés, pointes 1 300-2 600 px/s au lieu de 8 581.
Le seul net (sortie 185,8 s, 919 px en 0,4 s) est la main qui sort du cadre zoomé vers « Accepter » : vérifiée à
30 i/s, mouvement continu ≈ 1,3 s, laissé.

## Relecture indépendante (sous-agent QA)
Opus, effort `high`, sur la version d'avant le déplacement des voix (rapport : [`avance-10/qa_independante.md`](avance-10/qa_independante.md)).
0 bloquant, 7 moyens, 9 mineurs. Traitement des moyens :
| N° | Constat | Suite |
|---|---|---|
| 1 | curseur saccadé dans les ralentis (5-8 images différentes par seconde, bonds de 100-250 px) | **laissé** : c'est le principe du ralenti à images répétées (pas d'interpolation qui déformerait l'interface) ; le remède serait de recomposer chaque trajet ralenti (sprite), avec le risque de fragments emportés sur un écran qui change ; noté pour l'outil |
| 2 | 185,4-186,6 s : arrêt de 0,3 s seulement avant « Accepter » | **corrigé** (gel +0,4 s) |
| 3 | zooms de 0,5 s avec flou de mouvement | **laissé** : transitions de `composer.py`, communes à toute la playlist |
| 4 | liste « Type de variable » ouverte 0,9 s, deux clics enchaînés | **corrigé** (gel +1,0 s) |
| 5 | « J'accepte » / « Et j'exécute » ≈ 2 et 1,5 s avant les clics | **déjà corrigé** dans la version suivante (voix reposées) ; vérifié à l'enveloppe |
| 6 | 0,4 s de fondu de la carte vers le clip de fin | **conforme** : fondu d'entrée de `ajouter_fin.py --depuis-carte`, identique à la version livrée ; les 84 images suivantes = clip |
| 7 | miniature fixe 2,13 s puis fondu jusqu'à 2,5 s | **conforme** : habillage commun (`habiller.py`), identique à la version livrée (écart ≤ 0,03 niveau) |
Mineurs : petits décalages voix / geste ≤ 1,3 s et gestes non commentés (fermeture du panneau de référence) : laissés.

## Écarts restants
- Mineurs listés ci-dessus (panneau de référence qui s'ouvre seul, flou des zooms, deux répliques ≈ 1,3-1,6 s avant
  leur geste) ; ralentis à images répétées visiblement saccadés (relecture n° 1, gardé comme moyen non corrigé).
- Intonations : non écoutées par une oreille humaine (contrôle sur transcription et niveau).
- Écarts connus de la fiche de livraison (SQL réel de l'IA, « Sample Database », message d'erreur SQLite en anglais,
  noms techniques dans le chat) : inchangés.

## Fichiers
- `avance-10/spec_v1.json`, `spec_v2.json`, `spec_v3.json` : passes de `figer_ralentir.py` ; `prop.json` : propositions de la passe 1 ;
  `deplacements_voix.txt` : morceaux de voix reposés (a0:a1:destination, instants de la vidéo après passe 2) ;
  `fin_exacte.py`, `synchro.py`, `voix_coupees.py` : scripts de cette QA.

## Pour le RETEX
- **Whisper `medium` dérive** (jusqu'à 2 s ici sur une voix à pauses découpées) : ne jamais découper ou déplacer une voix
  sur ses horodatages ; prendre les bornes de l'enveloppe (journal de `figer_ralentir.py`, `silencedetect`).
- **Un gel ou un ralenti qui tombe dans une réplique** (ou qui la chevauche au début) allonge l'image sans la voix : la
  fin de la phrase part en avance, et plusieurs passes cumulent l'écart (+2,3 s ici). Après chaque passe, mesurer
  l'avance réplique par réplique (`synchro.py` compose les deux passes) et reposer la voix sur le geste ; mieux, placer
  `ancres_fin` sur les répliques qui décrivent un clic.
- Un ralenti à images répétées ne corrige pas un saut de 2-4 images même ×3 : la passe 2 doit relever à 30 i/s
  (`--recomposer`) ; pour `proposer_ralentis.py` sur une vidéo déjà ralentie, recalculer `--decalage` par morceaux
  (instants du **scénario**) et les zooms, sans marge (une marge masque les sauts juste après un zoom).
- `figer_ralentir.py` perd la dernière image quand la durée tombe entre deux images : vérifier la fin animée image par
  image après chaque passe (`fin_exacte.py` recolle les 96 dernières images). Outil non modifié (correction générique
  possible : arrondir la durée de sortie au plus proche, ou tenir la dernière image).
- Ralentis ×2 à ×3 à images répétées : le curseur avance par bonds visibles (5-8 images distinctes / s). Piste
  générique : dans `figer_ralentir.py`, option qui interpole seulement le curseur (sprite) sur le fond répété.
- Le faux logo remplacé à la fusion est propre sur toute la carte ; aux deux premières images du fondu (contraste 4/255),
  la compression dessine des blocs qui ressemblent à un motif : mesurer la différence par point avant de conclure.
