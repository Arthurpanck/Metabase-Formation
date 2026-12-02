#!/usr/bin/env bash
# Écran virtuel :98 (2560x1440, rendu ×2 puis réduit en 1920x1080), openbox, LibreOffice Calc en français (GTK3).
# Usage : lancer.sh   (relance tout depuis un profil neuf ; le classeur est recopié depuis le projet)
set -e
ICI=$(cd "$(dirname "$0")" && pwd)
pkill -f soffice || true; pkill openbox || true; pkill -f "Xvfb :98" || true; sleep 1
export HOME=/home/camille DISPLAY=:98 LANG=fr_FR.UTF-8 LC_ALL=fr_FR.UTF-8 LANGUAGE=fr
rm -rf /tmp/lo_demo "$HOME/Documents/Démo CSV" "$HOME/.config/gtk-3.0" "$HOME/.local/share/recently-used.xbel"
mkdir -p "$HOME/Documents/Démo CSV" "$HOME/.config/gtk-3.0"
cp "$ICI/../Exemple-commandes.xlsx" "$HOME/Documents/Démo CSV/"
mkdir -p "$HOME/.config/openbox" "$HOME/.config/glib-2.0/settings"; cp "$ICI/openbox_rc.xml" "$HOME/.config/openbox/rc.xml"
printf "[org/gtk/settings/file-chooser]\nwindow-size=(880, 540)\nsort-directories-first=true\n" > "$HOME/.config/glib-2.0/settings/keyfile"
printf '[Settings]\ngtk-cursor-theme-name=Adwaita\ngtk-cursor-theme-size=48\ngtk-theme-name=Adwaita\n' > "$HOME/.config/gtk-3.0/settings.ini"
(Xvfb :98 -screen 0 2560x1440x24 -nolisten tcp >/dev/null 2>&1 &); sleep 1
(cd "$HOME" && openbox --config-file "$HOME/.config/openbox/rc.xml" >/dev/null 2>&1 &); sleep 1
xsetroot -solid "#ECF5FA" 2>/dev/null || true
cd "$HOME"
(GSETTINGS_BACKEND=keyfile XCURSOR_THEME=Adwaita XCURSOR_SIZE=48 GDK_SCALE=2 SAL_USE_VCLPLUGIN=gtk3 GTK_THEME=Adwaita \
  soffice --calc --nologo --norestore -env:UserInstallation=file:///tmp/lo_demo "$HOME/Documents/Démo CSV/Exemple-commandes.xlsx" >/tmp/lo_demo.log 2>&1 &)
for i in $(seq 1 40); do xdotool search --name "Exemple-commandes.xlsx" >/dev/null 2>&1 && break; sleep 0.5; done
sleep 4; echo pret
