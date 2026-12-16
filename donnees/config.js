/* Réglages et textes du site. À modifier ici, sans toucher au code.
   Les contenus de formation (leçons, missions, vidéos, doc) sont dans donnees/formation.js. */
window.CONFIG = {
  /* Adresse du Metabase des agents. « Ouvrir Metabase » ouvre toujours le même onglet nommé « metabase ».
     Si elle est vide, le site la demande une fois et la garde dans le navigateur. */
  metabase_url: "https://metabase-dtz-dev.air.grandlyon.fr/",

  /* Dossier de la documentation française, relatif à la racine du site. */
  doc_racine: "doc/",

  accueil: {
    surtitre: "Métropole de Lyon · formation interne",
    titre: "Bienvenue dans la formation Metabase de la Métropole de Lyon",
    presentation: "Une formation à distance pour apprendre à interroger nos données avec Metabase, à ton rythme : des vidéos courtes, des exercices pour pratiquer et la documentation toujours à portée de main.",
    deux_ecrans_titre: "Idéalement, avec deux écrans",
    deux_ecrans_texte: "Metabase d’un côté, la formation et ses vidéos de l’autre : tu regardes, puis tu refais les gestes. Un seul écran ? La mission peut flotter par-dessus Metabase."
  },

  /* Les parcours sont cumulatifs : on part toujours de la première vidéo ; débutant = la playlist Débutant,
     intermédiaire = Débutant + Intermédiaire, avancé = les trois playlists. */
  parcours: [
    { id: "debutant", titre: "Débutant", libelle: "Parcours débutant",
      description: "Les bases : explorer, filtrer, résumer, faire des graphiques et des tableaux de bord." },
    { id: "intermediaire", titre: "Intermédiaire", libelle: "Parcours intermédiaire",
      description: "Tout le débutant, puis les calculs, les jointures, les modèles et les graphiques avancés." },
    { id: "avance", titre: "Avancé", libelle: "Parcours avancé",
      description: "Toute la formation : l’intermédiaire, puis le SQL, l’IA et les transformations." }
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
  }
};
