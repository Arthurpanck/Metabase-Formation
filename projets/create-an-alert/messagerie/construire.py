#!/usr/bin/env python3
"""Construit les données de la messagerie de démonstration à partir du VRAI e-mail d'alerte envoyé par Metabase
(capturé par ../smtp_capture.py, bouton « Envoyer maintenant ») : corps HTML (images cid -> fichiers), pièce jointe CSV.
Adapté de la messagerie de la vidéo 039 (projets/whats-in-metabase-63-...-pdf-attachments/messagerie/).

  python3 construire.py ../../../travail/<slug>/mails          # prend le dernier e-mail « Alerte : … »
Sortie : donnees/ (meta.json, message.html, images/, piece.csv)

Gabarit de l'e-mail : Metabase 0.65.6.3 rend en anglais les lignes du gabarit (« Sent by », « Run daily at… »,
« This question has reached its goal of… », « Sent from… Manage your subscriptions ») : chaînes absentes de la
traduction officielle, remplacées ici par leur équivalent français (comme les chaînes non traduites de 081). « Made with »
prend la traduction officielle « Créé avec ». Le graphique (image rendue par le serveur) n'est pas modifié.
"""
import email, glob, json, os, re, shutil, sys
from email import policy
from email.utils import parsedate_to_datetime
HERE = os.path.dirname(os.path.abspath(__file__))
dossier = sys.argv[1]
mails = []
for f in sorted(glob.glob(os.path.join(dossier, '*.eml'))):
    m = email.message_from_bytes(open(f, 'rb').read(), policy=policy.default)
    if str(m['Subject']).startswith('Alerte :'): mails.append((f, m))
if not mails: sys.exit('aucun e-mail « Alerte : … » dans %s' % dossier)
f, m = mails[-1]
print('e-mail :', f, '|', m['Subject'])
OUT = os.path.join(HERE, 'donnees')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, 'images'))
html, cids, pieces = '', {}, []
for part in m.walk():
    if part.is_multipart(): continue
    ct, data = part.get_content_type(), part.get_payload(decode=True)
    if ct == 'text/html': html = data.decode('utf-8')
    elif ct.startswith('image/'):
        nom = part.get_filename() or 'image.png'
        open(os.path.join(OUT, 'images', nom), 'wb').write(data)
        if part.get('Content-ID'): cids[part['Content-ID'].strip('<>')] = 'images/' + nom
    elif ct == 'text/csv':
        nom = part.get_filename()
        open(os.path.join(OUT, 'piece.csv'), 'wb').write(data)
        lignes = data.decode('utf-8-sig').strip().splitlines()
        # « Commandes par semaine_2026-11-23T18:35:05.04233909Z.csv » -> « Commandes par semaine.csv » (nom lisible)
        pieces.append({'nom': re.sub(r'_\d{4}-\d\d-\d\dT[\d:.]+Z', '', nom), 'type': 'csv', 'fichier': 'piece.csv',
                       'lignes': len(lignes) - 1, 'taille': len(data)})
html = re.sub(r'cid:([^"\')\s]+)', lambda x: cids.get(x.group(1), x.group(0)), html)
html = re.sub(r'@import url\("https://fonts.googleapis.com[^"]*"\);', '', html)
# logo distant (static.metabase.com) -> logo de points dessiné localement (même dessin que 039)
from PIL import Image, ImageDraw
lg = Image.new('RGBA', (90, 112), (0, 0, 0, 0)); dl = ImageDraw.Draw(lg)
for i, l in enumerate(["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]):
    for j, ch in enumerate(l):
        if ch != '.':
            x, y, p = 9 + j * 18, 11 + i * 18, ch == 'x' or (i + j) % 2 == 0
            dl.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(80, 158, 227, 255) if p else (190, 215, 240, 255))
lg.save(os.path.join(OUT, 'images', 'logo.png'))
html = re.sub(r'https?://static\.metabase\.com/[^"\']*logo[^"\']*\.png', 'images/logo.png', html)
# gabarit non traduit par Metabase 0.65.6.3 (voir l'en-tête)
FREQ = {'daily': 'tous les jours', 'hourly': 'toutes les heures', 'weekly': 'toutes les semaines', 'monthly': 'tous les mois'}
def heure(x):
    h, ap = int(x.group(2)), x.group(3)
    h = h % 12 + (12 if ap == 'PM' else 0)
    return f"Vérifiée {FREQ.get(x.group(1), x.group(1))} à {h}:00 ({x.group(4)})"
html = re.sub(r'Run (daily|hourly|weekly|monthly) at (\d+) (AM|PM) (\w+)', heure, html)
html = re.sub(r'This question has reached its goal of ([\d  ,.]+)\.', r'Cette question a atteint son objectif de \1.', html)
html = re.sub(r'This question has gone below its goal of ([\d  ,.]+)\.', r'Cette question est passée sous son objectif de \1.', html)
html = re.sub(r'>(\s*)Made with(\s*)<', r'>\1Créé avec\2<', html)
html = re.sub(r'Sent by ', 'Envoyé par ', html)
html = re.sub(r'Sent from(\s*)<', r'Envoyé depuis\1<', html)
html = html.replace('Manage your subscriptions', 'Gérer vos abonnements')
restes = sorted(set(re.findall(r'>\s*([A-Z][a-z]+(?: [a-z]+){1,5})\s*<', html)))
if restes: print('anglais restant ?', restes)
open(os.path.join(OUT, 'message.html'), 'w', encoding='utf-8').write(html)
d = parsedate_to_datetime(m['Date'])
meta = {'sujet': str(m['Subject']), 'de': 'Metabase', 'de_adresse': str(m['From']), 'a': str(m['To']),
        'heure': d.strftime('%H:%M'), 'date': d.isoformat(), 'pieces': pieces,
        'extrait': 'Commandes par semaine : objectif atteint'}
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), ensure_ascii=False, indent=1)
print('ok :', len(pieces), 'pièce(s) jointe(s)')
