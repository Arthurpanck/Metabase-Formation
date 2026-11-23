# Vidéos anglaises à traduire

Déposez ici les vidéos d'origine (mp4). Nommage conseillé : le titre de la vidéo, sans accents ni espaces superflus,
par ex. `See_what_Metabase_can_do_in_2_mins.mp4`.

Pour chaque vidéo déposée, l'agent crée `projets/<slug>/` et suit `docs/PROCEDURE.md`.


## Classement du glossaire (17 novembre 2026)

75 vidéos ajoutées : 64 du glossaire et 11 hors glossaire. Numéros 001–067 : ordre exact des lignes de Capsules dans Glossaire-video-Metabase.xlsx, regroupées par niveau. Numéros 068–078 : vidéos supplémentaires, sans niveau attribué par le glossaire. Les numéros manquants restent réservés.

Les nouvelles vidéos sont stockées avec Git LFS. Après clonage : `git lfs install` puis `git lfs pull`. Les fichiers sont conservés sans réencodage. Le fichier classement.csv contient les noms originaux et les empreintes SHA-256.

## Ajout du 23 novembre 2026

Six vidéos de la chaîne YouTube officielle Metabase, téléchargées avec Apify (acteur `streamers/youtube-video-downloader`) en 1080p, conservées sans réencodage. Elles sont en **VP9 + AAC** (et non H.264 comme les autres) : extraire les images avec ffmpeg. La source YouTube de chacune est dans classement.csv (colonne Fichier_original).

