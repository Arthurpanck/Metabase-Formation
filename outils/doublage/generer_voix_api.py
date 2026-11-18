#!/usr/bin/env python3
"""ALTERNATIVE au connecteur MCP ElevenLabs : génération via l'API REST (clé API requise).
Testé de bout en bout sur la vidéo 002 (eleven_v4, 64 répliques). Endpoint : POST /v1/text-to-speech/{voice_id}
Usage : ELEVENLABS_API_KEY=... python3 generer_voix_api.py projets/X/script_fr.json dossier_clips/ [--voice ID] [--modele eleven_v3]
Note : depuis un conteneur cloud, l'offre GRATUITE d'ElevenLabs a été bloquée (« unusual activity / VPN ») ->
prévoir un abonnement payant (Starter/Creator) avant de lancer.
"""
import json, os, sys, urllib.request
script, out = sys.argv[1], sys.argv[2]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
voice = arg('--voice', 'i21CEl4V2LyRfaESBSjO')
model = arg('--modele', 'eleven_multilingual_v2')
key = os.environ['ELEVENLABS_API_KEY']
os.makedirs(out, exist_ok=True)
for i, r in enumerate(json.load(open(script))['repliques'], 1):
    dst = os.path.join(out, f'{i:02d}.mp3')
    if os.path.exists(dst): continue
    texte = r['texte'].replace('«', '').replace('»', '').replace('  ', ' ').strip()  # guillemets : contrôle seulement
    body = json.dumps({"text": texte, "model_id": model, "language_code": "fr"}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=body,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    with urllib.request.urlopen(req) as x: open(dst, 'wb').write(x.read())
    print(dst)
