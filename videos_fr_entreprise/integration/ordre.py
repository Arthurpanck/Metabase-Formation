"""Ordre final des trois playlists après la refonte de décembre 2026 (PLAN_INTEGRATION.md §3).

Chaque entrée : (source, slug). `source` est soit un fichier actuel d'une playlist (`1-debutant/10`, préfixe NN), soit
une livraison `_refontes/<dossier>` (vidéo `video.mp4` non habillée + `fiche.json`). Le titre vient de `fiche.json`
pour une livraison, de `playlists.json` (par slug) sinon.
"""

DEBUTANT = [
    ('1-debutant/01', 'metabase-en-3-minutes'),
    ('1-debutant/02', 'metabase-concepts'),
    ('1-debutant/03', 'how-to-ask-a-question-in-the-query-builder'),
    ('1-debutant/04', 'how-to-filter-data'),
    ('1-debutant/05', 'how-to-summarize-data'),
    ('1-debutant/06', 'choose-the-best-chart'),
    ('1-debutant/07', 'creating-bar-charts'),
    ('1-debutant/08', 'how-to-build-a-donut-chart-in-less-than-45-seconds'),
    ('1-debutant/09', 'how-to-create-better-pie-charts'),
    ('_refontes/customize-your-charts', 'customize-your-charts'),
    ('1-debutant/10', 'pivot-tables'),
    ('1-debutant/11', 'kpi-cards'),
    ('1-debutant/12', 'how-to-create-a-dashboard'),
    ('1-debutant/13', 'new-in-metabase-53-save-questions-in-dashboards'),
    ('1-debutant/14', 'how-to-use-dashboard-filters'),
    ('1-debutant/15', 'new-in-metabase-51-add-time-grouping-to-your-dashboards'),
    ('1-debutant/16', 'new-in-metabase-56-filters-on-dashboard-cards-and-in-headings'),
    ('1-debutant/17', 'how-to-download-data-from-metabase-dashboards'),
    ('1-debutant/18', 'whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments'),
    ('1-debutant/19', 'create-an-alert'),
    ('_refontes/documents-metabase-debutant', 'documents-metabase-debutant'),
    ('_refontes/mode-recherche-ia-partager', 'mode-recherche-ia-partager'),
    ('1-debutant/20', 'how-to-explore-data-in-metabase'),
    ('_refontes/importer-un-fichier-csv', 'importer-un-fichier-csv'),
    ('1-debutant/21', 'new-in-metabase-55-keyboard-shortcuts-everywhere'),
]

INTERMEDIAIRE = [
    ('_refontes/expressions-personnalisees', 'expressions-personnalisees'),
    ('_refontes/new-in-metabase-54-custom-expression-ui-and-new-functions-retouche',
     'new-in-metabase-54-custom-expression-ui-and-new-functions'),
    ('_refontes/fonction-if-et-case', 'fonction-if-et-case'),
    ('_refontes/new-in-metabase-56-reference-already-defined-aggregations-retouche',
     'new-in-metabase-56-reference-already-defined-aggregations'),
    ('_refontes/from-xlookup-to-database-joins-retouche', 'from-xlookup-to-database-joins'),
    ('_refontes/new-in-metabase-56-joins-with-custom-expressions-retouche',
     'new-in-metabase-56-joins-with-custom-expressions'),
    ('_refontes/models-single-source-of-truth', 'models-single-source-of-truth'),
    ('_refontes/what-is-a-metric-retouche', 'what-is-a-metric'),
    ('2-intermediaire/12', 'new-in-metabase-51-multiple-time-breakouts'),
    ('2-intermediaire/16', 'new-in-metabase-51-add-more-context-in-your-tooltips'),
    ('2-intermediaire/14', 'highlight-one-bar-in-a-bar-chart'),
    ('2-intermediaire/15', 'year-over-year-charts'),
    ('2-intermediaire/17', 'new-in-metabase-60-visualization-improvements'),
    ('2-intermediaire/13', 'visualizing-data-with-maps'),
    ('2-intermediaire/18', 'sankey-charts'),
    ('2-intermediaire/19', 'new-in-metabase-59-boxplot-charts'),
    ('_refontes/graphiques-trompeurs-et-axes', 'graphiques-trompeurs-et-axes'),
    ('_refontes/new-in-metabase-55-new-ways-to-visualize-retouche', 'new-in-metabase-55-new-ways-to-visualize'),
    ('_refontes/interactive-dashboards-in-depth', 'interactive-dashboards-in-depth'),
    ('_refontes/events-and-timelines', 'events-and-timelines'),
]

