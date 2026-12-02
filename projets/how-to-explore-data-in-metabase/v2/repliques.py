#!/usr/bin/env python3
"""Version 2 (playlist Débutant, édition communautaire, ≤ 5 min) : répliques gardées et nouvelle ligne de temps.

Les répliques sont REPRISES de la voix déjà livrée (videos_fr_entreprise/1-debutant/04 - Trouver ses données…mp4 dans
sa version du commit b95d3de, retouchée par S8 : `git show b95d3de:"<chemin>" > livree.mp4`, piste son -> livree.wav ;
Clémence, eleven_v4) : aucune nouvelle génération ElevenLabs pour celles-ci, sauf la réplique 4 (voir R). Chaque entrée : (n° de la réplique dans le
script v1, début, fin) en secondes DANS LA VOIX LIVRÉE (relevé Whisper medium, mots horodatés), puis l'écart (s) laissé
AVANT la réplique dans la nouvelle ligne de temps (temps des gestes : clic, chargement de page).

  python3 v2/repliques.py extraire <voix_livree.wav> <dossier_clips>   # clips NN.mp3 (bornes affinées sur les silences)
  python3 v2/repliques.py script <dossier_clips> [<voix_livree.wav> <transcription.json>]
      # écrit script_fr.json (t = nouvelle ligne de temps ; « mots » = instants des mots, relatifs au début de la parole,
      # pour caler les gestes de scenes.js sur la voix)
  python3 v2/repliques.py transcription <script_v1.json>
      # v2/transcription_en_v2.json : transcription anglaise RECALÉE sur la nouvelle ligne de temps (mots des passages
      # retirés supprimés), pour glossaire.py verifier (il compare la voix EN et le script FR par fenêtres de temps)
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PROJET = os.path.dirname(HERE)

# (v1, début, fin, écart avant, texte)  — texte = script v1 (libellés « » contrôlés par glossaire.py)
R = [
    (1, 0.00, 7.18, 0.30, "Bonjour à tous ! Dans cette vidéo, voyons comment naviguer dans Metabase pour trouver les données dont vous avez besoin."),
    (2, 9.66, 14.30, 1.20, "D'abord, un de mes outils préférés : la palette de commandes."),
    (3, 14.50, 18.68, 0.50, "Ouvrez-la avec Ctrl+K, ou Cmd+K sur Mac."),
    # 4 : NOUVELLE prise (0.65.8 : en tapant « nouveau », la palette propose Nouveau modèle / tableau de bord / question,
    #     pas « Nouvelle requête SQL ») — générée une fois (generer_voix_api.py), gain +5,4 dB (niveau des voisines) ;
    #     prise brute : videos_fr_entreprise/maj_debutant/trouver/r04_palette_actions_brut.mp3
    (4, None, None, 0.80, "C'est très pratique : on y retrouve ses « Récents », les éléments déjà ouverts, et, en tapant, des actions : « Nouveau modèle », « Nouveau tableau de bord », « Nouvelle question »…"),
    (5, 31.84, 36.86, 1.20, "Cherchons la base d'exemple fournie avec Metabase, si votre admin ne l'a pas désactivée."),
    (6, 39.12, 41.50, 0.80, "Dès la saisie, les résultats apparaissent."),
    (7, 42.32, 49.36, 0.60, "Ici, un seul résultat : la « Sample Database ». Mais la recherche trouve aussi des tables et les questions qui les utilisent."),
    (8, 52.12, 55.34, 0.80, "La palette permet de voir et filtrer ces résultats."),
    (9, 56.14, 64.94, 1.00, "Une nouvelle page s'ouvre pour affiner la recherche. À droite, filtrez par « Type de contenu » : « Tableau de bord », « Question » ou « Modèle »."),
    (10, 69.46, 79.26, 1.60, "Ou par « Créateur » : vous avez oublié le nom du tableau de bord d'un collègue ? Indiquez son nom. Ou encore par « Date de création » ou « Date de dernière modification »."),
    (11, 82.36, 83.16, 1.00, "Ouvrons la base."),
    (12, 84.04, 86.56, 1.20, "Voici toutes les tables qu'elle contient."),
    (14, 94.92, 101.20, 0.80, "Dans la barre latérale, la section « Données » contient « Bases de données »."),
    (15, 101.32, 104.62, 0.40, "Un clic, et voici toutes les bases connectées à Metabase."),
    (16, 106.06, 110.42, 0.80, "Ici, seule la base d'exemple : je n'ai connecté aucune autre source."),
    (17, 111.18, 114.64, 0.80, "Toujours dans « Données », il y a les « Modèles »."),
    (18, 115.30, 120.90, 1.20, "Les modèles sont très utiles : ce sont des données déjà préparées, à utiliser sans repartir de zéro."),
    (20, 123.34, 127.90, 0.80, "Ici, la colonne « Collection » indique où chaque modèle est rangé."),
    (21, 130.66, 135.36, 1.20, "Revenons à la table Orders, pour voir ses détails et gérer ses métadonnées."),
    (22, 136.72, 142.08, 0.60, "Passons par la palette : Ctrl+K, je tape order, et j'ouvre la table."),
    (23, 142.86, 147.66, 1.20, "Et voilà ! Super rapide, avec la palette ! Je vous la recommande !"),
    (26, 148.86, 152.84, 0.80, "Dans cette table Orders, on voit les colonnes et les lignes."),
    (27, 154.52, 159.84, 0.60, "Mais comment en savoir plus sur cette table, le type de ses colonnes, ou lui ajouter une description ?"),
    (28, 162.04, 164.88, 0.80, "Pour cela, allez dans la base qui contient la table."),
    (29, 166.48, 172.74, 0.60, "Ici, la « Sample Database ». Puis l'icône livre : « En savoir plus sur cette table »."),
    (31, 173.96, 177.10, 1.20, "Une page s'ouvre, avec tous les détails de cette table."),
    (32, 178.64, 189.96, 0.60, "Par exemple, « Pourquoi cette table est intéressante », ou « Points à connaître à propos de cette table » : des conseils d'utilisation, précieux quand de nouveaux membres arrivent et doivent bien l'utiliser."),
    (33, 193.60, 199.40, 0.80, "Pour tout modifier, cliquez sur « Modifier », puis « Sauvegarder »."),
    (35, 210.28, 215.02, 1.40, "Vous pouvez aussi voir les métadonnées des champs en cliquant sur « Champs de cette table »."),
    (36, 216.68, 220.80, 1.20, "On y voit le nom du champ, son type, et le type de données."),
    (37, 221.80, 225.50, 0.60, "Pour changer un nom ou un type, cliquez simplement sur « Modifier »."),
    (38, 227.32, 236.50, 1.00, "Par exemple, changer le type d'un champ texte en date s'il contient des dates, ou le renommer pour mieux refléter son usage."),
    (39, 237.88, 241.50, 1.60, "Autre fonction pratique : « Questions sur cette table »."),
    (40, 242.48, 246.58, 1.20, "On y voit toutes les questions, ou requêtes, faites sur cette table."),
    (41, 248.40, 251.62, 0.40, "Il y en a beaucoup, et ça peut vite devenir le désordre."),
    (42, 254.42, 256.74, 1.20, "Pour les ranger, on utilise les collections."),
    (44, 264.44, 279.06, 0.60, "Pour y accéder, ouvrez la barre latérale : voici les « Collections ». Pour en créer une, utilisez le bouton « Créer une nouvelle collection », ou la palette : c'est bien plus simple et rapide."),
    (45, 279.82, 284.46, 1.40, "Tapez nouvelle collection, puis Entrée sur « Nouvelle collection » pour la créer."),
    (46, 286.26, 288.88, 1.40, "Ouvrons la collection « Exemples » pour l'explorer."),
    (47, 290.66, 291.78, 0.60, "La voici."),
    (48, 292.72, 302.40, 0.60, "On y voit un modèle et un tableau de bord épinglés, et plus bas, tous les autres éléments : questions, graphiques, modèles…"),
    (49, 302.50, 307.44, 0.50, "Pour l'organiser, épinglez vos éléments ou ajoutez-les aux favoris."),
    (50, 308.04, 311.70, 1.00, "Prenons la question « Produits les plus vendus »."),
    (51, 311.80, 313.86, 0.40, "Épinglez-la pour l'avoir sous la main."),
    (52, 315.22, 320.28, 0.60, "Cliquez sur les trois points, puis « Épingler ceci » : la voici en carte, en haut."),
    (53, 321.54, 324.38, 0.80, "Elle restera en haut à chaque ouverture de la collection."),
    (55, 335.02, 342.20, 1.00, "Pour accéder souvent à cette question, ouvrez aussi les trois points et choisissez « Ajouter aux favoris »."),
    (56, 342.26, 344.58, 0.80, "La voici dans la barre latérale."),
    (57, 346.06, 349.86, 0.40, "Partout dans Metabase, elle est là, sous « Favoris »."),
    (62, 368.18, 372.04, 1.20, "Voilà comment trouver dans Metabase les données qui vous intéressent."),
    (63, 373.68, 375.66, 0.60, "À vous d'explorer, maintenant !"),
]
FIN_APRES = 1.0   # la vidéo s'arrête ≈ 1 s après le dernier mot (pas de carte de fin : l'intégration l'ajoute)


def env(wav):
    y = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                       capture_output=True, check=True).stdout
    a = np.frombuffer(y, np.int16).astype(np.float32) / 32768
    fr = 160  # 10 ms
    n = len(a) // fr
    rms = np.sqrt((a[:n * fr].reshape(n, fr) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(rms)


def borne(db, t, sens, voisin=None):
    """t (s) approximatif -> instant de silence le plus proche : vers l'arrière (début) ou l'avant (fin).
    Entre deux répliques collées (voisin à < 0,4 s), on prend le minimum d'énergie entre les deux."""
    i = int(round(t * 100))
    if voisin is not None and abs(voisin - t) < 0.4:
        a, b = sorted((int(round(voisin * 100)), i))
        a, b = a - 12, b + 12
        k = a + int(np.argmin(db[a:b]))
        return k / 100
    seuil = -45
    rng = range(i, max(0, i - 50), -1) if sens < 0 else range(i, min(len(db) - 1, i + 60))
    for k in rng:
        if db[k] < seuil and (db[max(0, k - 5):k + 1] if sens < 0 else db[k:k + 6]).max() < seuil:
            return k / 100
    k = (max(0, i - 50) + int(np.argmin(db[max(0, i - 50):i + 1]))) if sens < 0 else (i + int(np.argmin(db[i:i + 60])))
    return k / 100


