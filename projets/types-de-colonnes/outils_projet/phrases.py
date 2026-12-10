# -*- coding: utf-8 -*-
"""Source du storyboard de « Les types de colonnes dans Metabase » (création originale, sans vidéo d'origine).
(scène, texte FR (sous-titre, futur texte de la voix), plan à l'écran, durée mini des actions en s).
Les « » marquent des libellés visibles à l'écran (contrôle glossaire.py ... --ecran)."""
PHRASES = [
 # ---------------------------------------------------------------- accroche : table Orders
 ('accroche', "Dans Metabase, chaque colonne a un type. C'est lui qui décide des filtres proposés, des calculs possibles, "
              "du graphique, et même de l'affichage.",
  "table Orders (Sample Database) ; le curseur passe sur les en-têtes Total, Created At, Product ID", 0),
 ('accroche', "En fait, une colonne a deux types : son type de données et son type sémantique. Voyons-les tour à tour.",
  "même table, le curseur revient au centre", 0),
 # ---------------------------------------------------------------- type de données : icônes et filtres
 ('donnees', "Le type de données vient de votre base : texte, nombre, date, ou booléen, c'est-à-dire vrai ou faux.",
  "clic sur « Filtre » : liste des colonnes d'Orders avec leur icône", 0),
 ('donnees', "Une icône le montre devant chaque colonne : un dièse pour les nombres, un calendrier pour les dates.",
  "zoom sur la liste ; survol de Subtotal (#), puis Created At (calendrier)", 0),
 ('donnees', "Et il adapte le filtre. Sur un nombre, comme Total : « Entre », avec un minimum et un maximum.",
  "clic sur Total : opérateur « Entre », champs Min / Max", 4.5),
 ('donnees', "Sur une date : des raccourcis, comme les « 30 derniers jours ».",
  "retour à la liste, clic sur Created At : raccourcis ; survol de « 30 derniers jours »", 4.0),
 ('donnees', "Sur un texte, comme l'e-mail d'un compte : « Contient », « Commence par », « Se termine par »…",
  "coupe : table Accounts ; « Filtre » → Email ; ouverture de la liste des opérateurs (« Est ») ; survol de Contient, Commence par, Se termine par", 6.0),
 ('donnees', "Et sur un booléen : simplement « Vrai » ou « Faux ».",
  "Échap, « Filtre » → Active Subscription : boutons Vrai / Faux", 4.0),
 # ---------------------------------------------------------------- type de données : calculs et regroupements
 ('calculs', "Le type de données décide aussi des calculs : « Somme de » ne propose que des colonnes numériques.",
  "coupe : table Orders ; « Résumer » → clic sur « Nombre » → « Somme de ... » : liste réduite aux colonnes #", 6.0),
 ('calculs', "Pour regrouper, une date se découpe : par jour, par semaine, par mois, ou par année.",
  "Échap ; dans « Regrouper par », survol de Created At, clic sur « par mois » : liste des granularités", 5.0),
 ('calculs', "Et regroupée par mois, elle donne d'emblée une courbe.",
  "clic sur « Mois » : courbe du nombre de commandes par mois", 3.5),
 # ---------------------------------------------------------------- type sémantique : affichage, liens, cartes
 ('semantique', "Le type sémantique, lui, dit ce que contient la colonne : un montant, un e-mail, une ville, un identifiant…",
  "coupe : table Orders", 0),
 ('semantique', "Il change l'affichage. Discount est une remise, donc un montant : son en-tête porte le dollar.",
  "zoom sur les en-têtes ; survol de « Discount ($) » : sa fiche indique « Remise »", 0),
 ('semantique', "Product ID est une clé étrangère : son en-tête l'indique au survol. Ici, Metabase affiche le nom du produit, "
                "et un clic ouvre sa fiche.",
  "survol de l'en-tête Product ID : fiche « Clé étrangère » ; clic sur un produit → menu → « Afficher les détails » : fiche du produit", 12.5),
 ('semantique', "Dans People, l'e-mail devient un lien, et la longitude s'écrit en degrés.",
  "coupe : table People ; survol d'un e-mail (lien), puis d'une longitude (… ° W)", 4.0),
 ('semantique', "Et State est un État : regroupez par State, et Metabase dessine directement la carte.",
  "« Résumer » → Regrouper par State : carte des États-Unis", 5.0),
 # ---------------------------------------------------------------- modifier le type (administration)
 ('modifier', "Mais Total, lui, n'a aucun type sémantique : pas de dollar dans son en-tête. Corrigeons cela.",
  "coupe : table Orders ; zoom sur les en-têtes Total et Discount ($)", 0),
 ('modifier', "Les administrateurs le font dans « Métadonnées des tables » : table Orders, champ Total.",
  "coupe : administration, « Métadonnées des tables » ; clic sur Orders, puis sur Total", 5.0),
 ('modifier', "Le type de données, DOUBLE PRECISION, vient de la base. Le type sémantique, lui, se choisit : « Devise ».",
  "survol du type de données ; clic sur « Type sémantique », saisie « Dev », clic sur « Devise »", 6.0),
 ('modifier', "Et une date stockée en texte ? Ce même écran sait la convertir : « Convertir en un type de données spécifique ».",
  "survol de l'interrupteur « Convertir en un type de données spécifique » (pas de clic)", 0),
 ('modifier', "Retour aux commandes : Total affiche maintenant le dollar, pour tout le monde.",
  "coupe : table Orders, en-tête « Total ($) » ; survol", 0),
 # ---------------------------------------------------------------- récapitulatif
 ('recap', "En résumé : le type de données décide des filtres et des calculs ; le type sémantique, de l'affichage, des liens et des cartes.",
  "carte récapitulative fixe (deux colonnes : type de données / type sémantique)", 0),
 ('recap', "Si une option manque, ou qu'une valeur s'affiche mal, regardez d'abord le type de la colonne.",
  "même carte", 0),
]

# texte LU par la synthèse quand il diffère du texte affiché (sous-titres, contrôle glossaire) : id -> texte_oral
ORAL = {
 19: "Le type de données, double précision, vient de la base. Le type sémantique, lui, se choisit : « Devise ».",
}