- 033 : New in Metabase 55: Boolean filters on dashboards (ré-ajoutée)
- 039 : What's in Metabase 63: Dashboard subscriptions get PDF attachments (jusqu'ici absente)
- 079 à 082 : nouvelles vidéos hors glossaire (génération SQL par l'IA en open source, Metabase 0.42, Metabot, interactivité des tableaux de bord 0.37)

### Vidéos absentes du dossier source

- 009 : How to create better line charts in Metabase (readability tips)
- 020 : Searching in tables | Metabase tutorial

### Catalogue

| N° | Niveau | Vidéo |
| --- | --- | --- |
| 001 | Débutant | [Metabase concepts — Getting started with Metabase](001_Debutant_Metabase_concepts_Getting_started_with_Metabase.mp4) |
| 002 | Débutant | [How to explore data in Metabase — Getting started with Metabase](002_Debutant_How_to_explore_data_in_Metabase_Getting_started_with_Metabase.mp4) |
| 003 | Débutant | [How to ask a question in the query builder — Getting started with Metabase](003_Debutant_How_to_ask_a_question_in_the_query_builder_Getting_started_with_Metabase.mp4) |
| 004 | Débutant | [How to filter data — Getting started with Metabase](004_Debutant_How_to_filter_data_Getting_started_with_Metabase.mp4) |
| 005 | Débutant | [How to summarize data — Getting started with Metabase](005_Debutant_How_to_summarize_data_Getting_started_with_Metabase.mp4) |
| 006 | Débutant | [How to choose the best chart for your data](006_Debutant_How_to_choose_the_best_chart_for_your_data.mp4) |
| 007 | Débutant | [Creating bar charts — Metabase tutorial](007_Debutant_Creating_bar_charts_Metabase_tutorial.mp4) |
| 008 | Débutant | [How to create better bar charts in Metabase (readability tips)](008_Debutant_How_to_create_better_bar_charts_in_Metabase_readability_tips.mp4) |
| 010 | Débutant | [How to build a donut chart in less than 45 seconds](010_Debutant_How_to_build_a_donut_chart_in_less_than_45_seconds.mp4) |
| 011 | Débutant | [How to create better pie charts in Metabase (readability tips)](011_Debutant_How_to_create_better_pie_charts_in_Metabase_readability_tips.mp4) |
| 012 | Débutant | [How to create a dashboard — Getting started with Metabase](012_Debutant_How_to_create_a_dashboard_Getting_started_with_Metabase.mp4) |
| 013 | Débutant | [How to use dashboard filters — Getting started with Metabase](013_Debutant_How_to_use_dashboard_filters_Getting_started_with_Metabase.mp4) |
| 014 | Débutant | [How to download data from Metabase dashboards](014_Debutant_How_to_download_data_from_Metabase_dashboards.mp4) |
| 015 | Intermédiaire | [How to create custom columns — Getting started with Metabase](015_Intermediaire_How_to_create_custom_columns_Getting_started_with_Metabase.mp4) |
| 016 | Intermédiaire | [Custom expressions — Metabase tutorial](016_Intermediaire_Custom_expressions_Metabase_tutorial.mp4) |
| 017 | Intermédiaire | [New in Metabase 54: Custom expression UI and new functions](017_Intermediaire_New_in_Metabase_54_Custom_expression_UI_and_new_functions.mp4) |
| 018 | Intermédiaire | [New in Metabase 53: Conditional expressions with if()](018_Intermediaire_New_in_Metabase_53_Conditional_expressions_with_if.mp4) |
| 019 | Intermédiaire | [New in Metabase 53: in() and notIn() custom expression](019_Intermediaire_New_in_Metabase_53_in_and_notIn_custom_expression.mp4) |
| 021 | Intermédiaire | [From XLOOKUP to database joins](021_Intermediaire_From_XLOOKUP_to_database_joins.mp4) |
| 022 | Intermédiaire | [How to work with CSVs in Metabase — Metabase tutorial](022_Intermediaire_How_to_work_with_CSVs_in_Metabase_Metabase_tutorial.mp4) |
| 023 | Intermédiaire | [New in Metabase 54: Table visualization updates](023_Intermediaire_New_in_Metabase_54_Table_visualization_updates.mp4) |
| 024 | Intermédiaire | [Pivot tables — Metabase tutorial](024_Intermediaire_Pivot_tables_Metabase_tutorial.mp4) |
| 025 | Intermédiaire | [Visualizing data with maps — Metabase tutorial](025_Intermediaire_Visualizing_data_with_maps_Metabase_tutorial.mp4) |
| 026 | Intermédiaire | [Highlight one bar in a bar chart — Metabase tutorial](026_Intermediaire_Highlight_one_bar_in_a_bar_chart_Metabase_tutorial.mp4) |
| 027 | Intermédiaire | [New in Metabase 51: Add more context in your tooltips](027_Intermediaire_New_in_Metabase_51_Add_more_context_in_your_tooltips.mp4) |
| 028 | Intermédiaire | [New in Metabase 55: New ways to visualize](028_Intermediaire_New_in_Metabase_55_New_ways_to_visualize.mp4) |
| 029 | Intermédiaire | [Sunburst charts, adding external content to dashboards with iframe cards, and more.](029_Intermediaire_Sunburst_charts_adding_external_content_to_dashboards_with_iframe_cards_and_more.mp4) |
| 030 | Intermédiaire | [What is new in Metabase 63: Treemap charts are here](030_Intermediaire_What_is_new_in_Metabase_63_Treemap_charts_are_here.mp4) |
| 031 | Intermédiaire | [How do charts mislead? Data visualization pitfalls and Simpson's Paradox](031_Intermediaire_How_do_charts_mislead_Data_visualization_pitfalls_and_Simpson_s_Paradox.mp4) |
| 032 | Intermédiaire | [New in Metabase 56: Filters on dashboard cards and in headings](032_Intermediaire_New_in_Metabase_56_Filters_on_dashboard_cards_and_in_headings.mp4) |
| 033 | Intermédiaire | [New in Metabase 55: Boolean filters on dashboards](033_Intermediaire_New_in_Metabase_55_Boolean_filters_on_dashboards.mp4) |
| 034 | Intermédiaire | [New in Metabase 51: Add time grouping to your dashboards](034_Intermediaire_New_in_Metabase_51_Add_time_grouping_to_your_dashboards.mp4) |
| 035 | Intermédiaire | [Click Behavior improves interactivity and usability of your dashboards](035_Intermediaire_Click_Behavior_improves_interactivity_and_usability_of_your_dashboards.mp4) |
| 036 | Intermédiaire | [New in Metabase 53: Save questions in dashboards](036_Intermediaire_New_in_Metabase_53_Save_questions_in_dashboards.mp4) |
| 037 | Intermédiaire | [New in v65: Events on dashboards](037_Intermediaire_New_in_v65_Events_on_dashboards.mp4) |
| 038 | Intermédiaire | [New in Metabase 62: See and manage all of your Alerts in one place](038_Intermediaire_New_in_Metabase_62_See_and_manage_all_of_your_Alerts_in_one_place.mp4) |
| 039 | Intermédiaire | [What's in Metabase 63: Dashboard subscriptions get PDF attachments](039_Intermediaire_Whats_in_Metabase_63_Dashboard_subscriptions_get_PDF_attachments.mp4) |
| 040 | Intermédiaire | [From Power BI to Metabase](040_Intermediaire_From_Power_BI_to_Metabase.mp4) |
| 041 | Intermédiaire | [From Tableau to Metabase](041_Intermediaire_From_Tableau_to_Metabase.mp4) |
| 042 | Avancé | [SQL parameters and filters — Metabase tutorial](042_Avance_SQL_parameters_and_filters_Metabase_tutorial.mp4) |
| 043 | Avancé | [Field filters: smart filters for SQL questions — Metabase tutorial](043_Avance_Field_filters_smart_filters_for_SQL_questions_Metabase_tutorial.mp4) |
| 044 | Avancé | [How to set up dashboard filters for SQL queries — Metabase tutorial](044_Avance_How_to_set_up_dashboard_filters_for_SQL_queries_Metabase_tutorial.mp4) |
| 045 | Avancé | [New in Metabase 56: Select multiple values in SQL variables](045_Avance_New_in_Metabase_56_Select_multiple_values_in_SQL_variables.mp4) |
| 046 | Avancé | [New in Metabase 56: Time grouping parameters in SQL](046_Avance_New_in_Metabase_56_Time_grouping_parameters_in_SQL.mp4) |
| 047 | Avancé | [New in Metabase 57: Parameters in SQL snippets](047_Avance_New_in_Metabase_57_Parameters_in_SQL_snippets.mp4) |
| 048 | Avancé | [New in Metabase 56: Joins with custom expressions](048_Avance_New_in_Metabase_56_Joins_with_custom_expressions.mp4) |
| 049 | Avancé | [New in Metabase 56: Reference already-defined aggregations](049_Avance_New_in_Metabase_56_Reference_already_defined_aggregations.mp4) |
| 050 | Avancé | [Year-over-year charts — Metabase tutorial](050_Avance_Year_over_year_charts_Metabase_tutorial.mp4) |
| 051 | Avancé | [Sankey charts — Metabase tutorial](051_Avance_Sankey_charts_Metabase_tutorial.mp4) |
| 052 | Avancé | [New in Metabase 59: Boxplot charts](052_Avance_New_in_Metabase_59_Boxplot_charts.mp4) |
| 053 | Avancé | [New in Metabase 52: Connect filters to any stage in the query](053_Avance_New_in_Metabase_52_Connect_filters_to_any_stage_in_the_query.mp4) |
| 054 | Avancé | [New in Metabase 59: Data studio](054_Avance_New_in_Metabase_59_Data_studio.mp4) |
| 055 | Avancé | [New in Metabase 59: Transforms](055_Avance_New_in_Metabase_59_Transforms.mp4) |
| 056 | Avancé | [How to use models in Metabase — Getting started with Metabase](056_Avance_How_to_use_models_in_Metabase_Getting_started_with_Metabase.mp4) |
| 057 | Avancé | [New in Metabase 59: Library](057_Avance_New_in_Metabase_59_Library.mp4) |
| 058 | Avancé | [New in Metabase 59: Dependencies](058_Avance_New_in_Metabase_59_Dependencies.mp4) |
| 059 | Avancé | [New in Metabase 64: Transform indexes, lookback windows, and more](059_Avance_New_in_Metabase_64_Transform_indexes_lookback_windows_and_more.mp4) |
| 060 | Avancé | [New in Metabase 62: Schema viewer ✨](060_Avance_New_in_Metabase_62_Schema_viewer.mp4) |
| 061 | Avancé | [How to connect your data source to Metabase](061_Avance_How_to_connect_your_data_source_to_Metabase.mp4) |
| 062 | Avancé | [How Metabase works with your database — Metabase tutorials](062_Avance_How_Metabase_works_with_your_database_Metabase_tutorials.mp4) |
| 063 | Avancé | [New in Metabase 52: Dashboard verification](063_Avance_New_in_Metabase_52_Dashboard_verification.mp4) |
| 064 | Avancé | [New in Metabase 53: Preemptive caching](064_Avance_New_in_Metabase_53_Preemptive_caching.mp4) |
| 065 | Avancé | [Getting started with data apps](065_Avance_Getting_started_with_data_apps.mp4) |
| 066 | Avancé | [New in v65: AI Research mode](066_Avance_New_in_v65_AI_Research_mode.mp4) |
| 067 | Avancé | [New in Metabase 62: Custom visualizations](067_Avance_New_in_Metabase_62_Custom_visualizations.mp4) |
| 068 | Hors glossaire | [How Metabase uses Metabase - With Maz Ameli, Head of Design.](068_Hors_glossaire_How_Metabase_uses_Metabase_With_Maz_Ameli_Head_of_Design.mp4) |
| 069 | Hors glossaire | [I built my own Spotify Wrapped in Metabase](069_Hors_glossaire_I_built_my_own_Spotify_Wrapped_in_Metabase.mp4) |
| 070 | Hors glossaire | [Metabase 46: Actions, improved support for MongoDB, optimized sync and fingerprinting, and more.](070_Hors_glossaire_Metabase_46_Actions_improved_support_for_MongoDB_optimized_sync_and_fingerprinting_and_more.mp4) |
| 071 | Hors glossaire | [Metabase demo: See Metabase in action in 5 mins](071_Hors_glossaire_Metabase_demo_See_Metabase_in_action_in_5_mins.mp4) |
| 072 | Hors glossaire | [New in Metabase 51: Multiple time breakouts](072_Hors_glossaire_New_in_Metabase_51_Multiple_time_breakouts.mp4) |
| 073 | Hors glossaire | [New in Metabase 54: Connect to Google Drive and analyze Google Sheets](073_Hors_glossaire_New_in_Metabase_54_Connect_to_Google_Drive_and_analyze_Google_Sheets.mp4) |
| 074 | Hors glossaire | [New in Metabase 55: Keyboard shortcuts everywhere](074_Hors_glossaire_New_in_Metabase_55_Keyboard_shortcuts_everywhere.mp4) |
| 075 | Hors glossaire | [New in Metabase 57: Metabase documents](075_Hors_glossaire_New_in_Metabase_57_Metabase_documents.mp4) |
| 076 | Hors glossaire | [New in Metabase 57: Remote sync](076_Hors_glossaire_New_in_Metabase_57_Remote_sync.mp4) |
| 077 | Hors glossaire | [New in Metabase 60: Visualization improvements](077_Hors_glossaire_New_in_Metabase_60_Visualization_improvements.mp4) |
| 078 | Hors glossaire | [Visualize MongoDB data with Metabase — Metabase tutorial](078_Hors_glossaire_Visualize_MongoDB_data_with_Metabase_Metabase_tutorial.mp4) |
| 079 | Hors glossaire | [New in Metabase 59: AI SQL Generation in OSS](079_Hors_glossaire_New_in_Metabase_59_AI_SQL_Generation_in_OSS.mp4) |
| 080 | Hors glossaire | [Metabase 0.42: models, collections, metadata for columns, overhauled custom expressions](080_Hors_glossaire_Metabase_0_42_models_collections_metadata_for_columns_overhauled_custom_expressions.mp4) |
| 081 | Hors glossaire | [Metabot - Meet your new AI data assistant](081_Hors_glossaire_Metabot_Meet_your_new_AI_data_assistant.mp4) |
| 082 | Hors glossaire | [Metabase 0.37: dashboard interactivity](082_Hors_glossaire_Metabase_0_37_dashboard_interactivity.mp4) |
