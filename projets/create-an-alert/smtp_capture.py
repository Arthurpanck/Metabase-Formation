#!/usr/bin/env python3
"""Serveur SMTP local (port 1025) qui ENREGISTRE chaque e-mail envoyé par Metabase dans un dossier (.eml),
pour montrer le vrai message et le vrai PDF joint dans la messagerie de démonstration (messagerie/).
  python3 smtp_capture.py travail/<slug>/mails &
"""
import sys, os, time, asyncio
from aiosmtpd.controller import Controller
dossier = sys.argv[1] if len(sys.argv) > 1 else 'mails'
os.makedirs(dossier, exist_ok=True)

class Capture:
    async def handle_DATA(self, server, session, envelope):
        nom = os.path.join(dossier, time.strftime('%Y%m%d-%H%M%S') + f'-{int(time.time()*1000)%1000:03d}.eml')
        open(nom, 'wb').write(envelope.original_content or envelope.content)
        print('reçu', nom, envelope.rcpt_tos, flush=True)
        return '250 OK'

c = Controller(Capture(), hostname='0.0.0.0', port=1025, data_size_limit=0)
c.start(); print('smtp capture sur 1025 ->', dossier, flush=True)
try:
    while True: time.sleep(3600)
except KeyboardInterrupt: c.stop()
