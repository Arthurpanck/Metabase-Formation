# RETEX — Refonte R5 « Documents Metabase : créer, enrichir et partager un rapport » (`documents-metabase-debutant`)

Création originale qui remplace `2-intermediaire/25 - Documents Metabase - raconter vos données avec texte et graphiques.mp4`
(102,6 s, traduction de la vidéo 075) et passe dans la playlist **Débutant**. Projet : `projets/documents-metabase-debutant/`
(copie adaptée de `new-in-metabase-57-metabase-documents`, inchangé). Metabase **0.65.8** FR, édition libre, thème clair.
Voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy). Livrée sans miniature d'ouverture ni carte de fin.

## Ce que demandait l'utilisateur, et la réponse
| Retour | Réponse dans la vidéo |
|---|---|
| Montrer au début comment on crée un document | partie 2 dès 1:01 : « Nouveau » → « Document », titre, texte, « / » → « Graphique », « Sauvegarder » → choix de la collection ; la carte « plan » annonce d'emblée les 4 parties |
| À quoi ça sert ? imprimer / exporter ? partager ? abonner ? | partie 1 (rapport d'exemple + diapositive « Document ou tableau de bord ? ») ; partie 4 montre chaque usage à l'écran : collection (accès des collègues), commentaire + mention (e-mail), « Imprimer le document » (vraie boîte d'impression, destination « Fichier PDF »), « Télécharger les résultats » d'un graphique, « Créer un lien public » + vue sans compte ; diapositive « Et l'abonnement ? » : pas d'abonnement à un document → abonnement à un tableau de bord ou alerte sur une question |
| Sections, niveau débutant | carte « plan », 4 cartes de section numérotées, récapitulatif en 4 lignes |
| Garder ce qui est bon | le rapport d'exemple du T4 (données de 075), la construction d'un graphique sur place (« Nouveau graphique » → « Nouvelle Question »), le commentaire avec mention |

## Vérifié dans la version filmée (sondes Playwright, doc_fr, metabase.com, issues GitHub)
- Menu « … » du document : Imprimer le document, Créer un lien public, Déplacer, Dupliquer, Favori, Historique, Déplacer vers la corbeille.
- Menu « … » d'un graphique : Commentaire, Ajouter un texte d'accompagnement, Modifier la visualisation, Modifier la requête, Remplacer, Télécharger les résultats, Supprimer le graphique.
- « Sauvegarder » d'un nouveau document ouvre « Où devons-nous enregistrer ce document ? » (collections).
- « Imprimer le document » appelle `window.print()` : boîte d'impression du navigateur (pas d'export PDF natif).
- Pas d'abonnement aux documents (issue GitHub ouverte) ; « Demander à Metabot » absent sans IA configurée ; intégration des documents non montrée (non documentée de façon fiable).

## Méthode
- Sondes Playwright (6 scripts, `travail/r5/sondes/`) avant d'écrire le scénario : menus, fenêtre d'enregistrement, texte d'accompagnement, lien public, impression **en mode fenêtré sous Xvfb**.
- Scénario minuté sur un storyboard de 33 phrases, `--debug` jusqu'à TERMINÉ (3 corrections de sélecteurs), `--explore`, `contexte_ecran.py`, rédacteur voyant (Opus `high`) : 33 répliques, 55 sous-titres, textes des cartes, glossaire 0 bloquant.
- Voix : test sur la réplique 1, puis 32 autres en une passe (2 602 caractères), assemblage sans décalage, −16,0 LUFS.
- **Recalage automatique** (`recaler.py`, propre au projet) : chaque geste et chaque carte est défini par (réplique, mot, décalage) et retrouvé dans la transcription Whisper `medium` de la voix ; contraintes d'enchaînement (durée minimale entre deux gestes) appliquées, zooms et durée de montage écrits dans `config.json`. Les instants vivent dans `instants.json`, lu par `scenes.js` et `cartes.py` : une seule source, plus de constantes recopiées à la main.

## Problèmes nouveaux et solutions
| Symptôme | Cause | Solution |
|---|---|---|
| Boîte d'impression de Chromium en anglais (« Print », « Save as PDF ») et bulle de traduction | langue de l'interface du navigateur = `LANGUAGE` de l'environnement, pas `--lang` | lancer la prise avec `LANGUAGE=fr LANG=fr_FR.UTF-8` (aucun outil modifié) ; la boîte devient « Imprimer », « Fichier PDF », « Annuler », « Enregistrer » |
| Page figée pendant la boîte d'impression (Playwright ne répond plus, Échap clavier sans effet) | `window.print()` bloque le thread de la page | aucun appel à la page pendant la boîte ; fermeture par `xdotool key Escape` (paquet `xdotool`, `apt-get update` d'abord) ; en `--debug`, `window.print` neutralisé |
| Pas de curseur pendant la boîte d'impression | le curseur factice est dans la page, sous la boîte du navigateur | accepté (4 s, zoom sur « Destination ») |
| `.ProseMirror > p` introuvable ; contrôle « ligne vide après le titre » toujours faux | 0.65.8 enveloppe chaque bloc dans `div.react-renderer.node-…` | `.ProseMirror > .node-paragraph` ; `h.closest('.react-renderer').nextElementSibling` |
| « Exploration IA » et bouton Metabot visibles | IA de l'édition libre | script d'init (MutationObserver) qui les masque, avec repli `DOMContentLoaded` |
| Lien public affiché sur l'adresse factice `metabase-est-genial.metabaseapp.com` | `site-url` de `configurer_metabase.py` | `site-url` = `https://metabase.exemple.fr` au `--reset` ; la vue publique est ouverte sur `localhost` + chemin du lien, sans cookies |
| « Metabot Demo » comme auteur des questions dans la collection | nom du compte administrateur | renommé « Sophie Martin » au `--reset` |
| Mots non trouvés au recalage (« Montons » pour « Montant », « imprimez » pour « Imprimer ») | homophones de Whisper | correspondance tolérante (6 premières lettres) ou début de réplique |

## Temps et modèles
Départ ≈ 07:33 UTC (lecture des consignes), première version complète rendue à 08:21.
- Principal : Opus 5.5 (effort de la session) : lecture, sondes, scénario, cartes, recalage, prises, rendus.
- Analyse / recherche documentaire : **Sonnet 5.5 `medium`** (≈ 2 min, 107 k tokens).
- Rédacteur voyant : **Opus 5.5 `high`** (≈ 8 min, 203 k tokens).
- Voix : **Haiku 5.5 `low`** (≈ 4 min 20, 92 k tokens).
- QA : **Opus 5.5 `high`**.

ElevenLabs : 33 répliques, une prise chacune, **2 602 caractères**, aucune régénération.

## Outils communs
Aucun outil de `outils/` modifié. Dépendance système ajoutée dans le conteneur : `xdotool` (à prévoir dans `installer.sh` si d'autres vidéos filment une boîte du navigateur).
