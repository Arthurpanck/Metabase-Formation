# Import CSV dans Metabase (Upload CSV) : ce que reconnait vraiment le code, et comment preparer un fichier Excel FR

Date de la recherche : 2026-12-09. Code lu : branche `master` de metabase/metabase au moment de la recherche (copies locales dans `/tmp/claude-0/s/835423792455/scratchpad/recherche_csv/src/`). La version exacte (0.65.8) n'a pas pu etre ciblee : on lit `master`, ce qui est tres proche mais pas garanti identique.

Legende : [CODE] = verifie dans le code source lu ; [DOC] = documentation officielle ; [ISSUE] = page GitHub lue ; [SUPPOSITION] = deduction a verifier par test.

Fichiers sources : `src/metabase/upload/types.cljc` (inference des types, regex), `src/metabase/upload/parsing.clj` (parseurs, dates, nombres, booleens), `src/metabase/upload/impl.clj` (separateur, encodage, noms de colonnes, taille). Il n'y a ni `types.clj` ni `upload.clj` dans master (404).

Limite d'acces : discourse.metabase.com est injoignable depuis la session (hote hors liste autorisee, `ENOTFOUND`). Aucun sujet du forum n'a pu etre lu. Les liens Discourse (ex. https://discourse.metabase.com/t/tests-and-remarks-on-csv-file-import/35206 et .../csv-import-data-type-problem-no-summation-possible/293034) ressortent d'une recherche web mais n'ont PAS ete ouverts : leur contenu est inconnu. Les corps des issues GitHub ont ete lus via la page web github.com (l'API GitHub etait bloquee).

## 0. Mecanisme general [CODE]

- Chaque cellule est testee contre une hierarchie de types, du plus specifique au plus general. Hierarchie (types.cljc) : `text > varchar-255 > {boolean, float > *float-or-int* > int > (*boolean-int*, auto-pk), datetime > date, offset-datetime}`.
- Le type d'une colonne est l'ancetre commun de toutes ses cellules non vides. Si les cellules sont melangees (ex. nombres et texte), la colonne remonte a `varchar-255` (si toutes <= 255 caracteres, `varchar-255? = (<= (count s) 255)`) sinon `text`. Un texte libre quelconque finit donc en varchar/text, jamais en erreur.
- IMPORTANT : l'inference porte sur TOUTES les lignes (`detect-schema` recoit `rows` en entier). Seule la detection du separateur utilise 10 lignes (`max-inferred-lines 10`). Donc il n'y a pas d'echantillon limite pour les types : une seule cellule "polluante" au bout du fichier change le type de toute la colonne.
- Les cellules vides ou blanches sont ignorees pour l'inference (`value->type` renvoie nil si `str/blank?`) et inserees comme NULL (`parse-rows`). Une colonne entierement vide devient `text`.
- Chaque cellule est `trim`ee avant test.

## 1. Un type de donnee apres l'autre

### 1.1 Dates [CODE : parsing.clj `local-date-patterns`, `local-date-formatter`]
Formats acceptes (analyse stricte, insensible a la casse) :
- ISO `uuuu-MM-dd` (ex. 2024-01-31)
- `MMM d uuuu`, `MMM d, uuuu`, `d MMM uuuu`, `d MMM, uuuu` (Jan 30 2000, 30 Jan 2000...)
- `MMMM d uuuu`, `MMMM d, uuuu`, `d MMMM uuuu`, `d MMMM, uuuu` (January 30, 2000)
- `EEEE, MMMM d uuuu` et `EEEE, MMMM d, uuuu` (Sunday, January 30, 2000)
- `EEE MMM dd uuuu HH:mm:ss 'GMT'Z (zzzz)` (export Google Sheets)

La doc officielle [DOC] ne cite que `yyyy-MM-dd` pour les dates ; le code en accepte plus (formats anglais avec nom de mois).
- NON accepte : `31/01/2024`, `31-01-2024`, `01/31/2024`, `31.01.2024`, `20240131`. Ces valeurs font retomber la colonne en texte (varchar). [CODE : absence de ces motifs ; aucune erreur, seulement repli en texte]
- Noms de mois : les motifs `MMM`/`MMMM` utilisent la locale par defaut du formateur (`DateTimeFormatter/ofPattern pattern` sans locale explicite). [SUPPOSITION] Ils reconnaissent donc les mois anglais (et ceux de la locale de la JVM, a tester), pas forcement "janv.", "fevrier". A verifier.
- L'issue #36800 (ouverte depuis dec. 2023) demande plus de formats (MM/DD/YYYY, etc.) : https://github.com/metabase/metabase/issues/36800 [ISSUE] -> aucun format jj/mm/aaaa n'est prevu ; pas de contournement dans l'issue.

### 1.2 Date + heure [CODE : `parse-local-datetime`, `parse-as-datetime`, `datetime-string?`]
- Detection d'un datetime : `(t/local-date-time (str/replace s \space \T))`, donc ISO uniquement : `yyyy-MM-ddTHH:mm`, `...:ss`, `...:ss.SSS` (et plus de S), avec `T` ou espace. Exemple : `2024-01-31 14:30` ou `2024-01-31 14:30:00`.
- Une colonne qui melange `2024-01-31` et `2024-01-31 14:30` devient `datetime` (date est enfant de datetime ; la date seule est lue a minuit via `parse-as-datetime`).
- `31/01/2024 14:30` : non reconnu -> texte. [CODE par absence]
- Offset datetime : `OffsetDateTime/parse` + formateur auxiliaire (`ISO_LOCAL_DATE_TIME` + offset). Accepte `Z`, `+HH`, `+HH:mm`, `+HH:mm:ss`, `+HHmm`, id de zone. Exemple : `2024-01-31T14:30:00+01:00`. Le `+HHMM` a ete ajoute suite a l'issue #43915 (fermee). Un melange datetime sans offset + avec offset remonte a `varchar-255` (offset-datetime n'a pas pour ancetre datetime). [CODE : hierarchie] 
- Datetime avec "AM/PM" ou heure "14h30" : non reconnu. [CODE par absence]
- Piege cote Excel : les dates Excel sont exportees "telles qu'affichees" (voir section 4), donc le format de cellule decide de tout.

