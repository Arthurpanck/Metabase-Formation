#!/usr/bin/env python3
"""ALTERNATIVE au connecteur MCP ElevenLabs : génération via l'API REST (clé API requise).
Testé de bout en bout sur les vidéos 002 (64 répliques) et 005 (59 répliques), eleven_v4. Endpoint : POST /v1/text-to-speech/{voice_id} (une seule prise par appel).
Usage : ELEVENLABS_API_KEY=... python3 generer_voix_api.py projets/X/script_fr.json dossier_clips/ [--voice ID] [--modele eleven_v4] [--seul N]
  --seul N : ne génère que la réplique N (test de la voix avant de tout lancer)
  Dans un environnement cloud où le proxy injecte la clé pour api.elevenlabs.io, mettre une valeur factice (ELEVENLABS_API_KEY=x).
Texte envoyé : « texte_oral » s'il existe, sinon « texte » ; sans « » (contrôle seulement), sans flèche « → » et sans les points de suspension des libellés cités (« Somme de ... » -> Somme de).
Note : depuis un conteneur cloud, l'offre GRATUITE d'ElevenLabs a été bloquée (« unusual activity / VPN ») ->
prévoir un abonnement payant (Starter/Creator) avant de lancer.
"""
import json, os, re, sys, urllib.request
script, out = sys.argv[1], sys.argv[2]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
voice = arg('--voice', 'i21CEl4V2LyRfaESBSjO')
model = arg('--modele', 'eleven_v4')
seul = int(arg('--seul', 0))
key = os.environ['ELEVENLABS_API_KEY']
os.makedirs(out, exist_ok=True)
for i, r in enumerate(json.load(open(script))['repliques'], 1):
    dst = os.path.join(out, f'{i:02d}.mp3')
    if os.path.exists(dst) or (seul and i != seul): continue
    # texte_oral (facultatif) : ce qui est LU quand la synthèse prononce mal un libellé (« Axes » lu à l'anglaise…) ;
    # « texte » reste la référence pour glossaire.py et les sous-titres
    texte = re.sub(r'\s*(\.\.\.|…)\s*»', '»', r.get('texte_oral', r['texte']))   # « Somme de ... » : pas de pause lue
    texte = re.sub(r'\s*→\s*', ' ', texte)                                  # « Product → Category » : flèche lue « vers »
    texte = re.sub(r'\s+', ' ', texte.replace('«', '').replace('»', '')).strip()  # guillemets : contrôle seulement
    body = json.dumps({"text": texte, "model_id": model, "language_code": "fr"}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=body,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    with urllib.request.urlopen(req) as x: open(dst, 'wb').write(x.read())
    print(dst, len(texte), 'car.', texte[:60])
