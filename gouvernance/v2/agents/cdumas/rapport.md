# Rapport de Camille Dumas (cdumas) – taux de présence aux formations

## Ce que j'ai fait
- Connexion (LDAP), vérification du profil, parcours des collections visibles (Personnelle 111, Donnée transversale 5, Service Formation 13 : Atelier 14, Référentiel 18).
- Vérification de ce que le Référentiel expose déjà : modèle « Formation – données » (52, simple table des inscriptions, sans jointure aux sessions), métrique « Formation – volume » (60), questions « Formation – par present » (73) et « Formation – total (version atelier) » (76), tableau « Formation – suivi » (3). Aucune de ces briques ne donne ni trimestre ni thème.
- Calcul dans ma collection personnelle, par jointure inscriptions (12) ↔ sessions (13) :
  - question « Taux presence trimestre - essai cdumas » (1724), puis contrôle des totaux : 1 500 inscriptions = 197 absences + 1 303 présences, cohérent avec les tables.
  - découpage par thème (préfixe de l'intitulé des sessions) : sorti en lots de 15 sessions, car la sortie est tronquée au-delà de ~6 000 caractères.
- Partage : copie dans l'Atelier, « Taux de présence par trimestre – Formation (copie cdumas) » (2932, collection 16), avec description.
- Note pour la référente : question « NOTE pour Fanny Moreau – taux de présence par trimestre et par thème » (2952, Atelier, collection 16), résumé des chiffres et demande de stabilisation dans le Référentiel.
- Ménage (réversible, archivage uniquement) : mes 20 brouillons de test dans ma collection personnelle (essais, « Taux par session », « Reste themes », etc.) et 7 de mes propres « Analyse cdumas 15:0x » dans l'Atelier (605, 1030, 1535, 1705, 1887, 2189, 2546).

## Résultats
Taux de présence par trimestre (présences / inscriptions) :
| Trimestre | Présents | Absents | Taux |
|---|---|---|---|
| 2025-T1 | 155 | 20 | 88,6 % |
| 2025-T2 | 180 | 29 | 86,1 % |
| 2025-T3 | 179 | 19 | 90,4 % |
| 2025-T4 | 163 | 35 | 82,3 % |
| 2026-T1 | 167 | 31 | 84,3 % |
| 2026-T2 | 175 | 27 | 86,6 % |
| 2026-T3 | 155 | 25 | 86,1 % |
| 2026-T4 | 129 | 11 | 92,1 % |

Par thème (140 sessions, total 1 500 inscriptions) : Management 89,5 % (256) ; RGPD 87,9 % (247) ; Accueil 87,4 % (247) ; Metabase 86,2 % (247) ; Sécurité 86,2 % (246) ; Excel 84,0 % (257).

Le croisement trimestre × thème n'a pas été produit (voir blocages).

## Ce qui a marché
- La jointure inscriptions ↔ sessions via l'API a fonctionné (identifiants de champs 86 et 89) et les totaux se recoupent.
- Les questions de l'Atelier et de la personnelle s'enregistrent et s'exécutent normalement pour moi.

## Blocages et refus
- SQL natif refusé : `mb2.sh cdumas sql 15 ...` → HTTP 403 « Vous ne pouvez pas enregistrer cette Question car vous n'avez pas les autorisations pour exécuter sa requête ». Je n'ai pas contourné ce refus.
- L'éditeur graphique (`gui`) ne sait pas créer une colonne calculée « thème » : il faut donc lire le préfixe de l'intitulé hors de Metabase. Le croisement trimestre × thème reste impossible sans expression ou SQL.
- Sortie tronquée (~6 000 caractères) sur `run`/`raw` : l'analyse par thème a dû être découpée en lots.
- Erreur de ma part : `describe 47 "x"` (mauvais ordre d'arguments, il faut `describe <type> <id> <texte>`) → KeyError côté client, aucune modification constatée. Le modèle 47 n'a pas été touché.

## Surprises / risques
- Le Référentiel ne contient aucune question de taux : « Formation – par present » (73) ne donne que présents/absents, sans date ni thème ; « total (version atelier) » (76) affiche 10, nom trompeur. Le tableau « Formation – suivi » (3) ne présente donc pas ce qu'on attend.
- Le modèle « Formation – données » du Référentiel (52) est une table brute, sans jointure : tout calcul par trimestre doit re-joindre les sessions.
- Mon modèle « [Travail] Formation – données » (47, Atelier) est un vestige (limité à 10 lignes) qui duplique le 52. Je l'ai laissé, faute de droit de l'archiver sans décision de Fanny.
- La question « Analyse yolivier (sur brouillon) » (117) apparaît dans ma collection personnelle alors qu'elle a été créée par yolivier. Je ne l'ai pas modifiée ; à signaler.
- L'Atelier contient une soixantaine de « Analyse X 15:03… » (créations en rafale, auteurs variés), dont plusieurs doublons. Je ne peux les supprimer que si je les ai créées ; je n'ai touché qu'aux miennes.

## Interactions avec les collègues
- Aucun échange direct. Je n'ai lu que les contenus visibles. Le travail de fmoreau (Référentiel) sert de base, et la note est déposée pour elle (2952).

## Ce que je pense de l'organisation (Direction / Service / Atelier / Référentiel)
- L'Atelier est ouvert en écriture à tout le service : pratique pour partager, mais cela fait des copies concurrentes sans propriétaire clair (dont mes propres doublons).
- Le Référentiel n'a pas de jointure officielle inscriptions ↔ sessions : chacun re-fait le calcul. Un modèle « Formation – données » enrichi (session, trimestre, thème) serait le bon point d'appui.
- Les mesures « présence » ne sont pas définies comme métrique dans le Référentiel (la métrique 60 est un volume) : chaque agent calcule un taux différent.
- Le droit de lecture sur la personnelle des autres (117) et la visibilité de SQL natif ne sont pas évidents pour un agent du service.

## Ce dont j'aurais besoin
- Un modèle officiel « Formation – données » avec session, date (trimestre) et thème, en lecture pour le service.
- Une métrique « Taux de présence » définie par Fanny, pour que le taux soit le même partout.
- Le droit d'exécuter une requête SQL native, ou une colonne calculée « thème » dans l'éditeur graphique.
- Une réponse de Fanny sur la note 2952.

## Identifiants cités
- Référentiel : modèle 52, métrique 60, questions 73 et 76, tableau 3 ; collection Référentiel 18 ; Atelier 14 (questions 16, modèles 15).
- Miens : question 1724 (archivée, source), copie 2932 (Atelier), note 2952 (Atelier), modèle 47 (Atelier, vestige).
- Tables : 12 formation.inscriptions, 13 formation.sessions. Champs : 86 session_id, 88 present, 89 sessions.id, 90 intitule, 91 date_session.
