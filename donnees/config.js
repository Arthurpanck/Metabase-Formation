/* Réglages et textes du site. À modifier ici, sans toucher au code.
   Les contenus de formation (leçons, missions, vidéos, doc) sont dans donnees/formation.js. */
window.CONFIG = {
  /* Adresse du Metabase des agents. « Ouvrir Metabase » ouvre toujours le même onglet nommé « metabase ».
     Si elle est vide, le site la demande une fois et la garde dans le navigateur. */
  metabase_url: "https://metabase.projets.erasme.org/",

  /* Dossier de la documentation française, relatif à la racine du site. */
  doc_racine: "doc/",

  accueil: {
    surtitre: "Métropole de Lyon · formation interne",
    titre: "Bienvenue dans la formation Metabase de la Métropole de Lyon",
    presentation: "Une formation à distance pour apprendre à interroger nos données avec Metabase, à ton rythme : des vidéos courtes, des exercices pour pratiquer et la documentation toujours à portée de main.",
    deux_ecrans_titre: "Idéalement, avec deux écrans",
    deux_ecrans_texte: "Metabase d’un côté, la formation et ses vidéos de l’autre : tu regardes, puis tu refais les gestes. Un seul écran ? La mission peut flotter par-dessus Metabase."
  },

  /* Un parcours = une playlist PeerTube (niveau_parcours des leçons). */
  parcours: [
    { id: "debutant", titre: "Débutant", libelle: "Parcours débutant",
      description: "Les bases : explorer une table, filtrer, résumer, faire des graphiques, construire et partager un tableau de bord." },
    { id: "intermediaire", titre: "Intermédiaire", libelle: "Parcours intermédiaire",
      description: "Les colonnes personnalisées, les jointures, les modèles et les métriques, les graphiques avancés et les tableaux de bord interactifs." },
    { id: "avance", titre: "Avancé", libelle: "Parcours avancé",
      description: "Les questions SQL, les filtres et paramètres SQL, les extraits, Metabot en SQL et les transformations." }
  ],

  /* Niveau d'aide dans les exercices. « sans » masque les exercices partout. */
  aides: [
    { id: "pas", titre: "Pas à pas", description: "Chaque clic est écrit.", libelle: "Exercices pas à pas" },
    { id: "indices", titre: "Avec indices", description: "Les étapes ; les clics si besoin.", libelle: "Exercices avec indices" },
    { id: "auto", titre: "En autonomie", description: "L’objectif et des indices.", libelle: "Exercices en autonomie" },
    { id: "sans", titre: "Sans exercices", description: "Juste les vidéos et la doc.", libelle: "Sans exercices" }
  ],

  messages: {
    erreur_generique: "Pas tout à fait. Relis l’objectif et réessaie.",
    erreur_decimales: "Presque : il reste des décimales. Donne le nombre entier qu’affiche Metabase, arrondi à l’unité comme le demande la question.",
    erreur_choix: "Pas tout à fait, réessaie.",
    bravo: "Bravo, c’est la bonne réponse.",
    parcours_fini: "Bravo, c’est la bonne réponse, et tu as terminé le {parcours} !",
    accueil_fini: "Tu as terminé le {parcours} : les {n} leçons. Bravo ! Tu peux passer au parcours suivant, ou revoir une leçon quand tu veux.",
    accueil_tout_fini: "Tu as terminé le {parcours} : les {n} leçons. Bravo, tu as fait le tour de la formation ! Tu peux revoir une leçon quand tu veux.",
    note_video: "Le passage démarre au bon moment. L’exercice reste à sa place.",
    pied: "Exercices rejoués et vérifiés sur la base d’exemple (Sample Database) de Metabase 65.10, la version de l’instance de la Métropole. La documentation est une traduction non officielle de la doc Metabase 65."
  }
};
