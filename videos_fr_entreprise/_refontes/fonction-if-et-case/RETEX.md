# RETEX — refonte L2 « Fonction if dans Metabase : des conditions, et le lien avec case »

Source : `videos_fr_entreprise/2-intermediaire/05 - Fonction if dans Metabase - des conditions comme dans Excel.mp4`
(32,3 s, projet `projets/conditional-expressions-with-if/`). Livrable : `video.mp4` (112,7 s). Projet :
`projets/fonction-if-et-case/` (scenes.js, minutage.json, script_fr.json, cartes.py, config.json).

## Décision : tout refilmer plutôt que remonter
L'ancienne vidéo faisait 32 s, dont 7,5 s de carte de titre (miniature interdite par la refonte) et la phrase jugée
gênante ; la demande (montrer en quoi if est un raccourci de case, second exemple) ajoutait plus de 70 s. Une prise
neuve en Metabase 0.65.8 donne une vidéo homogène ; aucun passage de l'ancienne n'est réutilisable sans rupture
d'interface (0.65.6.1).

## Contenu
- Partie 1 : formule if existante lue au curseur (pointage de mots dans CodeMirror, repris de l'ancien projet), aperçu.
- Partie 2 : la même formule **tapée avec case** (fermetures automatiques de CodeMirror recouvertes par la frappe :
  le texte final est exact), deux colonnes identiques dans l'aperçu, puis carte « La même fonction » : if et case
  alignés sur la parenthèse, seul le nom change (« même syntaxe, même résultat, if est plus court à écrire »).
  Conforme à la documentation (`case (alias if)`, « if et case fonctionnent exactement de la même façon ») et à l'aide
  de l'autocomplétion de Metabase (« Alias de if() » / « Alias de case() »), visible pendant la frappe.
- Partie 3 : `if([Total] >= 100, "Grande", [Total] >= 50, "Moyenne", "Petite")` tapé, aperçu (valeurs vérifiées par
  la QA sur 6 lignes) ; « la première condition vraie l'emporte, pas besoin d'imbriquer plusieurs SI ».
- Cartes : plan, 3 sections, comparaison, résumé (style des cartes de la refonte CSV). Zooms ×1,5 à point fixe
  sur le popover pendant la lecture et la frappe.

## Prononciation de « case »
- 3 graphies testées sur une phrase courte (90 caractères au total) : seule « kéïce » est transcrite « case » par
  Whisper small et medium (« kèïss », « keïss » → « caisse » en small).
- Même avec « kéïce », le rendu varie selon le contexte : « Nommons-la Statut avec kéïce » → « caisse » ; « ou kéïce »
  → « KC » ; « Avec kéïce, c'est… » → « KSA » ; « le lien entre if et kéïce » → « cases » (deux syllabes, relevé par
  la QA sur le signal). Corrections : phrases reformulées (case jamais en fin de groupe après « avec » / « ou »),
  clip coupé quand la fin de phrase seule posait problème, réplique du plan reformulée sans « case ».
- Règle retenue : **vérifier chaque occurrence d'un mot anglais par Whisper medium sur le clip seul**, et préférer
  « la fonction kéïce » (contexte où il est stable).

## Pièges
| Symptôme | Solution |
|---|---|
| Après l'ajout d'une colonne, l'aperçu affiche « Actualiser » au lieu des lignes | cliquer « Actualiser » s'il est visible, sinon le bouton lecture de l'étape |
| Bouton « + » d'une étape de colonnes personnalisées sans nom accessible | `pastille.locator('xpath=ancestor::*[.//*[@aria-label="add icon"]][1]').getByLabel('add icon')` |
| `assembler_voix.py` accélère la dernière réplique (tempo 1,07) | il garde 1,5 s de marge avant `montage.duree` : prendre une durée plus longue puis couper la vidéo rendue à « dernière parole + 0,5 s » |
| Écran figé 6 s pendant l'introduction (QA) | survols de la colonne existante et de la table pendant la première réplique |

## Chiffres
ElevenLabs : 17 répliques (1 355 caractères), test de 3 graphies (90), 4 régénérations à texte changé
(≈ 370 caractères) ; ≈ 1 815 caractères. Prises : 2 (la 2ᵉ après la QA). QA Opus 5.5 `high` : 1 bloquant
(« cases »), 3 à corriger, tous traités.