### 1.3 Nombres entiers [CODE : types.cljc `int-regex`, `with-currency`, `with-parens`]
Regex (reglage par defaut `".,"`, point decimal, virgule milliers) : `\d[\d,]*` precede/suivi de monnaie optionnelle et de `-` optionnel, optionnellement entre parentheses. Exemples acceptes : `42`, `-42`, `1,234`, `(42)` (valeur negative, `has-parens?`).
- Zero en tete : `01234` correspond a `\d[\d,]*` -> type int -> parse en nombre -> le zero de tete est PERDU (1234). Aucun mecanisme pour forcer du texte. [CODE + SUPPOSITION sur le resultat exact a l'ecran, a tester]
- Tres grands entiers : parse en `biginteger` ; le type de colonne cote base est `bigint` selon le driver [SUPPOSITION].
- Colonne d'entiers qui contient `2.0` : `*float-or-int*` est coerce en int (`column-type->coercible-value-types`). Une valeur `105.5` fait passer la colonne en float. Doc : "100, 130, 105.5" peut echouer/mal etre devine ; conseil doc = mettre tout en `100.00`. [DOC, CODE]
- Une colonne qui ne contient que `0` et `1` devient BOOLEEN (voir 1.5), pas entier.

### 1.4 Decimaux / nombres francais [CODE : regex et `parse-plain-number`]
Le parsing depend du reglage d'instance Admin > Localisation > Nombres > "Style de separateur" (`number_separators`), lu par `get-settings` (defaut `".,"`). Il n'est PAS lie a la langue du fichier ni a l'utilisateur. Valeurs prises en charge : `"."`, `".,"` (defaut, US), `",."` (allemand : point milliers, virgule decimale), `", "` (francais : espace/espace insecable milliers, virgule decimale), `".’"` (suisse : apostrophe milliers, point decimal).
Regex float par style :
- `.,` : `\d[\d,]*(\.\d+)?`
- `,.` : `\d[\d.]*(\,[\d]+)?`
- `, ` (francais) : `\d[\d  ]*(\,[\d.]+)?`
- `.’` : `\d[\d’]*(\.[\d.]+)?`
Consequences :
- Instance avec reglage par defaut ET fichier a virgule decimale : `12,5` correspond a `\d[\d,]*` donc est lu comme ENTIER et parse par `NumberFormat` US : la virgule est un separateur de milliers -> 125. De meme `3,14` -> 314, `12,50` -> 1250. Aucune erreur, donnees fausses. [CODE (regex + NumberFormat US) ; resultat exact SUPPOSE, a tester]. Confirme dans l'esprit par l'issue #45171 (danois : `18500.00` lu comme 1850000) https://github.com/metabase/metabase/issues/45171 [ISSUE].
- Instance reglee sur "100 000,00" (`, `) avec fichier a virgule decimale : `1234,56` accepte et lu comme 1234.56. `1 234,56` accepte (espace remplace par U+00A0 avant `fr` NumberFormat). Mais un point decimal `1234.56` serait ... la regex `, ` accepte `[\d.]` apres la virgule seulement ; `1234.56` ne correspond pas -> repli texte [CODE, SUPPOSITION sur l'effet].
- Pas de reglage par fichier (issue #45171 ouverte, retitree, aucun responsable). Contournements cites : convertir le fichier au format d'affichage, ou regler l'instance sur le format du fichier. [ISSUE]
- Le reglage du format d'affichage est donc a coordonner AVANT l'import : c'est un parametre d'instance (admin). Impact sur toutes les futures imports.
- Les valeurs non parsables lors de l'insertion declenchent une erreur 422 ("is not a recognizable number" / "is not an integer").
- Un bug (issue #61854) faisait echouer l'upload en 500 avec le style `100'000.00`, corrige (PR #64300, jalon 0.56.9) https://github.com/metabase/metabase/issues/61854 [ISSUE].

### 1.5 Montants / monnaie [CODE : `currency-regex`]
- `currency-regex = #"[$€£¥₹₪₩₿¢\s]"` : donc `€`, `$`, `£`, `¥`, `₹`, `₪`, `₩`, `₿`, `¢` ET ESPACES (le `\s` fait partie de la classe).
- `with-currency` : `(monnaie|\s)? \s* -? (monnaie)? <nombre> \s* (monnaie)?`. Prevu : `$2`, `-$2`, `$-2`, `2€`, `2 €`.
- Avant parsing, `remove-currency-signs` supprime tous ces caracteres, ESPACES COMPRIS, de la chaine.
- Donc `1234,56 €` en instance FR/DE est un nombre (float) ; en instance US par defaut c'est l'entier 123456 (la virgule = millier) [SUPPOSITION a tester]. `1 234 €` : l'espace interne n'est tolere par la regex que pour le style `, ` ; en style `.,` la regex rejette l'espace interne (le `\s*` final ne couvre que la fin) -> texte [CODE ; a tester].
- `EUR`, `USD`, `CHF`, `Fr.`, `k€` : non reconnus -> texte. La monnaie est retiree : le type de colonne est un nombre, pas un type "monnaie" ; l'affichage en euro est a regler dans Metabase.
- Parentheses comptables `(1 234,56)` : negatif [CODE `has-parens?`].
- Le signe `-` apres le nombre (`50-`) : non reconnu. Le tiret typographique `−` (U+2212) : non reconnu [CODE par absence].

### 1.6 Pourcentages [CODE par absence]
- Aucune gestion du `%` ni dans `currency-regex` ni dans les regex numeriques. `50%`, `12,5 %` -> repli texte. [CODE par absence, a confirmer par test]
- Dans Excel, une cellule au format Pourcentage s'exporte "50%" (valeur affichee) ; preparer plutot une colonne decimale 0,5 (ou entiere 50 avec "(%)" dans l'en-tete).

### 1.7 Booleens [CODE : `parse-bool`, `boolean-string?`, `boolean-int-string?`]
- Vrai : `true|t|yes|y|1` ; faux : `false|f|no|n|0`, insensible a la casse. Rien en francais : `vrai`, `faux`, `oui`, `non`, `VRAI/FAUX` d'Excel FR -> texte (et `o`/`n` : `n` est faux mais `o` n'existe pas -> texte).
- Une colonne ne contenant QUE `0` et `1` est `*boolean-int*` -> concretise en BOOLEEN. Idem une colonne "Y"/"N", "T"/"F". Une colonne 0/1/2 devient entiere.
- Pas d'option pour refuser la detection (issue #41570, v0.47.7, fermee en 2025 : "no way to opt-out", contournements = masquer le champ dans un modele et recreer une colonne personnalisee, ou modifier le type en base) https://github.com/metabase/metabase/issues/41570 [ISSUE].
- Colonne melangeant booleens et entiers : corrige en 0.48 (issue #36629, PR #36641), repli attendu en texte https://github.com/metabase/metabase/issues/36629 [ISSUE].
- Excel FR exporte VRAI/FAUX pour les booleens : ils deviennent du texte.

### 1.8 Texte, codes (zeros en tete) [CODE]
- Tout ce qui n'est pas reconnu -> `varchar-255` (<=255 caracteres) ou `text`.
- Un code postal `75001` ou `01000` ou un SIRET numerique, un numero de telephone `0612345678` : detectes comme entier -> zeros perdus ; un telephone `06 12 34 56 78` avec espaces (style `.,`) -> texte ; `+33...` -> texte. Aucun moyen dans Metabase de forcer le texte. Contournement pratique SUPPOSE : preceder d'une lettre/prefixe (`FR-01000`), ou ajouter une valeur non numerique dans la colonne (fonctionne mais sale), ou formater en base apres coup. A tester. Je n'ai pas trouve d'issue sur ce sujet (la recherche GitHub "leading zeros" n'a rien renvoye).
- Colonnes mixtes nombre+texte : repli complet en texte.

### 1.9 Cellules vides
- Chaines vides ou blanches -> NULL [CODE `parse-rows`]. Colonne tout-vide -> text. "N/A", "NULL", "-" ne sont PAS des vides : ils forcent la colonne en texte ; `NA` dans une colonne numerique la rend texte. [CODE par absence]

## 2. Separateurs, encodage, en-tetes, limites

- Separateurs testes : `,` `;` tabulation `|` (`(def ^:private separators ",;\t|")`) [CODE]. Choix automatique sur les 10 premieres lignes : criteres par ordre = en-tete scinde en au moins 2 colonnes ; colonnes coherentes sur toutes les lignes ; pas plus de colonnes dans une ligne que dans l'en-tete ; nombre max de colonnes ; nombre de champs de l'en-tete ; sinon preference dans l'ordre `, ; tab |`. Une extension `tsv` force la tabulation. Introduit par l'issue #34325 (PR #40525, 0.50) https://github.com/metabase/metabase/issues/34325 [ISSUE] ; "use more lines" : #45295 (fermee). L'issue #34325 signale en juin 2025 un probleme d'Excel qui met des guillemets autour de lignes entieres quand un champ contient une decimale (non confirme comme corrige) [ISSUE].
- Piege separateur : un CSV `;` dont les nombres utilisent la virgule decimale et dont plusieurs lignes ont le meme nombre de `,` pourrait theoriquement etre pris en `,`. Le critere "coherence" + "max colonnes" devrait favoriser `;` si les lignes sont toutes coherentes, mais ce n'est pas garanti [SUPPOSITION : a tester].
- Extensions acceptees : `csv`, `tsv`, `txt` ou sans extension ; types MIME `text/csv`, `text/tab-separated-values`, `text/plain` [CODE `allowed-extensions`, `allowed-mime-types`]. Pas de `.xlsx`.
- Encodage : detection `UniversalDetector` ; accepte UTF-8, UTF-16/32 (BE/LE) et WINDOWS-1252 ; tout autre encodage detecte (ISO-8859-x, etc.) est traite comme UTF-8 [CODE `supported-charsets`, `detect-charset`]. BOM UTF-8 supprime (`clj-bom`). 
  - Excel FR "CSV (separateur : point-virgule)" = Windows-1252 : prevu par le code, mais la detection est heuristique : sur un petit fichier avec peu d'accents, risque de mauvaise detection -> caracteres corrompus (e.g. `Ã©`). [SUPPOSITION, a tester avec fichier court et accents e/e/a/c/œ/€]
  - Le symbole `€` existe en Windows-1252 (0x80) et en UTF-8 ; OK si detecte.
  - Issue #38300 : un fichier non UTF-8 a donne des caracteres illisibles ; reponse : "re-sauvegarder en UTF-8", fermee "not planned" en avril 2025 https://github.com/metabase/metabase/issues/38300 [ISSUE].
- Taille max : 50 Mo (`(* 50 1024 1024)`) [CODE `max-upload-size-bytes`] [DOC : "CSV files cannot exceed 50 MB"]. Un proxy (NGINX, 1 Mo par defaut) peut limiter plus bas en auto-hebergement [DOC]. Pas de limite de lignes trouvee dans le code lu. Un seul fichier par requete (`max-upload-part-count 2`, fichier + collection_id).
- En-tete : obligatoire (premiere ligne). Colonnes nommees : nom d'affichage = en-tete rogne, tronque a 254 octets, humanise ; vide -> `unnamed column`. Nom technique = `slugify` en minuscules, caracteres speciaux/accents translitteres ou supprimes, tronque selon la limite du SGBD ; vide -> `unnamed_column` [CODE `normalize-column-name`, `normalize-display-name`]. Doublons : suffixe `_2`, ` 2` etc. (`unique-name-generator`) [CODE].
- Colonne `_mb_row_id` : cle primaire auto-incrementee ajoutee en premiere colonne ; une colonne du CSV dont le nom normalise vaut `_mb_row_id` est supprimee [CODE `auto-pk-column-name`, `without-auto-pk-columns`] [DOC]. Une colonne "id" normale n'est pas touchee.
- Nom de table : nom du fichier translittere + `_yyyyMMddHHmmss`.
- Ajout (append) / remplacement : la doc exige memes noms de colonnes ; le code apparie par nom independamment de l'ordre et conserve le type existant sauf promotion autorisee ; sinon la 1re valeur incompatible declenche une erreur [CODE `match-column-names`, commentaire de `update-with-csv!`] [DOC]. Les valeurs nombreuses `2.0` sont coercees en int dans une colonne int.
- Bases supportees pour l'upload : PostgreSQL, MySQL, Snowflake, Redshift, ClickHouse (Cloud et mono-noeud) [DOC https://www.metabase.com/docs/latest/databases/uploads]. MySQL : `local_infile=ON` accelere l'upload.
- Permissions : acces "Can view" + "Create queries" sur le schema d'upload + Curate sur la collection [DOC].

## 3. Plaintes frequentes et liens (sources lues)

| Probleme | Lien | Etat |
|---|---|---|
| Plus de formats de dates (MM/DD/YYYY, mois en lettres) | https://github.com/metabase/metabase/issues/36800 | Ouverte (jan. 2026 : equipe "Gadget") |
| Format de nombres de l'upload = reglage d'affichage ; `18500.00` lu 1850000 en format danois | https://github.com/metabase/metabase/issues/45171 | Ouverte |
| Detection automatique du separateur (point-virgule Excel) | https://github.com/metabase/metabase/issues/34325 | Fermee (0.50) |
| Plus de lignes pour deviner le separateur | https://github.com/metabase/metabase/issues/45295 | Fermee (titre seulement lu) |
| Non UTF-8 : caracteres illisibles | https://github.com/metabase/metabase/issues/38300 | Fermee "not planned" |
| 0/1, Oui/Non -> booleen, pas de desactivation | https://github.com/metabase/metabase/issues/41570 | Fermee |
| Colonne booleen + entier | https://github.com/metabase/metabase/issues/36629 | Fermee (0.48) |
| Style `100'000.00` : erreur 500 | https://github.com/metabase/metabase/issues/61854 | Fermee (0.56.9) |
| +HHMM dans les fuseaux | https://github.com/metabase/metabase/issues/43915 | Fermee (titre) |
| Epic CSV Upload | https://github.com/metabase/metabase/issues/29561 | Fermee (titre) |

Forum Discourse : NON consulte (hote bloque). Pistes non verifiees : https://discourse.metabase.com/t/tests-and-remarks-on-csv-file-import/35206 ; https://discourse.metabase.com/t/csv-import-data-type-problem-no-summation-possible/293034. Le resume de recherche web (non verifie) evoque : consigne de "mettre les cellules au format point decimal" si la locale est anglaise, et "le separateur de champ doit etre la virgule" (probablement ancien, avant la detection du `;` de 0.50).

## 4. Conseils generiques Excel FR -> CSV [SUPPOSITIONS de bonnes pratiques + CODE]
(Non sourcees sur la doc Microsoft ici : connaissances generales, a tester.)
1. Excel exporte les valeurs telles qu'AFFICHEES (format de cellule) : verifier l'affichage avant export (un 31/01/2024 reste 31/01/2024 ; un montant "1 234,56 €" reste tel quel).
2. Enregistrer sous "CSV UTF-8 (delimite par des virgules)" (UTF-8 avec BOM, pris en charge) : meme en Excel FR, le separateur reel est souvent le point-virgule (selon le parametre regional Windows) ; Metabase detecte `;`. "CSV (separateur : point-virgule)" = Windows-1252 : accepte mais detection heuristique.
3. Dates : creer une colonne texte/format personnalise `aaaa-mm-jj` (ou `aaaa-mm-jj hh:mm:ss`) ; ne pas laisser `jj/mm/aaaa` (devient texte). Astuce : `=TEXTE(A2;"aaaa-mm-jj")` puis copier/collage valeurs. Attention aux mois en lettres FR : non garanti.
4. Nombres : sans separateur de milliers, sans symbole, avec la virgule decimale seulement si l'instance est reglee sur le style `",."` ou `", "` (a demander a l'admin). Sinon convertir en point decimal (format de cellule "Nombre" sans espace + remplacement `,`->`.`, ou parametres regionaux d'Excel).
5. Montants : colonne numerique sans `€` ; mettre l'unite dans l'en-tete ("Montant (EUR)").
6. Pourcentages : stocker en nombre (0,125 ou 12,5) avec l'unite dans l'en-tete.
7. Booleens : utiliser `true/false` ou `oui` -> remplacer par `yes/no`/`1/0` ; eviter 0/1 si on veut conserver des chiffres.
8. Codes (CP, SIRET, tel) : prefixer par du texte ou prevoir un traitement apres import ; ne pas compter sur les zeros de tete.
9. Une seule ligne d'en-tete, noms uniques, pas de cellules fusionnees, pas de lignes de total, pas de ligne vide en tete ; ne pas nommer une colonne `_mb_row_id`.
10. Dans une colonne numerique, aucune cellule texte ("n/c", "-", "NA") : laisser vide.
11. Fichier < 50 Mo.

## 5. Hypotheses a verifier par test (pour chaque, resultat attendu d'apres le code)

Dates
- H1 : `31/01/2024` -> texte (varchar). Attendu : oui.
- H2 : `2024-01-31` -> date. Attendu : oui. `2024-01-31 14:30` -> datetime. `2024-01-31T14:30:00+01:00` -> offset datetime.
- H3 : colonne mixte `2024-01-31` + `2024-02-01 10:00` -> datetime.
- H4 : `31 January 2024` -> date ; `31 janvier 2024`, `31 janv. 2024` -> ? (depend de la locale de la JVM, probablement texte).
- H5 : `1/2/2024` (ambigu) -> texte.
- H6 : cellule Excel date formatee `2024-01-31` (format personnalise) -> exportee telle quelle -> date.
Nombres (tester sous chaque reglage Admin > Localisation > Nombres : `100 000,00` / `100.000,00` / `100,000.00`)
- H7 : instance par defaut, `12,5` -> ? (attendu : entier 125 !). `12,50` -> 1250 ? `3,14` -> 314 ?
- H8 : instance `100 000,00` : `12,5` -> float 12.5 ; `1 234,56` -> 1234.56 ; `1234.56` -> texte ?
- H9 : instance `100.000,00` : `1.234,56` -> 1234.56 ; `1 234,56` -> texte ?
- H10 : `1 234,56 €` -> ? (par defaut : texte ou 123456 ? ; en style FR : float).
- H11 : `1234,56€` et `€1234,56` et `-1234,56 €` et `(1234,56)`.
- H12 : `50%` et `12,5 %` -> texte ?
- H13 : `007` / `01000` -> int sans zeros ? Que devient `06 12 34 56 78` ? Et `+33612345678` ?
- H14 : colonne `1,0,1,1` -> booleen ; `Y/N` -> booleen ; `VRAI/FAUX` -> texte ; `oui/non` -> texte ; colonne `0/1/2` -> int.
- H15 : cellules `NA`, `-`, `n/c` dans une colonne numerique -> texte.
Separateur / encodage
- H16 : fichier `;` avec decimales a virgule (donc `12,5` dans les cellules) -> separateur `;` correctement detecte ? Cas dangereux : 2 colonnes seulement, ou en-tete sans `;`.
- H17 : Excel "CSV (separateur : point-virgule)" Windows-1252 avec `é à ç œ €` : court (10 lignes) vs long (1000 lignes) -> accents corrects ? `œ` et `€` en particulier.
- H18 : "CSV UTF-8" avec BOM -> en-tete 1re colonne propre (pas de caractere BOM).
- H19 : en-tetes avec accents/espaces/majuscules/apostrophes ("Date de commande", "Montant TTC (€)", "Qté") -> noms d'affichage et techniques ; deux colonnes de meme nom ; en-tete vide ; colonne `id` ; colonne `_mb_row_id`.
- H20 : fichier 49 Mo OK, 51 Mo refuse ; une cellule > 255 caracteres -> `text`.
- H21 : append : un fichier avec `12,5` a un tableau float existant ; reglage d'instance modifie entre deux imports.
- H22 : colonne vide entiere -> text ; cellule `" "` (espace) -> NULL.