AVANCE = [(f'3-avance/{n:02d}', s) for n, s in enumerate([
    'how-metabase-works-with-your-database', 'intro-to-the-sql-editor', 'sql-parameters-and-filters',
    'new-in-metabase-56-select-multiple-values-in-sql-variables', 'field-filters-smart-filters-for-sql-questions',
    'new-in-metabase-56-time-grouping-parameters-in-sql', 'how-to-set-up-dashboard-filters-for-sql-queries',
    'new-in-metabase-57-parameters-in-sql-snippets', 'metabot-meet-your-new-ai-data-assistant',
    'new-in-metabase-59-ai-sql-generation-in-oss', 'how-to-connect-your-data-source-to-metabase', 'groups-and-permissions',
    'new-in-metabase-59-data-studio', 'new-in-metabase-59-transforms',
    'new-in-metabase-64-transform-indexes-lookback-windows-and-more', 'new-in-metabase-59-library'], 1)] + [
    ('2-intermediaire/01', 'from-power-bi-to-metabase'),     # bonus en fin de playlist (déjà habillée « Avancé »)
]

PLAYLISTS = [('Débutant', '1-debutant', DEBUTANT), ('Intermédiaire', '2-intermediaire', INTERMEDIAIRE),
             ('Avancé', '3-avance', AVANCE)]

# fichiers actuels supprimés (contenu repris ou remplacé) ; les anciennes versions 04-11 et 20-26 remplacées par une
# livraison sont listées dans REMPLACE (ancien fichier -> livraison) : leur nom passe au nouveau fichier (git mv).
SUPPRIMES = ['2-intermediaire/03', '2-intermediaire/22']   # la 02 est reprise par la fusion (REMPLACE)
REMPLACE = {
    '2-intermediaire/02': '_refontes/expressions-personnalisees',
    '2-intermediaire/04': '_refontes/new-in-metabase-54-custom-expression-ui-and-new-functions-retouche',
    '2-intermediaire/05': '_refontes/fonction-if-et-case',
    '2-intermediaire/06': '_refontes/new-in-metabase-56-reference-already-defined-aggregations-retouche',
    '2-intermediaire/07': '_refontes/from-xlookup-to-database-joins-retouche',
    '2-intermediaire/08': '_refontes/new-in-metabase-56-joins-with-custom-expressions-retouche',
    '2-intermediaire/09': '_refontes/models-single-source-of-truth',
    '2-intermediaire/10': '_refontes/what-is-a-metric-retouche',
    '2-intermediaire/11': '_refontes/importer-un-fichier-csv',
    '2-intermediaire/20': '_refontes/graphiques-trompeurs-et-axes',
    '2-intermediaire/21': '_refontes/new-in-metabase-55-new-ways-to-visualize-retouche',
    '2-intermediaire/23': '_refontes/interactive-dashboards-in-depth',
    '2-intermediaire/24': '_refontes/events-and-timelines',
    '2-intermediaire/25': '_refontes/documents-metabase-debutant',
    '2-intermediaire/26': '_refontes/mode-recherche-ia-partager',
}

# anciens slugs (playlists.json avant intégration) -> slug de la vidéo qui reprend leur contenu (prérequis, renvois)
REDIRIGE = {
    'custom-expressions': 'expressions-personnalisees',
    'how-to-create-custom-columns': 'expressions-personnalisees',
    'conditional-expressions-with-if': 'fonction-if-et-case',
    'how-to-use-models-in-metabase': 'models-single-source-of-truth',
    'how-to-work-with-csvs-in-metabase': 'importer-un-fichier-csv',
    'how-do-charts-mislead': 'graphiques-trompeurs-et-axes',
    'click-behavior-improves-interactivity-and-usability-of-your-dashboards': 'interactive-dashboards-in-depth',
    'metabase-0-37-dashboard-interactivity': 'interactive-dashboards-in-depth',
    'new-in-v65-events-on-dashboards': 'events-and-timelines',
    'new-in-metabase-57-metabase-documents': 'documents-metabase-debutant',
    'new-in-v65-ai-research-mode': 'mode-recherche-ia-partager',
}

# mode de fin de habiller.py pour chaque livraison (défaut « contenu » : livrées sans carte, 0,5 s après la parole)
MODES = {}

# vidéos supprimées -> livraison qui reprend leur contenu (liens des documents historiques : RETOUCHES.md…)
REPRIS_PAR = {'2-intermediaire/03': '_refontes/expressions-personnalisees',
              '2-intermediaire/22': '_refontes/interactive-dashboards-in-depth'}