if __name__ == '__main__':
    if sys.argv[1] == 'extraire':
        wav, out = sys.argv[2], sys.argv[3]
        os.makedirs(out, exist_ok=True)
        db = env(wav)
        for n, (v1, d, f, _, _) in enumerate(R, 1):
            if d is None: continue   # nouvelle prise : clip NN.mp3 posé à la main (et NN.json, sa transcription)
            prev_f = R[n - 2][2] if n > 1 else None
            next_d = R[n][1] if n < len(R) else None
            a = borne(db, d, -1, prev_f)
            b = borne(db, f, +1, next_d)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', wav,
                            '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', '-ac', '1', '-ar', '44100',
                            '-c:a', 'libmp3lame', '-b:a', '320k', os.path.join(out, f'{n:02d}.mp3')], check=True)
            print(f'{n:02d} (v1 {v1:2d}) {a:7.2f} → {b:7.2f}  ({b - a:5.2f} s)')
    elif sys.argv[1] == 'transcription':
        v1 = [r['t'] for r in json.load(open(sys.argv[2]))['repliques']]          # instants v1 (= vidéo d'origine)
        neuf = {e[0]: r['t'] for e, r in zip(R, json.load(open(os.path.join(PROJET, 'script_fr.json')))['repliques'])}
        groupe = {24: 23, 25: 23, 30: 29}   # répliques v1 fusionnées dans une réplique gardée
        en = json.load(open(os.path.join(PROJET, 'transcription_en.json')))
        segs = []
        for sg in en['segments']:
            mots = []
            for w in sg['words']:
                j = max([i for i, t in enumerate(v1) if t <= w[0] + 0.3] or [0]) + 1   # n° v1 de la phrase du mot
                g = groupe.get(j, j)
                if g in neuf and g != j: off = w[0] - v1[g - 1]
                elif j in neuf: off = w[0] - v1[j - 1]
                else: continue
                d0 = neuf[g] + off
                mots.append([round(d0, 2), round(d0 + w[1] - w[0], 2), w[2]])
            if mots:
                segs.append({"start": mots[0][0], "end": mots[-1][1], "text": ''.join(m[2] for m in mots), "words": mots})
        json.dump({"_doc": "transcription EN de l'original recalée sur la ligne de temps v2 (v2/repliques.py)", "segments": segs},
                  open(os.path.join(HERE, 'transcription_en_v2.json'), 'w'), ensure_ascii=False, indent=0)
        print(len(segs), 'segments')
    elif sys.argv[1] == 'script':
        clips = sys.argv[2]
        mots_de = None
        if len(sys.argv) > 4:
            db = env(sys.argv[3])
            W = [w for sg in json.load(open(sys.argv[4]))['segments'] for w in sg['words']]
            bornes = {}
            for n, (v1, d, f, _, _) in enumerate(R, 1):
                if d is None: continue
                a = borne(db, d, -1, R[n - 2][2] if n > 1 else None); b = borne(db, f, +1, R[n][1] if n < len(R) else None)
                k = int(round(a * 100))
                while db[k] < -50: k += 1          # début de la parole (comme silenceremove d'assembler_voix.py)
                bornes[n] = (a, b, k / 100)
            def mots_de(n):
                if n not in bornes:   # nouvelle prise : sa propre transcription (début de parole ≈ 0)
                    tr = json.load(open(os.path.join(clips, f'{n:02d}.json')))
                    ws = [w for sg in tr['segments'] for w in sg['words']]
                    return [[round(max(0.0, w[0] - ws[0][0]), 2), w[2].strip()] for w in ws]
                a, b, on = bornes[n]
                return [[round(max(0.0, w[0] - on), 2), w[2].strip()] for w in W if a - 0.05 <= w[0] < b - 0.02]
        def duree(f):
            # durée utile (silences de début/fin retirés comme assembler_voix.py)
            o = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af',
                'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                '-f', 'wav', '-'], capture_output=True, check=True).stdout
            return (len(o) - 44) / (2 * 44100)
        t, rep = 0.0, []
        for n, (v1, d, f, ecart, texte) in enumerate(R, 1):
            t += ecart
            du = duree(os.path.join(clips, f'{n:02d}.mp3'))
            rep.append({"t": round(t, 2), "fin": round(t + du, 2), "texte": texte, "v1": v1})
            if mots_de: rep[-1]["mots"] = mots_de(n)
            t += du
        fin = round(t + FIN_APRES, 2)
        doc = ("Doublage FR v2 (playlist Débutant, édition communautaire) de « How to explore data in Metabase » : nouvelle "
               "ligne de temps, t = instant (s) de la VIDÉO FINALE (pas de l'original). Répliques reprises de la voix livrée "
               "(Clémence, eleven_v4), découpées par v2/repliques.py ; v1 = numéro dans le script v1 (dans l'historique git). "
               "Aucune mention Pro / Enterprise. Les « » marquent des libellés visibles à l'écran FR (Metabase 0.65.8).")
        json.dump({"_doc": doc, "duree": fin, "repliques": rep}, open(os.path.join(PROJET, 'script_fr.json'), 'w'),
                  ensure_ascii=False, indent=1)
        print('script_fr.json :', len(rep), 'répliques, durée', fin, 's')
