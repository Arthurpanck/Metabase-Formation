# Glossaires officiels Metabase

Traductions **officielles** (Crowdin) extraites **de l'image Docker utilisée pour filmer**, donc exactement les libellés de la version à l'écran.

```bash
bash outils/i18n/extraire_i18n.sh fr                 # -> i18n/metabase-<version>/fr.json  (+ lien i18n/actuel)
python3 outils/i18n/glossaire.py chercher "Join data" "Add a filter"
python3 outils/i18n/glossaire.py termes projets/<slug>/transcription_en.json      # termes d'interface dits dans la voix EN
node outils/enregistrement/moteur.js projets/<slug> --debug --explore --dbg travail/<slug>/ecran
python3 outils/i18n/glossaire.py verifier projets/<slug>/script_fr.json projets/<slug>/transcription_en.json --ecran travail/<slug>/ecran
```

Règles appliquées par `verifier` :
- un **libellé d'interface** prononcé dans la voix anglaise doit apparaître en français **sous son nom officiel**, ou être reformulé fidèlement (le mot principal est conservé, par exemple « joindre », et au moins la moitié des mots significatifs) ;
- un terme cité **entre « »** dans le script doit être **visible à l'écran** de la version filmée ; sinon, l'outil propose le libellé visible le plus proche ;
- **l'écran fait foi** : si le glossaire dit « Parcourir les bases de données » mais que le menu affiche « Bases de données », on écrit ce que l'on voit ;
- les mots isolés qui ne sont pas des libellés visibles sont ignorés (« share » est un verbe, pas le bouton « Part »).

| Version | Termes | Date |
|---|---|---|
| metabase-v0.65.5 | 10 149 (dont 2 554 côté serveur) | 2026-11 |
| metabase-v0.65.9.3, metabase-v0.65.9.4 | 10 923 lignes, contenu identique au numéro de version près | 2026-12 (`actuel` → v0.65.9.4 depuis l'intégration du 12 décembre 2026) |
