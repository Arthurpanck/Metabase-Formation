# -*- coding: utf-8 -*-
"""Source unique du texte de « La carte arborescente dans Metabase » (création, prototype sous-titré sans voix).
(id, scène, texte, texte_oral ou None, plan à l'écran, durée mini des gestes en s)
Les « » citent des libellés visibles à l'écran (Metabase 0.65.9.2 FR, contrôle glossaire.py --ecran).
Chiffres lus à l'écran (base d'exemple, table Invoices, somme de Payment) : total 6 704 097,2 ; Basic 63,67 %,
Business 33,28 %, Premium 3,06 % ; Basic : US 517 519, RO 314 220, IT 300 740, MX 267 900 ; Premium seul : GT 40 862
(19,9 %), US 28 000 ; 134 pays ; camembert : « Autre » 36,46 %."""
PHRASES = [
 # ------------------------------------------------------------ accroche (accueil)
 (1, 'accroche', "D'où viennent nos revenus d'abonnement ? De quelle formule, et de quels pays ?", None,
  "page d'accueil, curseur au repos", 0),
 (2, 'accroche', "Trois formules, plus de cent trente pays : c'est un travail pour la carte arborescente. Construisons-la pas à pas.", None,
  "le curseur part vers « Nouveau » à la fin", 0),
 # ------------------------------------------------------------ construction (éditeur graphique)
 (3, 'construction', "« Nouveau », « Question », puis la base d'exemple et sa table « Invoices » : les factures d'abonnement.",
  "Nouveau, Question, puis la base d'exemple et sa table Invoïces : les factures d'abonnement.",
  "Nouveau › Question › Sample Database › Invoices", 6.2),
 (4, 'construction', "Dans « Résumer », je choisis une somme : celle de « Payment », le montant facturé.",
  "Dans Résumer, je choisis une somme : celle de Payment, le montant facturé.",
  "Choisissez une fonction ou une métrique › Somme de ... › Payment", 4.8),
 (5, 'construction', "Je regroupe d'abord par « Plan », la formule…", None,
  "Choisissez une colonne pour regrouper par › Plan", 2.8),
 (6, 'construction', "…puis par pays : dans « Account », la colonne « Country ».", "…puis par pays : dans Account, la colonne Country.",
  "+ › Account (déplier) › Country", 3.8),
 (7, 'construction', "L'ordre compte : le premier regroupement fera les grands blocs, le second les rectangles à l'intérieur.", None,
  "survol des pastilles Plan puis Account → Country", 0),
 (8, 'construction', "Je clique sur « Visualiser ».", None, "Visualiser", 1.8),
 # ------------------------------------------------------------ le problème
 (9, 'probleme', "Metabase propose des barres : plus de cent trente pays, trois couleurs… Illisible.", None,
  "barres groupées (209 lignes), survol de l'axe des pays", 0),
 (10, 'probleme', "Un camembert, alors ? Je l'essaie dans « Visualisation ».", None, "Visualisation › Camembert", 2.8),
 (11, 'probleme', "Il regroupe tous les petits pays dans une seule part grise : plus d'un tiers du total, noyé.", None,
  "survol de la part grise « Autre » (36,46 %)", 0),
 (12, 'probleme', "Je choisis donc « Carte arborescente », puis « Terminé ».", None, "Carte arborescente › Terminé", 2.9),
 # ------------------------------------------------------------ lecture
 (13, 'lecture', "Chaque rectangle a une surface proportionnelle à son montant. En haut, le total.", None,
  "survol d'un grand rectangle puis de « Total 6 704 097,2 »", 0),
 (14, 'lecture', "Les grands blocs sont les formules : « Basic » pèse près des deux tiers, « Business » un tiers, et « Premium », à peine trois pour cent.",
  "Les grands blocs sont les formules : Bésic pèse près des deux tiers, Business un tiers, et Prémium, à peine trois pour cent.",
  "survol des bandeaux Basic, Business, Premium", 0),
 (15, 'lecture', "À l'intérieur, les pays, du plus gros au plus petit : les États-Unis, la Roumanie, l'Italie, le Mexique…", None,
  "survol US, RO, IT, MX dans Basic", 0),
 (16, 'lecture', "Sur chaque rectangle, le montant, et sa part du total.", None, "survol de la valeur et du % de US", 0),
 (17, 'lecture', "D'un coup d'œil : la composition du tout, et les plus gros contributeurs.", None,
  "survol de US", 0),
 (18, 'lecture', "Les petits pays n'ont pas de libellé : au survol, une infobulle détaille tout le groupe, valeur par valeur.", None,
  "survol d'un petit rectangle de Basic : infobulle « Basic » (tous les pays, montant, % du groupe), puis sortie par le bas", 0),
 # ------------------------------------------------------------ exploration
 (19, 'exploration', "Le bandeau « Premium » est trop fin pour être lu ? Je clique dessus : la carte zoome sur cette formule.",
  "Le bandeau Prémium est trop fin pour être lu ? Je clique dessus : la carte zoome sur cette formule.",
  "clic sur le bandeau Premium → vue Premium seule", 0),
 (20, 'exploration', "Les pourcentages portent maintenant sur « Premium » seul. Et surprise : le Guatemala arrive en tête, devant les États-Unis.",
  "Les pourcentages portent maintenant sur Prémium seul. Et surprise : le Guatemala arrive en tête, devant les États-Unis.",
  "survol de l'en-tête Premium, puis GT, puis US", 0),
 (21, 'exploration', "Un clic sur un pays ouvre le menu habituel : voir les enregistrements, filtrer par cette valeur…", None,
  "clic sur GT → menu (Voir ces enregistrements, Zoom avant : Pays, Filtrer par cette valeur) ; survol ; Échap", 3.2),
 (22, 'exploration', "La flèche, en haut à gauche, ramène à la vue d'ensemble.", None, "clic sur ← Premium", 1.8),
 # ------------------------------------------------------------ réglages
 (23, 'reglages', "Côté réglages : l'engrenage, à côté de « Visualisation ».", None, "clic sur l'engrenage", 1.8),
 (24, 'reglages', "Onglet « Données » : le « Regroupement », le « Sous-regroupement » et la « Valeur ». Chaque formule a sa couleur, modifiable ici.", None,
  "survol Regroupement, Sous-regroupement, Valeur, pastille de Premium", 0),
 (25, 'reglages', "Et l'ordre compte vraiment : si je mets les pays en premier…", None,
  "Regroupement › Account → Country", 3.6),
 (26, 'reglages', "…j'obtiens plus de cent blocs multicolores, impossibles à comparer. Je reviens à « Plan ».", None,
  "survol de la carte multicolore ; Regroupement › Plan", 4.4),
 (27, 'reglages', "Onglet « Affichage » : les libellés et les valeurs, pour les catégories parentes comme pour les feuilles, c'est-à-dire les petits rectangles.", None,
  "onglet Affichage, survol des quatre interrupteurs", 3.0),
 (28, 'reglages', "Je masque les valeurs des feuilles : il ne reste que le nom des pays. Je les réaffiche, puis « Terminé ».", None,
  "clic sur « Afficher les valeurs des feuilles » (off), puis de nouveau (on) ; Terminé", 4.6),
 # ------------------------------------------------------------ limites
 (29, 'limites', "Quelques limites à connaître. Deux niveaux au maximum : un regroupement, et un sous-regroupement.", None,
  "carte arborescente, curseur sur un bandeau", 0),
 (30, 'limites', "Les valeurs négatives, une perte par exemple, sont retirées du graphique ; seul un petit triangle d'avertissement le signale.", None,
  "carte arborescente", 0),
 (31, 'limites', "Et l'œil juge mieux une longueur qu'une surface : pour comparer quelques valeurs proches, préférez les barres ; pour trois ou quatre parts, le camembert suffit.", None,
  "carte arborescente", 0),
 # ------------------------------------------------------------ conclusion
 (32, 'conclusion', "En résumé : la carte arborescente montre la part de chaque élément dans un tout, sur deux niveaux, même avec des dizaines de catégories.", None,
  "vue d'ensemble", 0),
 (33, 'conclusion', "Pensez-y dès qu'un camembert déborde, ou que vos barres n'en finissent plus.", None, "vue d'ensemble", 0),
]
