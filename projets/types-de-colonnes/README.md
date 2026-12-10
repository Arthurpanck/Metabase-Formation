# Création originale « Les types de colonnes dans Metabase » (`types-de-colonnes`)

**Proposition à valider.** Livrée : `videos_fr_entreprise/_refontes/types-de-colonnes/video.mp4` (183 s, 1920×1080,
Metabase **0.65.9.2** FR, mode clair, compte administrateur neuf), **muette, sous-titres français incrustés**, sans motion
design, comme demandé. Sous-titres aussi en `.srt` à côté, et la fiche YouTube proposée dans `fiche.json`. Le doublage
ElevenLabs (voix Clémence) sera fait si l'utilisateur le valide : le texte est déjà écrit pour être dit (voir plus bas).

Pas de vidéo d'origine : **le texte fait le tempo** (14 caractères/s, débit de lecture d'un sous-titre et débit habituel de
Clémence). Scénario écrit d'après la doc `doc_fr/data-modeling/metadata/semantic-types.html` et des sondes Playwright de
l'interface 0.65.9.2.

| Fichier | Rôle |
|---|---|
| `outils_projet/phrases.py` | les 23 répliques (scène, texte FR, plan à l'écran, durée mini des actions) : **source du texte** |
| `outils_projet/storyboard.py` → `storyboard.json`, `script_fr.json` | créneaux (14 car./s, 0,6 s entre répliques, 1 s aux changements de scène) |
| `outils_projet/sous_titres.py` → `sous_titres_fr.json` | blocs de 2 lignes de 42 car. au plus, espaces insécables (« », :, ?), libellés cités jamais coupés |
| `outils_projet/montage.py` | zooms à point fixe et carte récapitulative → `config.json > montage` |
| `outils_projet/temps.py` | (repris de `sql-ordre-cte-decoupage`) recalage sur la voix réelle si le doublage est validé |
| `cartes.py` → `cartes/recap.png` | carte récapitulative fixe (type de données / type sémantique) |
| `preparer_donnees.py` | rien à créer ; `--reset` remet `Orders.Total` sans type sémantique (la prise le passe en « Devise ») et vérifie les autres types montrés |
| `scenes.js` | Orders (accroche) → « Filtre » par type → Accounts (texte, booléen) → « Résumer » → en-têtes, clé étrangère → People (lien, degrés, carte) → « Métadonnées des tables » : Total → « Devise » → « Total ($) » |

## Refaire

```bash
outils/metabase/demarrer_metabase.sh && (cd outils/metabase && python3 configurer_metabase.py --langue fr)
Xvfb :99 -screen 0 2400x1600x24 -nolisten tcp &
P=projets/types-de-colonnes; W=travail/types-de-colonnes
python3 $P/outils_projet/storyboard.py && python3 $P/outils_projet/sous_titres.py && python3 $P/outils_projet/montage.py && python3 $P/cartes.py
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --debug --explore --dbg $W/ecran          # test à vide (contexte écran + glossaire)
python3 outils/i18n/glossaire.py verifier $P/sous_titres_fr.json $P/storyboard.json --ecran $W/ecran   # 0 bloquant
python3 $P/preparer_donnees.py --reset && (cd outils/metabase && python3 nouvel_utilisateur.py ../../$P)
DISPLAY=:99 node outils/enregistrement/moteur.js $P --record $W/raw.mkv
python3 outils/montage/sous_titres.py $P/sous_titres_fr.json $W/st.ass $W/st.srt --taille 50
python3 -c "print(float(open('$W/raw.mkv.t0').read())+0.2)" > $W/raw.t0corr
python3 outils/montage/rendu_parallele.py --projet $P --raw $W/raw.mkv --t0 $W/raw.t0corr --ass $W/st.ass --sortie $W/rendu.mp4
```

## Si le doublage est validé

1. Voix Clémence (`config.json > voix`), une réplique par génération, texte de `script_fr.json` sans les « », test sur la
   réplique 1 d'abord (CLAUDE.md). Environ 2 250 caractères.
2. `outils_projet/temps.py <clips>` écrit `temps.json` (instants réels et mots horodatés) : `scenes.js`, `montage.py` et
   `sous_titres.py` le lisent d'eux-mêmes ; refaire la prise et le rendu avec `--audio`, sans `--ass` si les sous-titres
   ne doivent plus être incrustés.
3. Habillage commun (miniature + carte de fin) : `outils/montage/habiller.py … --mode remplacer` (fin sur la carte
   récapitulative), voir `videos_fr_entreprise/_refontes/HABILLAGE.md`.

## Écarts et choix

- Les noms de tables et de colonnes de la base d'exemple restent en anglais (Orders, Total, Created At…), comme à l'écran.
- Formats de l'instance non francisés (« 37.65 », « février 11, 2028, 9:40 PM »), comme dans les autres vidéos de la série.
- Les fiches d'en-tête et les descriptions des champs de la base d'exemple sont en anglais (« The total billed amount. »).
- Le compte filmé est administrateur (la dernière scène ouvre l'administration) ; la voix précise que seuls les
  administrateurs règlent les types dans « Métadonnées des tables ».
- Boutons Metabot masqués (hors sujet).
- Le nom du produit affiché à la place de Product ID vient d'un réglage de la base d'exemple (valeurs d'affichage) :
  le texte dit « Ici, Metabase affiche… », pas « donc ».
- Notifications (« enregistré ») et onglet d'administration « IA » masqués (`MASQUES`) ; pied de page Metabase
  « Affichage des 2,000 lignes premiers » laissé tel quel (traduction de Metabase).

## Contrôle qualité (10 décembre 2026)

QA indépendante de la v2 : 2 bloquants, 7 à corriger, 11 mineurs ; tous traités dans la v4 (rendu livré), sauf M9
(textes anglais de la base d'exemple) et M4 (« Aucun type spécial » sur la fiche d'en-tête, texte jugé acceptable).
Règles retenues pour ce projet :
- un survol montre ce que dit le texte, jamais le contraire (Subtotal « Aucun type spécial » à « un montant ») ;
- dans la liste « Filtre », la ligne survolée remplace son icône par ⓘ : on survole la ligne VOISINE de celle dont on parle ;
- le curseur se gare hors des cellules (`REPOS_O`, à droite de Quantity), sinon une cellule reste surlignée ;
- un menu s'ouvre en plan large (le zoom sort avant le clic) ; une page qui charge est absorbée par un `anchor` posé
  après son chargement, et la réplique est allongée (durée mini 12,5 s) pour laisser la fiche ≥ 2 s à l'écran ;
- sous-titres : coupure équilibrée sur 2 lignes (de préférence après une ponctuation), apostrophes typographiques,
  fin bornée à la coupe vers le plan suivant.
