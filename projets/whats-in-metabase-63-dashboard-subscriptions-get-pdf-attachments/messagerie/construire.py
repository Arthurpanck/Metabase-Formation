#!/usr/bin/env python3
"""Construit les données de la messagerie de démonstration à partir du VRAI e-mail envoyé par Metabase
(capturé par ../smtp_capture.py) : corps HTML (images cid -> fichiers), pièces jointes, pages du PDF joint en PNG.

  python3 construire.py ../../../travail/<slug>/mails          # prend le dernier e-mail « Aperçu e-commerce »
Sortie : donnees/ (meta.json, message.html, images/, pdf/page-N.png)
"""
import email, glob, json, os, re, shutil, subprocess, sys
from email import policy
from email.utils import parsedate_to_datetime
HERE = os.path.dirname(os.path.abspath(__file__))
SUJET = 'Aperçu e-commerce'
dossier = sys.argv[1]
mails = []
for f in sorted(glob.glob(os.path.join(dossier, '*.eml'))):
    m = email.message_from_bytes(open(f, 'rb').read(), policy=policy.default)
    if m['Subject'] == SUJET and any(p.get_content_type() == 'application/pdf' for p in m.walk()): mails.append((f, m))
if not mails: sys.exit('aucun e-mail « %s » avec PDF dans %s' % (SUJET, dossier))
f, m = mails[-1]
print('e-mail :', f)
OUT = os.path.join(HERE, 'donnees')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, 'images')); os.makedirs(os.path.join(OUT, 'pdf'))
html, cids, pieces = '', {}, []
for part in m.walk():
    if part.is_multipart(): continue
    ct, data = part.get_content_type(), part.get_payload(decode=True)
    if ct == 'text/html': html = data.decode('utf-8')
    elif ct.startswith('image/'):
        nom = part.get_filename() or 'image.png'
        open(os.path.join(OUT, 'images', nom), 'wb').write(data)
        if part.get('Content-ID'): cids[part['Content-ID'].strip('<>')] = 'images/' + nom
        pieces.append({'nom': nom, 'type': 'image', 'fichier': 'images/' + nom})
    elif ct == 'application/pdf':
        nom = part.get_filename()
        tmp = os.path.join(OUT, 'piece.pdf'); open(tmp, 'wb').write(data)
        subprocess.run(['pdftoppm', '-png', '-scale-to-x', '1240', '-scale-to-y', '-1', tmp, os.path.join(OUT, 'pdf', 'page')], check=True)
        os.remove(tmp)
        pages = sorted(os.listdir(os.path.join(OUT, 'pdf')), key=lambda x: int(re.findall(r'\d+', x)[0]))
        pieces.insert(0, {'nom': nom, 'type': 'pdf', 'pages': ['pdf/' + p for p in pages], 'taille': len(data)})
html = re.sub(r'cid:([^"\')\s]+)', lambda x: cids.get(x.group(1), x.group(0)), html)
# police Lato du dépôt plutôt que Google Fonts (pas de réseau pendant la prise)
html = re.sub(r'@import url\("https://fonts.googleapis.com[^"]*"\);', '', html)
# logo de l'e-mail (image distante static.metabase.com) -> logo de points dessiné localement
from PIL import Image, ImageDraw
lg = Image.new('RGBA', (90, 112), (0, 0, 0, 0)); dl = ImageDraw.Draw(lg)
for i, l in enumerate(["..o..", "ooxoo", "oxooo", "ooxoo", "oxoxo", "..o.."]):
    for j, ch in enumerate(l):
        if ch != '.':
            x, y, p = 9 + j * 18, 11 + i * 18, ch == 'x' or (i + j) % 2 == 0
            dl.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(80, 158, 227, 255) if p else (190, 215, 240, 255))
lg.save(os.path.join(OUT, 'images', 'logo.png'))
html = html.replace('http://static.metabase.com/email_logo.png', 'images/logo.png')
open(os.path.join(OUT, 'message.html'), 'w', encoding='utf-8').write(html)
d = parsedate_to_datetime(m['Date'])
meta = {'sujet': m['Subject'], 'de': 'Metabase', 'de_adresse': str(m['From']), 'a': str(m['To']),
        'heure': d.strftime('%H:%M'), 'date': d.isoformat(), 'pieces': pieces,
        'extrait': "Vue d'ensemble des données d'exemple et de ventes fictives"}
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), ensure_ascii=False, indent=1)
print('ok :', len(pieces), 'pièces,', len(pieces[0]['pages']), 'pages PDF')
