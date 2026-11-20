#!/usr/bin/env python3
"""Données propres à CETTE vidéo (071, « Metabase demo: See Metabase in action in 5 mins »).

L'original part d'un Metabase NEUF : l'assistant d'installation est filmé (langue, utilisateur, « Ajoutez vos données »,
préférences), puis toute la démo se fait sur la base d'exemple (Sample Database) : questions, carte, tableau de bord,
filtre, abonnement, partage. Rien n'est créé à l'avance : il suffit d'une instance VIERGE par prise.

  python3 preparer_donnees.py --reset    # avant CHAQUE prise : instance Metabase VIERGE « mbneuf » (port 3001)
"""
import json, subprocess, sys, time, urllib.request

MB, MB_PORT = 'mbneuf', 3001
IMAGE = 'mirror.gcr.io/metabase/metabase:latest'


def sh(*a, **k):
    return subprocess.run(a, capture_output=True, text=True, **k)


def sante():
    try:
        return b'ok' in urllib.request.urlopen(f'http://localhost:{MB_PORT}/api/health', timeout=3).read()
    except Exception:
        return False


def instance_vierge():
    """Metabase VIERGE : l'assistant d'installation s'affiche sur /setup"""
    sh('docker', 'rm', '-f', MB)
    sh('docker', 'run', '-d', '--name', MB, '--network', 'host', '-e', f'MB_JETTY_PORT={MB_PORT}', '-e', 'JAVA_OPTS=-Xmx1500m',
       IMAGE, check=True)
    for _ in range(150):
        if sante(): break
        time.sleep(2)
    else:
        sys.exit('Metabase vierge : délai dépassé')
    props = json.loads(urllib.request.urlopen(f'http://localhost:{MB_PORT}/api/session/properties').read())
    assert props.get('setup-token'), 'instance déjà configurée ?'
    print(f'instance vierge prête sur :{MB_PORT} ({props["version"]["tag"]})')


if __name__ == '__main__':
    if '--reset' in sys.argv:
        instance_vierge()
    else:
        print(__doc__)
